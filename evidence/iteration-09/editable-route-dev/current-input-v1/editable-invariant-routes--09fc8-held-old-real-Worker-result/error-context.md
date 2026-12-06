# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: editable-invariant-routes.spec.ts >> cancellation and a new equal-geometry intent cannot receive a held old real Worker result
- Location: tests/e2e/editable-invariant-routes.spec.ts:159:1

# Error details

```
Error: browserType.launch: Target page, context or browser has been closed
Browser logs:

<launching> /workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-edgeupdater --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,DestroyProfileOnBrowserClose,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,AvoidCorsURLLoaderRestartOnRedirect,TcpPortRandomizationWin,OptimizationHints,NetworkTimeServiceQuerying,AimEnabled,PreconnectToSearch,msForceBrowserSignIn,msEdgeUpdateLaunchServicesPreferredVersion --enable-features=CDPScreenshotNewSurface,SkipListAccountsWithoutGaiaCookies --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --disable-updater-scheduler --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --enable-unsafe-swiftshader --edge-skip-compat-layer-relaunch --disable-stack-profiler --disable-infobars --disable-sync --do-not-de-elevate --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --user-data-dir=/tmp/playwright_chromiumdev_profile-6ysFqp --remote-debugging-pipe --no-startup-window
<launched> pid=126
[pid=126][err] [126:126:1205/230418.628901:FATAL:chrome/browser/process_singleton_posix.cc:297] Check failed: . socket() failed: Operation not permitted (1)
[pid=126][err] [1205/230418.629666:ERROR:third_party/crashpad/crashpad/util/linux/scoped_ptrace_attach.cc:27] ptrace: Operation not permitted (1)
[pid=126][err] Received signal 6
[pid=126][err] #0 0x55b0876fbb83 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x670ab82)
[pid=126][err] #1 0x55b08d724ef4 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc733ef3)
[pid=126][err] #2 0x7f743c099d70 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x3fd6f)
[pid=126][err] #3 0x55b08d6db5cd (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea5cc)
[pid=126][err] #4 0x55b08d6db51d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea51c)
[pid=126][err] #5 0x55b086629a14 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x5638a13)
[pid=126][err] #6 0x55b0866262c9 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x56352c8)
[pid=126][err] #7 0x55b08d6db740 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea73f)
[pid=126][err] #8 0x55b0863eda89 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x53fca88)
[pid=126][err] #9 0x55b0874b8cca (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7cc9)
[pid=126][err] #10 0x55b0874b9154 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c8153)
[pid=126][err] #11 0x55b0874b8faf (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7fae)
[pid=126][err] #12 0x55b0874b8f74 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7f73)
[pid=126][err] #13 0x55b0881b972d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c872c)
[pid=126][err] #14 0x55b0881b87c3 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c77c2)
[pid=126][err] #15 0x55b087845478 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x6854477)
[pid=126][err] #16 0x55b08719b81b (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aa81a)
[pid=126][err] #17 0x55b08719bf44 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aaf43)
[pid=126][err] #18 0x7f743c083ca8 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x29ca7)
[pid=126][err]   r8: 00003514000986cd  r9: 0000000000000001 r10: 00003514000986cd r11: 0000000000000246
[pid=126][err]  r12: 00007ffe2f4e71b8 r13: 0000000000000006 r14: 000000000000008d r15: 0000351400094780
[pid=126][err]   di: 000000000000007e  si: 000000000000007e  bp: 00007ffe2f4e7150  bx: 000000000000007e
[pid=126][err]   dx: 0000000000000006  ax: 0000000000000000  cx: 00007f743c0ee69c  sp: 00007ffe2f4e7040
[pid=126][err]   ip: 00007f743c0ee69c efl: 0000000000000246 cgf: 002b000000000033 erf: 0000000000000000
[pid=126][err]  trp: 0000000000000000 msk: 0000000000000000 cr2: 0000000000000000
[pid=126][err] [end of stack trace]
Call log:
  - <launching> /workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-edgeupdater --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,DestroyProfileOnBrowserClose,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,AvoidCorsURLLoaderRestartOnRedirect,TcpPortRandomizationWin,OptimizationHints,NetworkTimeServiceQuerying,AimEnabled,PreconnectToSearch,msForceBrowserSignIn,msEdgeUpdateLaunchServicesPreferredVersion --enable-features=CDPScreenshotNewSurface,SkipListAccountsWithoutGaiaCookies --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --disable-updater-scheduler --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --enable-unsafe-swiftshader --edge-skip-compat-layer-relaunch --disable-stack-profiler --disable-infobars --disable-sync --do-not-de-elevate --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --user-data-dir=/tmp/playwright_chromiumdev_profile-6ysFqp --remote-debugging-pipe --no-startup-window
  - <launched> pid=126
  - [pid=126][err] [126:126:1205/230418.628901:FATAL:chrome/browser/process_singleton_posix.cc:297] Check failed: . socket() failed: Operation not permitted (1)
  - [pid=126][err] [1205/230418.629666:ERROR:third_party/crashpad/crashpad/util/linux/scoped_ptrace_attach.cc:27] ptrace: Operation not permitted (1)
  - [pid=126][err] Received signal 6
  - [pid=126][err] #0 0x55b0876fbb83 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x670ab82)
  - [pid=126][err] #1 0x55b08d724ef4 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc733ef3)
  - [pid=126][err] #2 0x7f743c099d70 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x3fd6f)
  - [pid=126][err] #3 0x55b08d6db5cd (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea5cc)
  - [pid=126][err] #4 0x55b08d6db51d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea51c)
  - [pid=126][err] #5 0x55b086629a14 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x5638a13)
  - [pid=126][err] #6 0x55b0866262c9 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x56352c8)
  - [pid=126][err] #7 0x55b08d6db740 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea73f)
  - [pid=126][err] #8 0x55b0863eda89 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x53fca88)
  - [pid=126][err] #9 0x55b0874b8cca (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7cc9)
  - [pid=126][err] #10 0x55b0874b9154 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c8153)
  - [pid=126][err] #11 0x55b0874b8faf (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7fae)
  - [pid=126][err] #12 0x55b0874b8f74 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7f73)
  - [pid=126][err] #13 0x55b0881b972d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c872c)
  - [pid=126][err] #14 0x55b0881b87c3 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c77c2)
  - [pid=126][err] #15 0x55b087845478 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x6854477)
  - [pid=126][err] #16 0x55b08719b81b (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aa81a)
  - [pid=126][err] #17 0x55b08719bf44 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aaf43)
  - [pid=126][err] #18 0x7f743c083ca8 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x29ca7)
  - [pid=126][err]   r8: 00003514000986cd  r9: 0000000000000001 r10: 00003514000986cd r11: 0000000000000246
  - [pid=126][err]  r12: 00007ffe2f4e71b8 r13: 0000000000000006 r14: 000000000000008d r15: 0000351400094780
  - [pid=126][err]   di: 000000000000007e  si: 000000000000007e  bp: 00007ffe2f4e7150  bx: 000000000000007e
  - [pid=126][err]   dx: 0000000000000006  ax: 0000000000000000  cx: 00007f743c0ee69c  sp: 00007ffe2f4e7040
  - [pid=126][err]   ip: 00007f743c0ee69c efl: 0000000000000246 cgf: 002b000000000033 erf: 0000000000000000
  - [pid=126][err]  trp: 0000000000000000 msk: 0000000000000000 cr2: 0000000000000000
  - [pid=126][err] [end of stack trace]
  - [pid=126] <gracefully close start>
  - [pid=126] <kill>
  - [pid=126] <will force kill>
  - [pid=126] <process did exit: exitCode=null, signal=SIGABRT>
  - [pid=126] starting temporary directories cleanup
  - [pid=126] finished temporary directories cleanup
  - [pid=126] <gracefully close end>

```