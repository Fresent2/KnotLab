import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowUp, BookOpen, ChevronDown, List, Network, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { useNarrowScreen } from '../use-narrow-screen';
import { ReadingDisclosureProvider } from './ReadingDetails';
import './knowledge-reader.css';

export { getReadingScroll, getReadingScrollTarget, scrollReadingTo } from './reading-scroll';

export type KnowledgeView = 'course' | 'index' | 'sources';
type Props = {
  active: boolean;
  view: KnowledgeView;
  onView: (view: KnowledgeView) => void;
  objectLabel: string;
  onObject: () => void;
  onWorkbench: () => void;
  documentKey: string;
  navigation: { version: number; restore: boolean };
  children: ReactNode;
};

const NavigationHost = createContext<HTMLDivElement | null | undefined>(undefined);

/** Move existing course/search navigation into the reader's single directory. */
export function ReaderNavigation({ children }: { children: ReactNode }) {
  const host = useContext(NavigationHost);
  if (host === undefined) return <>{children}</>;
  return host ? createPortal(children, host) : null;
}

type Section = { element: HTMLElement; title: string; key: string };
const headings = '[data-reader-heading], .node-detail > h2, .course-heading h2, .reading-header h2, .teaching-section > h4, .node-detail > h4, .reading-section-title h3, .course-literature > h3, .course-pitfall > h3';
const viewLabels: Record<KnowledgeView, string> = { course: '入门课程', index: '查定理', sources: '文献索引' };

