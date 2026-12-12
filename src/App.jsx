import { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from "react";
import {
  Zap,
  RotateCcw,
  RefreshCw,
  WifiOff,
  Search,
  ArrowUp,
  ArrowDown,
  Check,
  Clock,
  History,
  Activity,
  Pin,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL; // URL Web App Apps Script, di-set lewat env var
const POLL_MS = 15000; // ambil data terbaru dari server tiap 15 detik
const LOG_PREVIEW = 50;
// Akun yang sudah reset dalam rentang ini ditandai "Baru reset" (border hijau tebal).
// Ubah angkanya kalau ingin jendela penandaan lebih pendek/panjang.
const FRESH_HOURS = 5;
const FRESH_MS = FRESH_HOURS * 60 * 60 * 1000;
const PIN_KEY = "claude-tracker-pinned"; // daftar akun yang di-pin, disimpan di browser ini

function loadPinned() {
  try {
    const raw = JSON.parse(localStorage.getItem(PIN_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function formatDuration(ms) {
  if (ms <= 0) return "00:00:00";
  const totalSec = Math.floor(ms / 1000);
  const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function formatClock(ts) {
  if (!ts) return "-";
  const d = new Date(ts);
  return (
    d.toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB"
  );
}

function formatAgo(ts, now) {
  if (!ts) return "belum pernah dipakai";
  const min = Math.max(0, Math.floor((now - ts) / 60000));
  if (min < 1) return "baru saja";
  if (min < 60) return `${min} menit lalu`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
}

const SORT_OPTIONS = [
  ["order", "Urutan sheet"],
  ["remaining", "Sisa cooldown"],
  ["lastUsedAt", "Terakhir dipakai"],
  ["usedToday", "Pemakaian hari ini"],
  ["name", "Nama akun"],
];

const RING_R = 46;
const RING_C = 2 * Math.PI * RING_R;

function Ring({ tone, progress, isReady, remaining }) {
  return (
    <div className={`ring ${tone}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="Progres cooldown">
      <svg viewBox="0 0 108 108" width="108" height="108" aria-hidden="true">
        <circle className="ring-track" cx="54" cy="54" r={RING_R} />
        <circle
          className="ring-fill"
          cx="54"
          cy="54"
          r={RING_R}
          strokeDasharray={RING_C}
          strokeDashoffset={RING_C * (1 - progress)}
          transform="rotate(-90 54 54)"
        />
      </svg>
      <div className="ring-center">
        {isReady ? (
          <>
            <Check size={22} strokeWidth={2.5} />
            <span className="ring-sub">Siap</span>
          </>
        ) : (
          <>
            <span className="ring-time">{formatDuration(remaining)}</span>
            <span className="ring-sub">tersisa</span>
          </>
        )}
      </div>
    </div>
  );
}

// ---------- Border kartu animasi (SVG) ----------
// Cooldown: busur oranye terisi searah jarum jam dari tengah sisi atas, sinkron dengan ring, ada "kepala" bercahaya.
// Siap: border hijau penuh. Berikutnya: border biru penuh. Baru reset: ada kilau yang berkeliling.
const FRAME_W = 4; // tebal border (px), samakan dengan stroke-width di .frame path (styles.css)
const CARD_R = 14; // radius kartu (px), samakan dengan .card di styles.css

function buildFramePath(w, h) {
  const half = FRAME_W / 2;
  const r = CARD_R - half;
  const x0 = half;
  const y0 = half;
  const x1 = w - half;
  const y1 = h - half;
  const cx = w / 2;
  return `M ${cx} ${y0} H ${x1 - r} A ${r} ${r} 0 0 1 ${x1} ${y0 + r} V ${y1 - r} A ${r} ${r} 0 0 1 ${x1 - r} ${y1} H ${x0 + r} A ${r} ${r} 0 0 1 ${x0} ${y1 - r} V ${y0 + r} A ${r} ${r} 0 0 1 ${x0 + r} ${y0} H ${cx} Z`;
}

function CardFrame({ variant, progress, sheen }) {
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const headRef = useRef(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [intro, setIntro] = useState(0);

  // ukur ukuran kartu supaya path pas mengikuti sudut membulat
  useLayoutEffect(() => {
    const el = svgRef.current;
    if (!el) return undefined;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setBox({ w: r.width, h: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // animasi masuk: border tergambar dari 0 ke posisi sebenarnya saat halaman dibuka
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIntro(1);
      return undefined;
    }
    let raf;
    let t0;
    const step = (t) => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / 1000);
      setIntro(1 - Math.pow(1 - k, 3));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const { w, h } = box;
  const d = w > 0 && h > 0 ? buildFramePath(w, h) : "";
  const shown = Math.min(1, Math.max(0, progress)) * intro;
  const isCool = variant === "cool";

  // posisi "kepala" busur cooldown
  useLayoutEffect(() => {
    const g = headRef.current;
    const p = pathRef.current;
    if (!g || !p) return;
    const pt = p.getPointAtLength(p.getTotalLength() * shown);
    g.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
    g.style.visibility = shown > 0.004 && shown < 0.999 ? "visible" : "hidden";
  }, [d, shown, variant]);

  return (
    <svg ref={svgRef} className={`frame ${variant}`} aria-hidden="true">
      {d && (
        <>
          <path className="frame-track" d={d} />
          <path
            ref={pathRef}
            className="frame-arc"
            d={d}
            pathLength="100"
            strokeDasharray={shown >= 0.999 ? undefined : `${shown * 100} 100`}
            style={{ opacity: shown > 0.002 ? 1 : 0 }}
          />
          {sheen && intro >= 1 && <path className="frame-sheen" d={d} pathLength="100" />}
          {isCool && (
            <g ref={headRef}>
              <circle className="frame-halo" r="8" />
              <circle className="frame-dot" r="4.4" />
            </g>
          )}
        </>
      )}
    </svg>
  );
}

export default function App() {
  const [accounts, setAccounts] = useState([]);
  const [log, setLog] = useState([]);
  const [cooldownHours, setCooldownHours] = useState(5);
  const [now, setNow] = useState(Date.now());
  const [loaded, setLoaded] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState(null);
  const [lastSynced, setLastSynced] = useState(null);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState({ key: "order", dir: "asc" });
  const [showAllLog, setShowAllLog] = useState(false);
  const [pinnedIds, setPinnedIds] = useState(loadPinned);
  const tickRef = useRef(null);
  const pollRef = useRef(null);

  const applyState = (data) => {
    setAccounts(data.accounts || []);
    setLog(data.log || []);
    if (data.cooldownHours) setCooldownHours(data.cooldownHours);
    setError(null);
    setLastSynced(Date.now());
  };

  const fetchState = useCallback(async (silent) => {
    if (!API_URL) {
      setError("config");
      setLoaded(true);
      return;
    }
    if (!silent) setSyncing(true);
    try {
      const res = await fetch(`${API_URL}?action=state`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      applyState(data);
    } catch (e) {
      console.error("Gagal sinkron:", e);
      setError("network");
    } finally {
      setSyncing(false);
      setLoaded(true);
    }
  }, []);

  const postAction = async (action, payload) => {
    if (!API_URL) return;
    setSyncing(true);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" }, // hindari CORS preflight
        body: JSON.stringify({ action, ...payload }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      applyState(data);
    } catch (e) {
      console.error("Gagal kirim aksi:", e);
      setError("network");
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchState(false);
    pollRef.current = setInterval(() => fetchState(true), POLL_MS);
    return () => clearInterval(pollRef.current);
  }, [fetchState]);

  useEffect(() => {
    tickRef.current = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tickRef.current);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PIN_KEY, JSON.stringify(pinnedIds));
    } catch {
      /* penyimpanan browser tidak tersedia, pin tetap jalan selama tab terbuka */
    }
  }, [pinnedIds]);

  const togglePin = (id) =>
    setPinnedIds((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const markUsed = (id) => postAction("markUsed", { name: id });
  const resetManual = (id) => postAction("resetManual", { name: id });
  const renameAccount = (id, name) => {
    // pin ikut pindah ke nama baru
    setPinnedIds((list) => (list.includes(id) ? list.map((x) => (x === id ? name : x)) : list));
    return postAction("renameAccount", { name: id, newName: name });
  };
  const updateTopic = (id, topic) => postAction("updateTopic", { name: id, topic });

  const cooldownMs = (cooldownHours || 5) * 60 * 60 * 1000;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const usageToday = log.filter((l) => l.ts >= todayStart.getTime()).length;

  const usageTodayByName = useMemo(() => {
    const map = {};
    const start = todayStart.getTime();
    log.forEach((l) => {
      if (l.ts >= start) map[l.name] = (map[l.name] || 0) + 1;
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [log]);

  const withStatus = accounts.map((a, i) => {
    const resetAt = a.lastUsedAt ? a.lastUsedAt + cooldownMs : null;
    const remaining = resetAt ? resetAt - now : 0;
    const isReady = !resetAt || remaining <= 0;
    const progress = resetAt ? Math.min(1, Math.max(0, (now - a.lastUsedAt) / cooldownMs)) : 1;
    const isFresh = isReady && !!resetAt && now - resetAt <= FRESH_MS;
    return { ...a, order: i, isPinned: pinnedIds.includes(a.id), resetAt, remaining, isReady, isFresh, progress, usedToday: usageTodayByName[a.name] || 0 };
  });

  const readyAccounts = withStatus.filter((a) => a.isReady);
  const pinnedCount = withStatus.filter((a) => a.isPinned).length;
  const freshCount = readyAccounts.filter((a) => a.isFresh).length;
  const cooldownAccounts = withStatus.filter((a) => !a.isReady).sort((x, y) => x.remaining - y.remaining);

  let recommendation = null;
  if (readyAccounts.length > 0) {
    recommendation = [...readyAccounts].sort((x, y) => (x.lastUsedAt || 0) - (y.lastUsedAt || 0))[0];
  } else if (cooldownAccounts.length > 0) {
    recommendation = cooldownAccounts[0];
  }

  const sortValue = (a, key) => {
    switch (key) {
      case "name": return a.name.toLowerCase();
      case "remaining": return a.isReady ? -1 : a.remaining;
      case "lastUsedAt": return a.lastUsedAt || 0;
      case "usedToday": return a.usedToday;
      default: return a.order;
    }
  };

  const q = query.trim().toLowerCase();
  let rows = withStatus.filter((a) => {
    if (filter === "ready" && !a.isReady) return false;
    if (filter === "cooldown" && a.isReady) return false;
    if (filter === "pinned" && !a.isPinned) return false;
    if (q && !`${a.name} ${a.topic || ""}`.toLowerCase().includes(q)) return false;
    return true;
  });
  rows = [...rows].sort((x, y) => {
    const vx = sortValue(x, sort.key);
    const vy = sortValue(y, sort.key);
    const c = vx < vy ? -1 : vx > vy ? 1 : x.order - y.order;
    return sort.dir === "asc" ? c : -c;
  });
  // akun yang di-pin selalu tampil paling atas (urutan di dalam tiap kelompok tetap mengikuti sort)
  rows = [...rows.filter((a) => a.isPinned), ...rows.filter((a) => !a.isPinned)];

  // --- Layar setup kalau VITE_API_URL belum di-set ---
  if (error === "config") {
    return (
      <div className="setup">
        <div>
          <h1>Setup belum selesai</h1>
          <p>
            Variabel <code>VITE_API_URL</code> belum di-set. Isi dengan URL Web App Apps Script (hasil Deploy &gt; New deployment) di
            Environment Variables Vercel, lalu deploy ulang.
          </p>
        </div>
      </div>
    );
  }

  const logRows = showAllLog ? log : log.slice(0, LOG_PREVIEW);
  const SortDirIcon = sort.dir === "asc" ? ArrowUp : ArrowDown;

  return (
    <div className="page">
      <header className="head">
        <div>
          <h1>Claude Account Tracker</h1>
          <p>
            Reset limit tiap {cooldownHours} jam. {usageToday}x dipakai hari ini.
          </p>
        </div>
        {error === "network" ? (
          <span className="sync bad" role="status">
            <WifiOff size={13} /> Gagal sinkron ke server, mencoba lagi
          </span>
        ) : (
          <span className="sync" role="status">
            <RefreshCw size={13} className={syncing ? "spin" : ""} />
            {syncing ? "Menyinkronkan" : lastSynced ? `Sinkron terakhir ${formatClock(lastSynced)}` : "Memuat"}
          </span>
        )}
      </header>

      {recommendation && (
        <div className={`next ${recommendation.isReady ? "" : "wait"}`}>
          <span className="next-icon">
            <Zap size={16} />
          </span>
          <div className="grow">
            {recommendation.isReady ? (
              <>
                Pakai berikutnya: <b>{recommendation.name}</b>
              </>
            ) : (
              <>
                Semua akun cooldown. Paling cepat siap: <b>{recommendation.name}</b> dalam{" "}
                <span className="time">{formatDuration(recommendation.remaining)}</span>
              </>
            )}
          </div>
          <div className="count">
            {readyAccounts.length} dari {accounts.length} akun siap
            {freshCount > 0 && ` · ${freshCount} baru reset`}
          </div>
        </div>
      )}

      <div className="toolbar">
        <div className="seg" role="group" aria-label="Filter status">
          {[
            ["all", "Semua", withStatus.length],
            ["ready", "Siap", readyAccounts.length],
            ["cooldown", "Cooldown", cooldownAccounts.length],
            ["pinned", "Pin", pinnedCount],
          ].map(([k, label, n]) => (
            <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>
              {label}
              <span className="n">{n}</span>
            </button>
          ))}
        </div>

        <div className="tools-right">
          <div className="sortbox">
            <label>
              <span className="sr">Urutkan</span>
              <select value={sort.key} onChange={(e) => setSort((s) => ({ ...s, key: e.target.value }))} aria-label="Urutkan akun">
                {SORT_OPTIONS.map(([k, label]) => (
                  <option key={k} value={k}>
                    Urutkan: {label}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="dir"
              onClick={() => setSort((s) => ({ ...s, dir: s.dir === "asc" ? "desc" : "asc" }))}
              aria-label={sort.dir === "asc" ? "Urutan naik" : "Urutan turun"}
              title={sort.dir === "asc" ? "Naik" : "Turun"}
            >
              <SortDirIcon size={14} />
            </button>
          </div>
          <label className="search">
            <Search size={14} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari akun atau topic"
              aria-label="Cari akun atau topic"
            />
          </label>
        </div>
      </div>

      {!loaded ? (
        <div className="empty-box">Memuat data akun...</div>
      ) : rows.length === 0 ? (
        <div className="empty-box">
          {accounts.length === 0 ? "Belum ada akun di Google Sheet." : filter === "pinned" && !q ? "Belum ada akun yang di-pin. Klik ikon pin di kartu akun." : "Tidak ada akun yang cocok dengan filter."}
        </div>
      ) : (
        <div className="grid">
          {rows.map((a) => {
            const isPick = a.id === recommendation?.id;
            const tone = a.isReady ? "ready" : "cool";
            const initial = (a.name || "?").trim().charAt(0).toUpperCase();
            const frameVariant = !a.isReady ? "cool" : isPick ? "pick" : "ready";
            return (
              <article
                key={a.id}
                className={`card ${tone} ${a.isFresh ? "fresh" : a.isReady ? "idle" : ""} ${isPick ? "pick" : ""} ${a.isPinned ? "pinned" : ""}`}
              >
                <CardFrame variant={frameVariant} progress={a.isReady ? 1 : a.progress} sheen={a.isFresh} />
                <div className="card-top">
                  <span className={`avatar ${a.isFresh ? "fresh" : tone}`} aria-hidden="true">{initial}</span>
                  <div className="who">
                    {editingId === a.id ? (
                      <input
                        autoFocus
                        defaultValue={a.name}
                        aria-label={`Ganti nama ${a.name}`}
                        onBlur={(e) => {
                          const val = e.target.value.trim();
                          if (val && val !== a.name) renameAccount(a.id, val);
                          setEditingId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") e.target.blur();
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="name-input"
                      />
                    ) : (
                      <button type="button" className="name-btn" onClick={() => setEditingId(a.id)} title="Klik untuk ganti nama">
                        {a.name}
                      </button>
                    )}
                    {isPick && (
                      <span className={`tag-next ${a.isReady ? "" : "wait"}`}>
                        <Zap size={11} strokeWidth={2.5} /> Berikutnya
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="pin-btn"
                    aria-pressed={a.isPinned}
                    onClick={() => togglePin(a.id)}
                    aria-label={a.isPinned ? `Lepas pin ${a.name}` : `Pin ${a.name}`}
                    title={a.isPinned ? "Lepas pin" : "Pin akun penting"}
                  >
                    <Pin size={14} fill={a.isPinned ? "currentColor" : "none"} />
                  </button>
                  <span className={`pill ${a.isFresh ? "fresh" : tone}`}>
                    <i />
                    {a.isFresh ? "Baru reset" : a.isReady ? "Siap" : "Cooldown"}
                  </span>
                </div>

                <div className="card-mid">
                  <Ring tone={tone} progress={a.progress} isReady={a.isReady} remaining={a.remaining} />
                  <dl className="meta">
                    <div>
                      <dt>
                        <Clock size={13} /> Reset pada
                      </dt>
                      <dd>
                        {a.isReady ? <span className="muted">Sudah reset</span> : formatClock(a.resetAt)}
                        {a.isReady && a.resetAt && <small>{formatAgo(a.resetAt, now)}</small>}
                      </dd>
                    </div>
                    <div>
                      <dt>
                        <History size={13} /> Terakhir dipakai
                      </dt>
                      <dd>
                        {formatClock(a.lastUsedAt)}
                        <small>{formatAgo(a.lastUsedAt, now)}</small>
                      </dd>
                    </div>
                    <div>
                      <dt>
                        <Activity size={13} /> Hari ini
                      </dt>
                      <dd>{a.usedToday}x dipakai</dd>
                    </div>
                  </dl>
                </div>

                <input
                  key={`${a.id}-${a.topic || ""}`}
                  defaultValue={a.topic}
                  aria-label={`Topic penggunaan ${a.name}`}
                  onBlur={(e) => {
                    if (e.target.value !== (a.topic || "")) updateTopic(a.id, e.target.value);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && e.target.blur()}
                  placeholder="Topic, mis. Riset kompetitor"
                  className="topic"
                />

                <div className="act">
                  <button type="button" className="btn" onClick={() => markUsed(a.id)}>
                    <Zap size={14} /> Pakai sekarang
                  </button>
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => resetManual(a.id)}
                    disabled={a.isReady}
                    aria-label={`Tandai ${a.name} siap manual`}
                    title="Tandai siap manual (kalau ternyata belum limit)"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="section-head">
        <h2>Log penggunaan</h2>
        <span>
          {log.length} entri
          {log.length > LOG_PREVIEW && (
            <>
              {" "}
              <button type="button" className="link-btn" onClick={() => setShowAllLog((v) => !v)}>
                {showAllLog ? "Tampilkan 50 terbaru" : "Tampilkan semua"}
              </button>
            </>
          )}
        </span>
      </div>
      <div className="panel">
        <div className="scroll log">
          <table>
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Akun</th>
                <th style={{ width: "50%" }}>Topic</th>
              </tr>
            </thead>
            <tbody>
              {!loaded ? (
                <tr><td colSpan={3} className="empty">Memuat...</td></tr>
              ) : log.length === 0 ? (
                <tr><td colSpan={3} className="empty">Belum ada log. Klik "Pakai sekarang" di salah satu akun.</td></tr>
              ) : (
                logRows.map((entry) => (
                  <tr key={entry.id}>
                    <td className="when">{formatClock(entry.ts)}</td>
                    <td className="log-name">{entry.name}</td>
                    <td>{entry.topic || <span className="muted">-</span>}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="foot">Data tersinkron otomatis lewat Google Sheet. Klik nama akun untuk ganti label. Pin disimpan di browser ini.</p>
    </div>
  );
}
