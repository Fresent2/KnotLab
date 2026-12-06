import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type FormEvent } from 'react';
import { Activity, BookOpen, Box, ChevronDown, CircleDot, Download, FlaskConical, Focus, History, Moon, Network,
  Orbit, PanelLeftClose, PanelLeftOpen, PanelRightOpen, Plus, Redo2, Settings2, ShieldCheck, Sun, Undo2, Upload,
  Workflow, X, type LucideIcon } from 'lucide-react';
import library from '../../../data/knots/library.json';
import { canInsertR2, CERTIFICATE_LIMIT, inversePairOffsets, makeCertificate, type MoveKind, type R2Certificate } from '../../../packages/certificate-engine/r2';
import { embedBraid, localWindow, SAMPLING_OPTIONS } from '../../../packages/geometry-engine/embedding';
import { matchBraidProjection, PROJECTION_LABELS, projectGeometry, type Projection, type ProjectionKind } from '../../../packages/geometry-engine/projection';
import { prepareRiiDeformation, type RiiDeformation } from '../../../packages/geometry-engine/rii';
import { isRecord, mirrorBraid, parseBraid, torusBraid, type Braid } from '../../../packages/knot-model/braid';
import { auditFor, experiments, initialLookup, knowledgeHref, lookupKnowledge, readKnowledgeHref, type Experiment,
  type KnowledgeLookup, type KnowledgeSection } from '../../../packages/knowledge-engine/knowledge';
import { searchItems } from '../../../packages/knowledge-engine/search';
import { courseHref, derivationLessons, readCourseHref, type SurgeryExperiment } from '../../../packages/knowledge-engine/curriculum';
import { AlgebraLab, type PolynomialMode } from './components/AlgebraLab';
import { startLayer, type AlexanderProgress } from './components/AlexanderLab';
import { BracketDerivation, initialDerivation, visibleSmoothingIndex, type DerivationProgress } from './components/BracketDerivation';
import { CertificateReceipt } from './components/CertificateReceipt';
import { CourseLab, type CourseMode } from './components/CourseLab';
import { DiagramView, SmoothingStateView } from './components/DiagramView';
import { DEFAULT_VIEW, type ViewSettings } from './view-settings';
import { Inspector } from './components/Inspector';
import { KnowledgeLab } from './components/KnowledgeLab';
import { RiiCertificatePanel } from './components/RiiCertificatePanel';
import { RiiPlayback } from './components/RiiPlayback';
import { WorkbenchSearch } from './components/WorkbenchSearch';
import { SourceCatalog, type SourceFilter } from './components/SourceCatalog';
import { KnowledgeReader, type KnowledgeView } from './components/KnowledgeReader';
import { SurgeryWorkspace, readSurgeryHref, surgeryHref } from './components/SurgeryLab';
import { readLearningRecord } from './components/CourseLecture';
import { ProofReturnLink } from './components/ProofReturnLink';
import { readTheoremHref } from '../../../packages/knowledge-engine/theorems';
import { readHistoryHref } from '../../../packages/knowledge-engine/knot-history';
import './components/reading.css';
import './components/reader-integration.css';
import { useCalculation } from './use-calculation';
import { useCertificateVerification, type Evidence } from './use-certificate-verification';
import { useRiiPlayback } from './use-rii-playback';
import { useNarrowScreen } from './use-narrow-screen';
import { createInvariantDrawingInput, type InvariantDrawingInput } from './components/drawing-invariant-input';
import type { KnotDrawing } from '../../../packages/geometry-engine/drawing';

type Preset = typeof library[number];
type Tab = 'geometry' | 'algebra' | 'knowledge' | 'surgery' | 'drawing' | 'spatial' | 'proofs' | 'academy' | 'invariants' | 'history';
type ReadingOrigin = { tab: Exclude<Tab, 'knowledge'>; scroll: number };
type Journal = 'history' | 'calculation' | 'certificate';
interface RiiMove {
  certificate: R2Certificate;
  deformation: RiiDeformation;
  title: string;
  beforeSelection: number | null;
  afterSelection: number | null;
}
interface Frame {
  braid: Braid; preset?: Preset; label: string; action: string; evidence?: Evidence; rii?: RiiMove;
}
interface RiiSession { move: RiiMove; source: Frame; replay: boolean }

const defaultPreset = library.find(preset => preset.id === 'trefoil')!;
const frameFor = (preset: Preset): Frame => ({ braid: preset.braid, preset, label: preset.name, action: `载入${preset.name}` });
const message = (error: unknown) => error instanceof Error ? error.message : '操作失败。';
const InvariantHistory = lazy(() => import('./components/InvariantHistory').then(module => ({ default: module.InvariantHistory })));
const KnotHistory = lazy(() => import('./components/KnotHistory').then(module => ({ default: module.KnotHistory })));
const InvariantRoutes = lazy(() => import('./components/InvariantRoutes').then(module => ({ default: module.InvariantRoutes })));
const LearningRoadmap = lazy(() => import('./components/LearningRoadmap').then(module => ({ default: module.LearningRoadmap })));
const TheoremRegistryView = lazy(() => import('./components/TheoremRegistryView').then(module => ({ default: module.TheoremRegistryView })));
const DrawingWorkbench = lazy(() => import('./components/DrawingWorkbench').then(module => ({ default: module.DrawingWorkbench })));
const SpatialWorkbench = lazy(() => import('./components/SpatialWorkbench').then(module => ({ default: module.SpatialWorkbench })));
const GeometryView = lazy(() => import('./components/GeometryView').then(module => ({ default: module.GeometryView })));
const RiiiCertificatePanel = lazy(() => import('./components/RiiiCertificatePanel').then(module => ({ default: module.RiiiCertificatePanel })));

