param(
    [string] $NodePath,
    [switch] $NoBrowser
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$url = 'http://127.0.0.1:5173/'
$logDirectory = Join-Path ([IO.Path]::GetTempPath()) 'KnotLab'
$mutex = [Threading.Mutex]::new($false, 'Local\KnotLabLaunch5173')
$ownsMutex = $false
$startingServer = $null

function Test-KnotLabPage {
    try {
        $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2 -MaximumRedirection 0
        return ($response.StatusCode -eq 200 -and $response.Content -match '<title>KnotLab\b[^<]*</title>' -and
            $response.Content.Contains('<div id="root"></div>'))
    } catch {
        return $false
    }
}

try {
    try {
        $ownsMutex = $mutex.WaitOne([TimeSpan]::FromSeconds(35))
    } catch [Threading.AbandonedMutexException] {
        $ownsMutex = $true
    }
    if (-not $ownsMutex) { throw 'Another KnotLab launch is still in progress.' }

    if (-not (Test-KnotLabPage)) {
        $vite = Join-Path $root 'node_modules\vite\bin\vite.js'
        if (-not (Test-Path -LiteralPath $vite -PathType Leaf)) {
            throw "KnotLab dependencies are missing. Run npm ci in $root."
        }
        if (-not $NodePath) { $NodePath = Get-Command node.exe -CommandType Application | Select-Object -First 1 -ExpandProperty Source }
        if (-not (Test-Path -LiteralPath $NodePath -PathType Leaf)) {
            throw 'Node.js moved. Run scripts\Install-KnotLabShortcuts.ps1 again.'
        }
        [void] [IO.Directory]::CreateDirectory($logDirectory)
        $arguments = '"{0}" apps/web --host 127.0.0.1 --port 5173 --strictPort' -f $vite
        $startingServer = Start-Process -FilePath $NodePath -ArgumentList $arguments `
            -WorkingDirectory $root -WindowStyle Hidden -PassThru `
            -RedirectStandardOutput (Join-Path $logDirectory 'server.stdout.log') `
            -RedirectStandardError (Join-Path $logDirectory 'server.stderr.log')

        $deadline = [DateTime]::UtcNow.AddSeconds(25)
        do {
            if ($startingServer.HasExited) { throw "KnotLab could not start on port 5173. See $logDirectory." }
            if (Test-KnotLabPage) {
                $startingServer = $null
                break
            }
            Start-Sleep -Milliseconds 250
        } while ([DateTime]::UtcNow -lt $deadline)
        if ($startingServer) { throw "KnotLab did not respond on port 5173. See $logDirectory." }
    }

    if (-not $NoBrowser) { Start-Process -FilePath $url }
    Write-Output $url
} catch {
    if ($startingServer -and -not $startingServer.HasExited) { $startingServer.Kill() }
    if (-not $NoBrowser) {
        $shell = New-Object -ComObject WScript.Shell
        [void] $shell.Popup($_.Exception.Message, 0, 'KnotLab', 16)
    }
    throw
} finally {
    if ($ownsMutex) { $mutex.ReleaseMutex() }
    $mutex.Dispose()
}
