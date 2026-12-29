import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Icon from './Icon.jsx';
import AssistantText from './AssistantText.mjs';
import Landing from './Landing.jsx';
import Wallpaper from './Wallpaper.jsx';
import { STORAGE_KEY, loadWorkspace, newConversation, requestChat, requestJson, validateFile, viewFromHash } from './data.mjs';

const prompts = [
  { icon: 'box', text: 'Đơn hàng TRK0001617 hiện đang ở đâu?' },
  { icon: 'file', text: 'Quy trình đóng gói hàng dễ vỡ yêu cầu những vật tư gì?' },
  { icon: 'shield', text: 'Hàng hóa bị vỡ khi không mua bảo hiểm thì được bồi thường như thế nào?' },
  { icon: 'sparkles', text: 'Đơn TRK0001617 bị trễ giao, theo chính sách tôi có được bồi thường cước không?' },
];
const navigation = [
  { id: 'chat', icon: 'chat', label: 'Trò chuyện', tile: 'bg-accent' },
  { id: 'documents', icon: 'folder', label: 'Tài liệu', tile: 'bg-[linear-gradient(#58a6f2,#1c62c4)]' },
  { id: 'saved', icon: 'bookmark', label: 'Đã lưu', tile: 'bg-[linear-gradient(#f7ad3e,#d2641c)]' },
];
const tools = [
  { id: 'search', icon: 'search', label: 'Tìm kiếm', tile: 'bg-[linear-gradient(#8f99a1,#59636b)]' },
  { id: 'settings', icon: 'settings', label: 'Cài đặt', tile: 'bg-[linear-gradient(#626b73,#30363c)]' },
];
const themes = [
  { id: 'light', icon: 'sun', label: 'Sáng', description: 'Nền sáng, độ tương phản quen thuộc.' },
  { id: 'dark', icon: 'moon', label: 'Tối', description: 'Dịu mắt hơn trong môi trường thiếu sáng.' },
  { id: 'doom', icon: 'doom', label: 'Dr. Doom', description: 'Xanh lục Latveria, bạc kim loại.' },
  { id: 'strange', icon: 'strange', label: 'Dr. Strange', description: 'Đỏ áo choàng, vàng đồng, nền đen than.' },
];
const iconButton = 'inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-raised hover:text-ink disabled:opacity-45';
const primaryButton = 'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-45';
const secondaryButton = 'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-line bg-raised px-4 py-2.5 text-sm font-medium hover:border-muted disabled:opacity-45';
const spinner = 'inline-block size-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-muted motion-reduce:animate-none';
const page = 'min-h-0 flex-1 overflow-y-auto px-10 py-8 phone:px-5 phone:py-6';

