# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: editable-invariant-routes.spec.ts >> a real 12-crossing upload renders bounded pages, all original labels and a certificate limit at 390px in both themes
- Location: tests/e2e/editable-invariant-routes.spec.ts:92:1

# Error details

```
Error: browserType.launch: Target page, context or browser has been closed
Browser logs:

<launching> /workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-edgeupdater --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,DestroyProfileOnBrowserClose,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,AvoidCorsURLLoaderRestartOnRedirect,TcpPortRandomizationWin,OptimizationHints,NetworkTimeServiceQuerying,AimEnabled,PreconnectToSearch,msForceBrowserSignIn,msEdgeUpdateLaunchServicesPreferredVersion --enable-features=CDPScreenshotNewSurface,SkipListAccountsWithoutGaiaCookies --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --disable-updater-scheduler --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --enable-unsafe-swiftshader --edge-skip-compat-layer-relaunch --disable-stack-profiler --disable-infobars --disable-sync --do-not-de-elevate --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --user-data-dir=/tmp/playwright_chromiumdev_profile-cHyOv6 --remote-debugging-pipe --no-startup-window
<launched> pid=84
[pid=84][err] [84:84:1205/230416.913509:FATAL:chrome/browser/process_singleton_posix.cc:297] Check failed: . socket() failed: Operation not permitted (1)
[pid=84][err] [1205/230416.917481:ERROR:third_party/crashpad/crashpad/util/linux/scoped_ptrace_attach.cc:27] ptrace: Operation not permitted (1)
[pid=84][err] Received signal 6
[pid=84][err] #0 0x56424417eb83 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x670ab82)
[pid=84][err] #1 0x56424a1a7ef4 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc733ef3)
[pid=84][err] #2 0x7f6259850d70 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x3fd6f)
[pid=84][err] #3 0x56424a15e5cd (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea5cc)
[pid=84][err] #4 0x56424a15e51d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea51c)
[pid=84][err] #5 0x5642430aca14 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x5638a13)
[pid=84][err] #6 0x5642430a92c9 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x56352c8)
[pid=84][err] #7 0x56424a15e740 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea73f)
[pid=84][err] #8 0x564242e70a89 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x53fca88)
[pid=84][err] #9 0x564243f3bcca (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7cc9)
[pid=84][err] #10 0x564243f3c154 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c8153)
[pid=84][err] #11 0x564243f3bfaf (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7fae)
[pid=84][err] #12 0x564243f3bf74 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7f73)
[pid=84][err] #13 0x564244c3c72d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c872c)
[pid=84][err] #14 0x564244c3b7c3 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c77c2)
[pid=84][err] #15 0x5642442c8478 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x6854477)
[pid=84][err] #16 0x564243c1e81b (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aa81a)
[pid=84][err] #17 0x564243c1ef44 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aaf43)
[pid=84][err] #18 0x7f625983aca8 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x29ca7)
[pid=84][err]   r8: 000017f4000986cb  r9: 0000000000000001 r10: 000017f4000986cb r11: 0000000000000246
[pid=84][err]  r12: 00007ffd5cd203c8 r13: 0000000000000006 r14: 000000000000008b r15: 000017f400094780
[pid=84][err]   di: 0000000000000054  si: 0000000000000054  bp: 00007ffd5cd20360  bx: 0000000000000054
[pid=84][err]   dx: 0000000000000006  ax: 0000000000000000  cx: 00007f62598a569c  sp: 00007ffd5cd20250
[pid=84][err]   ip: 00007f62598a569c efl: 0000000000000246 cgf: 002b000000000033 erf: 0000000000000000
[pid=84][err]  trp: 0000000000000000 msk: 0000000000000000 cr2: 0000000000000000
[pid=84][err] [end of stack trace]
Call log:
  - <launching> /workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-edgeupdater --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,DestroyProfileOnBrowserClose,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,AvoidCorsURLLoaderRestartOnRedirect,TcpPortRandomizationWin,OptimizationHints,NetworkTimeServiceQuerying,AimEnabled,PreconnectToSearch,msForceBrowserSignIn,msEdgeUpdateLaunchServicesPreferredVersion --enable-features=CDPScreenshotNewSurface,SkipListAccountsWithoutGaiaCookies --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --disable-updater-scheduler --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --enable-unsafe-swiftshader --edge-skip-compat-layer-relaunch --disable-stack-profiler --disable-infobars --disable-sync --do-not-de-elevate --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --user-data-dir=/tmp/playwright_chromiumdev_profile-cHyOv6 --remote-debugging-pipe --no-startup-window
  - <launched> pid=84
  - [pid=84][err] [84:84:1205/230416.913509:FATAL:chrome/browser/process_singleton_posix.cc:297] Check failed: . socket() failed: Operation not permitted (1)
  - [pid=84][err] [1205/230416.917481:ERROR:third_party/crashpad/crashpad/util/linux/scoped_ptrace_attach.cc:27] ptrace: Operation not permitted (1)
  - [pid=84][err] Received signal 6
  - [pid=84][err] #0 0x56424417eb83 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x670ab82)
  - [pid=84][err] #1 0x56424a1a7ef4 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc733ef3)
  - [pid=84][err] #2 0x7f6259850d70 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x3fd6f)
  - [pid=84][err] #3 0x56424a15e5cd (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea5cc)
  - [pid=84][err] #4 0x56424a15e51d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea51c)
  - [pid=84][err] #5 0x5642430aca14 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x5638a13)
  - [pid=84][err] #6 0x5642430a92c9 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x56352c8)
  - [pid=84][err] #7 0x56424a15e740 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea73f)
  - [pid=84][err] #8 0x564242e70a89 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x53fca88)
  - [pid=84][err] #9 0x564243f3bcca (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7cc9)
  - [pid=84][err] #10 0x564243f3c154 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c8153)
  - [pid=84][err] #11 0x564243f3bfaf (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7fae)
  - [pid=84][err] #12 0x564243f3bf74 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7f73)
  - [pid=84][err] #13 0x564244c3c72d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c872c)
  - [pid=84][err] #14 0x564244c3b7c3 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c77c2)
  - [pid=84][err] #15 0x5642442c8478 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x6854477)
  - [pid=84][err] #16 0x564243c1e81b (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aa81a)
  - [pid=84][err] #17 0x564243c1ef44 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aaf43)
  - [pid=84][err] #18 0x7f625983aca8 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x29ca7)
  - [pid=84][err]   r8: 000017f4000986cb  r9: 0000000000000001 r10: 000017f4000986cb r11: 0000000000000246
  - [pid=84][err]  r12: 00007ffd5cd203c8 r13: 0000000000000006 r14: 000000000000008b r15: 000017f400094780
  - [pid=84][err]   di: 0000000000000054  si: 0000000000000054  bp: 00007ffd5cd20360  bx: 0000000000000054
  - [pid=84][err]   dx: 0000000000000006  ax: 0000000000000000  cx: 00007f62598a569c  sp: 00007ffd5cd20250
  - [pid=84][err]   ip: 00007f62598a569c efl: 0000000000000246 cgf: 002b000000000033 erf: 0000000000000000
  - [pid=84][err]  trp: 0000000000000000 msk: 0000000000000000 cr2: 0000000000000000
  - [pid=84][err] [end of stack trace]
  - [pid=84] <gracefully close start>
  - [pid=84] <kill>
  - [pid=84] <will force kill>
  - [pid=84] <process did exit: exitCode=null, signal=SIGABRT>
  - [pid=84] starting temporary directories cleanup
  - [pid=84] finished temporary directories cleanup
  - [pid=84] <gracefully close end>

```