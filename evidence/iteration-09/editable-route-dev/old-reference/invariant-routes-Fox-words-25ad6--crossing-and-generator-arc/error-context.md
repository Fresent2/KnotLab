# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: invariant-routes.spec.ts >> Fox words, negative prefixes and matrix/minor cells locate the same actual crossing and generator arc
- Location: tests/e2e/invariant-routes.spec.ts:25:1

# Error details

```
Error: browserType.launch: Target page, context or browser has been closed
Browser logs:

<launching> /workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-edgeupdater --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,DestroyProfileOnBrowserClose,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,AvoidCorsURLLoaderRestartOnRedirect,TcpPortRandomizationWin,OptimizationHints,NetworkTimeServiceQuerying,AimEnabled,PreconnectToSearch,msForceBrowserSignIn,msEdgeUpdateLaunchServicesPreferredVersion --enable-features=CDPScreenshotNewSurface,SkipListAccountsWithoutGaiaCookies --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --disable-updater-scheduler --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --enable-unsafe-swiftshader --edge-skip-compat-layer-relaunch --disable-stack-profiler --disable-infobars --disable-sync --do-not-de-elevate --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --user-data-dir=/tmp/playwright_chromiumdev_profile-6ncdza --remote-debugging-pipe --no-startup-window
<launched> pid=63
[pid=63][err] [63:63:1205/230306.690962:FATAL:chrome/browser/process_singleton_posix.cc:297] Check failed: . socket() failed: Operation not permitted (1)
[pid=63][err] [1205/230306.692153:ERROR:third_party/crashpad/crashpad/util/linux/scoped_ptrace_attach.cc:27] ptrace: Operation not permitted (1)
[pid=63][err] Received signal 6
[pid=63][err] #0 0x556f1d24eb83 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x670ab82)
[pid=63][err] #1 0x556f23277ef4 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc733ef3)
[pid=63][err] #2 0x7fdbb0863d70 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x3fd6f)
[pid=63][err] #3 0x556f2322e5cd (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea5cc)
[pid=63][err] #4 0x556f2322e51d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea51c)
[pid=63][err] #5 0x556f1c17ca14 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x5638a13)
[pid=63][err] #6 0x556f1c1792c9 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x56352c8)
[pid=63][err] #7 0x556f2322e740 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea73f)
[pid=63][err] #8 0x556f1bf40a89 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x53fca88)
[pid=63][err] #9 0x556f1d00bcca (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7cc9)
[pid=63][err] #10 0x556f1d00c154 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c8153)
[pid=63][err] #11 0x556f1d00bfaf (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7fae)
[pid=63][err] #12 0x556f1d00bf74 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7f73)
[pid=63][err] #13 0x556f1dd0c72d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c872c)
[pid=63][err] #14 0x556f1dd0b7c3 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c77c2)
[pid=63][err] #15 0x556f1d398478 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x6854477)
[pid=63][err] #16 0x556f1ccee81b (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aa81a)
[pid=63][err] #17 0x556f1cceef44 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aaf43)
[pid=63][err] #18 0x7fdbb084dca8 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x29ca7)
[pid=63][err]   r8: 000017b4000986cb  r9: 0000000000000001 r10: 000017b4000986cb r11: 0000000000000246
[pid=63][err]  r12: 00007ffec41f8608 r13: 0000000000000006 r14: 000000000000008b r15: 000017b400094780
[pid=63][err]   di: 000000000000003f  si: 000000000000003f  bp: 00007ffec41f85a0  bx: 000000000000003f
[pid=63][err]   dx: 0000000000000006  ax: 0000000000000000  cx: 00007fdbb08b869c  sp: 00007ffec41f8490
[pid=63][err]   ip: 00007fdbb08b869c efl: 0000000000000246 cgf: 002b000000000033 erf: 0000000000000000
[pid=63][err]  trp: 0000000000000000 msk: 0000000000000000 cr2: 0000000000000000
[pid=63][err] [end of stack trace]
Call log:
  - <launching> /workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-edgeupdater --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,DestroyProfileOnBrowserClose,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,AvoidCorsURLLoaderRestartOnRedirect,TcpPortRandomizationWin,OptimizationHints,NetworkTimeServiceQuerying,AimEnabled,PreconnectToSearch,msForceBrowserSignIn,msEdgeUpdateLaunchServicesPreferredVersion --enable-features=CDPScreenshotNewSurface,SkipListAccountsWithoutGaiaCookies --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --disable-updater-scheduler --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --enable-unsafe-swiftshader --edge-skip-compat-layer-relaunch --disable-stack-profiler --disable-infobars --disable-sync --do-not-de-elevate --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --user-data-dir=/tmp/playwright_chromiumdev_profile-6ncdza --remote-debugging-pipe --no-startup-window
  - <launched> pid=63
  - [pid=63][err] [63:63:1205/230306.690962:FATAL:chrome/browser/process_singleton_posix.cc:297] Check failed: . socket() failed: Operation not permitted (1)
  - [pid=63][err] [1205/230306.692153:ERROR:third_party/crashpad/crashpad/util/linux/scoped_ptrace_attach.cc:27] ptrace: Operation not permitted (1)
  - [pid=63][err] Received signal 6
  - [pid=63][err] #0 0x556f1d24eb83 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x670ab82)
  - [pid=63][err] #1 0x556f23277ef4 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc733ef3)
  - [pid=63][err] #2 0x7fdbb0863d70 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x3fd6f)
  - [pid=63][err] #3 0x556f2322e5cd (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea5cc)
  - [pid=63][err] #4 0x556f2322e51d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea51c)
  - [pid=63][err] #5 0x556f1c17ca14 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x5638a13)
  - [pid=63][err] #6 0x556f1c1792c9 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x56352c8)
  - [pid=63][err] #7 0x556f2322e740 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0xc6ea73f)
  - [pid=63][err] #8 0x556f1bf40a89 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x53fca88)
  - [pid=63][err] #9 0x556f1d00bcca (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7cc9)
  - [pid=63][err] #10 0x556f1d00c154 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c8153)
  - [pid=63][err] #11 0x556f1d00bfaf (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7fae)
  - [pid=63][err] #12 0x556f1d00bf74 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x64c7f73)
  - [pid=63][err] #13 0x556f1dd0c72d (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c872c)
  - [pid=63][err] #14 0x556f1dd0b7c3 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x71c77c2)
  - [pid=63][err] #15 0x556f1d398478 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x6854477)
  - [pid=63][err] #16 0x556f1ccee81b (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aa81a)
  - [pid=63][err] #17 0x556f1cceef44 (/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-linux64/chrome+0x61aaf43)
  - [pid=63][err] #18 0x7fdbb084dca8 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x29ca7)
  - [pid=63][err]   r8: 000017b4000986cb  r9: 0000000000000001 r10: 000017b4000986cb r11: 0000000000000246
  - [pid=63][err]  r12: 00007ffec41f8608 r13: 0000000000000006 r14: 000000000000008b r15: 000017b400094780
  - [pid=63][err]   di: 000000000000003f  si: 000000000000003f  bp: 00007ffec41f85a0  bx: 000000000000003f
  - [pid=63][err]   dx: 0000000000000006  ax: 0000000000000000  cx: 00007fdbb08b869c  sp: 00007ffec41f8490
  - [pid=63][err]   ip: 00007fdbb08b869c efl: 0000000000000246 cgf: 002b000000000033 erf: 0000000000000000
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