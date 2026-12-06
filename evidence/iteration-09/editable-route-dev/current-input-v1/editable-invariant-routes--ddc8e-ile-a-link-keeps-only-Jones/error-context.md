# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: editable-invariant-routes.spec.ts >> current zero-crossing and one-crossing diagrams expose their actual empty minors, while a link keeps only Jones
- Location: tests/e2e/editable-invariant-routes.spec.ts:67:1

# Error details

```
Error: browserType.launch: Target page, context or browser has been closed
Browser logs:

<launching> /workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-edgeupdater --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,DestroyProfileOnBrowserClose,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,AvoidCorsURLLoaderRestartOnRedirect,TcpPortRandomizationWin,OptimizationHints,NetworkTimeServiceQuerying,AimEnabled,PreconnectToSearch,msForceBrowserSignIn,msEdgeUpdateLaunchServicesPreferredVersion --enable-features=CDPScreenshotNewSurface,SkipListAccountsWithoutGaiaCookies --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --disable-updater-scheduler --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --enable-unsafe-swiftshader --edge-skip-compat-layer-relaunch --disable-stack-profiler --disable-infobars --disable-sync --do-not-de-elevate --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --user-data-dir=/tmp/playwright_chromiumdev_profile-3nUovm --remote-debugging-pipe --no-startup-window
<launched> pid=63
[pid=63][err] [63:63:1205/230416.087164:FATAL:chrome/browser/process_singleton_posix.cc:297] Check failed: . socket() failed: Operation not permitted (1)
[pid=63][err] [1205/230416.087966:ERROR:third_party/crashpad/crashpad/util/linux/scoped_ptrace_attach.cc:27] ptrace: Operation not permitted (1)
[pid=63][err] Received signal 6
[pid=63][err] #0 0x55a17797ab83 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x670ab82)
[pid=63][err] #1 0x55a17d9a3ef4 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc733ef3)
[pid=63][err] #2 0x7f561f848d70 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x3fd6f)
[pid=63][err] #3 0x55a17d95a5cd (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea5cc)
[pid=63][err] #4 0x55a17d95a51d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea51c)
[pid=63][err] #5 0x55a1768a8a14 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x5638a13)
[pid=63][err] #6 0x55a1768a52c9 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x56352c8)
[pid=63][err] #7 0x55a17d95a740 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea73f)
[pid=63][err] #8 0x55a17666ca89 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x53fca88)
[pid=63][err] #9 0x55a177737cca (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7cc9)
[pid=63][err] #10 0x55a177738154 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c8153)
[pid=63][err] #11 0x55a177737faf (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7fae)
[pid=63][err] #12 0x55a177737f74 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7f73)
[pid=63][err] #13 0x55a17843872d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c872c)
[pid=63][err] #14 0x55a1784377c3 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c77c2)
[pid=63][err] #15 0x55a177ac4478 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x6854477)
[pid=63][err] #16 0x55a17741a81b (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aa81a)
[pid=63][err] #17 0x55a17741af44 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aaf43)
[pid=63][err] #18 0x7f561f832ca8 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x29ca7)
[pid=63][err]   r8: 000015d4000986cb  r9: 0000000000000001 r10: 000015d4000986cb r11: 0000000000000246
[pid=63][err]  r12: 00007ffdba16ede8 r13: 0000000000000006 r14: 000000000000008b r15: 000015d400094780
[pid=63][err]   di: 000000000000003f  si: 000000000000003f  bp: 00007ffdba16ed80  bx: 000000000000003f
[pid=63][err]   dx: 0000000000000006  ax: 0000000000000000  cx: 00007f561f89d69c  sp: 00007ffdba16ec70
[pid=63][err]   ip: 00007f561f89d69c efl: 0000000000000246 cgf: 002b000000000033 erf: 0000000000000000
[pid=63][err]  trp: 0000000000000000 msk: 0000000000000000 cr2: 0000000000000000
[pid=63][err] [end of stack trace]
Call log:
  - <launching> /workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-edgeupdater --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,DestroyProfileOnBrowserClose,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,AvoidCorsURLLoaderRestartOnRedirect,TcpPortRandomizationWin,OptimizationHints,NetworkTimeServiceQuerying,AimEnabled,PreconnectToSearch,msForceBrowserSignIn,msEdgeUpdateLaunchServicesPreferredVersion --enable-features=CDPScreenshotNewSurface,SkipListAccountsWithoutGaiaCookies --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --disable-updater-scheduler --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --enable-unsafe-swiftshader --edge-skip-compat-layer-relaunch --disable-stack-profiler --disable-infobars --disable-sync --do-not-de-elevate --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --user-data-dir=/tmp/playwright_chromiumdev_profile-3nUovm --remote-debugging-pipe --no-startup-window
  - <launched> pid=63
  - [pid=63][err] [63:63:1205/230416.087164:FATAL:chrome/browser/process_singleton_posix.cc:297] Check failed: . socket() failed: Operation not permitted (1)
  - [pid=63][err] [1205/230416.087966:ERROR:third_party/crashpad/crashpad/util/linux/scoped_ptrace_attach.cc:27] ptrace: Operation not permitted (1)
  - [pid=63][err] Received signal 6
  - [pid=63][err] #0 0x55a17797ab83 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x670ab82)
  - [pid=63][err] #1 0x55a17d9a3ef4 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc733ef3)
  - [pid=63][err] #2 0x7f561f848d70 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x3fd6f)
  - [pid=63][err] #3 0x55a17d95a5cd (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea5cc)
  - [pid=63][err] #4 0x55a17d95a51d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea51c)
  - [pid=63][err] #5 0x55a1768a8a14 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x5638a13)
  - [pid=63][err] #6 0x55a1768a52c9 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x56352c8)
  - [pid=63][err] #7 0x55a17d95a740 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea73f)
  - [pid=63][err] #8 0x55a17666ca89 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x53fca88)
  - [pid=63][err] #9 0x55a177737cca (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7cc9)
  - [pid=63][err] #10 0x55a177738154 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c8153)
  - [pid=63][err] #11 0x55a177737faf (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7fae)
  - [pid=63][err] #12 0x55a177737f74 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7f73)
  - [pid=63][err] #13 0x55a17843872d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c872c)
  - [pid=63][err] #14 0x55a1784377c3 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c77c2)
  - [pid=63][err] #15 0x55a177ac4478 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x6854477)
  - [pid=63][err] #16 0x55a17741a81b (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aa81a)
  - [pid=63][err] #17 0x55a17741af44 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aaf43)
  - [pid=63][err] #18 0x7f561f832ca8 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x29ca7)
  - [pid=63][err]   r8: 000015d4000986cb  r9: 0000000000000001 r10: 000015d4000986cb r11: 0000000000000246
  - [pid=63][err]  r12: 00007ffdba16ede8 r13: 0000000000000006 r14: 000000000000008b r15: 000015d400094780
  - [pid=63][err]   di: 000000000000003f  si: 000000000000003f  bp: 00007ffdba16ed80  bx: 000000000000003f
  - [pid=63][err]   dx: 0000000000000006  ax: 0000000000000000  cx: 00007f561f89d69c  sp: 00007ffdba16ec70
  - [pid=63][err]   ip: 00007f561f89d69c efl: 0000000000000246 cgf: 002b000000000033 erf: 0000000000000000
  - [pid=63][err]  trp: 0000000000000000 msk: 0000000000000000 cr2: 0000000000000000
  - [pid=63][err] [end of stack trace]
  - [pid=63] <gracefully close start>
  - [pid=63] <kill>
  - [pid=63] <will force kill>
  - [pid=63] <process did exit: exitCode=null, signal=SIGABRT>
  - [pid=63] starting temporary directories cleanup
  - [pid=63] finished temporary directories cleanup
  - [pid=63] <gracefully close end>

```