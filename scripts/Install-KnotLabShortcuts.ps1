$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$desktop = [Environment]::GetFolderPath([Environment+SpecialFolder]::DesktopDirectory)
if (-not $desktop -or -not (Test-Path -LiteralPath $desktop -PathType Container)) {
    throw 'Could not find the current Windows desktop directory.'
}

$node = Get-Command node.exe -CommandType Application | Select-Object -First 1 -ExpandProperty Source
$launcher = Join-Path $PSScriptRoot 'Start-KnotLab.ps1'
$powershell = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$arguments = '-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy RemoteSigned -File "{0}" -NodePath "{1}"' -f $launcher, $node
$shell = New-Object -ComObject WScript.Shell
$places = @($desktop, $root) | Select-Object -Unique
$shortcuts = @(
    foreach ($place in $places) {
        $path = Join-Path $place 'KnotLab.lnk'
        $shortcut = $shell.CreateShortcut($path)
        if ((Test-Path -LiteralPath $path) -and
            ($shortcut.TargetPath -ne $powershell -or -not $shortcut.Arguments.Contains('"' + $launcher + '"'))) {
            throw "An unrelated shortcut already exists at $path."
        }
        $shortcut
    }
)

foreach ($shortcut in $shortcuts) {
    $shortcut.TargetPath = $powershell
    $shortcut.Arguments = $arguments
    $shortcut.WorkingDirectory = $root
    $shortcut.Description = 'Start the local KnotLab workbench'
    $shortcut.WindowStyle = 7
    $shortcut.Save()
    Write-Output $shortcut.FullName
}
