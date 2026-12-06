# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: editable-invariant-routes.spec.ts >> unknown crossings never create a current route input, and later real file reads cannot overwrite a newer import
- Location: tests/e2e/editable-invariant-routes.spec.ts:123:1

# Error details

```
Error: browserType.launch: Target page, context or browser has been closed
Browser logs:

<launching> /workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-edgeupdater --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,DestroyProfileOnBrowserClose,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,AvoidCorsURLLoaderRestartOnRedirect,TcpPortRandomizationWin,OptimizationHints,NetworkTimeServiceQuerying,AimEnabled,PreconnectToSearch,msForceBrowserSignIn,msEdgeUpdateLaunchServicesPreferredVersion --enable-features=CDPScreenshotNewSurface,SkipListAccountsWithoutGaiaCookies --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --disable-updater-scheduler --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --enable-unsafe-swiftshader --edge-skip-compat-layer-relaunch --disable-stack-profiler --disable-infobars --disable-sync --do-not-de-elevate --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --user-data-dir=/tmp/playwright_chromiumdev_profile-L3eqPi --remote-debugging-pipe --no-startup-window
<launched> pid=105
[pid=105][err] [105:105:1205/230417.806562:FATAL:chrome/browser/process_singleton_posix.cc:297] Check failed: . socket() failed: Operation not permitted (1)
[pid=105][err] [1205/230417.811472:ERROR:third_party/crashpad/crashpad/util/linux/scoped_ptrace_attach.cc:27] ptrace: Operation not permitted (1)
[pid=105][err] Received signal 6
[pid=105][err] #0 0x56185833db83 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x670ab82)
[pid=105][err] #1 0x56185e366ef4 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc733ef3)
[pid=105][err] #2 0x7f152e2c0d70 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x3fd6f)
[pid=105][err] #3 0x56185e31d5cd (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea5cc)
[pid=105][err] #4 0x56185e31d51d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea51c)
[pid=105][err] #5 0x56185726ba14 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x5638a13)
[pid=105][err] #6 0x5618572682c9 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x56352c8)
[pid=105][err] #7 0x56185e31d740 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea73f)
[pid=105][err] #8 0x56185702fa89 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x53fca88)
[pid=105][err] #9 0x5618580facca (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7cc9)
[pid=105][err] #10 0x5618580fb154 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c8153)
[pid=105][err] #11 0x5618580fafaf (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7fae)
[pid=105][err] #12 0x5618580faf74 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7f73)
[pid=105][err] #13 0x561858dfb72d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c872c)
[pid=105][err] #14 0x561858dfa7c3 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c77c2)
[pid=105][err] #15 0x561858487478 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x6854477)
[pid=105][err] #16 0x561857ddd81b (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aa81a)
[pid=105][err] #17 0x561857dddf44 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aaf43)
[pid=105][err] #18 0x7f152e2aaca8 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x29ca7)
[pid=105][err]   r8: 0000071c000986cd  r9: 0000000000000001 r10: 0000071c000986cd r11: 0000000000000246
[pid=105][err]  r12: 00007fff55f4c4f8 r13: 0000000000000006 r14: 000000000000008d r15: 0000071c00094780
[pid=105][err]   di: 0000000000000069  si: 0000000000000069  bp: 00007fff55f4c490  bx: 0000000000000069
[pid=105][err]   dx: 0000000000000006  ax: 0000000000000000  cx: 00007f152e31569c  sp: 00007fff55f4c380
[pid=105][err]   ip: 00007f152e31569c efl: 0000000000000246 cgf: 002b000000000033 erf: 0000000000000000
[pid=105][err]  trp: 0000000000000000 msk: 0000000000000000 cr2: 0000000000000000
[pid=105][err] [end of stack trace]
Call log:
  - <launching> /workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-edgeupdater --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,DestroyProfileOnBrowserClose,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,AvoidCorsURLLoaderRestartOnRedirect,TcpPortRandomizationWin,OptimizationHints,NetworkTimeServiceQuerying,AimEnabled,PreconnectToSearch,msForceBrowserSignIn,msEdgeUpdateLaunchServicesPreferredVersion --enable-features=CDPScreenshotNewSurface,SkipListAccountsWithoutGaiaCookies --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --disable-updater-scheduler --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --enable-unsafe-swiftshader --edge-skip-compat-layer-relaunch --disable-stack-profiler --disable-infobars --disable-sync --do-not-de-elevate --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --user-data-dir=/tmp/playwright_chromiumdev_profile-L3eqPi --remote-debugging-pipe --no-startup-window
  - <launched> pid=105
  - [pid=105][err] [105:105:1205/230417.806562:FATAL:chrome/browser/process_singleton_posix.cc:297] Check failed: . socket() failed: Operation not permitted (1)
  - [pid=105][err] [1205/230417.811472:ERROR:third_party/crashpad/crashpad/util/linux/scoped_ptrace_attach.cc:27] ptrace: Operation not permitted (1)
  - [pid=105][err] Received signal 6
  - [pid=105][err] #0 0x56185833db83 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x670ab82)
  - [pid=105][err] #1 0x56185e366ef4 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc733ef3)
  - [pid=105][err] #2 0x7f152e2c0d70 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x3fd6f)
  - [pid=105][err] #3 0x56185e31d5cd (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea5cc)
  - [pid=105][err] #4 0x56185e31d51d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea51c)
  - [pid=105][err] #5 0x56185726ba14 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x5638a13)
  - [pid=105][err] #6 0x5618572682c9 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x56352c8)
  - [pid=105][err] #7 0x56185e31d740 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea73f)
  - [pid=105][err] #8 0x56185702fa89 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x53fca88)
  - [pid=105][err] #9 0x5618580facca (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7cc9)
  - [pid=105][err] #10 0x5618580fb154 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c8153)
  - [pid=105][err] #11 0x5618580fafaf (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7fae)
  - [pid=105][err] #12 0x5618580faf74 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7f73)
  - [pid=105][err] #13 0x561858dfb72d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c872c)
  - [pid=105][err] #14 0x561858dfa7c3 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c77c2)
  - [pid=105][err] #15 0x561858487478 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x6854477)
  - [pid=105][err] #16 0x561857ddd81b (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aa81a)
  - [pid=105][err] #17 0x561857dddf44 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aaf43)
  - [pid=105][err] #18 0x7f152e2aaca8 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x29ca7)
  - [pid=105][err]   r8: 0000071c000986cd  r9: 0000000000000001 r10: 0000071c000986cd r11: 0000000000000246
  - [pid=105][err]  r12: 00007fff55f4c4f8 r13: 0000000000000006 r14: 000000000000008d r15: 0000071c00094780
  - [pid=105][err]   di: 0000000000000069  si: 0000000000000069  bp: 00007fff55f4c490  bx: 0000000000000069
  - [pid=105][err]   dx: 0000000000000006  ax: 0000000000000000  cx: 00007f152e31569c  sp: 00007fff55f4c380
  - [pid=105][err]   ip: 00007f152e31569c efl: 0000000000000246 cgf: 002b000000000033 erf: 0000000000000000
  - [pid=105][err]  trp: 0000000000000000 msk: 0000000000000000 cr2: 0000000000000000
  - [pid=105][err] [end of stack trace]
  - [pid=105] <gracefully close start>
  - [pid=105] <kill>
  - [pid=105] <will force kill>
  - [pid=105] <process did exit: exitCode=null, signal=SIGABRT>
  - [pid=105] starting temporary directories cleanup
  - [pid=105] finished temporary directories cleanup
  - [pid=105] <gracefully close end>

```