function readLocal(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function transition(animated, update, afterUpdate) {
  const apply = () => { flushSync(update); afterUpdate?.(); };
  if (!animated || !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
  document.startViewTransition(apply).ready.catch(() => { /* A newer transition replaced this one; the update still ran. */ });
}

function ThemeOptions({ theme, onChange }) {
  return <div className="flex flex-col gap-1" role="group" aria-label="Lựa chọn giao diện">{themes.map(item => <button type="button" key={item.id} aria-pressed={theme === item.id} onClick={() => onChange(item.id)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-raised aria-pressed:bg-soft aria-pressed:text-soft-ink">
    <Icon name={item.icon} size={22} /><span className="min-w-0 flex-1"><strong className="block text-sm font-medium">{item.label}</strong><span className="mt-0.5 block text-[13px] leading-normal text-muted">{item.description}</span></span>{theme === item.id && <Icon name="check" size={18} />}
  </button>)}</div>;
}

function WindowControls({ zoomed, onClose, onMinimize, onZoom }) {
  const controls = [
    ['Về trang giới thiệu', 'bg-[#ff5f57]', 'm8 8 8 8m0-8-8 8', onClose],
    ['Thu xuống dock', 'bg-[#febc2e]', 'M7 12h10', onMinimize],
    [zoomed ? 'Thu nhỏ cửa sổ' : 'Phóng to cửa sổ', 'bg-[#28c840]', zoomed ? 'M7 12h10' : 'M12 7v10M7 12h10', onZoom],
  ];
  return <div className="group -ml-1.5 flex shrink-0 phone:hidden">{controls.map(([label, color, glyph, onClick]) => <button key={color} className="flex size-6 items-center justify-center rounded-full" aria-label={label} title={label} onClick={onClick}><span className={`flex size-3.25 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_#0000001f] ${color}`}><svg viewBox="0 0 24 24" className="size-3 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100" fill="none" stroke="#000000a6" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d={glyph} /></svg></span></button>)}</div>;
}

export default function App() {
  const [conversations, setConversations] = useState(() => {
    const restored = loadWorkspace(readLocal(STORAGE_KEY));
    return restored.length ? restored : [newConversation()];
  });
  const [activeId, setActiveId] = useState(() => conversations[0].id);
  const [view, setView] = useState(() => viewFromHash(window.location.hash));
  const [minimized, setMinimized] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [drafts, setDrafts] = useState({});
  const [mode, setMode] = useState('fast');
  const [theme, setTheme] = useState(() => {
    const saved = readLocal('one61.theme');
    return themes.some(item => item.id === saved) ? saved : 'light';
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const [pendingId, setPendingId] = useState(null);
  const [typingId, setTypingId] = useState(null);
  const finishTyping = useCallback(() => setTypingId(null), []);
  const [uploading, setUploading] = useState(false);
  const [uploadLabel, setUploadLabel] = useState('');
  const [health, setHealth] = useState(null);
  const [toast, setToast] = useState('');
  const [storageError, setStorageError] = useState(false);
  const [modal, setModal] = useState('');
  const [search, setSearch] = useState('');
  const [now, setNow] = useState(new Date());
  const fileInput = useRef(null);
  const textarea = useRef(null);
  const bottom = useRef(null);
  const dialog = useRef(null);
  const themePicker = useRef(null);
  const dock = useRef(null);
  const controller = useRef(null);
  const active = conversations.find(c => c.id === activeId) || conversations[0];
  const draft = drafts[active.id] || '';
  const typing = view === 'chat' && active.messages.some(message => message.id === typingId);
  const busy = Boolean(pendingId) || typing || uploading;
  const brandIcon = theme === 'doom' || theme === 'strange' ? theme : 'layers';
  const saved = conversations.flatMap(c => c.messages.filter(m => m.saved).map(m => ({ ...m, conversation: c })));

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations)); setStorageError(false); }
    catch { setStorageError(true); }
  }, [conversations]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('one61.theme', theme); } catch { /* Theme still works without storage. */ }
  }, [theme]);

  useEffect(() => {
    let alive = true;
    const check = async () => {
      try {
        const data = await requestJson('/health', { signal: AbortSignal.timeout(5000) });
        if (alive) setHealth(data.status === 'healthy' ? data : false);
      } catch { if (alive) setHealth(false); }
    };
    check();
    const interval = setInterval(check, 30000);
    const clock = setInterval(() => setNow(new Date()), 60000);
    return () => { alive = false; clearInterval(interval); clearInterval(clock); };
  }, []);

  useEffect(() => {
    const keyboard = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); setSearch(''); setModal('search');
      }
    };
    window.addEventListener('keydown', keyboard);
    return () => window.removeEventListener('keydown', keyboard);
  }, []);

  useEffect(() => {
    if (modal) {
      dialog.current?.showModal();
      // React's autoFocus runs before the dialog opens, so showModal() would focus the close button.
      dialog.current?.querySelector('input')?.focus();
    }
    else dialog.current?.close();
  }, [modal]);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'end' }); }, [active.messages.length, pendingId, view]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  function updateConversation(id, transform) {
    setConversations(current => current.map(c => c.id === id ? transform(c) : c));
  }

  function showView(nextView, focusComposer = false) {
    const windowChanges = minimized || (view === 'landing') !== (nextView === 'landing');
    transition(windowChanges, () => {
      setTypingId(null); setMinimized(false); setSidebarOpen(false); setView(nextView);
    }, () => { if (focusComposer) textarea.current?.focus(); });
  }

  function openView(nextView, focusComposer) {
    if (nextView !== view) window.history.pushState(null, '', nextView === 'landing' ? window.location.pathname + window.location.search : `#${nextView}`);
    showView(nextView, focusComposer);
  }

  useEffect(() => {
    const onPopState = () => showView(viewFromHash(window.location.hash));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  });

  function minimize() {
    transition(true, () => setMinimized(true), () => dock.current?.querySelector('[aria-current]')?.focus());
  }

  function startConversation(text = '') {
    const empty = conversations.find(c => !c.messages.length && !c.documents.length && !drafts[c.id]);
    const next = empty || newConversation();
    if (!empty) setConversations(current => [next, ...current]);
    if (text) setDrafts(current => ({ ...current, [next.id]: text }));
    setActiveId(next.id); openView('chat', true);
  }

  function selectConversation(id) {
    setActiveId(id); openView('chat'); setModal('');
  }

  function fillPrompt(text) {
    setDrafts(current => ({ ...current, [active.id]: text })); openView('chat', true);
  }

  async function send(event) {
    event?.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    const sessionId = active.id;
    const history = active.messages;
    const userMessage = { id: crypto.randomUUID(), role: 'user', text };
    updateConversation(sessionId, c => ({ ...c, title: c.messages.length ? c.title : text.slice(0, 42), messages: [...c.messages, userMessage] }));
    setDrafts(current => ({ ...current, [sessionId]: '' })); setPendingId(sessionId);
    const abort = new AbortController(); controller.current = abort;
    try {
      const result = await requestChat(sessionId, text, mode, history, AbortSignal.any([abort.signal, AbortSignal.timeout(180000)]));
      const answerId = crypto.randomUUID();
      setTypingId(answerId);
      updateConversation(sessionId, c => ({ ...c, messages: [...c.messages, {
        id: answerId, role: 'assistant', text: result.response.message,
        citations: Array.isArray(result.citations) ? result.citations : [], verification: result.verification,
        metadata: result.metadata, suggestions: Array.isArray(result.response.suggestions) ? result.response.suggestions.filter(s => typeof s === 'string') : [],
      }] }));
    } catch (error) {
      const message = error.name === 'AbortError' ? 'Đã dừng trả lời. Bạn có thể gửi lại câu hỏi.'
        : error.name === 'TimeoutError' ? 'Phản hồi mất quá nhiều thời gian. Hãy thử lại.' : error.message;
      updateConversation(sessionId, c => ({ ...c, messages: [...c.messages, { id: crypto.randomUUID(), role: 'assistant', text: message, error: true, retry: text }] }));
    } finally { setPendingId(null); controller.current = null; }
  }

  async function uploadFiles(files) {
    if (busy || !files.length) return;
    const sessionId = active.id;
    setUploading(true);
    for (const file of files) {
      const invalid = validateFile(file);
      if (invalid) { setToast(`${file.name}: ${invalid}`); continue; }
      setUploadLabel(`Đang xử lý ${file.name}…`);
      try {
        const body = new FormData(); body.append('file', file); body.append('conversation_id', sessionId);
        const result = await requestJson('/api/test/upload', { method: 'POST', body, signal: AbortSignal.timeout(180000) });
        if (typeof result.filename !== 'string' || typeof result.document_id !== 'string') throw new Error('Thông tin tài liệu từ máy chủ không hợp lệ.');
        updateConversation(sessionId, c => ({ ...c, documents: [...c.documents, { ...result, size: file.size, uploadedAt: new Date().toISOString() }] }));
        setToast(`Đã thêm ${result.filename}. Tài liệu sẵn sàng để hỏi đáp.`);
      } catch (error) {
        setToast(`${file.name}: ${error.name === 'TimeoutError' ? 'Hết thời gian tải lên. Hãy thử lại.' : error.message}`);
      }
    }
    setUploading(false); setUploadLabel('');
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); setToast('Đã sao chép câu trả lời.'); }
    catch { setToast('Không thể sao chép. Hãy chọn nội dung và sao chép thủ công.'); }
  }

  function exportWorkspace() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(conversations, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'one61-conversations.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); setToast('Đã xuất lịch sử trò chuyện.');
  }

  function renderMessage(message, conversationId = active.id) {
    if (message.role === 'user') return <article key={message.id} className="mb-7 flex justify-end"><div className="max-w-[80%] rounded-[20px] rounded-br-md bg-accent px-4.5 py-2.5 leading-relaxed wrap-anywhere whitespace-pre-wrap text-white phone:max-w-[90%]">{message.text}</div></article>;
    return <article key={message.id} className="mb-8 flex items-start gap-3.5 phone:gap-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-soft text-soft-ink"><Icon name={brandIcon} size={19} /></span>
      <div className="min-w-0 flex-1 pt-0.5 leading-[1.7]">
        <div className={message.error ? 'text-danger' : ''}><AssistantText text={message.text} animate={view === 'chat' && typingId === message.id && !message.error} onComplete={finishTyping} /></div>
        {message.verification && <p className={`mt-3 flex flex-wrap items-center gap-1.5 text-[13px] ${message.verification.is_verified ? 'text-soft-ink' : 'text-warn'}`}>
          <Icon name="shield" size={16} />{message.verification.is_verified ? 'Đã đối chiếu nguồn' : 'Cần kiểm tra thêm'}
          {Number.isFinite(message.verification.confidence_score) && <span className="text-muted">({Math.round(message.verification.confidence_score * 100)}% tin cậy)</span>}
        </p>}
        {message.verification?.disclaimer && <p className="mt-1.5 text-[13px] text-warn">{message.verification.disclaimer}</p>}
        {message.citations?.length > 0 && <details className="mt-3 rounded-lg bg-raised px-3.5 py-2.5 text-[13px]"><summary>{message.citations.length} nguồn tham khảo</summary>
          {message.citations.map((citation, index) => <div key={index} className="mt-2.5 border-t border-line pt-2.5 wrap-anywhere"><strong className="font-medium">{citation.source_name || citation.source_id || `Nguồn ${index + 1}`}</strong><div className="text-muted"><AssistantText text={citation.chunk_text} /></div></div>)}
        </details>}
        {!message.error && <div className="mt-2 -ml-2 flex items-center gap-0.5">
          <button className={iconButton} title="Sao chép" aria-label="Sao chép câu trả lời" onClick={() => copy(message.text)}><Icon name="copy" size={17} /></button>
          <button className={`${iconButton} aria-pressed:bg-soft aria-pressed:text-soft-ink`} title={message.saved ? 'Bỏ lưu' : 'Lưu câu trả lời'} aria-label="Lưu câu trả lời" aria-pressed={Boolean(message.saved)} onClick={() => updateConversation(conversationId, c => ({ ...c, messages: c.messages.map(m => m.id === message.id ? { ...m, saved: !m.saved } : m) }))}><Icon name="bookmark" size={17} /></button>
          {Number.isFinite(message.metadata?.processing_time_ms) && <span className="ml-1.5 text-xs text-muted">{(message.metadata.processing_time_ms / 1000).toFixed(1)} giây</span>}
        </div>}
        {message.error && <button className={`${secondaryButton} mt-3`} onClick={() => fillPrompt(message.retry)} disabled={busy}>Thử lại</button>}
        {view === 'chat' && message.suggestions?.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{message.suggestions.slice(0, 3).map((suggestion, index) => <button key={index} className="rounded-full border border-line px-3.5 py-1.5 text-left text-[13px] hover:border-muted hover:bg-raised" onClick={() => fillPrompt(suggestion)}>{suggestion}</button>)}</div>}
      </div>
    </article>;
  }

  const history = conversations.filter(c => c.messages.length || c.documents.length);
  const query = search.toLocaleLowerCase('vi');
  const results = modal === 'search' ? history.filter(c => `${c.title} ${c.messages.map(m => m.text).join(' ')}`.toLocaleLowerCase('vi').includes(query)) : [];
  const windowControls = <WindowControls zoomed={zoomed} onClose={() => openView('landing')} onMinimize={minimize} onZoom={() => setZoomed(!zoomed)} />;
  const count = value => <span className="ml-3 align-middle text-base font-normal text-muted">{value}</span>;

  function openTool(id) { setSearch(''); setModal(id); }

  function dockItem(item, onClick, current) {
    return <button key={item.id} className="dock-item group relative flex flex-col items-center phone:flex-1 phone:gap-1 phone:rounded-lg phone:py-1.5 phone:text-muted phone:aria-[current]:text-soft-ink" aria-current={current ? 'page' : undefined} onClick={onClick}>
      <span className={`flex size-12 items-center justify-center rounded-[13px] text-white shadow-[inset_0_1px_0_#ffffff4d,0_2px_5px_#00000033] phone:size-6 phone:bg-transparent phone:bg-none phone:text-inherit phone:shadow-none ${item.tile}`}><Icon name={item.icon} size={26} /></span>
      <span className="pointer-events-none absolute -top-10 rounded-md bg-surface px-2.5 py-1 text-[13px] whitespace-nowrap text-ink opacity-0 shadow-window group-hover:opacity-100 group-focus-visible:opacity-100 phone:static phone:bg-transparent phone:p-0 phone:text-xs phone:text-inherit phone:opacity-100 phone:shadow-none">{item.label}</span>
      <span className={`mt-1 size-1 rounded-full phone:hidden ${current ? 'bg-ink' : ''}`} />
    </button>;
  }

  return <div className="relative flex h-dvh flex-col overflow-hidden bg-surface font-sans text-[15px] text-ink antialiased">
    <Wallpaper />
    <header className="relative z-10 flex h-8 shrink-0 items-center justify-between gap-4 bg-glass px-4 text-[13px] backdrop-blur-2xl phone:h-11">
      <div className="flex items-center gap-1">
        <button className="flex items-center gap-2 rounded px-2 py-1 font-semibold" title="Trang giới thiệu" onClick={() => openView('landing')}><Icon name={brandIcon} size={18} />One61</button>
        {view === 'landing' && <nav aria-label="Điều hướng chính" className="flex phone:hidden">{navigation.map(item => <button key={item.id} className="rounded px-2.5 py-1 hover:bg-raised" onClick={() => openView(item.id)}>{item.label}</button>)}</nav>}
      </div>
      <div className="flex items-center gap-1">
        <button type="button" className="flex items-center gap-1.5 rounded px-2 py-1 [anchor-name:--theme-trigger] hover:bg-raised" popoverTarget="theme-picker"><Icon name={themes.find(item => item.id === theme).icon} size={16} />Giao diện</button>
        <button className="rounded px-2 py-1 hover:bg-raised" onClick={() => setModal('help')}>Trợ giúp</button>
        <time className="pl-2 tabular-nums phone:hidden" dateTime={now.toISOString()}>{new Intl.DateTimeFormat('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(now)}</time>
      </div>
    </header>

    {view === 'landing' ? <Landing prompts={prompts} onAsk={startConversation} onOpen={() => openView('chat', true)} onDocuments={() => openView('documents')} /> : <>
      <div className={`relative flex min-h-0 flex-1 items-center justify-center phone:p-0 ${zoomed ? 'p-2 pb-0' : 'px-8 pt-5'}`}>
        <section aria-label="Cửa sổ One61" hidden={minimized} className={`vt-window relative flex size-full overflow-hidden rounded-xl bg-surface shadow-window phone:max-h-none phone:max-w-none phone:rounded-none ${zoomed ? '' : 'max-h-210 max-w-300'}`}>
          {sidebarOpen && <button className="absolute inset-0 z-6 hidden bg-black/40 phone:block" aria-label="Đóng thanh bên" onClick={() => setSidebarOpen(false)} />}
          <aside aria-label="Lịch sử trò chuyện" className={`w-64 shrink-0 flex-col border-r border-line bg-raised ${sidebarHidden ? 'hidden' : 'flex'} ${sidebarOpen ? 'phone:absolute phone:inset-y-0 phone:left-0 phone:z-7 phone:flex phone:w-72' : 'phone:hidden'}`}>
            <div className="flex h-13 shrink-0 items-center px-4.5 phone:h-3">{windowControls}</div>
            <div className="px-3 pb-3"><button className={`${primaryButton} w-full`} onClick={() => startConversation()}><Icon name="plus" size={18} />Cuộc trò chuyện mới</button></div>
            <h2 className="px-5 pt-2 pb-1.5 text-[13px] font-medium text-muted">Gần đây</h2>
            <nav aria-label="Cuộc trò chuyện gần đây" className="min-h-0 flex-1 overflow-y-auto px-3">{history.length ? history.map(c => <button key={c.id} className="block w-full truncate rounded-lg px-2.5 py-2 text-left text-sm hover:bg-surface aria-[current]:bg-soft aria-[current]:text-soft-ink" aria-current={c.id === active.id ? 'true' : undefined} onClick={() => selectConversation(c.id)} title={c.title}>{c.title}</button>) : <p className="px-2.5 py-1 text-sm leading-relaxed text-muted">Câu hỏi bạn gửi sẽ xuất hiện ở đây.</p>}</nav>
            <button className="flex items-center gap-2.5 border-t border-line px-5 py-3.5 text-left text-[13px] text-muted hover:text-ink" onClick={() => openTool('settings')}><i className={`size-2 shrink-0 rounded-full ${health ? 'bg-[#2fa84f]' : 'bg-[#e0912f]'}`} />{health === null ? 'Đang kết nối máy chủ' : health ? 'Đã kết nối máy chủ' : 'Chưa kết nối máy chủ'}</button>
          </aside>

          <main className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-13 shrink-0 items-center gap-2 border-b border-line px-3">
              {sidebarHidden && <div className="pl-1.5 phone:hidden">{windowControls}</div>}
              <button className={iconButton} aria-label="Ẩn hoặc hiện thanh bên" title="Thanh bên" onClick={() => { if (window.matchMedia('(width < 761px)').matches) setSidebarOpen(!sidebarOpen); else setSidebarHidden(!sidebarHidden); }}><Icon name="sidebar" size={20} /></button>
              <strong className="min-w-0 flex-1 truncate text-sm font-semibold">{view === 'chat' ? active.title : navigation.find(n => n.id === view).label}</strong>
              <span className={sidebarHidden ? '' : 'hidden phone:block'}><button className={iconButton} aria-label="Cuộc trò chuyện mới" title="Cuộc trò chuyện mới" onClick={() => startConversation()}><Icon name="plus" size={20} /></button></span>
            </header>
            {storageError && <p role="alert" className="border-b border-line px-5 py-2.5 text-[13px] text-warn">Không thể lưu lịch sử trên máy. Xuất lịch sử trong Cài đặt trước khi đóng trang.</p>}

            {view === 'chat' && <>
              <div className={`${page} flex flex-col`}>
                {!active.messages.length ? <div className="m-auto w-full max-w-160">
                  <h1 className="text-[32px] leading-tight font-semibold tracking-[-.025em] phone:text-[26px]">Bạn cần tra gì?</h1>
                  <p className="mt-2.5 leading-relaxed text-muted">Chọn một câu mẫu để sửa, hoặc nhập câu hỏi bên dưới.</p>
                  <ul className="mt-6 divide-y divide-line border-y border-line">{prompts.map(prompt => <li key={prompt.text}><button className="flex w-full items-start gap-3.5 py-3.5 text-left leading-relaxed hover:text-soft-ink" onClick={() => fillPrompt(prompt.text)}><Icon name={prompt.icon} size={20} className="mt-0.5 text-muted" /><span>{prompt.text}</span></button></li>)}</ul>
                </div> : <div className="mx-auto w-full max-w-180" role="log" aria-label="Cuộc trò chuyện" aria-live="polite">{active.messages.map(m => renderMessage(m))}{pendingId === active.id && <p className="mb-7 flex items-center gap-3 text-muted"><span className={spinner} />{mode === 'reasoning' ? 'Đang phân tích sâu…' : 'Đang tìm câu trả lời…'}</p>}<div ref={bottom} /></div>}
              </div>
              <div className="mx-auto w-full max-w-200 shrink-0 px-10 pb-4 phone:px-4 phone:pb-3">
                {active.documents.length > 0 && <button className="mb-2 flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] text-muted hover:bg-raised hover:text-ink" onClick={() => openView('documents')}><Icon name="file" size={16} />{active.documents.length} tài liệu trong cuộc trò chuyện</button>}
                {uploading && <p className="mb-2 flex items-center gap-2 text-[13px] text-muted" role="status"><span className={spinner} />{uploadLabel}</p>}
                <form className="vt-composer rounded-2xl border border-line bg-surface px-3 pt-3 pb-2.5 shadow-[0_2px_10px_#0000000f] focus-within:border-muted" onSubmit={send}>
                  <textarea className="block max-h-40 min-h-9 w-full field-sizing-content resize-none bg-transparent px-2 pt-1 pb-2 leading-relaxed outline-none placeholder:text-muted phone:text-base" ref={textarea} value={draft} onChange={e => setDrafts(current => ({ ...current, [active.id]: e.target.value }))} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} placeholder="Nhập mã vận đơn hoặc câu hỏi" aria-label="Câu hỏi cho One61" maxLength={12000} rows={1} />
                  <div className="flex items-center gap-1.5">
                    <button type="button" className={iconButton} title="Đính kèm tài liệu" aria-label="Đính kèm tài liệu" disabled={busy} onClick={() => fileInput.current?.click()}><Icon name="paperclip" size={19} /></button>
                    <select className="h-9 rounded-lg bg-transparent px-2 text-[13px] text-muted hover:bg-raised [&>option]:bg-surface [&>option]:text-ink" aria-label="Chế độ trả lời" value={mode} onChange={e => setMode(e.target.value)} disabled={busy}><option value="fast">Trả lời nhanh</option><option value="reasoning">Phân tích sâu</option></select>
                    {pendingId || typing ? <button type="button" className="ml-auto flex size-9 items-center justify-center rounded-full bg-accent text-white hover:bg-accent-hover" aria-label="Dừng trả lời" title="Dừng trả lời" onClick={() => pendingId ? controller.current?.abort() : finishTyping()}><Icon name="stop" size={18} /></button>
                      : <button type="submit" className="ml-auto flex size-9 items-center justify-center rounded-full bg-accent text-white enabled:hover:bg-accent-hover disabled:bg-raised disabled:text-muted" aria-label="Gửi câu hỏi" title="Gửi câu hỏi" disabled={!draft.trim() || busy}><Icon name="up" size={20} /></button>}
                  </div>
                </form>
                <p className="mt-2.5 text-center text-xs text-muted">AI có thể mắc lỗi. Hãy kiểm tra thông tin quan trọng.</p>
              </div>
            </>}

            {view === 'documents' && <div className={page}><div className="mx-auto max-w-200">
              <div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><h1 className="text-[28px] leading-tight font-semibold tracking-[-.02em]">Tài liệu{count(active.documents.length)}</h1><p className="mt-2 leading-relaxed text-muted">Dùng trong cuộc trò chuyện “{active.title}”.</p></div><button className={primaryButton} disabled={busy} onClick={() => fileInput.current?.click()}><Icon name="plus" size={18} />Thêm tài liệu</button></div>
              <button className="mt-6 flex w-full flex-col items-center rounded-xl border border-dashed border-muted/60 px-4 py-9 hover:bg-raised disabled:opacity-45" disabled={busy} onClick={() => fileInput.current?.click()} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); uploadFiles(Array.from(e.dataTransfer.files)); }}>
                {uploading ? <span className={spinner} /> : <Icon name="upload" size={28} className="text-muted" />}<strong className="mt-3 font-medium wrap-anywhere">{uploading ? uploadLabel : 'Thả tài liệu vào đây hoặc nhấn để chọn'}</strong><span className="mt-1.5 text-[13px] text-muted">PDF, DOCX, TXT, MD, CSV, JSON. Tối đa 25 MB mỗi tệp.</span>
              </button>
              {active.documents.length > 0 && <ul className="mt-6 divide-y divide-line">{active.documents.map((document, index) => <li className="flex items-center gap-3.5 py-3.5" key={document.document_id || index}><Icon name="file" size={26} className="text-muted" /><div className="min-w-0 flex-1"><strong className="block font-medium wrap-anywhere">{document.filename}</strong><span className="text-[13px] text-muted">{document.size ? `${(document.size / 1024).toFixed(0)} KB, ` : ''}{document.chunks_created} đoạn nội dung</span></div><button className={secondaryButton} aria-label={`Hỏi về ${document.filename}`} onClick={() => fillPrompt(`Tóm tắt những nội dung chính trong tài liệu ${document.filename}.`)}>Hỏi</button></li>)}</ul>}
            </div></div>}

            {view === 'saved' && <div className={page}><div className="mx-auto max-w-180">
              <h1 className="text-[28px] leading-tight font-semibold tracking-[-.02em]">Đã lưu{count(saved.length)}</h1>
              {saved.length ? <div className="divide-y divide-line">{saved.map(m => <div className="py-6 [&>article]:mb-0" key={m.id}><button className="mb-4 flex max-w-full items-center gap-2 text-[13px] text-muted hover:text-ink" onClick={() => selectConversation(m.conversation.id)}><Icon name="chat" size={16} /><span className="truncate">{m.conversation.title}</span></button>{renderMessage(m, m.conversation.id)}</div>)}</div>
                : <><p className="mt-3 max-w-[52ch] leading-relaxed text-muted">Chưa có câu trả lời nào. Nhấn <Icon name="bookmark" size={16} /> dưới một câu trả lời để giữ lại ở đây.</p><button className={`${secondaryButton} mt-5`} onClick={() => openView('chat', true)}>Mở trò chuyện</button></>}
            </div></div>}
          </main>
        </section>
      </div>
      <nav ref={dock} aria-label="Dock" className="vt-dock relative z-8 mx-auto my-2.5 flex shrink-0 items-end gap-2.5 rounded-[20px] bg-glass px-3 pt-2.5 pb-1 shadow-window backdrop-blur-2xl phone:m-0 phone:w-full phone:gap-0 phone:rounded-none phone:border-t phone:border-line phone:px-1 phone:pt-1 phone:pb-[max(4px,env(safe-area-inset-bottom))] phone:shadow-none">
        {navigation.map(item => dockItem(item, () => openView(item.id), view === item.id))}
        <span className="mx-0.5 mb-2 h-12 w-px self-center bg-line phone:hidden" />
        {tools.map(item => dockItem(item, () => openTool(item.id)))}
      </nav>
    </>}

    <input ref={fileInput} className="sr-only" type="file" accept=".pdf,.docx,.txt,.md,.csv,.json" multiple tabIndex={-1} aria-label="Chọn tài liệu" onChange={e => { uploadFiles(Array.from(e.target.files)); e.target.value = ''; }} />
    <div ref={themePicker} id="theme-picker" popover="auto" aria-labelledby="theme-picker-title" className="fixed inset-auto top-[anchor(bottom)] right-[anchor(right)] z-30 m-0 mt-2 w-80 max-w-[calc(100vw-24px)] rounded-xl bg-surface p-2 text-inherit shadow-window [position-anchor:--theme-trigger] [position-try-fallbacks:flip-inline]">
      <h2 id="theme-picker-title" className="px-3 pt-2 pb-2.5 text-sm font-semibold">Giao diện</h2>
      <ThemeOptions theme={theme} onChange={value => { setTheme(value); themePicker.current?.hidePopover(); }} />
    </div>
    {toast && <div className="fixed top-12 right-4 z-20 flex max-w-[calc(100vw-32px)] items-center gap-2.5 rounded-xl bg-surface py-2 pr-2 pl-4 text-sm shadow-window phone:top-14 sm:max-w-100" role="status"><span className="wrap-anywhere">{toast}</span><button className={iconButton} aria-label="Đóng thông báo" onClick={() => setToast('')}><Icon name="close" size={17} /></button></div>}

    <dialog ref={dialog} className="fixed inset-0 m-auto max-h-[calc(100svh-32px)] w-130 max-w-[calc(100vw-32px)] overflow-y-auto rounded-2xl bg-surface p-0 text-inherit shadow-window backdrop:bg-black/35" onCancel={() => setModal('')} onClose={() => setModal('')} onClick={e => { if (e.target === dialog.current) { const bounds = dialog.current.getBoundingClientRect(); if (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom) setModal(''); } }} aria-labelledby="modal-title">
      <div className="flex items-center justify-between px-6 pt-4 pb-2 phone:px-5"><h2 id="modal-title" className="text-lg font-semibold">{modal === 'search' ? 'Tìm cuộc trò chuyện' : modal === 'settings' ? 'Cài đặt' : 'Trợ giúp'}</h2><button className={`${iconButton} -mr-2`} aria-label="Đóng hộp thoại" onClick={() => setModal('')}><Icon name="close" size={19} /></button></div>
      {modal === 'search' && <div className="px-6 pb-5 phone:px-5">
        <label className="flex items-center gap-3 rounded-lg bg-raised px-3.5 py-2.5 focus-within:outline-2 focus-within:outline-soft-ink"><Icon name="search" size={19} className="text-muted" /><input className="w-full bg-transparent outline-none placeholder:text-muted phone:text-base" value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm trong tiêu đề và nội dung" aria-label="Tìm kiếm cuộc trò chuyện" /></label>
        <div className="-mx-2.5 mt-2.5 max-h-80 overflow-y-auto">{results.map(c => <button className="block w-full rounded-lg px-2.5 py-2.5 text-left hover:bg-raised" key={c.id} onClick={() => selectConversation(c.id)}><strong className="block text-sm font-medium wrap-anywhere">{c.title}</strong><span className="text-[13px] text-muted">{c.messages.length} tin nhắn, {c.documents.length} tài liệu</span></button>)}{!results.length && <p className="px-2.5 py-4 text-sm text-muted">{history.length ? 'Không có cuộc trò chuyện phù hợp. Thử từ khác.' : 'Chưa có cuộc trò chuyện nào để tìm.'}</p>}</div>
      </div>}
      {modal === 'settings' && <div className="divide-y divide-line px-6 pb-3 phone:px-5">
        <div className="pb-5"><h3 className="mb-2 text-sm font-semibold">Giao diện</h3><div className="-mx-3"><ThemeOptions theme={theme} onChange={setTheme} /></div></div>
        <div className="flex flex-wrap items-center justify-between gap-3 py-5"><div><h3 className="text-sm font-semibold">Lịch sử trò chuyện</h3><p className="mt-1 text-[13px] text-muted">Lưu trên trình duyệt này. Xuất để giữ bản sao.</p></div><button className={secondaryButton} onClick={exportWorkspace}><Icon name="download" size={17} />Xuất JSON</button></div>
        <div className="py-5"><h3 className="flex items-center gap-2 text-sm font-semibold"><i className={`size-2 rounded-full ${health ? 'bg-[#2fa84f]' : 'bg-[#e0912f]'}`} />{health ? 'Đã kết nối máy chủ' : 'Chưa kết nối máy chủ'}</h3><p className="mt-1 text-[13px] leading-relaxed text-muted">{health ? (health.rag_initialized ? 'Kho kiến thức sẵn sàng.' : 'Máy chủ hoạt động. Kho kiến thức chưa khởi tạo.') : 'Khởi động dịch vụ FastAPI tại cổng 8000 để chat và tải tài liệu.'}</p></div>
      </div>}
      {modal === 'help' && <div className="px-6 pb-6 phone:px-5"><dl className="divide-y divide-line">{[
        ['Đặt câu hỏi', 'Tra vận đơn, hỏi chính sách hoặc kết hợp cả hai. Chọn “Phân tích sâu” cho câu hỏi cần đối chiếu kỹ.'],
        ['Thêm tài liệu', 'Dùng nút kẹp giấy cạnh ô hỏi. Tài liệu chỉ dùng trong cuộc trò chuyện hiện tại.'],
        ['Tìm lại câu trả lời', 'Lưu câu trả lời để xem trong Đã lưu. Nhấn ⌘ K hoặc Ctrl K để tìm cuộc trò chuyện.'],
      ].map(([title, text]) => <div key={title} className="py-4"><dt className="text-sm font-semibold">{title}</dt><dd className="mt-1 text-sm leading-relaxed text-muted">{text}</dd></div>)}</dl><button className={`${primaryButton} mt-2 w-full`} onClick={() => { setModal(''); openView('chat', true); }}>Mở trò chuyện</button></div>}
    </dialog>
  </div>;
}