function download(name: string, value: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2) + '\n'], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function App() {
  const [initialEntry] = useState(() => readKnowledgeHref(location.hash));
  const [initialCourse] = useState(() => readCourseHref(location.hash));
  const [initialSources] = useState(() => location.hash === '#sources');
  const [initialInvariants] = useState(() => location.hash === '#invariants');
  const [initialHistory] = useState(() => readHistoryHref(location.hash));
  const [historyHash, setHistoryHash] = useState(initialHistory ? location.hash : '#history');
  const [historyOpened, setHistoryOpened] = useState(Boolean(initialHistory));
  const [invariantsOpened, setInvariantsOpened] = useState(initialInvariants);
  const [invariantDrawingInput, setInvariantDrawingInput] = useState<InvariantDrawingInput>();
  const invariantIntent = useRef(0);
  const [initialAcademy] = useState(() => location.hash === '#academy');
  const [initialProofs] = useState(() => location.hash === '#proofs' || Boolean(readTheoremHref(location.hash)));
  const [theoremId, setTheoremId] = useState(() => readTheoremHref(location.hash));
  const [initialDrawing] = useState(() => /^#draw(?:\?|$)/.test(location.hash));
  const [drawingHash, setDrawingHash] = useState(initialDrawing ? location.hash : '#draw');
  const currentDrawingHash = useRef(drawingHash); currentDrawingHash.current = drawingHash;
  const [drawingVisit, setDrawingVisit] = useState(0);
  const [drawingOpened, setDrawingOpened] = useState(initialDrawing);
  const [drawingReturn, setDrawingReturn] = useState<string>();
  const [initialSpatial] = useState(() => /^#spatial(?:\?|$)/.test(location.hash));
  const [spatialHash, setSpatialHash] = useState(initialSpatial ? location.hash : '#spatial');
  const currentSpatialHash = useRef(spatialHash); currentSpatialHash.current = spatialHash;
  const [spatialVisit, setSpatialVisit] = useState(0);
  const [spatialOpened, setSpatialOpened] = useState(initialSpatial);
  const [spatialReturn, setSpatialReturn] = useState<string>();
  const [initialSurgery] = useState(() => readSurgeryHref(location.hash));
  const [surgeryConfig, setSurgeryConfig] = useState<SurgeryExperiment>(initialSurgery ?? { kind: 'dehn', p: 5, q: 2 });
  const [surgeryVisit, setSurgeryVisit] = useState(0);
  const [surgeryReturn, setSurgeryReturn] = useState<string>();
  const [workspace, setWorkspace] = useState({ frames: [frameFor(library.find(item => item.id === initialSurgery?.preset) ?? defaultPreset)], cursor: 0 });
  const [tab, setTab] = useState<Tab>(initialHistory ? 'history' : initialInvariants ? 'invariants' : initialAcademy ? 'academy' : initialProofs ? 'proofs' : initialSpatial ? 'spatial' : initialDrawing ? 'drawing' : initialEntry || initialCourse || initialSources ? 'knowledge' : initialSurgery ? 'surgery' : location.hash === '#algebra' ? 'algebra' : 'geometry');
  useEffect(() => { if (tab === 'invariants') setInvariantsOpened(true); }, [tab]);
  useEffect(() => { if (tab === 'history') setHistoryOpened(true); }, [tab]);
  const activeTab = useRef(tab);
  activeTab.current = tab;
  const [journal, setJournal] = useState<Journal>('history');
  const [projectionKind, setProjectionKind] = useState<ProjectionKind>('xy');
  const [selected, setSelected] = useState<number | null>(null);
  const [derivationOpen, setDerivationOpen] = useState(false);
  const [derivation, setDerivation] = useState<{ projection: Projection; progress: DerivationProgress }>();
  const [entry, setEntry] = useState<{ id: string; section?: KnowledgeSection; pinned: boolean }>({
    id: initialEntry?.id ?? 'jones', section: initialEntry?.section, pinned: Boolean(initialEntry),
  });
  const [lookup, setLookup] = useState<KnowledgeLookup>(initialLookup);
  const lastSearchEntry = useRef('jones');
  const [studyOrigin, setStudyOrigin] = useState<ReadingOrigin>();
  const [readingOrigin, setReadingOrigin] = useState<ReadingOrigin>();
  const [lesson, setLesson] = useState(initialCourse ?? readLearningRecord().last ?? 'read-diagram');
  const currentLesson = useRef(lesson); currentLesson.current = lesson;
  const [courseMode, setCourseMode] = useState<CourseMode>(initialEntry ? 'index' : 'read');
  const [sourceCatalogOpen, setSourceCatalogOpen] = useState(initialSources);
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>({ query: '', chapter: '' });
  const [readingNavigation, setReadingNavigation] = useState({ version: 0, restore: false });
  const visitedReadingDocuments = useRef(new Set<string>());
  const [readerLibraryOpen, setReaderLibraryOpen] = useState(false);
  const readerObjectDialog = useRef<HTMLDialogElement>(null);
  const [courseVisit, setCourseVisit] = useState(0);
  const [courseOrigin, setCourseOrigin] = useState<Exclude<Tab, 'knowledge'>>();
  const [returnMode, setReturnMode] = useState<'practice' | 'read'>('read');
  const readingView: KnowledgeView = sourceCatalogOpen ? 'sources' : courseMode === 'index' ? 'index' : 'course';
  const readingDocument = sourceCatalogOpen ? '#sources' : courseMode === 'index'
    ? knowledgeHref(entry.id, entry.section) : `${courseHref(lesson)}/${courseMode}`;
  const [riiFromLesson, setRiiFromLesson] = useState(false);
  const [polynomialMode, setPolynomialMode] = useState<PolynomialMode>('bracket');
  const [matrixBookmark, setMatrixBookmark] = useState<{ braid: Braid; progress: AlexanderProgress }>();
  const [knotQuery, setKnotQuery] = useState('');
  const [crossingFilter, setCrossingFilter] = useState('');
  const [componentFilter, setComponentFilter] = useState('');
  const [experiment, setExperiment] = useState<Experiment>();
  const [settings, setSettings] = useState<ViewSettings>(DEFAULT_VIEW);
  const [popup, setPopup] = useState<'settings' | 'r2' | 'torus'>();
  const [collapsed, setCollapsed] = useState({ library: false, inspector: true, journal: false });
  const narrow = useNarrowScreen();
  const [mobilePanels, setMobilePanels] = useState({ library: false, inspector: false });
  const libraryHidden = narrow ? !mobilePanels.library : collapsed.library;
  const inspectorHidden = narrow ? !mobilePanels.inspector : collapsed.inspector;
  const [layout, setLayout] = useState<'split' | 'space' | 'planar'>('split');
  const [split, setSplit] = useState(50);
  const [theme, setTheme] = useState(() => localStorage.getItem('knotlab-theme') === 'dark' ? 'dark' : 'light');
  const [notice, setNotice] = useState<string>();
  const [certificateVisit, setCertificateVisit] = useState<Evidence>();
  const [offset, setOffset] = useState(0);
  const [generator, setGenerator] = useState(1);
  const [rii, setRii] = useState<RiiSession>();
  const [r3Open, setR3Open] = useState(false);
  const playback = useRiiPlayback();
  const [torus, setTorus] = useState({ p: '2', q: '3' });
  const file = useRef<HTMLInputElement>(null);
  const workspaceArea = useRef<HTMLElement>(null);
  const derivationArea = useRef<HTMLDivElement>(null);
  const planarArea = useRef<HTMLElement>(null);
  const journalArea = useRef<HTMLElement>(null);
  const frame = workspace.frames[workspace.cursor];
  const r3FrameVersion = useRef({ frame, serial: 0 });
  if (r3FrameVersion.current.frame !== frame) r3FrameVersion.current = { frame, serial: r3FrameVersion.current.serial + 1 };
  const geometry = useMemo(() => frame.rii?.deformation.after ?? embedBraid(frame.braid, settings.samples), [frame, settings.samples]);
  const observed = useMemo<{ projection?: Projection; error?: string }>(() => {
    try {
      const projection = projectGeometry(geometry, projectionKind);
      if (projectionKind === 'xy' && !matchBraidProjection(frame.braid, projection)) {
        return { error: '数值投影与闭辫端口编码不一致，请调整采样精度。' };
      }
      return { projection };
    } catch (error) { return { error: message(error) }; }
  }, [frame.braid, geometry, projectionKind]);
  const diagram = observed.projection?.diagram;
  const calculation = useCalculation(frame.braid, diagram, false, undefined, true);
  const matrixProgress = matrixBookmark?.braid === frame.braid ? matrixBookmark.progress : startLayer(0);
  const guided = tab === 'geometry' && derivationOpen;
  const progress = derivation && derivation.projection === observed.projection ? derivation.progress : initialDerivation;
  const smoothingIndex = visibleSmoothingIndex(progress);
  const shownState = smoothingIndex === undefined ? undefined : calculation.result?.bracket.states[smoothingIndex];
  const selectedCrossing = selected !== null && diagram?.crossings[selected] ? selected : null;
  const journalEvidence = certificateVisit ?? frame.evidence;
  const evidence = tab === 'knowledge' ? journalEvidence : frame.evidence;
  const certificateVerification = useCertificateVerification(evidence);
  const activeRii = tab === 'geometry' && rii?.source === frame ? rii : undefined;
  const deformation = activeRii?.move.deformation;
  const previewGeometry = useMemo(() => deformation?.frame(playback.progress), [deformation, playback.progress]);
  const previewProjection = useMemo<{ projection?: Projection; error?: string }>(() => {
    if (!activeRii || !previewGeometry) return {};
    const { deformation, certificate } = activeRii.move;
    const position = playback.progress;
    if (position === 0) return { projection: deformation.beforeProjection };
    if (position === 1) return { projection: deformation.afterProjection };
    if (Math.abs(position - deformation.touchProgress) < 1e-7) {
      return { error: '临界投影。两弧在平面相切，空间深度仍分开。' };
    }
    try {
      const projection = projectGeometry(previewGeometry, 'xy');
      const braid = position < deformation.touchProgress ? certificate.before : certificate.after;
      if (matchBraidProjection(braid, projection)) return { projection };
    } catch {
      // The raw sampled paths remain useful when projection predicates reject a frame.
    }
    return { error: '当前预览接近退化，暂时显示投影曲线。' };
  }, [activeRii, previewGeometry, playback.progress]);
  const localReady = Boolean(observed.projection && projectionKind === 'xy');
  const currentCrossing = selected === null ? undefined : observed.projection?.crossings[selected];
  const availablePairs = inversePairOffsets(frame.braid);
  const canRemove = frame.braid.word[offset] === generator && frame.braid.word[offset + 1] === -generator;
  const windowOutline = popup === 'r2' && localReady ? localWindow(frame.braid, geometry, offset, generator, canRemove) : undefined;
  const knotResults = searchItems(library.filter(preset =>
    (!crossingFilter || preset.minimalCrossings === Number(crossingFilter)) &&
    (!componentFilter || preset.components === Number(componentFilter))), knotQuery, preset => [
    ...[preset.name, preset.english, preset.number, preset.family, preset.id].map(text => ({ text, weight: 45 })),
    ...preset.aliases.map(text => ({ text, weight: 28 })),
  ]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('knotlab-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (tab === 'knowledge') visitedReadingDocuments.current.add(readingDocument);
    else setReaderLibraryOpen(false);
  }, [tab, readingDocument]);

  useEffect(() => {
    const dialog = readerObjectDialog.current;
    if (!dialog) return;
    if (readerLibraryOpen) {
      if (!dialog.open) dialog.showModal();
      dialog.querySelector<HTMLElement>('input[aria-label="搜索纽结库"]')?.focus();
    } else if (dialog.open) {
      dialog.close();
      document.querySelector<HTMLElement>('button[aria-label="展开纽结库"]')?.focus({ preventScroll: true });
    }
  }, [readerLibraryOpen, tab]);

  useEffect(() => {
    function followHash() {
      if (!location.hash || location.hash === '#geometry' || location.hash === '#algebra') {
        setStudyOrigin(undefined); setCourseOrigin(undefined);
        setTab(location.hash === '#algebra' ? 'algebra' : 'geometry');
        requestAnimationFrame(() => workspaceArea.current?.focus({ preventScroll: true }));
        return;
      }
      if (location.hash === '#proofs' || readTheoremHref(location.hash)) {
        if (activeTab.current !== 'proofs') rememberWorkbenchOrigin();
        setTheoremId(readTheoremHref(location.hash)); setTab('proofs'); setPopup(undefined); return;
      }
      if (readHistoryHref(location.hash)) { setHistoryHash(location.hash); setHistoryOpened(true); setTab('history'); setPopup(undefined); return; }
      if (location.hash === '#invariants') { setTab('invariants'); setPopup(undefined); return; }
      if (location.hash === '#academy') {
        setTab('academy'); setPopup(undefined); return;
      }
      if (/^#draw(?:\?|$)/.test(location.hash)) {
        if (activeTab.current === 'knowledge') setDrawingReturn(currentLesson.current);
        // Returning from a proof/course to the same drawing URL must not reload
        // its original example over the user's edited geometry and history.
        if (location.hash !== currentDrawingHash.current) setDrawingVisit(value => value + 1);
        setDrawingHash(location.hash); setDrawingOpened(true); setTab('drawing'); setPopup(undefined); return;
      }
      if (/^#spatial(?:\?|$)/.test(location.hash)) {
        if (activeTab.current === 'knowledge') setSpatialReturn(currentLesson.current);
        if (location.hash !== currentSpatialHash.current) setSpatialVisit(value => value + 1);
        setSpatialHash(location.hash); setSpatialOpened(true); setTab('spatial'); setPopup(undefined); return;
      }
      const surgery = readSurgeryHref(location.hash);
      if (surgery) { setSurgeryConfig(surgery); setSurgeryVisit(value => value + 1); setTab('surgery'); requestAnimationFrame(() => workspaceArea.current?.focus({ preventScroll: true })); return; }
      const lesson = readCourseHref(location.hash);
      if (lesson) {
        rememberWorkbenchOrigin();
        requestReadingNavigation(visitedReadingDocuments.current.has(`${courseHref(lesson)}/read`));
        setLesson(lesson); setCourseMode('read'); setSourceCatalogOpen(false); setTab('knowledge');
        focusReadingHistory(); return;
      }
      if (location.hash === '#sources') {
        rememberWorkbenchOrigin();
        requestReadingNavigation(visitedReadingDocuments.current.has('#sources'));
        setSourceCatalogOpen(true); setTab('knowledge'); focusReadingHistory(); return;
      }
      const link = readKnowledgeHref(location.hash);
      if (!link) return;
      rememberWorkbenchOrigin();
      requestReadingNavigation(visitedReadingDocuments.current.has(knowledgeHref(link.id, link.section)));
      setSourceCatalogOpen(false);
      setEntry({ ...link, pinned: true });
      setCourseMode('index');
      setTab('knowledge');
      focusReadingHistory();
    }
    globalThis.addEventListener('hashchange', followHash);
    return () => globalThis.removeEventListener('hashchange', followHash);
  }, []);

  useEffect(() => {
    const hash = tab === 'knowledge'
      ? sourceCatalogOpen ? '#sources' : courseMode === 'index' ? knowledgeHref(entry.id, entry.section) : courseHref(lesson)
      : tab === 'history' ? historyHash : tab === 'invariants' ? '#invariants' : tab === 'academy' ? '#academy' : tab === 'proofs' ? theoremId ? '#theorem/' + encodeURIComponent(theoremId) : '#proofs' : tab === 'drawing' ? drawingHash : tab === 'spatial' ? spatialHash : tab === 'algebra' ? '#algebra' : tab === 'surgery' ? surgeryHref(surgeryConfig) : '';
    if (hash !== location.hash) {
      globalThis.history.pushState(null, '', location.pathname + location.search + hash);
    }
  }, [tab, courseMode, entry, lesson, sourceCatalogOpen, surgeryConfig, drawingHash, spatialHash, theoremId, historyHash]);

  function requestReadingNavigation(restore: boolean) {
    setReadingNavigation(current => ({ version: current.version + 1, restore }));
  }

  function focusReadingHistory() {
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>('[data-reader-scroll]')?.focus({ preventScroll: true });
    });
  }

  function rememberWorkbenchOrigin() {
    const from = activeTab.current;
    if (from !== 'knowledge') setReadingOrigin({ tab: from, scroll: window.scrollY });
  }

  function returnToWorkbench(origin = readingOrigin) {
    const destination = origin ?? { tab: 'geometry' as const, scroll: 0 };
    closeRii();
    setTab(destination.tab);
    setStudyOrigin(undefined);
    setCourseOrigin(undefined);
    setReaderLibraryOpen(false);
    setPopup(undefined);
    requestAnimationFrame(() => {
      window.scrollTo({ top: destination.scroll, behavior: 'instant' });
      workspaceArea.current?.focus({ preventScroll: true });
    });
  }

  function openSurgery(config: SurgeryExperiment) {
    closeRii();
    if (tab === 'knowledge' && !sourceCatalogOpen && courseMode !== 'index') setSurgeryReturn(lesson);
    const preset = library.find(item => item.id === config.preset);
    if (preset) selectPreset(preset);
    setSurgeryVisit(value => value + 1); setSurgeryConfig(config); setTab('surgery'); setPopup(undefined);
    requestAnimationFrame(() => { window.scrollTo({ top: 0, behavior: 'instant' }); workspaceArea.current?.focus({ preventScroll: true }); });
  }

  function changeSurgeryConfig(config: SurgeryExperiment) {
    const preset = library.find(item => item.id === config.preset);
    if (preset && frame.preset?.id !== preset.id) selectPreset(preset);
    setSurgeryConfig(config);
    history.replaceState(null, '', location.pathname + location.search + surgeryHref(config));
  }

  function enterReadingSpace(view: KnowledgeView) {
    closeRii(); rememberWorkbenchOrigin(); requestReadingNavigation(true); setTab('knowledge'); setPopup(undefined);
    setSourceCatalogOpen(view === 'sources');
    if (view === 'index') { if (courseMode !== 'index') setReturnMode(courseMode); setCourseMode('index'); }
    else if (view === 'course' && courseMode === 'index') setCourseMode(returnMode);
  }

  function openAcademy() {
    closeRii(); setTab('academy'); setPopup(undefined);
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  }

  function openDrawing(example?: string) {
    closeRii();
    if (tab === 'knowledge') setDrawingReturn(lesson);
    setDrawingHash(example ? '#draw?example=' + encodeURIComponent(example) : '#draw');
    setDrawingVisit(value => value + 1); setDrawingOpened(true); setTab('drawing'); setPopup(undefined);
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  }

  function sendDrawingToInvariants(drawing: KnotDrawing, sourceRevision: number) {
    // A fresh explicit intent remains fresh even if its geometry equals an earlier input.
    const input = createInvariantDrawingInput(drawing, ++invariantIntent.current, sourceRevision);
    setInvariantDrawingInput(input);setInvariantsOpened(true);setTab('invariants');setPopup(undefined);
    history.pushState(null, '', location.pathname + location.search + '#invariants');
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  }

  function revokeInvariantDrawing(reason: string) {
    setInvariantDrawingInput(current => current?.current ? { ...current, current: false, revokedReason: reason } : current);
  }

  function returnToCurrentDrawing() {
    // Returning does not load the URL's old example again or alter the undo history.
    setDrawingOpened(true);setTab('drawing');setPopup(undefined);
    history.pushState(null, '', location.pathname + location.search + drawingHash);
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  }

  function selectReadingView(view: KnowledgeView) {
    requestReadingNavigation(true);
    setSourceCatalogOpen(view === 'sources');
    if (view === 'course' && courseMode === 'index') setCourseMode(returnMode);
    if (view === 'index') {
      if (courseMode !== 'index') setReturnMode(courseMode);
      setCourseMode('index');
    }
  }

  function changeKnowledgeLookup(next: KnowledgeLookup) {
    const results = lookupKnowledge(next);
    const selected = results.find(({ item }) => item.id === lastSearchEntry.current)?.item ?? results[0]?.item;
    if (selected) lastSearchEntry.current = selected.id;
    setLookup(next);
    setEntry({ id: selected?.id ?? lastSearchEntry.current, pinned: false });
    requestReadingNavigation(false);
  }

  function closeRii() {
    playback.pause();
    setRii(undefined);
  }

  function append(newFrame: Frame, source?: Frame) {
    closeRii();
    setWorkspace(current => source && current.frames[current.cursor] !== source ? current
      : { frames: [...current.frames.slice(0, current.cursor + 1), newFrame], cursor: current.cursor + 1 });
    setSelected(newFrame.rii?.afterSelection ?? null);
    setCertificateVisit(undefined);
    setNotice(undefined);
    setJournal('history');
  }

  function moveCursor(cursor: number) {
    closeRii();
    setWorkspace(current => ({ ...current, cursor }));
    setSelected(cursor === workspace.cursor - 1 && frame.rii
      ? frame.rii.beforeSelection
      : workspace.frames[cursor]?.rii?.afterSelection ?? null);
    setCertificateVisit(undefined);
    setPopup(undefined);
    setNotice(undefined);
  }

  function selectPreset(preset: Preset) {
    closeRii();
    if (tab === 'knowledge') setReaderLibraryOpen(false);
    if (narrow && mobilePanels.library) {
      setMobilePanels(current => ({ ...current, library: false }));
      requestAnimationFrame(() => document.querySelector<HTMLElement>('button[aria-label="展开纽结库"]')?.focus());
    }
    if (frame.braid === preset.braid) {
      setSelected(null);
      setCertificateVisit(undefined);
      setNotice(undefined);
    } else append(frameFor(preset));
    setProjectionKind('xy');
    setPopup(undefined);
  }

  function reflect() {
    const braid = mirrorBraid(frame.braid);
    const mirror = library.find(preset => preset.id === frame.preset?.mirror);
    const label = mirror?.name ?? `${frame.label}的镜像`;
    append({ braid, preset: mirror, label, action: '镜像编辑' });
  }

  function openR2() {
    if (popup === 'r2') return setPopup(undefined);
    showR2Window(availablePairs[0] ?? selected ?? 0);
  }

  function showR2Window(position: number) {
    setOffset(position);
    setGenerator(frame.braid.word[position] ?? 1);
    setPopup('r2');
  }

  function commitRii(session: RiiSession) {
    const { move, source } = session;
    append({ ...source, braid: move.certificate.after, action: move.title,
      evidence: { title: move.title, value: move.certificate }, rii: move }, source);
    setPopup(undefined);
  }

  function startRii(kind: MoveKind, automatic: boolean) {
    if (!localReady) return;
    try {
      const certificate = makeCertificate(frame.braid, kind, offset, generator);
      const deformation = prepareRiiDeformation(geometry, certificate);
      const title = kind === 'r2.insert' ? '插入 RII 逆交叉对' : '消去 RII 逆交叉对';
      let afterSelection = selectedCrossing;
      if (afterSelection !== null && afterSelection >= offset) {
        if (kind === 'r2.insert') afterSelection += 2;
        else afterSelection = afterSelection < offset + 2 ? null : afterSelection - 2;
      }
      const session = {
        source: frame, replay: false, move: { certificate, deformation, title, beforeSelection: selectedCrossing, afterSelection },
      };
      setRii(session);
      setTab('geometry');
      setDerivationOpen(false);
      setPopup(undefined);
      setNotice(undefined);
      playback.seek(0);
      if (automatic) playback.playTo(1, () => commitRii(session));
      else requestAnimationFrame(() => planarArea.current?.scrollIntoView({ block: 'nearest' }));
    } catch (error) { setNotice(message(error)); }
  }

  function replayRii(cursor: number) {
    const source = workspace.frames[cursor];
    if (!source.rii) return;
    moveCursor(cursor);
    setTab('geometry');
    setProjectionKind('xy');
    setDerivationOpen(false);
    setRii({ source, move: source.rii, replay: true });
    playback.seek(0);
    requestAnimationFrame(() => planarArea.current?.scrollIntoView({ block: 'nearest' }));
  }

  function buildTorus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const p = Number(torus.p);
      const q = Number(torus.q);
      const braid = torusBraid(p, q);
      const label = `T(${p}, ${q})`;
      append({ braid, label, action: `构造环面闭辫 ${label}` });
      setProjectionKind('xy');
      setTab('geometry');
      setPopup(undefined);
    } catch (error) { setNotice(message(error)); }
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const selectedFile = input.files?.[0];
    input.value = '';
    if (!selectedFile) return;
    try {
      if (selectedFile.size > CERTIFICATE_LIMIT) throw new Error('JSON 文件超过 16 KiB。');
      const value: unknown = JSON.parse(await selectedFile.text());
      if (isRecord(value) && ('before' in value || 'after' in value || 'move' in value)) {
        openCertificate({ title: '导入的证书', value });
      } else {
        const braid = parseBraid(value);
        append({ braid, label: '自定义闭辫', action: '导入闭辫 JSON' });
        setProjectionKind('xy');
        setTab('geometry');
      }
      setNotice(undefined);
    } catch (error) { setNotice(`导入失败。${message(error)}`); }
  }

  function openNode(id: string, section?: KnowledgeSection) {
    closeRii();
    rememberWorkbenchOrigin();
    requestReadingNavigation(false);
    setSourceCatalogOpen(false);
    if (tab === 'knowledge' && courseMode !== 'index') setReturnMode(courseMode);
    if (tab !== 'knowledge') setStudyOrigin(section === 'certificate' ? undefined : { tab, scroll: window.scrollY });
    setCourseMode('index');
    setEntry({ id, section, pinned: true });
    setTab('knowledge');
    setPopup(undefined);
    requestAnimationFrame(() => {
      const article = document.querySelector<HTMLElement>('.node-detail');
      article?.focus({ preventScroll: true });
      if (!section) article?.scrollIntoView({ block: 'start' });
    });
  }

  function selectEntry(id: string) {
    requestReadingNavigation(false);
    lastSearchEntry.current = id;
    setEntry({ id, pinned: false });
  }

  function openCertificate(target: Evidence) {
    setCertificateVisit(target);
    openNode('certificate-sound', 'certificate');
  }

  function returnToHistory() {
    setTab('geometry');
    setJournal('history');
    setCollapsed(current => ({ ...current, journal: false }));
    requestAnimationFrame(() => journalArea.current?.scrollIntoView({ block: 'nearest' }));
  }

  function returnToDerivation() {
    if (!studyOrigin) return;
    returnToWorkbench(studyOrigin);
  }

  function readLesson(id: string) {
    rememberWorkbenchOrigin();
    requestReadingNavigation(false);
    setSourceCatalogOpen(false);
    setLesson(id);
    setCourseMode('read');
    setTab('knowledge');
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.course-heading h2')?.focus({ preventScroll: true }));
  }

  function readFromWorkbench(id: string) {
    setCourseOrigin(tab === 'knowledge' ? 'geometry' : tab);
    setCourseVisit(count => count + 1);
    readLesson(id);
  }

  function updateMatrix(next: AlexanderProgress) {
    setMatrixBookmark({ braid: frame.braid, progress: next });
    if (localReady) setSelected(next.layer > 0 ? next.layer - 1 : null);
  }

  function selectPolynomialCrossing(index: number | null) {
    setSelected(index);
    if (polynomialMode === 'alexander' && localReady && index !== null && index + 1 !== matrixProgress.layer) {
      setMatrixBookmark({ braid: frame.braid, progress: startLayer(index + 1, frame.braid.word[index]) });
    }
  }

  function selectPolynomial(next: PolynomialMode) {
    setPolynomialMode(next);
    if (next !== 'alexander' || !localReady) return;
    if (matrixProgress.layer > 0) setSelected(matrixProgress.layer - 1);
    else if (selectedCrossing !== null) setMatrixBookmark({ braid: frame.braid,
      progress: startLayer(selectedCrossing + 1, frame.braid.word[selectedCrossing]) });
  }

  function changeProjection(kind: ProjectionKind) {
    setProjectionKind(kind);
    setSelected(kind === 'xy' && tab === 'algebra' && polynomialMode === 'alexander' && matrixProgress.layer > 0 ? matrixProgress.layer - 1 : null);
    setPopup(undefined);
  }

  function openLessonRii() {
    closeRii();
    setRiiFromLesson(true);
    setTab('geometry');
    setDerivationOpen(false);
    showR2Window(selectedCrossing ?? availablePairs[0] ?? 0);
  }

  function openDerivation() {
    closeRii();
    setTab('geometry');
    setPopup(undefined);
    setDerivationOpen(true);
    if (selectedCrossing === null && diagram?.crossings.length) {
      setSelected(frame.preset?.id === 'trefoil' && diagram.crossings.length === 3 && localReady ? 1 : 0);
    }
    requestAnimationFrame(() => derivationArea.current?.scrollIntoView({ block: 'nearest' }));
  }

  function updateDerivation(progress: DerivationProgress) {
    if (observed.projection) setDerivation({ projection: observed.projection, progress });
  }

  function startExperiment(lab: Experiment, usePreset = true) {
    if (['peripheral', 'wirtinger', 'dehn', 'surgery-matrix'].includes(lab.id)) {
      openSurgery({ kind: lab.id as SurgeryExperiment['kind'] }); return;
    }
    closeRii();
    const preset = lab.id === 'alexander' ? library.find(preset => preset.id === 'figure-eight')! : defaultPreset;
    if (usePreset && (frame.preset?.id !== preset.id || frame.evidence)) selectPreset(preset);
    setExperiment(lab);
    setPolynomialMode(lab.id === 'alexander' ? 'alexander' : lab.id === 'mirror' ? 'jones' : 'bracket');
    if (lab.id === 'states') {
      setTab(usePreset ? 'geometry' : 'algebra');
      setDerivationOpen(usePreset);
      setDerivation(undefined);
      if (usePreset) setSelected(1);
    } else {
      setDerivationOpen(false);
      setTab(lab.workspace === 'geometry' ? 'geometry' : 'algebra');
    }
    if (usePreset) setProjectionKind('xy');
  }

  const show = (key: keyof typeof collapsed) => {
    if (tab === 'knowledge' && key === 'library') {
      setReaderLibraryOpen(current => !current);
      return;
    }
    if (narrow && key !== 'journal') {
      setMobilePanels(current => ({ ...current, [key]: !current[key] }));
      requestAnimationFrame(() => {
        const target = key === 'library'
          ? mobilePanels.library ? 'button[aria-label="展开纽结库"]' : 'input[aria-label="搜索纽结库"]'
          : mobilePanels.inspector ? 'button[aria-label="展开数学检查器"]' : 'button[aria-label="折叠数学检查器"]';
        document.querySelector<HTMLElement>(target)?.focus();
      });
    } else setCollapsed(current => ({ ...current, [key]: !current[key] }));
  };
  const changeSetting = <K extends keyof ViewSettings>(key: K, value: ViewSettings[K]) => setSettings(current => ({ ...current, [key]: value }));

  const libraryPanel = <aside className="library" aria-label="纽结库与实验">
        <div className="pane-heading"><Workflow size={16} /><h2>纽结库</h2><button className="icon-button" aria-label="折叠纽结库" onClick={() => show('library')}><PanelLeftClose size={16} /></button></div>
        <div className="library-body">
          <WorkbenchSearch label="搜索纽结库" hint="名称、编号或族名" value={knotQuery} onChange={setKnotQuery} />
          <details className="library-filter">
            <summary>筛选纽结库</summary>
            <label>最小交叉数 <select aria-label="最小交叉数" value={crossingFilter} onChange={event => setCrossingFilter(event.target.value)}>
              <option value="">全部</option>{[...new Set(library.map(preset => preset.minimalCrossings))].sort((a, b) => a - b)
                .map(count => <option key={count}>{count}</option>)}
            </select></label>
            <label>分支数 <select aria-label="分支数" value={componentFilter} onChange={event => setComponentFilter(event.target.value)}>
              <option value="">全部</option>{[...new Set(library.map(preset => preset.components))].sort((a, b) => a - b)
                .map(count => <option key={count}>{count}</option>)}
            </select></label>
          </details>
          {(knotQuery || crossingFilter || componentFilter) && <p role="status" className="library-result-count">
            {knotResults.length ? knotResults.length + ' 个预设' : '没有符合条件的纽结。'}
          </p>}
          <nav className="knot-list" aria-label="标准纽结">
            {knotResults.map(({ item: preset }) => <button className={frame.preset?.id === preset.id ? 'active' : ''} aria-current={frame.preset?.id === preset.id ? 'true' : undefined}
              aria-label={`载入${preset.name}`} key={preset.id} onClick={() => selectPreset(preset)}>
              <span className="knot-symbol">{preset.number}</span><span className="knot-name"><strong>{preset.name}</strong><small>{preset.english}</small></span>
            </button>)}
          </nav>
          <div className="torus-anchor">
            <button className="torus-button" aria-expanded={popup === 'torus'} onClick={() => setPopup(popup === 'torus' ? undefined : 'torus')}><Plus size={15} /> 构造环面纽结</button>
            {popup === 'torus' && <form className="floating-panel torus-panel" onSubmit={buildTorus} aria-label="环面辫参数">
              <div className="popup-title"><h3>环面闭辫</h3><button type="button" className="icon-button" aria-label="关闭环面参数" onClick={() => setPopup(undefined)}><X size={16} /></button></div>
              <label>股数 p <input type="number" required min="1" max="6" value={torus.p} onChange={event => setTorus({ ...torus, p: event.target.value })} /></label>
              <label>指数 q <input type="number" required value={torus.q} onChange={event => setTorus({ ...torus, q: event.target.value })} /></label>
              <button className="primary" type="submit">构造 T(p, q)</button>
            </form>}
          </div>
          <div className="library-divider" />
          <div className="experiments-title"><FlaskConical size={15} /><h2>教学实验</h2></div>
          <nav className="experiment-list" aria-label="教学实验">
            {experiments.map(lab => <button key={lab.id} className={experiment?.id === lab.id ? 'active' : ''} onClick={() => startExperiment(lab)}>{lab.name}</button>)}
          </nav>
        </div>
      </aside>;

  return <div className={`app-shell ${tab === 'knowledge' ? 'reading-session' : ''}`}>
    <header className="app-header">
      <div className="brand"><span className="brand-mark"><Orbit size={24} strokeWidth={1.8} /></span>
        <div><strong>KnotLab</strong><small>纽结理论实验室</small></div></div>
      <nav className="top-tabs" aria-label="工作区">
        <button className={tab === 'academy' || tab === 'knowledge' && readingView === 'course' ? 'active' : ''} aria-current={tab === 'academy' || tab === 'knowledge' && readingView === 'course' ? 'page' : undefined} onClick={openAcademy}><BookOpen size={17} /> 课程学院</button>
        <button className={['geometry','algebra','surgery','drawing','spatial'].includes(tab) ? 'active' : ''} aria-current={tab === 'geometry' ? 'page' : undefined} onClick={() => { closeRii(); setTab('geometry'); setDerivationOpen(false); setStudyOrigin(undefined); setCourseOrigin(undefined); setPopup(undefined); }}><Box size={17} /> 图与几何</button>
        <button className={tab === 'proofs' || tab === 'knowledge' && readingView === 'index' ? 'active' : ''} aria-current={tab === 'knowledge' && readingView === 'index' ? 'page' : undefined} onClick={() => enterReadingSpace('index')}><Network size={17} /> 知识图谱</button>
        <button className={tab === 'invariants' ? 'active' : ''} aria-current={tab === 'invariants' ? 'page' : undefined} onClick={() => { closeRii(); setTab('invariants'); setPopup(undefined); }}><Workflow size={17} /> 不变量脉络</button>
        <button className={tab === 'history' ? 'active' : ''} aria-current={tab === 'history' ? 'page' : undefined} onClick={() => { closeRii(); setHistoryOpened(true); setTab('history'); setPopup(undefined); }}><History size={17} /> 结理论历史</button>
        <button className={tab === 'knowledge' && readingView === 'sources' ? 'active' : ''} aria-current={tab === 'knowledge' && readingView === 'sources' ? 'page' : undefined} onClick={() => enterReadingSpace('sources')}><BookOpen size={17} /> 文献图书馆</button>
      </nav>
      <div className="header-tools">
        <button hidden={tab === 'drawing' || tab === 'spatial'} aria-label="导入工作文件" onClick={() => file.current?.click()}><Upload size={15} /><span>导入</span></button>
        <button hidden={tab === 'drawing' || tab === 'spatial'} aria-label="导出当前闭辫" onClick={() => download('knotlab-braid.json', frame.braid)}><Download size={15} /><span>导出</span></button>
        <input ref={file} type="file" hidden accept=".json,application/json" aria-label="导入 JSON 文件" onChange={importFile} />
        <span className="toolbar-divider" />
        <button className="icon-button" aria-label="显示设置" title="显示设置" aria-expanded={popup === 'settings'}
          onClick={() => setPopup(popup === 'settings' ? undefined : 'settings')}><Settings2 size={18} /></button>
        <button className="icon-button" aria-label={theme === 'light' ? '切换深色主题' : '切换明亮主题'} title="切换主题"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon size={17} /> : <Sun size={18} />}</button>
        {popup === 'settings' && <section className="floating-panel settings-panel" aria-label="显示设置面板">
          <div className="popup-title"><h3>显示设置</h3><button className="icon-button" aria-label="关闭设置" onClick={() => setPopup(undefined)}><X size={16} /></button></div>
          <label>视图布局 <select value={layout} onChange={event => setLayout(event.target.value as typeof layout)}><option value="split">双视图</option><option value="space">仅三维</option><option value="planar">仅平面图</option></select></label>
          <label>双视图比例 <input type="range" min="35" max="65" value={split} disabled={layout !== 'split'} onChange={event => setSplit(Number(event.target.value))} /></label>
          <label>形态 <select value={settings.mode} onChange={event => changeSetting('mode', event.target.value as ViewSettings['mode'])}><option value="tube">管状</option><option value="line">中心线</option></select></label>
          <label>每扇区采样 <select value={geometry.samplesPerSector} disabled={Boolean(frame.rii || activeRii)} onChange={event => { changeSetting('samples', Number(event.target.value)); setSelected(null); }}>
            {SAMPLING_OPTIONS.map(sample => <option key={sample}>{sample}</option>)}</select></label>
          {frame.rii && <small>当前历史帧保留 RII 窗口的采样坐标。</small>}
          <label>管径 <input type="range" min="0.07" max="0.23" step="0.01" value={settings.radius} onChange={event => changeSetting('radius', Number(event.target.value))} /></label>
          <label>首分支颜色 <input type="color" value={settings.color} onChange={event => changeSetting('color', event.target.value)} /></label>
          <label>坐标轴与网格 <input type="checkbox" checked={settings.grid} onChange={event => changeSetting('grid', event.target.checked)} /></label>
          <label>方向标记 <input type="checkbox" checked={settings.directions} onChange={event => changeSetting('directions', event.target.checked)} /></label>
          <label>弧段编号 <input type="checkbox" checked={settings.arcs} onChange={event => changeSetting('arcs', event.target.checked)} /></label>
        </section>}
      </div>
    </header>
    <div className={`app-grid ${tab === 'knowledge' ? 'reading-layout' : tab === 'surgery' ? 'surgery-layout' : ['drawing', 'spatial', 'proofs', 'academy', 'invariants', 'history'].includes(tab) ? 'document-layout-host' : ''} ${libraryHidden ? 'library-collapsed' : ''} ${inspectorHidden ? 'inspector-collapsed' : ''}`}>
      {!['knowledge', 'surgery', 'drawing', 'spatial', 'proofs', 'academy', 'invariants', 'history'].includes(tab) && !libraryHidden && libraryPanel}
      {tab === 'knowledge' && <dialog ref={readerObjectDialog} className="reader-object-dialog" aria-label="选择当前纽结"
        onCancel={() => setReaderLibraryOpen(false)} onClose={() => setReaderLibraryOpen(false)}
        onClick={event => { if (event.target === event.currentTarget) setReaderLibraryOpen(false); }}>
        {libraryPanel}
      </dialog>}
      <main className="workspace" ref={workspaceArea} tabIndex={-1}>
        <ProofReturnLink/>
        <nav className="lab-space-switch" aria-label="实验室工作区" hidden={['knowledge', 'proofs', 'academy', 'invariants', 'history'].includes(tab)}>
          <button aria-current={tab === 'geometry' ? 'page' : undefined} onClick={() => { closeRii(); setTab('geometry'); }}>几何视图</button>
          <button aria-current={tab === 'spatial' ? 'page' : undefined} onClick={() => { closeRii(); setSpatialOpened(true); setTab('spatial'); setPopup(undefined); }}><Box size={15} /> 三维建模</button>
          <button aria-current={tab === 'drawing' ? 'page' : undefined} onClick={() => { closeRii(); setDrawingOpened(true); setTab('drawing'); setPopup(undefined); }}><Plus size={15} /> 绘制纽结</button>
          <button aria-current={tab === 'algebra' ? 'page' : undefined} onClick={() => { closeRii(); setTab('algebra'); setStudyOrigin(undefined); setCourseOrigin(undefined); }}><Activity size={15} /> 多项式</button>
          <button aria-current={tab === 'surgery' ? 'page' : undefined} onClick={() => openSurgery(surgeryConfig)}><FlaskConical size={15} /> 手术实验</button>
        </nav>
        <div className="workspace-header" hidden={['knowledge', 'surgery', 'drawing', 'spatial', 'proofs', 'academy', 'invariants', 'history'].includes(tab)}>
          <div className="workspace-heading">
            {(libraryHidden || inspectorHidden && tab !== 'knowledge') && <div className="restore-tools">
              {libraryHidden && <button className="icon-button" aria-label="展开纽结库" onClick={() => show('library')}><PanelLeftOpen size={17} /><span className="mobile-pane-label">换一个结</span></button>}
              {inspectorHidden && tab !== 'knowledge' && <button className="icon-button" aria-label="展开数学检查器" onClick={() => show('inspector')}><PanelRightOpen size={17} /><span className="mobile-pane-label">检查器</span></button>}
            </div>}
            <div className="knot-title"><h1>{frame.label}</h1>{frame.preset && <span className="number-label">{frame.preset.number}</span>}</div>
            <p>{frame.preset ? <>{frame.preset.english} <span>·</span> {frame.preset.family} <span>·</span> 最小交叉数 {frame.preset.minimalCrossings}</> : `${frame.braid.strands} 股有向闭辫`}</p>
          </div>
          <div className="work-tools">
            <div className="undo-controls">
              <button className="icon-button" aria-label="撤销" title="撤销" disabled={workspace.cursor === 0} onClick={() => moveCursor(workspace.cursor - 1)}><Undo2 size={17} /></button>
              <button className="icon-button" aria-label="恢复" title="恢复" disabled={workspace.cursor + 1 === workspace.frames.length} onClick={() => moveCursor(workspace.cursor + 1)}><Redo2 size={17} /></button>
            </div>
            <button onClick={reflect} aria-label="镜像编辑" title="镜像编辑"><Focus size={16} /><span>镜像</span></button>
            <button aria-expanded={r3Open} onClick={() => { closeRii();setPopup(undefined);setR3Open(value => !value); }}>RIII 当前输入</button>
            <div className="r2-anchor">
              <button className="primary" title="顶投影下选取相邻两股" disabled={!localReady || frame.braid.strands < 2 || Boolean(activeRii)} aria-expanded={popup === 'r2'} onClick={openR2}><Plus size={16} /> RII 变换</button>
              {popup === 'r2' && <section className="floating-panel r2-panel" aria-label="RII 局部窗口">
                <div className="popup-title"><h3>RII 局部窗口</h3><button className="icon-button" aria-label="关闭 RII 窗口" onClick={() => setPopup(undefined)}><X size={16} /></button></div>
                <label>窗口前生成元数 <select value={offset} onChange={event => setOffset(Number(event.target.value))}>
                  {Array.from({ length: frame.braid.word.length + 1 }, (_, index) => <option key={index}>{index}</option>)}
                </select></label>
                <label>首个生成元 <select value={generator} onChange={event => setGenerator(Number(event.target.value))}>
                  {Array.from({ length: frame.braid.strands - 1 }, (_, index) => index + 1).flatMap(index => [index, -index]).map(index =>
                    <option key={index} value={index}>{index > 0 ? '+' : '−'}σ{Math.abs(index)}</option>)}
                </select></label>
                <small>两端固定为第 {Math.abs(generator)}、{Math.abs(generator) + 1} 股。窗口外的辫词保持连接。</small>
                <div className="popup-actions"><button className="primary" disabled={!canInsertR2(frame.braid)} onClick={() => startRii('r2.insert', false)}>拖动插入</button>
                  <button disabled={!canRemove} onClick={() => startRii('r2.remove', false)}>拖动消去</button></div>
                <div className="popup-actions"><button disabled={!canInsertR2(frame.braid)} onClick={() => startRii('r2.insert', true)}>插入逆交叉对</button>
                  <button disabled={!canRemove} onClick={() => startRii('r2.remove', true)}>消去逆交叉对</button></div>
              </section>}
            </div>
          </div>
        </div>
        {notice && <div className="notice" role="alert">{notice}<button className="icon-button" aria-label="关闭通知" onClick={() => setNotice(undefined)}><X size={16} /></button></div>}
        {experiment && !['knowledge', 'surgery', 'drawing', 'spatial', 'proofs', 'academy', 'invariants', 'history'].includes(tab) && <div className="experiment-guide">
          <details><summary><FlaskConical size={15} /> {experiment.name} <span>{experiment.goal}</span></summary>
            <ol>{experiment.steps.map(step => <li key={step}>{step}</li>)}</ol>
            <p>{experiment.question}</p><button onClick={() => openNode(experiment.node)}><BookOpen size={15} /> 前置知识与形式化状态</button></details>
          <button className="icon-button" aria-label="关闭实验指引" onClick={() => setExperiment(undefined)}><X size={15} /></button>
        </div>}
        {tab === 'geometry' && <>
          {!guided && !activeRii && <section className="geometry-task" aria-label="当前读图任务">
            <div><small>先读懂一个交叉</small><p>{selectedCrossing === null
              ? diagram?.crossings.length ? '点选图上的 C 标签，沿箭头辨认上下穿。' : '当前图没有交叉，沿闭合曲线数分支。'
              : `已选 C${selectedCrossing + 1} · 观察断开的下穿弧和连续的上穿弧。`}</p></div>
            {diagram && <button className="primary" aria-label="逐步推导" onClick={() => {
              if (selectedCrossing === null && diagram.crossings.length) setSelected(frame.preset?.id === 'trefoil' ? 1 : 0);
              openDerivation();
            }}>{diagram.crossings.length ? '下一步 · A/B 平滑' : '下一步 · 单圈基准'} <ChevronDown size={15} /></button>}
            <button className="text-button" onClick={() => readLesson('read-diagram')}>读图入门 <BookOpen size={15} /></button>
          </section>}
          <div className="derivation-entry" ref={derivationArea}>
            {riiFromLesson && <button onClick={() => { closeRii(); setPopup(undefined); setRiiFromLesson(false); readLesson('local-moves'); }}>返回局部变换讲解</button>}
            {guided
              ? <button type="button" onClick={() => setDerivationOpen(false)}><Box size={15} /> 返回几何视图</button>
              : null}
          </div>
          <div className={guided ? 'guided-workbench' : undefined}>
            <div className={`views ${activeRii ? 'rii-views' : ''} ${guided ? 'guided-drawings' : activeRii && layout === 'space' ? 'split' : layout}`} style={{ '--left-view': `${split}fr`, '--right-view': `${100 - split}fr` } as CSSProperties}>
              {layout !== 'planar' && <section className="viewer space-viewer" hidden={guided}><div className="viewer-heading"><Box size={17} /><h2>三维视图</h2><span>空间曲线</span></div>
                <Suspense fallback={<div className="space-view" role="status">正在载入三维视图…</div>}>
                  <GeometryView geometry={previewGeometry ?? geometry} selected={activeRii ? undefined : currentCrossing} settings={settings} preview={Boolean(activeRii)} />
                </Suspense></section>}
              {(layout !== 'space' || guided || activeRii) && <section className="viewer" ref={planarArea}>
                <div className="viewer-heading"><Workflow size={17} /><h2>{guided ? '原结图' : '平面纽结图'}</h2>
                  <select aria-label="数学投影" value={projectionKind} disabled={Boolean(activeRii)} onChange={event => changeProjection(event.target.value as ProjectionKind)}>
                    {Object.entries(PROJECTION_LABELS).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
                  </select>
                </div>
                <DiagramView projection={activeRii ? previewProjection.projection : observed.projection}
                  error={observed.error} selected={activeRii ? null : selectedCrossing} directions={settings.directions}
                  arcLabels={!activeRii && settings.arcs} window={deformation?.window ?? windowOutline} showSigns={Boolean(activeRii) || guided && progress.step === 2}
                  rii={activeRii && previewGeometry ? {
                    grip: { point: activeRii.move.deformation.gripAt(playback.progress), axis: activeRii.move.deformation.axis,
                      travel: activeRii.move.deformation.travel, progress: playback.progress, onSeek: playback.seek,
                      onRelease: activeRii.replay ? undefined : () => commitRii(activeRii) },
                    rawPaths: previewProjection.projection ? undefined : previewGeometry.components.map(path => path.map(([x, y]) => [x, y])),
                  } : undefined}
                  onSelect={index => setSelected(guided || index !== selectedCrossing ? index : null)} />
              </section>}
              {guided && observed.projection && shownState && <section className="viewer">
                <div className="viewer-heading"><Activity size={17} /><h2>计算用平滑态</h2></div>
                <SmoothingStateView projection={observed.projection} choices={shownState.choices} selected={selectedCrossing}
                  expectedCircles={shownState.circles} />
              </section>}
            </div>
            {guided && (calculation.result && diagram
              ? <BracketDerivation braid={frame.braid} diagram={diagram} result={calculation.result.bracket} selected={selectedCrossing} select={setSelected}
                progress={progress} onChange={updateDerivation} matched={localReady}
                onRead={() => readFromWorkbench(derivationLessons[progress.step])} onLearn={openNode} />
              : <section className="derivation-panel" aria-label="逐步推导">
                <p role="status">{calculation.error ?? observed.error ?? (calculation.cancelled ? '计算已取消。' : '正在精确计算…')}</p>
                {calculation.busy && <button onClick={calculation.cancel}>取消计算</button>}
                {calculation.cancelled && <button onClick={calculation.resume}>重新计算</button>}
              </section>)}
          </div>
          {activeRii && <RiiPlayback title={activeRii.move.title} progress={playback.progress} touchProgress={activeRii.move.deformation.touchProgress}
            playing={playback.playing} replay={activeRii.replay} previewCrossings={previewProjection.projection?.crossings.length} projectionIssue={previewProjection.error}
            onSeek={playback.seek} onPlay={playback.playTo} onPause={playback.pause} onCommit={() => commitRii(activeRii)} onClose={closeRii} />}
          {!activeRii && frame.rii && frame.evidence && <section className="rii-playback" aria-label="当前 RII 证书">
            <div className="rii-heading"><h3>{frame.rii.title}</h3><span className="status good">组合算法检查通过</span></div>
            <p className="muted">核验对应该次闭辫重写。空间曲线按前后投影与端口检查显示。</p>
            <CertificateReceipt {...certificateVerification} />
            <button onClick={() => openCertificate(frame.evidence!)}>查看本次证书</button>
          </section>}
        </>}
        {r3Open && <section hidden={tab !== 'geometry'} className="rii-playback r3-workbench" aria-label="受限 RIII 工作台">
          <div className="rii-heading"><h3>受限 RIII · 完整当前输入</h3><button className="icon-button" aria-label="关闭 RIII 面板" onClick={() => setR3Open(false)}><X size={16} /></button></div>
          <button onClick={() => { append({ braid: { strands: 3, word: [1, 1, 2, 1, -2] }, label: '三股 RIII 示例', action: '载入三股 RIII 示例' });setProjectionKind('xy');setDerivationOpen(false); }}>载入三股 RIII 示例</button>
          <p className="muted">载入示例是新的可撤销输入，不代表已核验变换。当前严格高度窗口及其完整窗外词在下方显示。</p>
          <Suspense fallback={<p>正在载入当前 RIII 检查器接口…</p>}><RiiiCertificatePanel key={r3FrameVersion.current.serial} braid={frame.braid} onLearn={openNode} onDownload={download}
            onApply={after => { append({ ...frame, braid: after, action: '应用受限三股 RIII 窗口', rii: undefined, evidence: undefined }, frame);setProjectionKind('xy');setDerivationOpen(false); }} /></Suspense>
        </section>}
        {tab === 'geometry' && <div className="view-status">
          <span><span className={`status-dot ${!activeRii && observed.projection ? 'green' : 'amber'}`} />{
            activeRii ? '形变预览' : observed.projection ? '数值检查通过' : '投影不可用'}</span>
          <span>{activeRii ? '数学检查器显示已提交的图' : localReady ? '已与闭辫组合图逐端口核对' : '当前投影不支持 RII 操作'}</span>
          <button className="text-button" onClick={() => openNode('projection')}><BookOpen size={14} /> 投影与编码</button>
        </div>}
        {tab === 'algebra' && <AlgebraLab braid={frame.braid} label={frame.label} calculation={calculation}
          projection={observed.projection} projectionError={observed.error} projectionKind={projectionKind} onProjection={changeProjection}
          selected={selectedCrossing} select={selectPolynomialCrossing} matched={localReady} mode={polynomialMode} onMode={selectPolynomial}
          progress={progress} onProgress={updateDerivation} onLearn={openNode} matrix={matrixProgress} onMatrix={updateMatrix}
          onLesson={readFromWorkbench} />}
        {tab === 'surgery' && <SurgeryWorkspace key={surgeryVisit} config={surgeryConfig} onConfig={openSurgery} onChange={changeSurgeryConfig} onLesson={readFromWorkbench}
          onReturn={surgeryReturn ? () => { readLesson(surgeryReturn); requestReadingNavigation(true); setSurgeryReturn(undefined); } : undefined} />}
        {tab === 'drawing' && drawingReturn && <button className="drawing-return-course" onClick={() => { readLesson(drawingReturn); requestReadingNavigation(true); }}>返回刚才的课程</button>}
        {invariantsOpened && <section hidden={tab !== 'invariants'}><Suspense fallback={<p>正在载入不变量脉络…</p>}><InvariantRoutes drawingInput={invariantDrawingInput} onDrawing={returnToCurrentDrawing} history={<Suspense fallback={<p>正在载入文献核读…</p>}><InvariantHistory /></Suspense>} /></Suspense></section>}
        {historyOpened && <section hidden={tab !== 'history'}><Suspense fallback={<p>正在载入结理论历史课程…</p>}><KnotHistory active={tab === 'history'} milestoneId={readHistoryHref(historyHash)?.id} invalid={readHistoryHref(historyHash)?.invalid}/></Suspense></section>}
        {tab === 'academy' && <><nav className="academy-route-tools" aria-label="学院阅读入口"><button onClick={() => enterReadingSpace('course')}>继续上次课程</button><button onClick={() => readLesson('read-diagram')}>按八章目录阅读</button><button onClick={() => enterReadingSpace('index')}>按知识依赖阅读</button><a href="#invariants">同一张图的三条不变量路线</a><a href="#history">按历史问题阅读课程</a></nav><Suspense fallback={<p>正在载入课程学院…</p>}><LearningRoadmap onLesson={readLesson} onDraw={openDrawing} /></Suspense></>}
        {tab === 'proofs' && <><nav className="proof-route-tools"><button onClick={() => returnToWorkbench()}>返回工作台</button><a href="#draw">继续绘制纽结</a><a href="#proofs">全库证明状态</a><a href="#academy">学习路线</a><a href="#invariants">不变量脉络</a></nav><Suspense fallback={<p>正在载入证明注册表…</p>}><TheoremRegistryView theoremId={theoremId} /></Suspense></>}
        {tab === 'spatial' && spatialReturn && <button className="drawing-return-course" onClick={() => { readLesson(spatialReturn); requestReadingNavigation(true); }}>返回刚才的课程</button>}
        {spatialOpened && <Suspense fallback={tab === 'spatial' ? <p>正在打开三维空间建模实验室…</p> : null}><SpatialWorkbench active={tab === 'spatial'} visit={spatialVisit} example={new URLSearchParams(spatialHash.split('?')[1] ?? '').get('example') ?? undefined} /></Suspense>}
        {drawingOpened && <Suspense fallback={tab === 'drawing' ? <p>正在打开自由绘图工作台…</p> : null}><DrawingWorkbench active={tab === 'drawing'} visit={drawingVisit} example={new URLSearchParams(drawingHash.split('?')[1] ?? '').get('example') ?? undefined} onInvariantInput={sendDrawingToInvariants} onInputIntent={revokeInvariantDrawing} /></Suspense>}
        <KnowledgeReader active={tab === 'knowledge'} view={readingView} onView={selectReadingView}
          objectLabel={frame.label} onObject={() => setReaderLibraryOpen(true)}
          onWorkbench={() => returnToWorkbench()}
          documentKey={readingDocument} navigation={readingNavigation}>
        {tab === 'knowledge' && sourceCatalogOpen && <SourceCatalog onLesson={readLesson} onNode={openNode}
          filter={sourceFilter} onFilter={next => { setSourceFilter(next); requestReadingNavigation(false); }} />}
        <CourseLab visible={tab === 'knowledge' && courseMode !== 'index' && !sourceCatalogOpen} mode={courseMode}
          onMode={next => { setCourseMode(next); requestReadingNavigation(next === 'read'); }}
          lessonId={lesson} onLesson={readLesson} visit={courseVisit} braid={frame.braid} label={frame.label}
          projection={observed.projection} projectionError={observed.error} matched={localReady} selected={selectedCrossing}
          onSelect={setSelected} defaultCrossing={frame.preset?.id === 'trefoil' && localReady && diagram?.crossings.length === 3 ? 1 : 0}
          calculation={calculation} derivation={progress} matrix={matrixProgress} onNode={openNode} onRii={openLessonRii}
          onExperiment={openSurgery}
          onExample={id => { const preset = library.find(item => item.id === id); if (preset) selectPreset(preset); }}
          onWorkbench={courseOrigin ? () => returnToWorkbench({ tab: courseOrigin,
            scroll: readingOrigin?.tab === courseOrigin ? readingOrigin.scroll : 0 }) : undefined} />
        {tab === 'knowledge' && courseMode === 'index' && !sourceCatalogOpen && <KnowledgeLab id={entry.id} focus={entry.section} pinned={entry.pinned}
          lookup={lookup} onLookup={changeKnowledgeLookup}
          onSelect={selectEntry} onOpen={openNode} onBackToResults={() => selectEntry(lastSearchEntry.current)}
          navigationVersion={readingNavigation.version} restorePosition={readingNavigation.restore}
          onExperiment={lab => startExperiment(lab, false)} onLesson={readLesson} onReturn={studyOrigin ? returnToDerivation : undefined}
          certificate={certificateVisit && <RiiCertificatePanel evidence={certificateVisit} {...certificateVerification}
            onLearn={openNode} onDownload={download} onHistory={returnToHistory} />}
          onCertificate={journalEvidence ? () => openCertificate(journalEvidence) : undefined} />}
        </KnowledgeReader>
        <section className="journal" hidden={['knowledge', 'surgery', 'drawing', 'spatial', 'proofs', 'academy', 'invariants', 'history'].includes(tab)} ref={journalArea} aria-label="工作记录">
          <div className="journal-bar">
            <button className={`journal-tab ${journal === 'history' ? 'active' : ''}`} onClick={() => { setJournal('history'); setCollapsed(current => ({ ...current, journal: false })); }}><History size={15} /> 操作历史</button>
            <button className={`journal-tab ${journal === 'calculation' ? 'active' : ''}`} onClick={() => { setJournal('calculation'); setCollapsed(current => ({ ...current, journal: false })); }}><Activity size={15} /> 计算日志</button>
            <button className={`journal-tab ${journal === 'certificate' ? 'active' : ''}`} onClick={() => { setJournal('certificate'); setCollapsed(current => ({ ...current, journal: false })); }}><ShieldCheck size={15} /> 证书{journalEvidence && <span className="status-dot green" />}</button>
            <button className="icon-button journal-collapse" aria-expanded={!collapsed.journal} aria-label={collapsed.journal ? '展开工作记录' : '折叠工作记录'} onClick={() => show('journal')}><ChevronDown size={16} /></button>
          </div>
          {!collapsed.journal && <div className="journal-body">
            {journal === 'history' && <div className="journal-entries">{workspace.frames.map((entry, index) => ({ entry, index })).reverse().map(({ entry, index }) =>
              <div className={`journal-entry ${index === workspace.cursor ? 'active' : ''}`} key={index}>
                <button onClick={() => moveCursor(index)} aria-current={index === workspace.cursor ? 'step' : undefined}><CircleDot size={13} /> {entry.action}</button>
                {entry.evidence ? <div className="journal-actions">
                  {entry.rii && <button className="text-button" onClick={() => replayRii(index)}>回放变换</button>}
                  <button className="text-button" onClick={() => { moveCursor(index); openCertificate(entry.evidence!); }}>查看证书</button>
                </div> : <small>{entry.braid.word.length} 个辫交叉</small>}
              </div>)}</div>}
            {journal === 'calculation' && <div className="journal-log">{calculation.result ? `完成 ${calculation.result.bracket.states.length} 个平滑状态及 Burau 余子式。` :
              calculation.error ?? observed.error ?? (calculation.cancelled ? '已取消。' : '正在计算…')}
              {calculation.busy && <button onClick={calculation.cancel}>取消</button>}{calculation.cancelled && <button onClick={calculation.resume}>重新计算</button>}</div>}
            {journal === 'certificate' && <div className="journal-log">{journalEvidence ? journalEvidence.title : '当前操作没有 RII 证书。'}
              {journalEvidence && <button onClick={() => openCertificate(journalEvidence)}>打开对应的证书条目</button>}</div>}
          </div>}
        </section>
      </main>
      {!inspectorHidden && !['knowledge', 'surgery', 'drawing', 'spatial', 'proofs', 'academy', 'invariants', 'history'].includes(tab) && <Inspector braid={frame.braid} diagram={diagram} calculation={calculation.result} selected={selected} busy={calculation.busy}
        onSelect={index => tab === 'algebra' ? selectPolynomialCrossing(index) : setSelected(guided || index !== selectedCrossing ? index : null)}
        onAlgebra={openDerivation} onLearn={openNode} onClose={() => show('inspector')} />}
    </div>
    <footer className="app-footer"><span><span className="status-dot green" /> 浏览器内精确计算</span>
      <a href={`${import.meta.env.BASE_URL}THIRD_PARTY_NOTICES.md`} target="_blank" rel="noreferrer">第三方许可</a>
      <span>Lean 4.24 <span className="footer-separator">·</span> {auditFor('KnotLab.Certificate.check_sound') ? '静态声明审计已保存 · 实时核验需本机服务' : '证明审计待生成'}</span></footer>
  </div>;
}
