:root {
  /* netral dingin yang lembut */
  --ground: #f1f4f8;
  --surface: #ffffff;
  --band: #f6f8fb;
  --line: #e1e7ef;
  --ink: #1f2a3d;
  --dim: #64718a;

  /* aksen utama: biru senada logo EZ, dilembutkan */
  --primary: #3b6fd4;
  --primary-hover: #315fb8;
  --primary-soft: #e8eefb;

  /* status */
  --ready: #2a9577;
  --ready-strong: #1d8266;
  --ready-soft: #e2f4ee;
  --ready-line: #bfe5d8;
  --cool: #c27a1f;
  --cool-soft: #fcf1de;
  --cool-line: #f1d9ae;

  --danger: #bd4a42;
  --focus: #3b6fd4;
  --shadow: 0 1px 2px rgba(31, 42, 61, 0.05), 0 4px 14px rgba(31, 42, 61, 0.05);
}

* { box-sizing: border-box; }
html, body { margin: 0; }

body {
  background: var(--ground);
  color: var(--ink);
  font-family: "IBM Plex Sans", ui-sans-serif, system-ui, sans-serif;
  font-size: 14px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
}

button, input, select { font: inherit; color: inherit; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }

.page {
  width: 100%;
  max-width: 1560px;
  margin: 0 auto;
  padding: 32px 32px 56px;
}

/* ---------- header ---------- */
.head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}
.head h1 { margin: 0; font-size: 26px; font-weight: 700; letter-spacing: -0.01em; color: var(--ink); }
.head p { margin: 4px 0 0; color: var(--dim); }
.sync { display: inline-flex; align-items: center; gap: 6px; color: var(--dim); font-size: 12.5px; }
.sync.bad { color: var(--danger); }
.spin { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* ---------- next up ---------- */
.next {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--ready-soft);
  border: 1px solid var(--ready-line);
  color: var(--ink);
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 18px;
}
.next.wait { background: var(--cool-soft); border-color: var(--cool-line); }
.next-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: var(--ready);
  color: #fff;
}
.next.wait .next-icon { background: var(--cool); }
.next b { font-weight: 600; }
.next .grow { flex: 1; min-width: 0; }
.next .count { font-variant-numeric: tabular-nums; color: var(--dim); font-size: 13px; white-space: nowrap; }
.next .time { font-variant-numeric: tabular-nums; font-weight: 600; }

/* ---------- toolbar ---------- */
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.tools-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

.seg {
  display: inline-flex;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 3px;
  gap: 2px;
}
.seg button {
  border: 0;
  background: transparent;
  padding: 6px 14px;
  border-radius: 7px;
  cursor: pointer;
  color: var(--dim);
  font-weight: 500;
}
.seg button .n { margin-left: 6px; font-variant-numeric: tabular-nums; opacity: 0.75; }
.seg button[aria-pressed="true"] { background: var(--primary-soft); color: var(--primary-hover); font-weight: 600; }
.seg button:not([aria-pressed="true"]):hover { background: var(--band); color: var(--ink); }

.sortbox { display: inline-flex; align-items: stretch; }
.sortbox select {
  appearance: none;
  padding: 8px 30px 8px 12px;
  border: 1px solid var(--line);
  border-right: 0;
  border-radius: 10px 0 0 10px;
  background: var(--surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364718a' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 10px center;
  cursor: pointer;
}
.sortbox .dir {
  display: grid;
  place-items: center;
  width: 36px;
  border: 1px solid var(--line);
  border-radius: 0 10px 10px 0;
  background: var(--surface);
  color: var(--dim);
  cursor: pointer;
}
.sortbox .dir:hover { background: var(--band); color: var(--ink); }

.search { position: relative; width: 250px; max-width: 100%; }
.search svg { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: var(--dim); pointer-events: none; }
.search input {
  width: 100%;
  padding: 8px 10px 8px 33px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
}

/* ---------- card grid ---------- */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}

.card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: var(--surface);
  border: 1px solid transparent;
  border-radius: 14px;
  padding: 20px;
  box-shadow: var(--shadow);
}

/* ---------- border animasi (SVG, digambar oleh CardFrame di App.jsx) ---------- */
.frame {
  position: absolute;
  top: -1px;
  left: -1px;
  width: calc(100% + 2px);
  height: calc(100% + 2px);
  overflow: visible;
  pointer-events: none;
}
.frame path { fill: none; stroke-width: 4; }
.frame-track { stroke: var(--line); }
.frame-arc { stroke: var(--line); }

