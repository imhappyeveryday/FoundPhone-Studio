import { NativeComposer } from "./DeviceSystem";
import { useSkinState } from "./skinState";
import { useState, Fragment, useEffect, useRef } from "react";
import {
  ChevronLeft,
  Plus,
  CirclePlus,
  Search,
  MessageCircle,
  Users,
  Compass,
  User,
  Camera,
  Phone,
  Video,
  Settings,
  Heart,
  Send,
  Home,
  Play,
  Bookmark,
  MoreHorizontal,
  Mic,
  Smile,
  Grid,
  CheckCheck,
  AtSign,
  Star,
  Music,
  Image as ImageIcon,
  Layers,
  ShoppingBag, Pin,
} from "lucide-react";
import { safeMedia, type Item, type UiValue } from "./schema";
export type SkinProps = {
  ui?: Record<string, UiValue>;
  onUi?: (key: string, value: UiValue) => void;
  appId?: string;
  owner?: string;
  virtualTime?: string;
  name: string;
  items: Item[];
  creator: boolean;
  onRead: (id: string) => void;
  onItem: (i: Item) => void;
  onAdd: () => void;
  onBack: () => void;
  thread: string;
  onThread: (s: string) => void;
};
function Avatar({
  name,
  round = false,
  src = "",
}: {
  name: string;
  round?: boolean;
  src?: string;
}) {
  return (
    <span className={`skin-avatar ${round ? "round" : ""}`}>
      {safeMedia(src)?.startsWith("data:image/") ? (
        <img src={safeMedia(src)} alt="" />
      ) : (
        name.slice(0, 1)
      )}
    </span>
  );
}
function ItemMedia({ item }: { item: Item }) {
  const src = safeMedia(item.media);
  return src ? (
    item.kind === "audio" ? (
      <audio controls src={src} />
    ) : item.kind === "video" ? (
      <video controls playsInline src={src} />
    ) : (
      <img loading="lazy" alt={item.title} src={src} />
    )
  ) : (
    <div className="skin-photo">
      <span>{item.title}</span>
    </div>
  );
}
function MessageList({
  items,
  creator,
  onItem,
  onRead,
  onReachCommonEnd,
  whatsapp = false, extraCount = 0,
}: {
  items: Item[];
  creator: boolean;
  onItem: (i: Item) => void;
  onRead: (id: string) => void;
  onReachCommonEnd?: (atEnd: boolean) => void;
  whatsapp?: boolean; extraCount?: number;
}) {
  const historyItems = whatsapp ? items.filter((i) => i.folder === "历史记录") : [];
  const liveItems = whatsapp ? items.filter((i) => i.folder !== "历史记录") : items; 
  const hasPart2 = liveItems.some((i) => i.id.startsWith("msg-sami-p2-"));
  const part1Count = liveItems.filter((i) => !i.id.startsWith("msg-sami-p2-") && !i.id.startsWith("msg-sami-he-") && !i.id.startsWith("msg-sami-be-")).length;
  const hasBranch = liveItems.some((i) => i.id.startsWith("msg-sami-he-") || i.id.startsWith("msg-sami-be-"));
  const prevHasBranchRef = useRef(hasBranch);
const [visibleCount, setVisibleCount] = useState(() => (hasPart2 ? part1Count + 1 : liveItems.length > 0 ? 1 : 0));
const readTriggeredRef = useRef<Set<string>>(new Set());
const containerRef = useRef<HTMLDivElement>(null);
const historyReturnedRef = useRef(false); const historyTimerRef = useRef<number | null>(null); const justClickedRef = useRef(false); useEffect(() => () => { if (historyTimerRef.current !== null) { window.clearTimeout(historyTimerRef.current); historyTimerRef.current = null; } }, []);
useEffect(() => { if (!whatsapp || creator || visibleCount <= 0) return; const item = liveItems[visibleCount - 1]; if (item && !readTriggeredRef.current.has(item.id)) { readTriggeredRef.current.add(item.id); onRead(item.id); } }, [whatsapp, creator, visibleCount, liveItems, onRead]);
useEffect(() => { if (!whatsapp || creator) return; const el = containerRef.current; if (el && (visibleCount <= 2 || justClickedRef.current || el.scrollHeight - el.scrollTop - el.clientHeight < 120)) el.scrollTop = el.scrollHeight; justClickedRef.current = false; }, [whatsapp, creator, visibleCount]); useEffect(() => { if (whatsapp && !creator && extraCount > 0) { setVisibleCount(liveItems.length); requestAnimationFrame(() => { const el = containerRef.current; if (el) el.scrollTop = el.scrollHeight; }); } }, [whatsapp, creator, extraCount, liveItems.length]);
useEffect(() => { if (whatsapp && !creator && hasBranch && !prevHasBranchRef.current) { prevHasBranchRef.current = true; justClickedRef.current = true; setVisibleCount((prev) => (prev < liveItems.length ? prev + 1 : prev)); } }, [whatsapp, creator, hasBranch, liveItems.length]);
useEffect(() => { if (!whatsapp || creator || !onReachCommonEnd) return; const lastShown = liveItems[visibleCount - 1]; onReachCommonEnd(visibleCount >= liveItems.length && lastShown?.id === "msg-sami-p2-95"); }, [whatsapp, creator, visibleCount, liveItems, onReachCommonEnd]);
useEffect(() => { if (!whatsapp || creator) return; const handler = () => { historyReturnedRef.current = false; containerRef.current?.scrollTo({ top: 0, behavior: "smooth" }); }; window.addEventListener("fp-scroll-history-top", handler); return () => window.removeEventListener("fp-scroll-history-top", handler); }, [whatsapp, creator]); const displayed = whatsapp ? [...historyItems, ...liveItems.slice(0, creator ? liveItems.length : visibleCount)] : items;
  return (
    <div ref={whatsapp ? containerRef : undefined} className={`skin-messages ${whatsapp ? "wa-wallpaper" : ""}`} onClick={() => { if (whatsapp && !creator && visibleCount < liveItems.length) { justClickedRef.current = true; setVisibleCount((prev) => (prev < liveItems.length ? prev + 1 : prev)); } }} onScroll={(e) => { if (!whatsapp || creator || historyItems.length === 0 || historyReturnedRef.current) return; const el = e.currentTarget; if (el.scrollTop <= 32) { if (historyTimerRef.current === null) { historyTimerRef.current = window.setTimeout(() => { historyTimerRef.current = null; historyReturnedRef.current = true; el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); }, 1000); } } else if (historyTimerRef.current !== null) { window.clearTimeout(historyTimerRef.current); historyTimerRef.current = null; } }}>
    {!whatsapp && <div className="skin-date">{items[0]?.time.slice(0, 10)}</div>}
{displayed.map((i, idx) => {
const sameSender = whatsapp && idx > 0 && displayed[idx - 1].outgoing === i.outgoing && displayed[idx - 1].sender === i.sender;
const curDate = i.time.slice(0, 10);
const prevDate = idx > 0 ? displayed[idx - 1].time.slice(0, 10) : "";
const showDate = whatsapp && curDate && curDate !== prevDate;
const waMeta = whatsapp ? <small className="wa-msg-meta">{i.time.slice(-5)}{i.outgoing && <CheckCheck size={12} color={i.read ? "#53bdeb" : "#8696a0"} />}</small> : null;
return (<Fragment key={i.id}>{showDate && <div className="skin-date">{curDate}</div>}<div className={`skin-message ${i.outgoing ? "outgoing" : ""} ${sameSender ? "same-sender" : ""}`}>{!whatsapp && !i.outgoing && <Avatar name={i.sender} src={i.avatar} />}{whatsapp && i.outgoing && waMeta}<button className="skin-bubble" onClick={() => (creator ? onItem(i) : onRead(i.id))}>{["image", "audio", "video"].includes(i.kind) ? <ItemMedia item={i} /> : i.kind === "transfer" ? <div className="skin-transfer">¥ {i.body}<small>转账记录 · 虚构</small></div> : whatsapp && i.kind === "call" ? <span className="skin-call-inline">{i.body.toLowerCase().includes("video") ? <Video size={14} /> : <Phone size={14} />}{i.body}</span> : i.body}{!whatsapp && <small className="wx-message-time">{i.time.slice(-5)} </small>}</button>{whatsapp && !i.outgoing && waMeta}{!whatsapp && i.outgoing && <Avatar name={i.sender} src={i.avatar} />}</div></Fragment>);
})}
    </div>
  );
}
function Compose({
  creator,
  onAdd,
  wa = false, canSend, draft, onDraft, onSend,
}: {
  creator: boolean;
  onAdd: () => void;
  wa?: boolean; canSend?: boolean; draft?: string; onDraft?: (v: string) => void; onSend?: () => void;
}) {
  return (
    <div className={`skin-compose ${wa ? "wa-compose" : ""}`}>
      {wa ? <Plus size={20} /> : <Mic size={20} />}
      {canSend ? <form className="wa-compose-form" onSubmit={(e) => { e.preventDefault(); onSend?.(); }}><input className="wa-real-input" placeholder="输入消息…" value={draft ?? ""} onChange={(e) => onDraft?.(e.target.value)} /><button type="submit" className="wa-send-btn" aria-label="发送"><Send size={15} /></button></form> : <NativeComposer creator={creator} onAdd={onAdd} />}

      <Smile size={21} />
      {wa ? <Mic size={20} /> : <Plus size={22} />}
    </div>
  );
}
export function WeChatSkin(p: SkinProps) {
  const [tab, setTab] = useState("微信"),
    [query, setQuery] = useState(""),
    [moments, setMoments] = useState(false),
    [menu, setMenu] = useState(false),
    [searchOpen, setSearchOpen] = useState(false),
    [utility, setUtility] = useState("");
  const [readThreads, setReadThreads] = useSkinState<string[]>(
    p,
    "readThreads",
    [],
  );
  const conversations = [
    ...new Set(
      p.items
        .filter((i) => !["朋友圈", "我"].includes(i.folder))
        .map((i) => i.title),
    ),
  ];
  const contacts = [
    ...new Set(p.items.map((i) => i.sender).filter((s) => s !== "我")),
  ];
  const posts = p.items.filter(
    (i) => i.folder === "朋友圈" || i.kind === "post",
  );
  return (
    <div
      className="wechat-ui independent-skin"
      data-tab={tab}
      data-thread={!!p.thread}
      data-moments={moments}
      data-utility={!!utility}
    >
      <div className="app-nav wx-nav">
        <button
          aria-label={utility || p.thread || moments ? "返回" : "收藏"}
          onClick={() =>
            utility
              ? setUtility("")
              : p.thread
                ? p.onThread("")
                : moments
                  ? setMoments(false)
                  : setUtility("收藏")
          }
        >
          {utility || p.thread || moments ? (
            <ChevronLeft size={22} />
          ) : (
            <Star size={22} />
          )}
        </button>
        <strong>
          {utility ||
            p.thread ||
            (moments ? "朋友圈" : tab === "微信" ? p.name : tab)}
        </strong>
        <button
          aria-label={
            p.creator ? "新增内容" : p.thread ? "聊天详情" : "微信菜单"
          }
          onClick={
            p.creator
              ? p.onAdd
              : () => (p.thread ? setUtility("聊天信息") : setMenu(!menu))
          }
        >
          {p.thread ? <MoreHorizontal size={22} /> : <CirclePlus size={22} />}
        </button>
      </div>
      {menu && (
        <div className="wx-popup-menu" role="menu">
          {["搜索", "发起群聊", "添加朋友", "扫一扫", "收付款"].map((label) => (
            <button
              role="menuitem"
              key={label}
              onClick={() => {
                setMenu(false);
                if (label === "搜索") {
                  setSearchOpen(true);
                } else setUtility(label);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {utility ? (
        <div className="skin-scroll wx-utility">
          {utility === "聊天信息" && (
            <div className="wx-members">
              {[
                ...new Set(
                  p.items
                    .filter((i) => i.title === p.thread)
                    .map((i) => i.sender),
                ),
              ].map((name) => (
                <div key={name}>
                  <Avatar
                    name={name}
                    src={p.items.find((i) => i.sender === name)?.avatar}
                  />
                  <small>{name}</small>
                </div>
              ))}
            </div>
          )}
          {p.items
            .filter((i) => i.folder === utility)
            .map((i) => (
              <button
                key={i.id}
                className="wx-discovery"
                onClick={() => p.onItem(i)}
              >
                {i.title}
                <span>›</span>
              </button>
            ))}
          {!p.items.some((i) => i.folder === utility) &&
            utility !== "聊天信息" && <p className="skin-empty">暂无内容</p>}
        </div>
      ) : p.thread ? (
        <>
          <MessageList
            items={p.items.filter((i) => i.title === p.thread)}
            creator={p.creator}
            onItem={p.onItem}
            onRead={p.onRead}
          />
          <Compose creator={p.creator} onAdd={p.onAdd} />
        </>
      ) : moments ? (
        <div className="wx-moments">
          <div className="wx-moment-cover">
            <Camera size={32} />
            <span>朋友圈</span>
          </div>
          {posts.map((i) => (
            <button
              key={i.id}
              className="wx-moment-post"
              onClick={() => p.onItem(i)}
            >
              <Avatar name={i.sender} />
              <div>
                <strong>{i.sender}</strong>
                <p>{i.body}</p>
                {i.media && <ItemMedia item={i} />}
                <small>{i.time}</small>
              </div>
            </button>
          ))}
          {!posts.length && <p className="skin-empty">暂无朋友圈动态</p>}
          {p.creator && (
            <button className="phone-add" onClick={p.onAdd}>
              添加朋友圈动态
            </button>
          )}
        </div>
      ) : (
        <div className="skin-scroll">
          {tab === "微信" ? (
            <>
              {searchOpen && (
                <label className="wx-search">
                  <Search size={14} />
                  <input
                    aria-label="搜索微信内容"
                    placeholder="搜索"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
              )}
              {conversations
                .filter(
                  (t) =>
                    t.includes(query) ||
                    p.items.some(
                      (i) => i.title === t && i.body.includes(query),
                    ),
                )
                .map((t) => {
                  const list = p.items.filter((i) => i.title === t),
                    last = list.at(-1)!;
                  return (
                    <button
                      className="wx-chat-row"
                      key={t}
                      onClick={() => {
                        setReadThreads((v) => (v.includes(t) ? v : [...v, t]));
                        p.onThread(t);
                        p.onRead(t);
                      }}
                    >
                      <span className="wx-chat-avatar">
                        <Avatar name={t} src={last.avatar} />
                        {!readThreads.includes(t) &&
                          list.some((i) => !i.read) && (
                            <b className="wx-unread">
                              {list.filter((i) => !i.read).length}
                            </b>
                          )}
                      </span>
                      <div>
                        <strong>{t}</strong>
                        <p>{last.body}</p>
                      </div>
                      <time>{last.time.slice(-5)}</time>
                    </button>
                  );
                })}
              {!conversations.length && <p className="skin-empty">暂无聊天</p>}
            </>
          ) : tab === "通讯录" ? (
            <>
              <div className="wx-section-label">联系人</div>
              {contacts.map((c) => (
                <button
                  key={c}
                  className="wx-contact"
                  onClick={() => {
                    const item = p.items.find((i) => i.sender === c);
                    if (item) {
                      p.onThread(item.title);
                      p.onRead(item.title);
                    }
                  }}
                >
                  <Avatar
                    name={c}
                    src={p.items.find((i) => i.sender === c)?.avatar}
                  />
                  {c}
                </button>
              ))}
            </>
          ) : tab === "发现" ? (
            <div className="wx-discover-groups">
              {[
                [Camera, "朋友圈", "#26a958"],
                [Play, "视频号", "#fa9d3b"],
                [Music, "听一听", "#fa5151"],
              ].map(([Icon, label, color]) => {
                const Glyph = Icon as typeof Camera;
                return (
                  <button
                    key={String(label)}
                    className="wx-discovery"
                    onClick={() =>
                      label === "朋友圈"
                        ? setMoments(true)
                        : setUtility(String(label))
                    }
                  >
                    <Glyph size={22} style={{ color: String(color) }} />
                    {String(label)}
                    <span>›</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div className="wx-profile">
                <Avatar name={p.owner || "机主"} />
                <div>
                  <h2>{p.owner || "机主"}</h2>
                  <small>微信号：未设置</small>
                  <button
                    className="wx-profile-status"
                    onClick={() => setUtility("状态")}
                  >
                    ＋ 状态
                  </button>
                </div>
              </div>
              <div className="wx-profile-menu">
                {[
                  [MessageCircle, "服务", "#07c160"],
                  [Layers, "收藏", "#e8a828"],
                  [ImageIcon, "朋友圈", "#3a9bd9"],
                  [Layers, "作品", "#329dd8"],
                  [ShoppingBag, "小店与卡包", "#ed7c59"],
                  [Smile, "表情", "#f7b900"],
                  [Settings, "设置", "#1696d2"],
                ].map(([Icon, label, color]) => {
                  const Glyph = Icon as typeof Settings;
                  return (
                    <button
                      key={String(label)}
                      className="wx-discovery"
                      onClick={() =>
                        label === "朋友圈"
                          ? setMoments(true)
                          : setUtility(String(label))
                      }
                    >
                      <Glyph size={22} style={{ color: String(color) }} />
                      {String(label)}
                      <span>›</span>
                    </button>
                  );
                })}
              </div>
              {p.items
                .filter((i) => i.folder === "我")
                .map((i) => (
                  <button
                    className="wx-discovery"
                    key={i.id}
                    onClick={() => p.onItem(i)}
                  >
                    <User size={18} />
                    {i.title}
                    <span>›</span>
                  </button>
                ))}
              {p.creator && (
                <button className="phone-add" onClick={p.onAdd}>
                  编辑个人资料内容
                </button>
              )}
            </>
          )}
        </div>
      )}
      {!p.thread && !moments && !utility && (
        <nav className="wx-bottom">
          {[
            { label: "微信", icon: MessageCircle },
            { label: "通讯录", icon: Users },
            { label: "发现", icon: Compass },
            { label: "我", icon: User },
          ].map((t) => (
            <button
              className={tab === t.label ? "selected" : ""}
              key={t.label}
              onClick={() => setTab(t.label)}
            >
              <t.icon size={21} />
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
export function WhatsAppSkin(p: SkinProps) {
  const [tab, setTab] = useState("聊天"),
    [query, setQuery] = useState(""),
    [filter, setFilter] = useState("全部"); const [extraMsgs, setExtraMsgs] = useState<Record<string, Item[]>>({}); const [draft, setDraft] = useState(""); const replyIdxRef = useRef(0);
  const [branch, setBranch] = useSkinState<string>(p, "samiBranch", "");
  const [atCommonEnd, setAtCommonEnd] = useState(false);
  const threadRawItems = p.items.filter((i) => i.title === p.thread);
  const threadFilteredItems = p.thread === "Sami"
    ? threadRawItems.filter((i) => {
        if (i.id.startsWith("msg-sami-he-")) return branch === "he";
        if (i.id.startsWith("msg-sami-be-")) return branch === "be";
        return true;
      })
    : threadRawItems;
  const showBranchChoices = !p.creator && p.thread === "Sami" && !branch && atCommonEnd;
  const tabs = [
    { label: "动态", icon: Compass },
    { label: "通话", icon: Phone },
    { label: "社区", icon: Users },
    { label: "聊天", icon: MessageCircle },
    { label: "设置", icon: Settings },
  ];
  const conversations = [
    ...new Set(
      p.items
        .filter((i) => !["动态", "通话", "社区", "设置"].includes(i.folder))
        .filter((i) => filter !== "未读" || !i.read)
        .map((i) => i.title),
    ),
  ];
  const name = tab === "聊天" ? p.name : tab;
  return (
    <div className="whatsapp-ui independent-skin">
      {!p.thread && (<div className="app-nav wa-nav">
        <button
          aria-label="返回"
          onClick={() => (p.thread ? p.onThread("") : p.onBack())}
        >
          <ChevronLeft size={22} />
        </button>
        <strong>{p.thread || name}</strong>
        <button
          aria-label={p.creator ? "新增内容" : "搜索内容"}
          onClick={
            p.creator
              ? p.onAdd
              : () =>
                  document
                    .querySelector<HTMLInputElement>(".wa-search input")
                    ?.focus()
          }
        >
          {p.creator ? <Plus size={21} /> : <Search size={20} />}
        </button>
      </div>)}
      {p.thread ? (
        <>
          <div className="wa-thread-profile">
            <button aria-label="返回聊天列表" onClick={() => p.onThread("")}>
              <ChevronLeft size={23} />
            </button>
            <Avatar
              name={p.thread}
              src={p.items.find((i) => i.title === p.thread)?.avatar}
              round
            />
            <div>
              <strong>{p.thread}</strong>
              <small>联系人</small>
            </div>
            <Video size={18} />
            <Phone size={17} />
          </div>
          <MessageList
            items={[...threadFilteredItems, ...(extraMsgs[p.thread] ?? [])]}
            creator={p.creator}
            onItem={p.onItem}
            onRead={p.onRead}
            onReachCommonEnd={setAtCommonEnd}
            whatsapp extraCount={(extraMsgs[p.thread] ?? []).length}
          />
          {showBranchChoices ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "10px 12px", background: "#efeae2", borderTop: "1px solid rgba(0,0,0,0.08)" }}>
              <button
                type="button"
                onClick={() => setBranch("he")}
                style={{ padding: "11px 14px", borderRadius: "12px", border: "none", background: "#d9fdd3", color: "#111b21", fontSize: "13px", fontWeight: 500, textAlign: "left", cursor: "pointer", boxShadow: "0 1px 1px rgba(0,0,0,0.08)" }}
              >
                “但是我知道答案了”（HE 线）
              </button>
              <button
                type="button"
                onClick={() => setBranch("be")}
                style={{ padding: "11px 14px", borderRadius: "12px", border: "none", background: "#ffffff", color: "#111b21", fontSize: "13px", fontWeight: 500, textAlign: "left", cursor: "pointer", boxShadow: "0 1px 1px rgba(0,0,0,0.08)" }}
              >
                沉默，等待他的下一句话（BE 线）
              </button>
            </div>
          ) : (
            <Compose creator={p.creator} onAdd={p.onAdd} wa canSend={!p.creator && p.thread === "Sami" && !!branch} draft={draft} onDraft={setDraft} onSend={() => { const text = draft.trim(); if (!text) return; const now = new Date().toTimeString().slice(0, 5); const mk = (body: string, outgoing: boolean): Item => ({ id: `${Date.now()}-${Math.random()}`, title: "Sami", body, richText: "", meta: {}, time: now, sender: outgoing ? "我" : "Sami", avatar: "", kind: "text", media: "", hidden: false, unlock: "", password: "", folder: "", favorite: false, outgoing, read: true, likes: 0, comments: [] }); setExtraMsgs((prev) => ({ ...prev, Sami: [...(prev.Sami ?? []), mk(text, true)] })); setDraft(""); const replies = ["…你早干嘛去了", "那你现在想怎么样", "手机先拿回来再说吧", "行，我知道了"]; const reply = replies[replyIdxRef.current % replies.length]; replyIdxRef.current += 1; setTimeout(() => { setExtraMsgs((prev) => ({ ...prev, Sami: [...(prev.Sami ?? []), mk(reply, false)] })); }, 900); }} />
          )}
        </>
      ) : (
        <div className="skin-scroll">
          <h1 className="wa-large-title">{tab}</h1>
          {tab === "聊天" ? (
            <>
              <label className="wa-search">
                <Search size={16} />
                <input
                  placeholder="搜索"
                  aria-label="搜索WhatsApp"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <div className="wa-filters">
                {["全部", "未读", "群组"].map((f) => (
                  <button
                    key={f}
                    className={filter === f ? "selected" : ""}
                    onClick={() => setFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
              {conversations
                .filter((t) => t.includes(query))
                .filter(
                  (t) =>
                    filter !== "群组" ||
                    p.items.some((i) => i.title === t && i.folder === "群组"),
                )
                .map((t) => {
                  const last = p.items.filter((i) => i.title === t).at(-1)!; const isPinned = p.items.some((i) => i.title === t && i.meta?.pinned === "true");
                  return (
                    <button
                      className="wa-chat-row"
                      key={t}
                      onClick={() => {
                        p.onThread(t);
                        p.onRead(t);
                      }}
                    >
                      <Avatar name={t} src={last.avatar} round />
                      <div>
                        <strong>{t}</strong>
                        <p>
                          {last.outgoing && <CheckCheck size={12} />}{" "}
                          {last.body}
                        </p>
                      </div>
                      <span className="wa-chat-meta"><time>{last.time.slice(-5)}</time>{isPinned && <Pin size={12} className="wa-pin-icon" />}</span>
                    </button>
                  );
                })}
            </>
          ) : tab === "设置" ? (
            <>
              <div className="wa-settings-profile">
                <Avatar name="我" round />
                <h2>个人资料</h2>
              </div>
              {p.items
                .filter((i) => i.folder === "设置")
                .map((i) => (
                  <button
                    key={i.id}
                    className="wa-record"
                    onClick={() => p.onItem(i)}
                  >
                    {i.title}
                    <span>›</span>
                  </button>
                ))}
            </>
          ) : (
            <>
              {tab === "动态" && (
                <div className="wa-status">
                  <Avatar name="我" round />
                  <span>我的状态</span>
                  {p.creator && (
                    <button aria-label="添加状态" onClick={p.onAdd}>
                      <Plus size={17} />
                    </button>
                  )}
                </div>
              )}
              {p.items
                .filter(
                  (i) =>
                    i.folder === tab || (tab === "通话" && i.kind === "call"),
                )
                .map((i) => (
                  <button
                    className="wa-record"
                    key={i.id}
                    onClick={() => p.onItem(i)}
                  >
                    <Avatar name={i.sender} src={i.avatar} round />
                    <div>
                      <strong>{i.title}</strong>
                      <p>{i.body}</p>
                    </div>
                    <span>
                      {tab === "通话" ? (
                        <Phone size={17} />
                      ) : (
                        <ChevronLeft size={15} />
                      )}
                    </span>
                  </button>
                ))}
              {!p.items.some((i) => i.folder === tab) && (
                <p className="skin-empty">暂无{tab}内容</p>
              )}
            </>
          )}
          {p.creator && (
            <button className="phone-add" onClick={p.onAdd}>
              添加{tab === "聊天" ? "聊天" : tab}内容
            </button>
          )}
        </div>
      )}
      {!p.thread && (
        <nav className="wa-bottom">
          {tabs.map((t) => (
            <button
              className={tab === t.label ? "selected" : ""}
              key={t.label}
              onClick={() => setTab(t.label)}
            >
              <t.icon size={20} />
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
export function InstagramSkin(p: SkinProps) {
  const [tab, setTab] = useState("首页"),
    [dm, setDm] = useState(false),
    [query, setQuery] = useState(""),
    [likes, setLikes] = useSkinState<string[]>(p, "likes", []),
    [saved, setSaved] = useSkinState<string[]>(p, "saved", []),
    [showSaved, setShowSaved] = useState(false);
  const posts = p.items.filter(
      (i) =>
        i.kind === "post" ||
        !["私信", "Story", "Reels", "个人主页"].includes(i.folder),
    ),
    stories = p.items.filter((i) => i.folder === "Story"),
    reels = p.items.filter((i) => i.kind === "video" || i.folder === "Reels"),
    messages = p.items.filter((i) => i.folder === "私信");
  const tabs = [
    { label: "首页", icon: Home },
    { label: "搜索", icon: Search },
    { label: "Reels", icon: Play },
    { label: "个人主页", icon: User },
  ];
  const shown = (
    showSaved ? posts.filter((i) => saved.includes(i.id)) : posts
  ).filter((i) => (i.title + i.body + i.sender).includes(query));
  return (
    <div className="instagram-ui independent-skin">
      <div className="app-nav ig-nav">
        <button
          aria-label="返回"
          onClick={() => (dm ? setDm(false) : p.onBack())}
        >
          <ChevronLeft size={22} />
        </button>
        <strong>{dm ? "私信" : p.name}</strong>
        <div>
          {p.creator && (
            <button aria-label="新增内容" onClick={p.onAdd}>
              <Plus size={21} />
            </button>
          )}
          <button aria-label="Instagram 私信" onClick={() => setDm(!dm)}>
            <Send size={20} />
          </button>
        </div>
      </div>
      <div className="skin-scroll ig-scroll">
        {dm ? (
          <>
            {messages.map((i) => (
              <button
                key={i.id}
                className="ig-dm-row"
                onClick={() => p.onItem(i)}
              >
                <Avatar name={i.sender} round />
                <div>
                  <strong>{i.sender}</strong>
                  <p>{i.body}</p>
                </div>
              </button>
            ))}
            {!messages.length && <p className="skin-empty">暂无私信</p>}
            {p.creator && (
              <button className="phone-add" onClick={p.onAdd}>
                添加私信
              </button>
            )}
          </>
        ) : tab === "首页" ? (
          <>
            <div className="ig-stories">
              <button
                className="ig-story"
                onClick={
                  p.creator
                    ? p.onAdd
                    : () => {
                        if (stories[0]) p.onItem(stories[0]);
                      }
                }
                disabled={!p.creator && !stories.length}
              >
                <span>
                  <Avatar name="我" round />
                </span>
                <small>你的快拍</small>
              </button>
              {stories.map((i) => (
                <button
                  key={i.id}
                  className="ig-story"
                  onClick={() => p.onItem(i)}
                >
                  <span>
                    <Avatar name={i.sender} round />
                  </span>
                  <small>{i.sender}</small>
                </button>
              ))}
            </div>
            {posts.map((i) => (
              <article className="ig-post" key={i.id}>
                <div className="ig-post-author">
                  <Avatar name={i.sender} round />
                  <strong>{i.sender}</strong>
                  <button
                    aria-label={`帖子详情${i.title}`}
                    onClick={() => p.onItem(i)}
                  >
                    <MoreHorizontal size={19} />
                  </button>
                </div>
                <button className="ig-post-media" onClick={() => p.onItem(i)}>
                  <ItemMedia item={i} />
                </button>
                <div className="ig-post-controls">
                  <button
                    aria-label={`喜欢${i.title}`}
                    onClick={() =>
                      setLikes(
                        likes.includes(i.id)
                          ? likes.filter((x) => x !== i.id)
                          : [...likes, i.id],
                      )
                    }
                  >
                    <Heart
                      size={23}
                      fill={likes.includes(i.id) ? "#ed4956" : "none"}
                      color={likes.includes(i.id) ? "#ed4956" : "currentColor"}
                    />
                  </button>
                  <button
                    aria-label={`评论${i.title}`}
                    onClick={() => p.onItem(i)}
                  >
                    <MessageCircle size={22} />
                  </button>
                  <button
                    aria-label={`查看${i.title}`}
                    onClick={() => p.onItem(i)}
                  >
                    <Send size={21} />
                  </button>
                  <button
                    aria-label={`收藏${i.title}`}
                    onClick={() =>
                      setSaved(
                        saved.includes(i.id)
                          ? saved.filter((x) => x !== i.id)
                          : [...saved, i.id],
                      )
                    }
                  >
                    <Bookmark
                      size={22}
                      fill={saved.includes(i.id) ? "currentColor" : "none"}
                    />
                  </button>
                </div>
                <div className="ig-post-caption">
                  <strong>
                    {i.likes + (likes.includes(i.id) ? 1 : 0)} 次赞
                  </strong>
                  <p>
                    <b>{i.sender}</b> {i.body}
                  </p>
                  <button onClick={() => p.onItem(i)}>
                    查看全部 {i.comments.length} 条评论
                  </button>
                  <time>{i.time}</time>
                </div>
              </article>
            ))}
          </>
        ) : tab === "搜索" ? (
          <>
            <label className="ig-search">
              <Search size={15} />
              <input
                value={query}
                aria-label="搜索Instagram"
                placeholder="搜索"
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <div className="ig-explore">
              {shown.map((i) => (
                <button key={i.id} onClick={() => p.onItem(i)}>
                  <ItemMedia item={i} />
                </button>
              ))}
            </div>
          </>
        ) : tab === "Reels" ? (
          <>
            {reels.map((i) => (
              <div className="ig-reel" key={i.id}>
                <ItemMedia item={i} />
                <button onClick={() => p.onItem(i)}>
                  {i.sender} · {i.title}
                </button>
              </div>
            ))}
            {!reels.length && <p className="skin-empty">暂无 Reels</p>}
          </>
        ) : (
          <>
            <div className="ig-profile">
              <Avatar name={posts[0]?.sender ?? "我"} round />
              <div>
                <strong>{posts.length}</strong>
                <small>帖子</small>
              </div>
              <div>
                <strong>0</strong>
                <small>关注者</small>
              </div>
              <div>
                <strong>0</strong>
                <small>正在关注</small>
              </div>
            </div>
            <h3 className="ig-profile-name">{posts[0]?.sender ?? "我"}</h3>
            <div className="ig-profile-tabs">
              <button aria-label="帖子网格" onClick={() => setShowSaved(false)}>
                <Grid size={21} />
              </button>
              <button
                aria-label="已收藏帖子"
                onClick={() => setShowSaved(true)}
              >
                <Bookmark size={21} />
              </button>
              <button
                aria-label="资料内容"
                onClick={() => {
                  const i = p.items.find((i) => i.folder === "个人主页");
                  if (i) p.onItem(i);
                  else if (p.creator) p.onAdd();
                }}
              >
                <AtSign size={21} />
              </button>
            </div>
            <div className="ig-explore">
              {shown.map((i) => (
                <button key={i.id} onClick={() => p.onItem(i)}>
                  <ItemMedia item={i} />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <nav className="ig-bottom">
        {tabs.map((t) => (
          <button
            key={t.label}
            className={tab === t.label ? "selected" : ""}
            aria-label={`Instagram ${t.label}`}
            onClick={() => {
              setTab(t.label);
              setDm(false);
            }}
          >
            <t.icon size={23} />
          </button>
        ))}
      </nav>
    </div>
  );
}
