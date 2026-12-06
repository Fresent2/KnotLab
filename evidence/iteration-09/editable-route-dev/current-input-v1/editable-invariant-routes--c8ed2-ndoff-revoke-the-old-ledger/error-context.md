# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: editable-invariant-routes.spec.ts >> a mouse-drawn knot supplies both current routes, and edit, undo, redo and a new same-geometry handoff revoke the old ledger
- Location: tests/e2e/editable-invariant-routes.spec.ts:16:1

# Error details

```
Error: browserType.launch: Target page, context or browser has been closed
Browser logs:

<launching> /workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-edgeupdater --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,DestroyProfileOnBrowserClose,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,AvoidCorsURLLoaderRestartOnRedirect,TcpPortRandomizationWin,OptimizationHints,NetworkTimeServiceQuerying,AimEnabled,PreconnectToSearch,msForceBrowserSignIn,msEdgeUpdateLaunchServicesPreferredVersion --enable-features=CDPScreenshotNewSurface,SkipListAccountsWithoutGaiaCookies --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --disable-updater-scheduler --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --enable-unsafe-swiftshader --edge-skip-compat-layer-relaunch --disable-stack-profiler --disable-infobars --disable-sync --do-not-de-elevate --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --user-data-dir=/tmp/playwright_chromiumdev_profile-IM3djp --remote-debugging-pipe --no-startup-window
<launched> pid=42
[pid=42][err] [42:42:1205/230415.361484:FATAL:chrome/browser/process_singleton_posix.cc:297] Check failed: . socket() failed: Operation not permitted (1)
[pid=42][err] [1205/230415.361814:ERROR:third_party/crashpad/crashpad/util/linux/scoped_ptrace_attach.cc:27] ptrace: Operation not permitted (1)
[pid=42][err] Received signal 6
[pid=42][err] #0 0x55e8c5423b83 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x670ab82)
[pid=42][err] #1 0x55e8cb44cef4 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc733ef3)
[pid=42][err] #2 0x7f8f6dcd8d70 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x3fd6f)
[pid=42][err] #3 0x55e8cb4035cd (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea5cc)
[pid=42][err] #4 0x55e8cb40351d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea51c)
[pid=42][err] #5 0x55e8c4351a14 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x5638a13)
[pid=42][err] #6 0x55e8c434e2c9 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x56352c8)
[pid=42][err] #7 0x55e8cb403740 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea73f)
[pid=42][err] #8 0x55e8c4115a89 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x53fca88)
[pid=42][err] #9 0x55e8c51e0cca (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7cc9)
[pid=42][err] #10 0x55e8c51e1154 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c8153)
[pid=42][err] #11 0x55e8c51e0faf (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7fae)
[pid=42][err] #12 0x55e8c51e0f74 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7f73)
[pid=42][err] #13 0x55e8c5ee172d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c872c)
[pid=42][err] #14 0x55e8c5ee07c3 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c77c2)
[pid=42][err] #15 0x55e8c556d478 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x6854477)
[pid=42][err] #16 0x55e8c4ec381b (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aa81a)
[pid=42][err] #17 0x55e8c4ec3f44 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aaf43)
[pid=42][err] #18 0x7f8f6dcc2ca8 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x29ca7)
[pid=42][err]   r8: 00002f14000986cb  r9: 0000000000000001 r10: 00002f14000986cb r11: 0000000000000246
[pid=42][err]  r12: 00007fff95678e88 r13: 0000000000000006 r14: 000000000000008b r15: 00002f1400094780
[pid=42][err]   di: 000000000000002a  si: 000000000000002a  bp: 00007fff95678e20  bx: 000000000000002a
[pid=42][err]   dx: 0000000000000006  ax: 0000000000000000  cx: 00007f8f6dd2d69c  sp: 00007fff95678d10
[pid=42][err]   ip: 00007f8f6dd2d69c efl: 0000000000000246 cgf: 002b000000000033 erf: 0000000000000000
[pid=42][err]  trp: 0000000000000000 msk: 0000000000000000 cr2: 0000000000000000
[pid=42][err] [end of stack trace]
Call log:
  - <launching> /workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-edgeupdater --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,DestroyProfileOnBrowserClose,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,AvoidCorsURLLoaderRestartOnRedirect,TcpPortRandomizationWin,OptimizationHints,NetworkTimeServiceQuerying,AimEnabled,PreconnectToSearch,msForceBrowserSignIn,msEdgeUpdateLaunchServicesPreferredVersion --enable-features=CDPScreenshotNewSurface,SkipListAccountsWithoutGaiaCookies --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --disable-updater-scheduler --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --enable-unsafe-swiftshader --edge-skip-compat-layer-relaunch --disable-stack-profiler --disable-infobars --disable-sync --do-not-de-elevate --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --user-data-dir=/tmp/playwright_chromiumdev_profile-IM3djp --remote-debugging-pipe --no-startup-window
  - <launched> pid=42
  - [pid=42][err] [42:42:1205/230415.361484:FATAL:chrome/browser/process_singleton_posix.cc:297] Check failed: . socket() failed: Operation not permitted (1)
  - [pid=42][err] [1205/230415.361814:ERROR:third_party/crashpad/crashpad/util/linux/scoped_ptrace_attach.cc:27] ptrace: Operation not permitted (1)
  - [pid=42][err] Received signal 6
  - [pid=42][err] #0 0x55e8c5423b83 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x670ab82)
  - [pid=42][err] #1 0x55e8cb44cef4 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc733ef3)
  - [pid=42][err] #2 0x7f8f6dcd8d70 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x3fd6f)
  - [pid=42][err] #3 0x55e8cb4035cd (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea5cc)
  - [pid=42][err] #4 0x55e8cb40351d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea51c)
  - [pid=42][err] #5 0x55e8c4351a14 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x5638a13)
  - [pid=42][err] #6 0x55e8c434e2c9 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x56352c8)
  - [pid=42][err] #7 0x55e8cb403740 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea73f)
  - [pid=42][err] #8 0x55e8c4115a89 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x53fca88)
  - [pid=42][err] #9 0x55e8c51e0cca (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7cc9)
  - [pid=42][err] #10 0x55e8c51e1154 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c8153)
  - [pid=42][err] #11 0x55e8c51e0faf (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7fae)
  - [pid=42][err] #12 0x55e8c51e0f74 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7f73)
  - [pid=42][err] #13 0x55e8c5ee172d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c872c)
  - [pid=42][err] #14 0x55e8c5ee07c3 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c77c2)
  - [pid=42][err] #15 0x55e8c556d478 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x6854477)
  - [pid=42][err] #16 0x55e8c4ec381b (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aa81a)
  - [pid=42][err] #17 0x55e8c4ec3f44 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aaf43)
  - [pid=42][err] #18 0x7f8f6dcc2ca8 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x29ca7)
  - [pid=42][err]   r8: 00002f14000986cb  r9: 0000000000000001 r10: 00002f14000986cb r11: 0000000000000246
  - [pid=42][err]  r12: 00007fff95678e88 r13: 0000000000000006 r14: 000000000000008b r15: 00002f1400094780
  - [pid=42][err]   di: 000000000000002a  si: 000000000000002a  bp: 00007fff95678e20  bx: 000000000000002a
  - [pid=42][err]   dx: 0000000000000006  ax: 0000000000000000  cx: 00007f8f6dd2d69c  sp: 00007fff95678d10
  - [pid=42][err]   ip: 00007f8f6dd2d69c efl: 0000000000000246 cgf: 002b000000000033 erf: 0000000000000000
  - [pid=42][err]  trp: 0000000000000000 msk: 0000000000000000 cr2: 0000000000000000
  - [pid=42][err] [end of stack trace]
  - [pid=42] <gracefully close start>
  - [pid=42] <kill>
  - [pid=42] <will force kill>
  - [pid=42] <process did exit: exitCode=null, signal=SIGABRT>
  - [pid=42] starting temporary directories cleanup
  - [pid=42] finished temporary directories cleanup
  - [pid=42] <gracefully close end>

```