/* cooldown: oranye, terisi mengikuti progres */
.frame.cool .frame-track { stroke: var(--cool-line); }
.frame.cool .frame-arc { stroke: var(--cool); stroke-linecap: round; }
.frame-dot { fill: #fff; stroke: var(--cool); stroke-width: 2.4; }
.frame-halo {
  fill: var(--cool);
  opacity: 0.3;
  transform-box: fill-box;
  transform-origin: center;
  animation: head-pulse 1.9s ease-out infinite;
}
@keyframes head-pulse {
  0% { transform: scale(0.55); opacity: 0.5; }
  100% { transform: scale(1.7); opacity: 0; }
}

/* siap: hijau penuh */
.frame.ready .frame-track { stroke: var(--ready-line); }
.frame.ready .frame-arc { stroke: var(--ready); }

/* berikutnya: biru penuh */
.frame.pick .frame-track { stroke: #cbdaf6; }
.frame.pick .frame-arc { stroke: var(--primary); }

/* baru reset: kilau yang berkeliling di sepanjang border */
.frame-sheen {
  stroke: rgba(255, 255, 255, 0.9);
  stroke-linecap: round;
  stroke-dasharray: 9 91;
  filter: drop-shadow(0 0 3px rgba(255, 255, 255, 0.95));
  animation: sheen-run 3.8s linear infinite;
}
@keyframes sheen-run { to { stroke-dashoffset: -100; } }

/* glow kartu sesuai status */
.card.fresh { box-shadow: 0 8px 24px rgba(42, 149, 119, 0.22), var(--shadow); }
.card.pick.ready { animation: next-breathe 2.8s ease-in-out infinite; }
@keyframes next-breathe {
  0%, 100% { box-shadow: 0 0 0 3px rgba(59, 111, 212, 0.14), var(--shadow); }
  50% { box-shadow: 0 0 0 7px rgba(59, 111, 212, 0.07), 0 10px 28px rgba(59, 111, 212, 0.22); }
}
.card.pick.cool { box-shadow: 0 0 0 4px var(--cool-soft), var(--shadow); }

.card-top { display: flex; align-items: center; gap: 12px; height: 44px; }
.avatar {
  flex: none;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 16px;
}
.avatar.ready { background: var(--ready-soft); color: var(--ready); }
.avatar.cool { background: var(--cool-soft); color: var(--cool); }
.avatar.fresh { background: var(--ready); color: #fff; }

.who { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; }
.name-btn {
  max-width: 100%;
  border: 0;
  background: none;
  padding: 0;
  font-weight: 600;
  font-size: 15px;
  color: var(--ink);
  cursor: text;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  border-bottom: 1px dashed transparent;
}
.name-btn:hover { border-bottom-color: var(--dim); }
.name-input {
  width: 100%;
  padding: 3px 8px;
  border: 1px solid var(--focus);
  border-radius: 6px;
  font-weight: 600;
  font-size: 15px;
}
.tag-next { display: inline-flex; align-items: center; gap: 4px; font-size: 11.5px; font-weight: 600; color: var(--primary); }
.tag-next.wait { color: var(--cool); }

.pill {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
}
.pill.ready { color: var(--ready); background: var(--ready-soft); }
.pill.cool { color: var(--cool); background: var(--cool-soft); }
.pill.fresh { color: #fff; background: var(--ready); }
.pill i { width: 7px; height: 7px; border-radius: 50%; background: currentColor; display: block; }

/* ---------- pin ---------- */
.pin-btn {
  flex: none;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: #9aa6b8;
  cursor: pointer;
  transition: background 0.15s, color 0.15s, transform 0.15s;
}
.pin-btn svg { transform: rotate(45deg); transition: transform 0.15s; }
.pin-btn:hover { background: var(--band); color: var(--ink); }
.pin-btn[aria-pressed="true"] { background: var(--primary-soft); color: var(--primary); border-color: #cbdaf6; }
.pin-btn[aria-pressed="true"] svg { transform: rotate(0deg); }
.card.pinned .avatar { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px #cbdaf6; }

/* ---------- ring + meta ---------- */
.card-mid { display: flex; align-items: center; gap: 18px; height: 152px; }

.ring { position: relative; flex: none; width: 108px; height: 108px; }
.ring svg { display: block; }
.ring-track { fill: none; stroke: #e8edf4; stroke-width: 8; }
.ring-fill {
  fill: none;
  stroke-width: 8;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.9s linear;
}
.ring.ready .ring-fill { stroke: var(--ready-strong); stroke-width: 10; }
.ring.ready .ring-track { stroke-width: 10; }
.ring.cool .ring-fill { stroke: var(--cool); }
.ring-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
}
.ring.ready .ring-center { color: var(--ready); }
.ring.cool .ring-center { color: var(--ink); }
.ring-time { font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: 0.01em; }
.ring-sub { font-size: 11.5px; color: var(--dim); }
.ring.ready .ring-sub { color: var(--ready); font-weight: 600; font-size: 13px; }

.meta { margin: 0; flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
/* dua baris pertama selalu menyediakan ruang untuk baris kecil, jadi posisi tiap baris sama di semua kartu */
.meta > div:nth-child(-n + 2) { min-height: 51px; }
.meta dt { display: flex; align-items: center; gap: 5px; color: var(--dim); font-size: 12px; line-height: 1.3; }
.meta dd { margin: 1px 0 0; font-weight: 500; font-variant-numeric: tabular-nums; font-size: 13.5px; line-height: 1.35; }
.meta dd small { display: block; color: var(--dim); font-weight: 400; font-size: 12px; line-height: 1.3; }
.muted { color: var(--dim); font-weight: 400; }

/* ---------- topic + actions ---------- */
.topic {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--band);
}
.topic:hover { border-color: #cfd8e4; }
.topic:focus { background: #fff; border-color: var(--focus); outline: none; }
.topic::placeholder { color: #94a0b3; }

.act { display: flex; gap: 8px; margin-top: auto; }
.btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 9px 14px;
  border-radius: 8px;
  border: 1px solid var(--primary);
  background: var(--primary);
  color: #fff;
  font-weight: 600;
  font-size: 13.5px;
  cursor: pointer;
  white-space: nowrap;
}
.btn:hover { background: var(--primary-hover); border-color: var(--primary-hover); }
.btn:active { transform: translateY(1px); }
.btn.ghost { flex: none; background: var(--surface); color: var(--dim); border-color: var(--line); padding: 9px 12px; }
.btn.ghost:hover:not(:disabled) { background: var(--band); color: var(--ink); }
.btn:disabled { opacity: 0.4; cursor: not-allowed; }

.empty-box {
  padding: 48px 16px;
  text-align: center;
  color: var(--dim);
  background: var(--surface);
  border: 1px dashed var(--line);
  border-radius: 14px;
}

/* ---------- log ---------- */
.section-head { display: flex; align-items: baseline; justify-content: space-between; margin: 32px 0 12px; }
.section-head h2 { margin: 0; font-size: 16px; font-weight: 600; color: var(--ink); }
.section-head span { color: var(--dim); font-size: 12.5px; }
.link-btn { border: 0; background: none; padding: 0; color: var(--primary); font-weight: 500; cursor: pointer; }
.link-btn:hover { text-decoration: underline; }

.panel { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; overflow: hidden; box-shadow: var(--shadow); }
.scroll.log { overflow: auto; max-height: 340px; }
table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 520px; }
thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--band);
  border-bottom: 1px solid var(--line);
  text-align: left;
  font-weight: 600;
  font-size: 12.5px;
  color: var(--dim);
  padding: 10px 16px;
  white-space: nowrap;
}
tbody td { padding: 10px 16px; border-bottom: 1px solid var(--line); vertical-align: middle; }
tbody tr:last-child td { border-bottom: 0; }
tbody tr:hover td { background: #fafbfd; }
.when { font-variant-numeric: tabular-nums; white-space: nowrap; }
.log-name { font-weight: 600; }
.empty { padding: 36px 16px; text-align: center; color: var(--dim); }

.foot { margin-top: 16px; color: var(--dim); font-size: 12.5px; }

/* ---------- setup ---------- */
.setup { min-height: 100vh; display: grid; place-items: center; padding: 24px; }
.setup > div { max-width: 460px; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 24px; }
.setup h1 { margin: 0 0 8px; font-size: 18px; color: var(--ink); }
.setup p { margin: 0; color: var(--dim); }
.setup code { background: var(--band); padding: 1px 6px; border-radius: 4px; color: var(--ink); }

@media (max-width: 720px) {
  .page { padding: 20px 14px 40px; }
  .head h1 { font-size: 22px; }
  .grid { grid-template-columns: 1fr; }
  .search, .tools-right, .sortbox { width: 100%; }
  .sortbox select { flex: 1; }
  .next { flex-wrap: wrap; }
}

@media (prefers-reduced-motion: reduce) {
  .spin { animation: none; }
  .frame-sheen, .frame-halo, .card.pick.ready { animation: none; }
  .frame-sheen { display: none; }
  .ring-fill { transition: none; }
}