/** Fixed navigation around one native, keyboard-accessible reading viewport. */
export function KnowledgeReader({ active, view, onView, objectLabel, onObject, onWorkbench, documentKey, navigation, children }: Props) {
  const narrow = useNarrowScreen();
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [tocOpen, setTocOpen] = useState(false);
  const [sections, setSections] = useState<Section[]>([]);
  const [activeSection, setActiveSection] = useState('');
  const [progress, setProgress] = useState(0);
  const [atTop, setAtTop] = useState(true);
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const directory = useRef<HTMLElement>(null);
  const directoryToggle = useRef<HTMLButtonElement>(null);
  const directoryClose = useRef<HTMLButtonElement>(null);
  const tocToggle = useRef<HTMLButtonElement>(null);
  const toc = useRef<HTMLElement>(null);
  const places = useRef(new Map<string, number>());
  const directoryPlaces = useRef(new Map<KnowledgeView, number>());
  const current = useRef({ key: documentKey, active: false, version: -1 });
  const restoring = useRef(false);
  const restoringDirectory = useRef(false);
  const cancelRestoration = useRef<(() => void) | undefined>(undefined);
  const sectionsRef = useRef<Section[]>([]);
  const directoryOpen = narrow ? mobileOpen : desktopOpen;

  const updatePosition = useCallback(() => {
    const pane = viewport.current;
    if (!pane || !current.current.active) return;
    const range = Math.max(0, pane.scrollHeight - pane.clientHeight);
    setProgress(range > 1 ? Math.min(100, Math.round(pane.scrollTop / range * 100)) : 100);
    setAtTop(pane.scrollTop < 3);
    const top = pane.getBoundingClientRect().top + 60;
    let section = sectionsRef.current[0];
    for (const candidate of sectionsRef.current) {
      if (candidate.element.getBoundingClientRect().top <= top) section = candidate;
      else break;
    }
    setActiveSection(section?.key ?? '');
  }, []);

  const rememberPosition = useCallback(() => {
    updatePosition();
    if (viewport.current && current.current.active && !restoring.current) {
      places.current.set(current.current.key, viewport.current.scrollTop);
    }
  }, [updatePosition]);

  useLayoutEffect(() => {
    const pane = viewport.current;
    const body = content.current;
    if (!pane || !body) return;
    const previous = current.current;
    const changed = previous.key !== documentKey || previous.version !== navigation.version;
    current.current = { key: documentKey, active, version: navigation.version };
    if (!active) return;
    if (!changed && previous.active) { updatePosition(); return; }

    const remembered = places.current.get(documentKey);
    const restore = (navigation.restore || !previous.active) && remembered !== undefined;
    const target = restore ? remembered : 0;
    restoring.current = true;
    let stopped = false;
    let raf = 0;
    let observer: ResizeObserver | undefined;
    let mutation: MutationObserver | undefined;
    const stop = (remember: boolean) => {
      if (stopped) return;
      stopped = true;
      restoring.current = false;
      cancelAnimationFrame(raf);
      observer?.disconnect();
      mutation?.disconnect();
      pane.removeEventListener('wheel', intent);
      pane.removeEventListener('touchstart', intent);
      pane.removeEventListener('pointerdown', intent);
      pane.removeEventListener('keydown', keyIntent);
      if (remember && current.current.key === documentKey && current.current.active) {
        places.current.set(documentKey, pane.scrollTop);
      }
      updatePosition();
    };
    const intent = () => stop(true);
    const keyIntent = (event: KeyboardEvent) => {
      if (!['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) stop(true);
    };
    const attempt = () => {
      if (stopped) return;
      const limit = Math.max(0, pane.scrollHeight - pane.clientHeight);
      pane.scrollTo({ top: Math.min(target, limit), behavior: 'instant' });
      updatePosition();
      // Async integer results and reopened Lean excerpts can grow content above
      // the remembered position. Wait for those current results before settling.
      const pending = body.querySelector('[data-reader-pending="true"]');
      if (!restore || !pending && limit + 2 >= target) stop(true);
    };
    const cancel = () => stop(true);
    cancelRestoration.current = cancel;
    if (restore) {
      pane.addEventListener('wheel', intent, { passive: true });
      pane.addEventListener('touchstart', intent, { passive: true });
      pane.addEventListener('pointerdown', intent, { passive: true });
      pane.addEventListener('keydown', keyIntent);
      observer = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(attempt); });
      observer.observe(body);
      observer.observe(pane);
      mutation = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(attempt); });
      mutation.observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-reader-pending', 'open'] });
      // Keep the requested position while lazy content arrives. A user action
      // cancels restoration immediately; no wheel or key event is intercepted.
    }
    attempt();
    return () => {
      // A new document can already have clamped scrollTop during the commit.
      // Preserve the last real reading position instead of recording that clamp.
      stop(false);
      if (cancelRestoration.current === cancel) cancelRestoration.current = undefined;
    };
  }, [active, documentKey, navigation.version, navigation.restore, updatePosition]);

  useLayoutEffect(() => {
    if (!host || !active || !directoryOpen) return;
    const target = directoryPlaces.current.get(view) ?? 0;
    let stopped = false;
    let frame = 0;
    restoringDirectory.current = true;
    const stop = (remember: boolean) => {
      if (stopped) return;
      stopped = true;
      restoringDirectory.current = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      mutation.disconnect();
      host.removeEventListener('wheel', intent);
      host.removeEventListener('touchstart', intent);
      host.removeEventListener('pointerdown', intent);
      host.removeEventListener('keydown', intent);
      if (remember) directoryPlaces.current.set(view, host.scrollTop);
    };
    const intent = () => stop(true);
    const attempt = () => {
      if (stopped) return;
      host.scrollTo({ top: target, behavior: 'instant' });
      if (host.scrollHeight - host.clientHeight + 2 >= target) stop(true);
    };
    const schedule = () => {
      if (stopped) return;
      for (const child of host.children) resize.observe(child);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(attempt);
    };
    const resize = new ResizeObserver(schedule);
    const mutation = new MutationObserver(schedule);
    resize.observe(host);
    for (const child of host.children) resize.observe(child);
    mutation.observe(host, { childList: true, subtree: true });
    host.addEventListener('wheel', intent, { passive: true });
    host.addEventListener('touchstart', intent, { passive: true });
    host.addEventListener('pointerdown', intent, { passive: true });
    host.addEventListener('keydown', intent);
    attempt();
    return () => stop(false);
  }, [host, active, directoryOpen, view]);

  useEffect(() => {
    if (!active) return;
    const body = content.current;
    if (!body) return;
    let frame = 0;
    const scan = () => {
      const candidates = Array.from(body.querySelectorAll<HTMLElement>(headings))
        .filter(element => element.getClientRects().length > 0);
      const next = candidates.map((element, index) => ({
        element, key: `${documentKey}-${index}`,
        title: element.textContent?.replace(/\s+/g, ' ').trim() ?? '',
      })).filter(item => item.title);
      sectionsRef.current = next;
      setSections(previous => previous.length === next.length && previous.every((item, index) =>
        item.element === next[index].element && item.title === next[index].title && item.key === next[index].key) ? previous : next);
      updatePosition();
    };
    const observer = new MutationObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(scan); });
    observer.observe(body, { childList: true, subtree: true });
    const resize = new ResizeObserver(updatePosition);
    resize.observe(body);
    scan();
    return () => { observer.disconnect(); resize.disconnect(); cancelAnimationFrame(frame); };
  }, [active, documentKey, updatePosition]);

  useEffect(() => {
    setTocOpen(false);
  }, [active, view, documentKey, navigation.version]);

  useEffect(() => { setMobileOpen(false); }, [active, narrow]);

  function focusDocument() {
    requestAnimationFrame(() => {
      const target = content.current?.querySelector<HTMLElement>('.node-detail, .course-heading h2, .reading-header h2') ?? viewport.current;
      if (!target) return;
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    });
  }

  function directorySelection(event: MouseEvent<HTMLElement>) {
    if (!narrow || !mobileOpen || !host || !(event.target instanceof Element)) return;
    if (event.target.closest('[data-reader-navigation]') !== host) return;
    // Portal events follow React ancestry, so capture at the common reader
    // section rather than the DOM-only sidebar ancestor. The direct-child
    // selector excludes the empty-results "clear filters" button.
    const button = event.target.closest<HTMLButtonElement>('.node-index > button, .course-chapters > button, .course-outline > button');
    if (!button || button.disabled) return;
    setMobileOpen(false);
    focusDocument();
  }

  function directorySearchSelection(event: ReactKeyboardEvent<HTMLElement>) {
    if (!narrow || !mobileOpen || !host || event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    if (!(event.target instanceof HTMLInputElement) || event.target.getAttribute('aria-label') !== '搜索知识条目') return;
    if (event.target.closest('[data-reader-navigation]') !== host) return;
    if (!host.querySelector('.node-index > button:not(:disabled)')) return;
    // WorkbenchSearch performs the selection in its own Enter handler. Leave
    // ordinary typing, composing, filters, and empty searches in the directory.
    setMobileOpen(false);
    focusDocument();
  }

  function chooseView(next: KnowledgeView) {
    onView(next);
    if (narrow) {
      setMobileOpen(false);
      focusDocument();
    }
  }

  function closeDirectory() {
    if (narrow) setMobileOpen(false); else setDesktopOpen(false);
    requestAnimationFrame(() => directoryToggle.current?.focus({ preventScroll: true }));
  }

  function toggleDirectory() {
    if (directoryOpen) { closeDirectory(); return; }
    if (narrow) setMobileOpen(true); else setDesktopOpen(true);
    if (narrow) requestAnimationFrame(() => directoryClose.current?.focus({ preventScroll: true }));
  }

  useEffect(() => {
    if (!active || (!tocOpen && !(narrow && mobileOpen))) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      if (tocOpen) {
        setTocOpen(false);
        requestAnimationFrame(() => tocToggle.current?.focus({ preventScroll: true }));
      } else {
        setMobileOpen(false);
        requestAnimationFrame(() => directoryToggle.current?.focus({ preventScroll: true }));
      }
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [active, tocOpen, narrow, mobileOpen]);

  useEffect(() => {
    if (!tocOpen) return;
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!toc.current?.contains(target) && !tocToggle.current?.contains(target)) setTocOpen(false);
    };
    window.addEventListener('pointerdown', outside);
    return () => window.removeEventListener('pointerdown', outside);
  }, [tocOpen]);

  function jump(section: Section) {
    cancelRestoration.current?.();
    setTocOpen(false);
    const pane = viewport.current;
    if (!pane || !section.element.isConnected) return;
    section.element.tabIndex = -1;
    section.element.focus({ preventScroll: true });
    pane.scrollTo({ top: Math.max(0, pane.scrollTop + section.element.getBoundingClientRect().top - pane.getBoundingClientRect().top - 24), behavior: 'instant' });
  }

  function top() {
    cancelRestoration.current?.();
    viewport.current?.scrollTo({ top: 0, behavior: 'instant' });
    viewport.current?.focus({ preventScroll: true });
  }

  return <ReadingDisclosureProvider documentKey={documentKey}><NavigationHost.Provider value={host}>
    <section className={`knowledge-reader ${directoryOpen ? 'directory-open' : 'directory-closed'}`} hidden={!active} aria-label="知识阅读工作区" data-view={view}
      onClickCapture={directorySelection} onKeyDownCapture={directorySearchSelection}>
      {narrow && directoryOpen && <button type="button" className="reader-directory-backdrop" aria-label="关闭目录遮罩" tabIndex={-1} onClick={closeDirectory} />}
      <aside ref={directory} id="knowledge-reader-directory" className="reader-sidebar" aria-label="知识目录" hidden={!directoryOpen}>
        <div className="reader-sidebar-heading"><div><small>KNOTLAB</small><h2>知识目录</h2></div>
          {narrow && <button ref={directoryClose} className="icon-button" aria-label="收起知识目录" onClick={closeDirectory}><PanelLeftClose size={18} /></button>}</div>
        <nav className="knowledge-switch reader-view-switch" aria-label="知识图谱视图">
          <button aria-pressed={view === 'course'} onClick={() => chooseView('course')}><BookOpen size={17} /> 入门课程</button>
          <button aria-pressed={view === 'index'} onClick={() => chooseView('index')}><Network size={17} /> 查定理</button>
          <button aria-pressed={view === 'sources'} onClick={() => chooseView('sources')}><BookOpen size={17} /> 文献索引</button>
        </nav>
        <div ref={setHost} className="reader-navigation-slot" data-reader-navigation onScroll={() => {
          if (host && active && directoryOpen && !restoringDirectory.current) directoryPlaces.current.set(view, host.scrollTop);
        }} />
        <div className="reader-sidebar-note">选择一节课程或一个条目，继续阅读。</div>
      </aside>

      <div className="reader-main" inert={narrow && directoryOpen ? true : undefined}>
        <header className="reader-toolbar">
          <div className="reader-toolbar-title"><button ref={directoryToggle} className="icon-button reader-directory-toggle"
            aria-label={directoryOpen ? '收起知识目录' : '展开知识目录'} aria-controls="knowledge-reader-directory" aria-expanded={directoryOpen} onClick={toggleDirectory}>
            {directoryOpen ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}</button>
            <div><span>知识阅读</span><strong>{viewLabels[view]}</strong></div></div>
          <div className="reader-toolbar-actions">
            <button className="reader-object" aria-label="展开纽结库" onClick={onObject}><span>当前结</span><strong>{objectLabel}</strong><ChevronDown size={14} /></button>
            <button className="reader-workbench" aria-label="返回工作台" onClick={onWorkbench}><ArrowLeft size={15} /><span>工作台</span></button>
            <button ref={tocToggle} className="reader-toc-toggle" aria-label="本页目录" aria-expanded={tocOpen} disabled={!sections.length} onClick={() => setTocOpen(open => !open)}><List size={17} /><span>本页目录</span></button>
          </div>
          {tocOpen && <nav ref={toc} className="reader-toc" aria-label="本页章节">
            <div><strong>本页目录</strong><button className="icon-button" aria-label="关闭本页目录" onClick={() => { setTocOpen(false); tocToggle.current?.focus(); }}><X size={16} /></button></div>
            {sections.map(section => <button key={section.key} aria-current={activeSection === section.key ? 'location' : undefined} onClick={() => jump(section)}>{section.title}</button>)}
          </nav>}
        </header>
        <div ref={viewport} className="reader-scroll" role="region" aria-label="知识正文" data-testid="knowledge-reader" data-reader-scroll tabIndex={0} onScroll={rememberPosition}>
          <div ref={content} className="reader-document">{children}</div>
        </div>
        <footer className="reader-footer">
          <div className="reader-progress-track" role="progressbar" aria-label="正文滚动位置" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
            <span style={{ width: `${progress}%` }} /></div>
          <span className="reader-position">正文位置 {progress}%</span>
          <button className="text-button" onClick={top} disabled={atTop}><ArrowUp size={13} /> 返回顶部</button>
        </footer>
      </div>
    </section>
  </NavigationHost.Provider></ReadingDisclosureProvider>;
}
