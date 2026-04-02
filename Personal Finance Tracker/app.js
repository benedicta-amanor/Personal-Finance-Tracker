/* ═══════════════════════════════════════════════════════════
   FinTrack — Personal Finance Tracker
   app.js  |  Complete application logic
═══════════════════════════════════════════════════════════ */

'use strict';

/* ── Config ──────────────────────────────────────────────── */
const API = 'http://localhost:8080/api';

/* ── Currency config ─────────────────────────────────────── */
const CURRENCIES = {
  GHS: { symbol: 'GHS', name: 'Ghanaian Cedi',       flag: '🇬🇭' },
  USD: { symbol: '$',   name: 'US Dollar',            flag: '🇺🇸' },
  GBP: { symbol: '£',   name: 'British Pound',        flag: '🇬🇧' },
  EUR: { symbol: '€',   name: 'Euro',                 flag: '🇪🇺' },
  NGN: { symbol: '₦',   name: 'Nigerian Naira',       flag: '🇳🇬' },
  KES: { symbol: 'KSh', name: 'Kenyan Shilling',      flag: '🇰🇪' },
  ZAR: { symbol: 'R',   name: 'South African Rand',   flag: '🇿🇦' },
  CAD: { symbol: 'CA$', name: 'Canadian Dollar',      flag: '🇨🇦' },
  AUD: { symbol: 'A$',  name: 'Australian Dollar',    flag: '🇦🇺' },
  INR: { symbol: '₹',   name: 'Indian Rupee',         flag: '🇮🇳' },
};

/* ── Constants ───────────────────────────────────────────── */
const CAT_ICONS = {
  income:'💵', food:'🍔', housing:'🏠', education:'📚',
  transport:'🚌', entertainment:'🎬', health:'💊',
  utilities:'💡', shopping:'🛍️', savings:'🏦', other:'📦'
};
const CAT_COLORS = {
  food:'#f59e0b', housing:'#60a5fa', education:'#a78bfa',
  transport:'#34d399', entertainment:'#f87171', health:'#fb7185',
  utilities:'#38bdf8', shopping:'#f472b6', savings:'#6ee7b7',
  other:'#94a3b8', income:'#6ee7b7'
};
const PERIOD_DAYS   = { weekly:7, monthly:30, semester:90, yearly:365 };
const PERIOD_LABELS = { weekly:'Weekly', monthly:'Monthly', semester:'Semester', yearly:'Yearly' };
const GOAL_COLORS   = ['#6ee7b7','#60a5fa','#a78bfa','#f59e0b','#f472b6','#34d399','#fb7185'];

/* ── State ───────────────────────────────────────────────── */
let allTx         = [];
let summary       = {};
let budget        = null;
let goals         = [];
let debts         = [];
let splitHistory  = [];
let healthHistory = [];
let notifications = [];
let alertedFlags  = {};
let dismissedAlerts = new Set();
let txFilter      = 'all';
let txType        = 'income';
let debtType      = 'owed_to_me';
let debtFilter    = 'all';
let selPeriod     = 'monthly';
let selectedEmoji = '💻';
let selectedAvatar = '👤';
let splitTipPct   = 0;
let tipIndex      = 0;
let coachHistory  = [];
let coachTyping   = false;
let typingEl      = null;

/* User profile */
let userProfile = {
  name: '', occupation: 'other',
  avatar: '👤', currency: 'GHS'
};

/* ── Tips ────────────────────────────────────────────────── */
const TIPS = [
  "The 50/30/20 rule: allocate 50% of income to needs, 30% to wants, and save at least 20%. Even small amounts saved consistently grow significantly over time.",
  "Avoid impulse buys with the 24-hour rule — wait a full day before purchasing anything non-essential. Most impulse urges disappear overnight.",
  "Cook at home more often. Home-cooked meals cost roughly 70% less than eating out, freeing up significant money for savings and goals.",
  "Track every transaction. Research shows people who track spending spend 20% less than those who don't — awareness alone changes behaviour.",
  "Build an emergency fund first — aim for 3–6 months of expenses before focusing on other goals. This prevents debt when unexpected costs arise.",
  "Always negotiate your salary. Your starting pay affects all future raises — even a small increase compounds significantly over a career.",
  "Pay yourself first — the moment income arrives, transfer your savings amount before spending anything. Don't save what's left; spend what's left after saving.",
  "Review your subscriptions every 3 months. Most people have 2–3 forgotten subscriptions silently draining money each month.",
  "Use the debt avalanche method — pay minimum on all debts, then put extra money on the highest interest rate debt first. This saves the most money.",
  "Automate your savings. When saving is automatic and invisible, you adjust your spending to whatever remains without feeling deprived."
];

/* ── Education Articles ──────────────────────────────────── */
const EDU_CARDS = [
  {
    emoji:'🏦', tag:'Basics', tagClass:'green',
    title:'Budgeting 101: The 50/30/20 Rule',
    desc:'A simple framework to manage any income — split your money into needs, wants, and savings.',
    content:`<h4>What is the 50/30/20 Rule?</h4>
Divide your take-home income into three buckets:<br><br>
<strong>50% — Needs:</strong> Rent, food, transport, bills — things you must pay.<br>
<strong>30% — Wants:</strong> Dining out, entertainment, shopping — things you enjoy but could cut.<br>
<strong>20% — Savings:</strong> Emergency fund, future goals, investments.<br>
<div class="highlight">On a $3,000 monthly income: $1,500 for needs, $900 for wants, $600 into savings.</div>
<h4>Why it works for everyone</h4>
You don't need to track every category perfectly. Just check at month-end whether your three buckets are roughly right. Adjust the percentages to your situation — high rent areas might need 60% for needs.
<h4>Common Mistakes</h4>
<ul><li>Treating savings as "whatever is left" — it always disappears</li><li>Classifying wants as needs (streaming services are wants)</li><li>Forgetting irregular costs like annual fees or car maintenance</li></ul>`
  },
  {
    emoji:'🚨', tag:'Debt', tagClass:'amber',
    title:'Getting Out of Debt: Two Proven Strategies',
    desc:'The avalanche and snowball methods — know which one is right for your situation.',
    content:`<h4>Debt Avalanche (mathematically optimal)</h4>
Pay minimums on all debts, then throw every extra dollar at the <strong>highest interest rate</strong> debt first.
<div class="highlight">Saves the most money in interest over time — the mathematically superior approach.</div>
<h4>Debt Snowball (psychologically powerful)</h4>
Pay minimums on all debts, then attack the <strong>smallest balance</strong> first regardless of interest rate. Each debt eliminated gives a motivational boost.
<h4>Which should you use?</h4>
<ul>
<li>If you're disciplined and motivated by math → <strong>Avalanche</strong></li>
<li>If you need quick wins to stay motivated → <strong>Snowball</strong></li>
<li>If in doubt → Snowball. A plan you stick to beats an optimal plan you abandon.</li>
</ul>
<h4>Warning signs of dangerous debt</h4>
<ul><li>Borrowing to repay other debt</li><li>Debt payments exceed 20% of income</li><li>Missing payment deadlines regularly</li></ul>`
  },
  {
    emoji:'📈', tag:'Saving', tagClass:'green',
    title:'How to Actually Save Money That Sticks',
    desc:'Most people say they will save what is left. That is why most people save nothing.',
    content:`<h4>Pay Yourself First</h4>
The moment income arrives, move savings immediately before spending anything else. Don't wait to see what's "left".
<div class="highlight">"Save first, spend what remains" beats "spend first, save what remains" every single time.</div>
<h4>Use Friction to Your Advantage</h4>
Put savings in a separate account that's inconvenient to access. The small friction stops impulse withdrawals.
<h4>Start Ridiculously Small</h4>
If saving 20% feels impossible, start with 1%. Seriously — the habit matters more than the amount. Increase by 1% every month.
<h4>What to Save For (in order)</h4>
<ul>
<li><strong>Emergency fund</strong> — 3–6 months of expenses, highest priority</li>
<li><strong>High-interest debt repayment</strong> — guaranteed return equal to interest rate</li>
<li><strong>Retirement contributions</strong> — especially if employer matches</li>
<li><strong>Short-term goals</strong> — holidays, purchases, education</li>
</ul>`
  },
  {
    emoji:'💳', tag:'Credit', tagClass:'purple',
    title:'Understanding Credit and Using It Wisely',
    desc:'Credit is a powerful tool when used correctly and a devastating trap when misused.',
    content:`<h4>How Credit Cards Work</h4>
A credit card is a short-term loan. Use it like a debit card — spend only what you have — and pay the full balance every month. Done correctly: you get rewards, purchase protection, and build credit history for free.
<div class="highlight">Carrying a balance costs 20–45% interest annually. A $1,000 balance at 25% costs $250/year in interest alone.</div>
<h4>Building a Good Credit Score</h4>
<ul>
<li>Pay every bill on time — payment history is 35% of your score</li>
<li>Keep utilisation below 30% of your total credit limit</li>
<li>Don't close old accounts — length of history matters</li>
<li>Limit applications — each hard inquiry temporarily lowers your score</li>
</ul>
<h4>When to avoid credit completely</h4>
If you have a pattern of spending more when using credit than cash, switch to a cash or debit-only system until spending habits are established.`
  },
  {
    emoji:'🏠', tag:'Planning', tagClass:'blue',
    title:'Financial Planning at Every Life Stage',
    desc:'What to prioritise with your money in your 20s, 30s, 40s, and beyond.',
    content:`<h4>In Your 20s — Build the Foundation</h4>
<ul><li>Build a 3-month emergency fund</li><li>Pay off high-interest debt aggressively</li><li>Start investing early — compound interest rewards time above all else</li><li>Establish good credit habits</li></ul>
<h4>In Your 30s — Build Wealth</h4>
<ul><li>Increase retirement contributions — aim for 15% of income</li><li>Build a 6-month emergency fund</li><li>Consider homeownership if it makes financial sense in your market</li><li>Protect your income with insurance</li></ul>
<h4>In Your 40s+ — Accelerate and Protect</h4>
<ul><li>Maximise retirement accounts</li><li>Diversify investments</li><li>Estate planning — will, beneficiaries, life insurance</li><li>Plan children's education costs if applicable</li></ul>
<div class="highlight">The single best financial move at any age: spend less than you earn. Everything else builds on that foundation.</div>`
  },
  {
    emoji:'📊', tag:'Investing', tagClass:'amber',
    title:'Investing Basics: Making Your Money Work',
    desc:'You do not need to be wealthy to invest. You need to start — the earlier the better.',
    content:`<h4>Why Investing Matters</h4>
Money sitting in a savings account loses value to inflation each year. Investing puts your money to work growing faster than inflation.
<div class="highlight">$100 invested at 8% average annual return becomes $1,000 in about 30 years without adding a single extra dollar. Time is the most powerful variable.</div>
<h4>The Simplest Investing Strategy</h4>
1. Open a retirement or investment account<br>
2. Buy a low-cost index fund tracking the entire stock market<br>
3. Contribute a fixed amount every month regardless of market conditions<br>
4. Never sell during market drops<br>
5. Wait decades<br>
This approach outperforms most professional investors over long time horizons.
<h4>Before You Invest</h4>
<ul><li>Have your emergency fund fully funded</li><li>Pay off any debt with interest above 6-7%</li><li>Never invest money you may need within 5 years</li></ul>`
  }
];

/* ═══════════════════════════════════════════════════════════
   UTILITY HELPERS
═══════════════════════════════════════════════════════════ */
function today()    { return new Date().toISOString().split('T')[0]; }
function tsNow()    { return new Date().toLocaleTimeString('en', { hour:'2-digit', minute:'2-digit' }); }
function escHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function emptyHtml(icon, text) {
  return `<div class="empty"><div class="empty-icon">${icon}</div><div class="empty-text">${text}</div></div>`;
}

/* Currency formatting */
function currSymbol() {
  return CURRENCIES[userProfile.currency]?.symbol || userProfile.currency;
}
function fmt(n) {
  const sym = currSymbol();
  const num = Number(n).toLocaleString('en', { minimumFractionDigits:2, maximumFractionDigits:2 });
  return `${sym} ${num}`;
}
function fmtShort(n) {
  const sym = currSymbol();
  const num = Number(n).toLocaleString('en', { minimumFractionDigits:0, maximumFractionDigits:0 });
  return `${sym} ${num}`;
}
function updateCurrencyLabels() {
  document.querySelectorAll('.currency-label').forEach(el => {
    el.textContent = userProfile.currency;
  });
}

/* ── Budget period helpers ───────────────────────────────── */
function getPeriodEnd(startDate, period) {
  const d = new Date(startDate);
  d.setDate(d.getDate() + PERIOD_DAYS[period]);
  return d;
}
function getSpentInPeriod() {
  if (!budget) return 0;
  const start = new Date(budget.startDate);
  const end   = getPeriodEnd(budget.startDate, budget.period);
  return allTx.filter(t => t.type === 'expense')
              .filter(t => { const d = new Date(t.date); return d >= start && d <= end; })
              .reduce((s, t) => s + t.amount, 0);
}
function getDaysLeft() {
  if (!budget) return 0;
  return Math.max(Math.ceil((getPeriodEnd(budget.startDate, budget.period) - new Date()) / 86400000), 0);
}
function isInPeriod(date) {
  if (!budget) return false;
  const d = new Date(date);
  return d >= new Date(budget.startDate) && d <= getPeriodEnd(budget.startDate, budget.period);
}

/* ═══════════════════════════════════════════════════════════
   INITIALISATION
═══════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('txDate').value      = today();
  document.getElementById('budgetStart').value = today();

  // Load all persisted state
  try { userProfile   = { ...userProfile, ...JSON.parse(localStorage.getItem('montrack_profile') || '{}') }; } catch {}
  try { budget        = JSON.parse(localStorage.getItem('montrack_budget') || 'null'); } catch {}
  try { goals         = JSON.parse(localStorage.getItem('montrack_goals') || '[]'); } catch {}
  try { debts         = JSON.parse(localStorage.getItem('montrack_debts') || '[]'); } catch {}
  try { splitHistory  = JSON.parse(localStorage.getItem('montrack_splits') || '[]'); } catch {}
  try { healthHistory = JSON.parse(localStorage.getItem('montrack_health_history') || '[]'); } catch {}
  try { notifications = JSON.parse(localStorage.getItem('montrack_notifs') || '[]'); } catch {}
  try { alertedFlags  = JSON.parse(localStorage.getItem('montrack_alerted') || '{}'); } catch {}

  // Theme
  const savedTheme = localStorage.getItem('montrack_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  document.getElementById('themeBtn').textContent = savedTheme === 'dark' ? '🌙' : '☀️';

  // Show onboarding if no profile
  if (!userProfile.name) {
    document.getElementById('onboardOverlay').classList.add('visible');
  } else {
    initApp();
  }
});

function initApp() {
  updateCurrencyLabels();
  updateProfileUI();
  if (budget) { selPeriod = budget.period; highlightPeriodPill(); }
  fetchAll();
  renderEducation();
  document.getElementById('tipText').textContent = TIPS[tipIndex];
  // Sync profile currency dropdown
  const sel = document.getElementById('profileCurrencySelect');
  if (sel) sel.value = userProfile.currency;
}

/* ── Onboarding ──────────────────────────────────────────── */
function pickAvatar(a, btn) {
  selectedAvatar = a;
  document.querySelectorAll('.avatar-opt').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function saveProfile() {
  const name = document.getElementById('onboardName').value.trim();
  if (!name) { showRichToast('warn', 'Name required', 'Please enter your name.'); return; }
  userProfile = {
    name,
    occupation: document.getElementById('onboardOccupation').value,
    avatar:     selectedAvatar,
    currency:   document.getElementById('onboardCurrency').value
  };
  localStorage.setItem('montrack_profile', JSON.stringify(userProfile));
  document.getElementById('onboardOverlay').classList.remove('visible');
  initApp();
  showRichToast('success', `Welcome, ${name}! 🎉`, 'Your MonTrack is ready. Start by adding your income.');
}

function updateProfileUI() {
  document.getElementById('profileAvatar').textContent    = userProfile.avatar;
  document.getElementById('profileAvatarLg').textContent  = userProfile.avatar;
  document.getElementById('profileNameDisplay').textContent = userProfile.name || '—';
  document.getElementById('profileOccDisplay').textContent  = userProfile.occupation || '—';
  const sel = document.getElementById('profileCurrencySelect');
  if (sel) sel.value = userProfile.currency;
}

function changeCurrency(code) {
  userProfile.currency = code;
  localStorage.setItem('montrack_profile', JSON.stringify(userProfile));
  updateCurrencyLabels();
  render();
  showRichToast('success', 'Currency updated', `Now showing amounts in ${code}.`);
}

function toggleProfilePanel() {
  const overlay = document.getElementById('profileOverlay');
  if (overlay.classList.contains('open')) {
    overlay.classList.remove('open');
  } else {
    // Update stats
    document.getElementById('pstatTx').textContent    = allTx.length;
    document.getElementById('pstatGoals').textContent = goals.length;
    document.getElementById('pstatDebts').textContent = debts.filter(d => !d.settled).length;
    overlay.classList.add('open');
  }
}

function closeProfilePanel(e) {
  if (!e || e.target === document.getElementById('profileOverlay'))
    document.getElementById('profileOverlay').classList.remove('open');
}

function resetAllData() {
  if (!confirm('Are you sure you want to reset ALL data? This cannot be undone.')) return;
  ['montrack_budget','montrack_goals','montrack_debts','montrack_splits',
   'montrack_health_history','montrack_notifs','montrack_alerted'].forEach(k => localStorage.removeItem(k));
  allTx = []; summary = {}; budget = null; goals = []; debts = [];
  splitHistory = []; healthHistory = []; notifications = []; alertedFlags = {};
  render();
  closeProfilePanel();
  showRichToast('success', 'Data reset', 'All finance data has been cleared.');
}

/* ── Theme toggle ────────────────────────────────────────── */
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next    = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  document.getElementById('themeBtn').textContent = next === 'dark' ? '🌙' : '☀️';
  localStorage.setItem('montrack_theme', next);
}

/* ── Export ──────────────────────────────────────────────── */
function toggleExportMenu() {
  const menu = document.getElementById('exportMenu');
  menu.classList.toggle('hidden');
}

function exportPDF() {
  document.getElementById('exportMenu').classList.add('hidden');
  const theme = document.documentElement.getAttribute('data-theme');
  const w = window.open('', '_blank');
  const rows = allTx.map(t => `
    <tr>
      <td>${t.date}</td>
      <td style="text-transform:capitalize;color:${t.type==='income'?'#059669':'#dc2626'}">${t.type}</td>
      <td>${escHtml(t.description)}</td>
      <td style="text-transform:capitalize">${t.category}</td>
      <td style="font-family:monospace;text-align:right;color:${t.type==='income'?'#059669':'#dc2626'}">${t.type==='income'?'+':'-'}${fmt(t.amount)}</td>
    </tr>`).join('');

  w.document.write(`<!DOCTYPE html><html><head>
    <title>MonTrack Export — ${today()}</title>
    <style>
      body{font-family:'Segoe UI',sans-serif;padding:40px;color:#1a1a2e;background:#fff;}
      h1{font-size:24px;margin-bottom:4px;color:#1a1a2e;}
      .sub{color:#666;font-size:14px;margin-bottom:28px;}
      .summary{display:flex;gap:20px;margin-bottom:28px;}
      .card{background:#f8f9ff;border:1px solid #e0e3f0;border-radius:10px;padding:14px 20px;min-width:140px;}
      .card-label{font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#888;margin-bottom:6px;}
      .card-val{font-size:20px;font-weight:700;font-family:monospace;}
      .card-val.green{color:#059669;} .card-val.red{color:#dc2626;} .card-val.blue{color:#2563eb;}
      table{width:100%;border-collapse:collapse;font-size:13px;}
      th{background:#f0f2fc;padding:10px 14px;text-align:left;font-weight:700;font-size:11px;letter-spacing:.8px;text-transform:uppercase;color:#555;}
      td{padding:10px 14px;border-bottom:1px solid #eef0f8;}
      tr:hover td{background:#fafbff;}
      @media print{.no-print{display:none}}
    </style></head><body>
    <h1>💰 FinTrack — Financial Report</h1>
    <div class="sub">Exported by ${escHtml(userProfile.name)} · ${today()}</div>
    <div class="summary">
      <div class="card"><div class="card-label">Total Income</div><div class="card-val green">${fmt(summary.totalIncome||0)}</div></div>
      <div class="card"><div class="card-label">Total Expenses</div><div class="card-val red">${fmt(summary.totalExpense||0)}</div></div>
      <div class="card"><div class="card-label">Balance</div><div class="card-val blue">${fmt(summary.balance||0)}</div></div>
      <div class="card"><div class="card-label">Savings Rate</div><div class="card-val">${summary.savingsRate||0}%</div></div>
    </div>
    <table><thead><tr><th>Date</th><th>Type</th><th>Description</th><th>Category</th><th>Amount</th></tr></thead>
    <tbody>${rows}</tbody></table>
    <script>window.print();<\/script>
    </body></html>`);
  w.document.close();
}

/* ═══════════════════════════════════════════════════════════
   DATA FETCHING
═══════════════════════════════════════════════════════════ */
async function fetchAll() {
  try {
    const [txRes, summaryRes] = await Promise.all([
      fetch(`${API}/transactions`),
      fetch(`${API}/summary`)
    ]);
    allTx   = await txRes.json();
    summary = await summaryRes.json();
    render(); checkAllAlerts();
  } catch { useDemoMode(); }
}

function useDemoMode() {
  allTx = [
    { id:1, type:'income',  description:'Monthly Salary',  amount:3500, date:today(), category:'income' },
    { id:2, type:'income',  description:'Freelance Work',  amount:800,  date:today(), category:'income' },
    { id:3, type:'expense', description:'Rent',            amount:900,  date:today(), category:'housing' },
    { id:4, type:'expense', description:'Groceries',       amount:220,  date:today(), category:'food' },
    { id:5, type:'expense', description:'Internet Bill',   amount:60,   date:today(), category:'utilities' },
    { id:6, type:'expense', description:'Transport',       amount:120,  date:today(), category:'transport' },
    { id:7, type:'expense', description:'Entertainment',   amount:85,   date:today(), category:'entertainment' },
    { id:8, type:'expense', description:'Gym Membership',  amount:45,   date:today(), category:'health' },
  ];
  recomputeSummary(); render(); checkAllAlerts();
  pushNotif('info','Demo Mode Active','Backend not detected. All features work. Start the Java backend for data persistence.','info');
}

function recomputeSummary() {
  let income = 0, expense = 0;
  const byCat = {};
  allTx.forEach(t => {
    if (t.type === 'income') income += t.amount;
    else { expense += t.amount; byCat[t.category] = (byCat[t.category]||0) + t.amount; }
  });
  summary = {
    totalIncome: income, totalExpense: expense,
    balance: income - expense,
    savingsRate: income > 0 ? Math.round(((income - expense) / income) * 10000) / 100 : 0,
    byCategory: byCat
  };
}

/* ═══════════════════════════════════════════════════════════
   MASTER RENDER
═══════════════════════════════════════════════════════════ */
function render() {
  renderSummaryCards();
  renderTxLists();
  renderCategoryChart();
  renderBudgetSection();
  renderDashAlerts();
  renderNotifPanel();
  renderCoachInsights();
  renderDebtSection();
}

/* ─── Summary cards ──────────────────────────────────────── */
function renderSummaryCards() {
  document.getElementById('totalIncome').textContent  = fmt(summary.totalIncome  || 0);
  document.getElementById('totalExpense').textContent = fmt(summary.totalExpense || 0);
  document.getElementById('balance').textContent      = fmt(summary.balance      || 0);
  const bl = document.getElementById('budgetLeft');
  if (budget) {
    const spent = getSpentInPeriod();
    const pct   = (spent / budget.amount) * 100;
    bl.textContent = fmt(Math.max(budget.amount - spent, 0));
    bl.style.color = pct >= 100 ? 'var(--danger)' : pct >= 80 ? 'var(--accent2)' : 'var(--purple)';
    document.getElementById('budgetLeftLabel').textContent = PERIOD_LABELS[budget.period] + ' budget';
  } else {
    bl.textContent = '—'; bl.style.color = 'var(--purple)';
    document.getElementById('budgetLeftLabel').textContent = 'No budget set';
  }
}

/* ─── Transaction list ───────────────────────────────────── */
function txHtml(t) {
  const sign = t.type === 'income' ? '+' : '−';
  return `<div class="tx-item" id="tx-${t.id}">
    <div class="tx-icon ${t.type}">${CAT_ICONS[t.category] || '📦'}</div>
    <div class="tx-info">
      <div class="tx-desc">${escHtml(t.description)}</div>
      <div class="tx-meta">${t.date} · ${t.category}</div>
    </div>
    <div class="tx-amount ${t.type}">${sign}${fmt(t.amount)}</div>
    <button class="tx-del" onclick="deleteTx(${t.id})" title="Delete">✕</button>
  </div>`;
}

function renderTxLists() {
  const recent   = [...allTx].reverse().slice(0, 8);
  const filtered = txFilter === 'all' ? allTx : allTx.filter(t => t.type === txFilter);
  document.getElementById('recentList').innerHTML  = recent.length   ? recent.map(txHtml).join('') : emptyHtml('📋','No transactions yet');
  document.getElementById('allTxList').innerHTML   = filtered.length ? [...filtered].reverse().map(txHtml).join('') : emptyHtml('📋','No transactions found');
}

/* ─── Category chart ─────────────────────────────────────── */
function renderCategoryChart() {
  const cats  = summary.byCategory || {};
  const total = Object.values(cats).reduce((a,b) => a+b, 0);
  if (!total) { document.getElementById('categoryChart').innerHTML = emptyHtml('📊','No expense data yet'); return; }
  document.getElementById('categoryChart').innerHTML = Object.entries(cats)
    .sort((a,b) => b[1]-a[1])
    .map(([cat,val]) => {
      const pct = Math.round((val/total)*100);
      return `<div class="cat-bar-item">
        <div class="cat-bar-header"><span class="cat-bar-name">${CAT_ICONS[cat]||'📦'} ${cat}</span><span class="cat-bar-val">${fmt(val)}</span></div>
        <div class="cat-bar-track"><div class="cat-bar-fill" style="width:${pct}%;background:${CAT_COLORS[cat]||'#94a3b8'}"></div></div>
      </div>`;
    }).join('');
}

/* ─── Budget section ─────────────────────────────────────── */
function renderBudgetSection() {
  const heroEl    = document.getElementById('budgetHero');
  const noState   = document.getElementById('noBudgetState');
  const breakdown = document.getElementById('breakdownPanel');
  const cbDisplay = document.getElementById('currentBudgetDisplay');
  if (!budget) {
    heroEl.style.display = 'none'; noState.style.display = 'block';
    breakdown.style.display = 'none'; cbDisplay.classList.remove('show'); return;
  }
  heroEl.style.display = 'block'; noState.style.display = 'none'; breakdown.style.display = 'block';
  const spent     = getSpentInPeriod();
  const remaining = Math.max(budget.amount - spent, 0);
  const pct       = Math.min((spent / budget.amount) * 100, 100);
  const color     = pct >= 90 ? '#f87171' : pct >= 70 ? '#f59e0b' : '#6ee7b7';
  document.getElementById('heroPeriodBadge').textContent = '📅 ' + PERIOD_LABELS[budget.period] + ' Budget';
  document.getElementById('heroRemaining').textContent   = fmtShort(remaining);
  document.getElementById('heroTotal').textContent       = fmtShort(budget.amount);
  document.getElementById('heroSub').textContent         = spent > budget.amount ? '⚠️ Over budget!' : 'remaining in your budget';
  document.getElementById('heroSpent').textContent       = fmt(spent);
  document.getElementById('heroDaysLeft').textContent    = getDaysLeft() + 'd';
  document.getElementById('heroBar').style.cssText       = `width:${pct}%;background:${color}`;
  document.getElementById('heroBarPct').textContent      = Math.round(pct) + '% used';
  document.getElementById('heroBarMax').textContent      = fmtShort(budget.amount);
  document.getElementById('heroCurrSymbol').textContent  = currSymbol() + ' 0';
  cbDisplay.classList.add('show');
  document.getElementById('cbdPeriod').textContent = PERIOD_LABELS[budget.period] + ' · from ' + budget.startDate;
  document.getElementById('cbdAmount').textContent = fmt(budget.amount);
  const cats  = summary.byCategory || {};
  const total = Object.values(cats).reduce((a,b) => a+b, 0);
  document.getElementById('breakdownList').innerHTML = total
    ? Object.entries(cats).sort((a,b) => b[1]-a[1]).map(([cat,val]) => {
        const share = Math.round((val / budget.amount) * 100);
        return `<div class="breakdown-item">
          <div class="bd-icon">${CAT_ICONS[cat]||'📦'}</div>
          <div class="bd-info"><div class="bd-cat">${cat}</div><div class="bd-bar-wrap"><div class="bd-bar" style="width:${Math.min(share,100)}%;background:${CAT_COLORS[cat]||'#94a3b8'}"></div></div></div>
          <div class="bd-amount">−${fmt(val)}</div>
          <div class="bd-pct">${share}%</div>
        </div>`;
      }).join('')
    : emptyHtml('📊','No expenses yet this period');
}

/* ═══════════════════════════════════════════════════════════
   DASHBOARD ALERTS
═══════════════════════════════════════════════════════════ */
function buildAlerts() {
  if (!budget) return [];
  const alerts    = [];
  const spent     = getSpentInPeriod();
  const pct       = (spent / budget.amount) * 100;
  const remaining = budget.amount - spent;
  const cats      = summary.byCategory || {};
  const topCat    = Object.entries(cats).sort((a,b) => b[1]-a[1])[0];
  if (pct >= 100)      alerts.push({ id:'over',   type:'danger', icon:'🚨', title:'Budget Exceeded!', text:`You've gone over your ${PERIOD_LABELS[budget.period].toLowerCase()} budget by ${fmt(Math.abs(remaining))}.` });
  else if (pct >= 80)  alerts.push({ id:'near80', type:'warn',   icon:'⚠️', title:'Approaching Budget Limit', text:`${Math.round(pct)}% used. Only ${fmt(remaining)} remaining.` });
  else if (pct >= 50)  alerts.push({ id:'half',   type:'info',   icon:'📊', title:'Halfway Through Budget', text:`Over 50% spent with ${getDaysLeft()} days left. Stay on track.` });
  if (topCat) {
    const [cat,val] = topCat;
    const catPct = Math.round((val / budget.amount) * 100);
    if (catPct >= 30) alerts.push({ id:'topcat_'+cat, type:'warn', icon:CAT_ICONS[cat]||'📦', title:`High Spending: ${cat.charAt(0).toUpperCase()+cat.slice(1)}`, text:`${cat} is consuming ${catPct}% of your total budget (${fmt(val)}).` });
  }
  if (summary.totalIncome > 0 && summary.savingsRate < 20) alerts.push({ id:'saverate', type:'tip', icon:'💡', title:'Savings Rate Below 20%', text:`You're saving ${summary.savingsRate}% of income. Aim for 20%+ — check the Learn tab.` });
  // Overdue debts alert
  const overdueDebts = debts.filter(d => !d.settled && d.due && new Date(d.due) < new Date());
  if (overdueDebts.length) alerts.push({ id:'overduedebt', type:'danger', icon:'💸', title:`${overdueDebts.length} Overdue Debt${overdueDebts.length>1?'s':''}`, text:`You have overdue debts totalling ${fmt(overdueDebts.reduce((s,d)=>s+d.amount,0))}. Review your Debts tab.` });
  return alerts.filter(a => !dismissedAlerts.has(a.id));
}

function renderDashAlerts() {
  const alerts = buildAlerts();
  const el     = document.getElementById('dashAlerts');
  if (!alerts.length) { el.innerHTML = ''; return; }
  el.innerHTML = alerts.map((a,i) => `
    <div class="alert-card ${a.type}" style="animation-delay:${i*.06}s">
      <div class="alert-icon">${a.icon}</div>
      <div class="alert-body"><div class="alert-title">${a.title}</div><div class="alert-text">${a.text}</div></div>
      <button class="alert-dismiss" onclick="dismissAlert('${a.id}')" title="Dismiss">✕</button>
    </div>`).join('');
}

function dismissAlert(id) { dismissedAlerts.add(id); renderDashAlerts(); }

/* ═══════════════════════════════════════════════════════════
   SMART NOTIFICATION TRIGGERS
═══════════════════════════════════════════════════════════ */
function checkAllAlerts() {
  if (!budget) return;
  const spent = getSpentInPeriod();
  const pct   = (spent / budget.amount) * 100;
  const cats  = summary.byCategory || {};
  if (pct >= 100 && !alertedFlags['over_'+budget.startDate]) {
    alertedFlags['over_'+budget.startDate] = true; persistAlertedFlags();
    pushNotif('danger','🚨 Budget Exceeded!',`Spent ${fmt(spent)} — ${fmt(spent-budget.amount)} over your ${PERIOD_LABELS[budget.period].toLowerCase()} budget.`,'danger');
    showRichToast('danger','🚨 Over Budget',`Exceeded by ${fmt(spent-budget.amount)}.`);
  } else if (pct >= 80 && pct < 100 && !alertedFlags['80pct_'+budget.startDate]) {
    alertedFlags['80pct_'+budget.startDate] = true; persistAlertedFlags();
    pushNotif('warn','⚠️ Budget at '+Math.round(pct)+'%',`Only ${fmt(budget.amount-spent)} remaining.`,'warn');
    showRichToast('warn','⚠️ Budget at '+Math.round(pct)+'%',`Only ${fmt(budget.amount-spent)} left.`);
  } else if (pct >= 50 && pct < 80 && !alertedFlags['50pct_'+budget.startDate]) {
    alertedFlags['50pct_'+budget.startDate] = true; persistAlertedFlags();
    pushNotif('info','📊 Halfway Through Budget',`${fmt(budget.amount-spent)} remaining over ${getDaysLeft()} days.`,'info');
  }
  Object.entries(cats).forEach(([cat,val]) => {
    const catPct = (val/budget.amount)*100;
    const flagKey = 'topcat_'+cat+'_'+budget.startDate;
    if (catPct >= 30 && !alertedFlags[flagKey]) {
      alertedFlags[flagKey] = true; persistAlertedFlags();
      const label = cat.charAt(0).toUpperCase()+cat.slice(1);
      pushNotif('warn',`${CAT_ICONS[cat]||'📦'} High ${label} Spending`,`${label} takes up ${Math.round(catPct)}% of your budget (${fmt(val)}).`,'warn');
    }
  });
  if (summary.totalIncome > 0 && summary.savingsRate < 20 && !alertedFlags['saverate']) {
    alertedFlags['saverate'] = true; persistAlertedFlags();
    pushNotif('tip','💡 Boost Your Savings',`Savings rate is ${summary.savingsRate}%. Aim for 20%+.`,'tip');
  }
  // Debt due soon
  const today_date = new Date();
  debts.filter(d => !d.settled && d.due).forEach(d => {
    const diff = Math.ceil((new Date(d.due) - today_date)/86400000);
    const flagKey = 'debt_due_'+d.id;
    if (diff <= 3 && diff >= 0 && !alertedFlags[flagKey]) {
      alertedFlags[flagKey] = true; persistAlertedFlags();
      const label = d.type === 'owed_to_me' ? `${d.person} owes you` : `You owe ${d.person}`;
      pushNotif('warn',`💸 Debt Due ${diff===0?'Today':'in '+diff+' day'+(diff>1?'s':'')}`,`${label} ${fmt(d.amount)} — ${escHtml(d.reason||'')}. Due: ${d.due}.`,'warn');
    }
  });
}

function persistAlertedFlags() { localStorage.setItem('fintrack_alerted', JSON.stringify(alertedFlags)); }

/* ═══════════════════════════════════════════════════════════
   NOTIFICATION PANEL
═══════════════════════════════════════════════════════════ */
function pushNotif(icon, title, msg, type = 'info') {
  notifications.unshift({ id:Date.now(), icon, title, msg, type, time:tsNow(), unread:true });
  if (notifications.length > 30) notifications = notifications.slice(0,30);
  localStorage.setItem('fintrack_notifs', JSON.stringify(notifications));
  renderNotifPanel();
}

function renderNotifPanel() {
  const badge  = document.getElementById('notifBadge');
  const unread = notifications.filter(n => n.unread).length;
  badge.textContent = unread > 9 ? '9+' : String(unread);
  badge.classList.toggle('show', unread > 0);
  const list = document.getElementById('notifList');
  if (!notifications.length) { list.innerHTML = '<div class="notif-empty"><div class="notif-empty-icon">✅</div><div class="notif-empty-text">You\'re all caught up!</div></div>'; return; }
  list.innerHTML = notifications.map(n => `
    <div class="notif-item ${n.unread?'unread':''}">
      <div class="notif-dot ${n.type||'info'}"></div>
      <div class="notif-content"><div class="notif-title">${n.title}</div><div class="notif-msg">${n.msg}</div><div class="notif-time">${n.time}</div></div>
    </div>`).join('');
}

function toggleNotifPanel() {
  const overlay = document.getElementById('notifOverlay');
  if (overlay.classList.contains('open')) { overlay.classList.remove('open'); }
  else {
    overlay.classList.add('open');
    notifications.forEach(n => n.unread = false);
    localStorage.setItem('fintrack_notifs', JSON.stringify(notifications));
    renderNotifPanel();
  }
}
function closeNotifPanel(e) {
  if (!e || e.target === document.getElementById('notifOverlay')) document.getElementById('notifOverlay').classList.remove('open');
}
function clearAllNotifs() {
  notifications = []; localStorage.setItem('fintrack_notifs','[]'); renderNotifPanel();
}

/* ═══════════════════════════════════════════════════════════
   RICH TOAST SYSTEM
═══════════════════════════════════════════════════════════ */
function showRichToast(type, title, msg, duration = 5000) {
  const stack = document.getElementById('toastStack');
  const id    = 't' + Date.now();
  const icons = { danger:'🚨', warn:'⚠️', info:'ℹ️', success:'✅', tip:'💡' };
  const el    = document.createElement('div');
  el.className = `toast ${type}`;
  el.id        = id;
  el.innerHTML = `<span class="toast-icon">${icons[type]||'ℹ️'}</span><div class="toast-body"><div class="toast-title">${title}</div><div class="toast-msg">${msg}</div></div>`;
  el.onclick   = () => dismissToast(id);
  stack.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
  setTimeout(() => dismissToast(id), duration);
}
function dismissToast(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('show'); setTimeout(() => el.remove(), 400);
}

/* ═══════════════════════════════════════════════════════════
   NAVIGATION
═══════════════════════════════════════════════════════════ */
function showSection(name, btn) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('visible'));
  document.querySelectorAll('.nav button').forEach(b => b.classList.remove('active'));
  document.getElementById('section-' + name).classList.add('visible');
  if (btn) btn.classList.add('active');
  if (name === 'coach')  initCoach();
  if (name === 'health') recalcHealthScore();
  if (name === 'goals')  renderGoals();
  if (name === 'split')  renderSplitHistory();
  if (name === 'debt')   renderDebtSection();
  // Close any open menus
  document.getElementById('exportMenu').classList.add('hidden');
}

function filterTx(type, btn) {
  txFilter = type;
  document.querySelectorAll('.filter-bar .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active'); renderTxLists();
}

function highlightPeriodPill() {
  document.querySelectorAll('.period-pill').forEach(p => p.classList.remove('active'));
  const key = selPeriod.charAt(0).toUpperCase() + selPeriod.slice(1);
  const el  = document.getElementById('pill' + key);
  if (el) el.classList.add('active');
}

/* ═══════════════════════════════════════════════════════════
   TRANSACTION ACTIONS
═══════════════════════════════════════════════════════════ */
function setType(type) {
  txType = type;
  document.getElementById('typeBtnIncome').classList.toggle('active', type==='income');
  document.getElementById('typeBtnExpense').classList.toggle('active', type==='expense');
  const cat = document.getElementById('txCategory');
  if (type === 'income') cat.value = 'income';
  else if (cat.value === 'income') cat.value = 'food';
}

async function addTransaction() {
  const desc   = document.getElementById('txDesc').value.trim();
  const amount = parseFloat(document.getElementById('txAmount').value);
  const cat    = document.getElementById('txCategory').value;
  const date   = document.getElementById('txDate').value;
  if (!desc || isNaN(amount) || amount <= 0 || !date) { showRichToast('warn','Missing Fields','Please fill all fields correctly.'); return; }
  const payload = { type:txType, description:desc, amount, category:cat, date };
  try {
    const res = await fetch(`${API}/transactions`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) });
    allTx.push(await res.json());
  } catch { allTx.push({ ...payload, id:Date.now() }); }
  recomputeSummary();
  if (txType === 'expense' && budget && isInPeriod(date)) {
    const spent = getSpentInPeriod(), pct = (spent/budget.amount)*100, left = budget.amount-spent;
    if      (spent > budget.amount) showRichToast('danger','🚨 Over Budget',`Exceeded by ${fmt(Math.abs(left))}.`);
    else if (pct >= 80)             showRichToast('warn',  '⚠️ Low Budget', `${Math.round(pct)}% used. ${fmt(left)} left.`);
    else if (pct >= 50)             showRichToast('info',  '📊 Halfway',    `${fmt(left)} remaining.`);
    else                            showRichToast('success','✅ Expense Added',`${fmt(left)} budget remains.`);
  } else { showRichToast('success','✅ Transaction Added', txType==='income'?'Income recorded.':'Expense recorded.'); }
  document.getElementById('txDesc').value = ''; document.getElementById('txAmount').value = '';
  render(); checkAllAlerts();
}

async function deleteTx(id) {
  try { await fetch(`${API}/transactions/${id}`, { method:'DELETE' }); } catch {}
  allTx = allTx.filter(t => t.id !== id);
  recomputeSummary(); render(); checkAllAlerts();
  showRichToast('success','Removed','Transaction deleted.');
}

/* ═══════════════════════════════════════════════════════════
   BUDGET ACTIONS
═══════════════════════════════════════════════════════════ */
function setPeriod(p, btn) {
  selPeriod = p;
  document.querySelectorAll('.period-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function saveBudget() {
  const amount = parseFloat(document.getElementById('budgetAmount').value);
  const start  = document.getElementById('budgetStart').value;
  if (isNaN(amount) || amount <= 0) { showRichToast('warn','Invalid Amount','Enter a valid budget amount.'); return; }
  if (!start) { showRichToast('warn','Missing Date','Pick a start date.'); return; }
  budget = { period:selPeriod, amount, startDate:start };
  alertedFlags = {};
  localStorage.setItem('fintrack_budget', JSON.stringify(budget));
  localStorage.setItem('fintrack_alerted', JSON.stringify(alertedFlags));
  document.getElementById('budgetAmount').value = '';
  render(); checkAllAlerts();
  showRichToast('success','✅ Budget Saved!',`${PERIOD_LABELS[selPeriod]} budget of ${fmt(amount)} is now active.`);
}

/* ═══════════════════════════════════════════════════════════
   SAVINGS GOALS
═══════════════════════════════════════════════════════════ */
function saveGoals() { localStorage.setItem('fintrack_goals', JSON.stringify(goals)); }

function pickEmoji(e, btn) {
  selectedEmoji = e;
  document.getElementById('goalEmoji').value = e;
  document.querySelectorAll('.emoji-pick').forEach(b => b.style.borderColor='var(--border)');
  btn.style.borderColor = 'var(--accent)';
}

function addGoal() {
  const name   = document.getElementById('goalName').value.trim();
  const emoji  = document.getElementById('goalEmoji').value.trim() || '🎯';
  const target = parseFloat(document.getElementById('goalTarget').value);
  const dl     = document.getElementById('goalDeadline').value;
  if (!name)                        { showRichToast('warn','Missing Name','Give your goal a name.'); return; }
  if (isNaN(target) || target <= 0) { showRichToast('warn','Invalid Target','Enter a target amount.'); return; }
  goals.push({ id:Date.now(), name, emoji, target, saved:0, deadline:dl, color:GOAL_COLORS[goals.length%GOAL_COLORS.length], createdAt:today() });
  saveGoals(); renderGoals();
  document.getElementById('goalName').value = ''; document.getElementById('goalTarget').value = ''; document.getElementById('goalDeadline').value = '';
  showRichToast('success','🎯 Goal Created!',`"${name}" added. Start saving!`);
}

function deleteGoal(id) {
  goals = goals.filter(g => g.id !== id); saveGoals(); renderGoals();
}

function openDepositModal(id) {
  const g = goals.find(g => g.id === id);
  if (!g) return;
  const raw = prompt(`Deposit how much into "${g.name}"?\nSaved: ${fmt(g.saved)} / ${fmt(g.target)}`);
  if (raw === null) return;
  const amt = parseFloat(raw);
  if (isNaN(amt) || amt <= 0) { showRichToast('warn','Invalid','Enter a positive amount.'); return; }
  g.saved += amt; saveGoals(); renderGoals();
  if (g.saved >= g.target) {
    showRichToast('success','🎉 Goal Reached!',`You hit "${g.name}" — ${fmt(g.target)}!`);
    pushNotif('success','🎉 Goal Achieved!',`Congratulations! You've reached "${g.name}".`,'success');
  } else {
    showRichToast('success',`+${fmt(amt)} deposited`,`${fmt(g.saved)} / ${fmt(g.target)} — ${Math.round(g.saved/g.target*100)}% there!`);
  }
}

function renderGoals() {
  const el = document.getElementById('goalsGrid');
  if (!el) return;
  if (!goals.length) { el.innerHTML = emptyHtml('🎯','No goals yet — create one!'); document.getElementById('goalsProgress').textContent = ''; return; }
  const completed = goals.filter(g => g.saved >= g.target).length;
  document.getElementById('goalsProgress').textContent = `${completed}/${goals.length} completed`;
  el.innerHTML = goals.map(g => {
    const pct  = Math.min(Math.round((g.saved/g.target)*100),100);
    const done = g.saved >= g.target;
    const left = Math.max(g.target-g.saved,0);
    let deadlineStr = 'No deadline';
    if (g.deadline) { const diff = Math.ceil((new Date(g.deadline)-new Date())/86400000); deadlineStr = diff>0?`${diff} days left`:diff===0?'Due today!':'Overdue'; }
    let footerRight = fmt(left)+' to go';
    if (g.deadline && left>0) { const diff2=Math.ceil((new Date(g.deadline)-new Date())/86400000); if(diff2>0)footerRight=`Save ${fmt(left/diff2)}/day`; }
    if (done) footerRight = '🎉 Goal reached!';
    return `<div class="goal-card" style="--gc:${g.color}">
      ${done?'<div class="goal-complete-badge">✅ Complete</div>':''}
      <div class="goal-head"><div class="goal-emoji-wrap">${g.emoji}</div><div class="goal-info"><div class="goal-name">${escHtml(g.name)}</div><div class="goal-deadline">${deadlineStr}</div></div><button class="goal-del-btn" onclick="deleteGoal(${g.id})" title="Delete">✕</button></div>
      <div class="goal-amounts"><span class="goal-saved" style="color:${g.color}">${fmt(g.saved)}</span><span class="goal-target">of ${fmt(g.target)}</span></div>
      <div class="goal-bar-track"><div class="goal-bar-fill" style="width:${pct}%;background:${g.color}"></div></div>
      <div class="goal-footer"><span class="goal-pct" style="color:${g.color}">${pct}%</span><span class="goal-remaining">${footerRight}</span></div>
      ${!done?`<button class="goal-add-btn" onclick="openDepositModal(${g.id})">+ Add Savings</button>`:''}
    </div>`;
  }).join('');
}

/* ═══════════════════════════════════════════════════════════
   DEBT TRACKER
═══════════════════════════════════════════════════════════ */
function saveDebts() { localStorage.setItem('fintrack_debts', JSON.stringify(debts)); }

function setDebtType(type) {
  debtType = type;
  document.getElementById('debtBtnOwedToMe').classList.toggle('active', type==='owed_to_me');
  document.getElementById('debtBtnIOwe').classList.toggle('active', type==='i_owe');
}

function addDebt() {
  const person = document.getElementById('debtPerson').value.trim();
  const amount = parseFloat(document.getElementById('debtAmount').value);
  const reason = document.getElementById('debtReason').value.trim();
  const due    = document.getElementById('debtDue').value;
  if (!person)                       { showRichToast('warn','Missing Name','Enter the person\'s name.'); return; }
  if (isNaN(amount) || amount <= 0)  { showRichToast('warn','Invalid Amount','Enter a valid amount.'); return; }
  debts.push({ id:Date.now(), type:debtType, person, amount, reason, due, settled:false, createdAt:today() });
  saveDebts(); renderDebtSection();
  document.getElementById('debtPerson').value = ''; document.getElementById('debtAmount').value = ''; document.getElementById('debtReason').value = ''; document.getElementById('debtDue').value = '';
  const label = debtType === 'owed_to_me' ? `${person} owes you` : `You owe ${person}`;
  showRichToast('success','💸 Debt Recorded',`${label} ${fmt(amount)}.`);
  checkAllAlerts();
}

function settleDebt(id) {
  const d = debts.find(d => d.id === id);
  if (!d) return;
  d.settled = true; d.settledAt = today();
  saveDebts(); renderDebtSection();
  const label = d.type === 'owed_to_me' ? `${d.person} paid you` : `You paid ${d.person}`;
  showRichToast('success','✅ Debt Settled',`${label} ${fmt(d.amount)}.`);
}

function deleteDebt(id) {
  debts = debts.filter(d => d.id !== id); saveDebts(); renderDebtSection();
}

function filterDebts(type, btn) {
  debtFilter = type;
  document.querySelectorAll('#section-debt .filter-bar .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderDebtSection();
}

function renderDebtSection() {
  const activeDebts = debts.filter(d => !d.settled);
  const totalOwedToMe = activeDebts.filter(d => d.type==='owed_to_me').reduce((s,d) => s+d.amount, 0);
  const totalIOwe     = activeDebts.filter(d => d.type==='i_owe').reduce((s,d) => s+d.amount, 0);
  const net           = totalOwedToMe - totalIOwe;
  const tOTM = document.getElementById('totalOwedToMe');
  const tIO  = document.getElementById('totalIOwe');
  const tNP  = document.getElementById('debtNetPosition');
  if (tOTM) tOTM.textContent = fmt(totalOwedToMe);
  if (tIO)  tIO.textContent  = fmt(totalIOwe);
  if (tNP)  { tNP.textContent = fmt(Math.abs(net)); tNP.style.color = net >= 0 ? 'var(--accent)' : 'var(--danger)'; }

  const el = document.getElementById('debtList');
  if (!el) return;
  let filtered = debts.filter(d => !d.settled);
  if (debtFilter === 'owed_to_me') filtered = filtered.filter(d => d.type==='owed_to_me');
  if (debtFilter === 'i_owe')      filtered = filtered.filter(d => d.type==='i_owe');

  if (!filtered.length) { el.innerHTML = emptyHtml('💸', debts.length ? 'No debts in this category' : 'No debts recorded yet'); return; }

  el.innerHTML = filtered.map(d => {
    const initial  = d.person.charAt(0).toUpperCase();
    const today_d  = new Date();
    const isOverdue = d.due && new Date(d.due) < today_d;
    const daysUntil = d.due ? Math.ceil((new Date(d.due)-today_d)/86400000) : null;
    let dueStr = '';
    if (d.due) dueStr = isOverdue ? `<div class="debt-due" style="color:var(--danger)">⚠️ Overdue (${d.due})</div>` : daysUntil <= 3 ? `<div class="debt-due">⏰ Due in ${daysUntil} day${daysUntil!==1?'s':''} (${d.due})</div>` : `<div class="debt-due">📅 Due: ${d.due}</div>`;
    return `<div class="debt-item">
      <div class="debt-avatar ${d.type}">${initial}</div>
      <div class="debt-info">
        <div class="debt-person">${escHtml(d.person)}</div>
        <div class="debt-reason">${escHtml(d.reason||'No reason given')}</div>
        ${dueStr}
      </div>
      <div class="debt-amount-col">
        <div class="debt-amount ${d.type}">${fmt(d.amount)}</div>
        <div class="debt-type-badge ${d.type}">${d.type==='owed_to_me'?'Owes me':'I owe'}</div>
      </div>
      <div class="debt-actions">
        <button class="debt-settle-btn" onclick="settleDebt(${d.id})">✓ Settle</button>
        <button class="debt-del-btn" onclick="deleteDebt(${d.id})" title="Delete">✕</button>
      </div>
    </div>`;
  }).join('');
}

/* ═══════════════════════════════════════════════════════════
   SPLIT BILL CALCULATOR
═══════════════════════════════════════════════════════════ */
function setTip(pct, btn) {
  splitTipPct = pct;
  document.querySelectorAll('#tipBtns .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active'); recalcSplit();
}

function addPerson() {
  const container = document.getElementById('peopleInputs');
  const count = container.children.length + 1;
  const row   = document.createElement('div');
  row.className = 'people-input-row';
  row.innerHTML = `<input class="form-input" placeholder="Person ${count} name (optional)" oninput="recalcSplit()"/><button class="remove-person-btn" onclick="removePerson(this)" title="Remove">✕</button>`;
  container.appendChild(row); recalcSplit();
}

function removePerson(btn) {
  if (document.getElementById('peopleInputs').children.length <= 2) { showRichToast('warn','Minimum 2','Need at least 2 people.'); return; }
  btn.parentElement.remove(); recalcSplit();
}

function recalcSplit() {
  const base  = parseFloat(document.getElementById('splitTotal').value) || 0;
  const total = base * (1 + splitTipPct/100);
  const names = Array.from(document.querySelectorAll('#peopleInputs input')).map((inp,i) => inp.value.trim()||`Person ${i+1}`);
  const each  = names.length > 0 ? total/names.length : 0;
  const card  = document.getElementById('splitResultCard');
  if (base <= 0) { card.style.display='none'; return; }
  card.style.display = 'block';
  document.getElementById('splitEachAmount').textContent = fmt(each);
  document.getElementById('splitEachLabel').textContent  = `${names.length} people · ${fmt(total)} total${splitTipPct>0?' (incl. '+splitTipPct+'% tip)':''}`;
  document.getElementById('splitPeopleResult').innerHTML = names.map(n => `<div class="split-person-row"><span class="split-person-name">👤 ${escHtml(n)}</span><span class="split-person-share">${fmt(each)}</span></div>`).join('');
}

async function saveSplit() {
  const base  = parseFloat(document.getElementById('splitTotal').value) || 0;
  const desc  = document.getElementById('splitDesc').value.trim() || 'Split Bill';
  const total = base * (1 + splitTipPct/100);
  const names = Array.from(document.querySelectorAll('#peopleInputs input')).map((inp,i) => inp.value.trim()||`Person ${i+1}`);
  if (base <= 0) { showRichToast('warn','No Amount','Enter a total amount first.'); return; }
  const each = total/names.length;
  splitHistory.unshift({ id:Date.now(), desc, total, each, people:names, tip:splitTipPct, date:today() });
  if (splitHistory.length > 20) splitHistory = splitHistory.slice(0,20);
  localStorage.setItem('fintrack_splits', JSON.stringify(splitHistory));
  const myTx = { type:'expense', description:`Split: ${desc}`, amount:parseFloat(each.toFixed(2)), category:'food', date:today(), id:Date.now()+1 };
  allTx.push(myTx); recomputeSummary();
  try { await fetch(`${API}/transactions`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(myTx) }); } catch {}
  renderSplitHistory(); render(); checkAllAlerts();
  showRichToast('success','✅ Split Saved!',`Your share of ${fmt(each)} added to expenses.`);
  document.getElementById('splitDesc').value = ''; document.getElementById('splitTotal').value = '';
  document.getElementById('splitResultCard').style.display = 'none';
}

function clearSplitHistory() { splitHistory=[]; localStorage.removeItem('fintrack_splits'); renderSplitHistory(); }

function renderSplitHistory() {
  const el = document.getElementById('splitHistory');
  if (!el) return;
  if (!splitHistory.length) { el.innerHTML = emptyHtml('🧾','No splits saved yet'); return; }
  el.innerHTML = splitHistory.map(s => `
    <div class="split-hist-item">
      <div><div class="split-hist-name">${escHtml(s.desc)}</div><div class="split-hist-meta">${s.date} · ${s.people.length} people${s.tip>0?' · '+s.tip+'% tip':''}</div></div>
      <div style="text-align:right"><div class="split-hist-each">${fmt(s.each)}<span class="split-hist-per"> /person</span></div><div class="split-hist-total">Total: ${fmt(s.total)}</div></div>
    </div>`).join('');
}

/* ═══════════════════════════════════════════════════════════
   FINANCIAL HEALTH SCORE
═══════════════════════════════════════════════════════════ */
function recalcHealthScore() {
  const factors = []; let totalScore = 0;
  const savRate = summary.savingsRate||0;
  const savPts  = savRate>=20?25:savRate>=10?15:savRate>=5?8:0;
  factors.push({ name:'Savings Rate', icon:'💰', pts:savPts, max:25, color:savPts>=20?'var(--accent)':savPts>=10?'var(--accent2)':'var(--danger)', feedback:savRate>=20?`Excellent! Saving ${savRate}% of income.`:savRate>=10?`Saving ${savRate}%. Push to 20%.`:savRate>=5?`Low at ${savRate}%. Cut one big category.`:'Not saving yet. Start with even 1%.' });
  totalScore += savPts;
  let budgPts=0, budgFeedback='No budget set — create one in the Budgets tab.';
  if (budget) { const pct=(getSpentInPeriod()/budget.amount)*100; budgPts=pct<=80?25:pct<=100?15:pct<=120?5:0; budgFeedback=pct<=80?`Great — ${Math.round(pct)}% used.`:pct<=100?`${Math.round(pct)}% used. Tight but OK.`:pct<=120?`Over budget by ${Math.round(pct-100)}%.`:'Significantly over. Action needed.'; }
  factors.push({ name:'Budget Adherence', icon:'🎯', pts:budgPts, max:25, color:budgPts>=20?'var(--accent)':budgPts>=10?'var(--accent2)':'var(--danger)', feedback:budgFeedback });
  totalScore += budgPts;
  const cats=summary.byCategory||{}, totalExp=summary.totalExpense||0;
  const topCatPct=totalExp>0?Math.max(...Object.values(cats).map(v=>(v/totalExp)*100)):0;
  const divPts=topCatPct<=35?20:topCatPct<=50?12:topCatPct<=70?6:2;
  factors.push({ name:'Spending Diversity', icon:'🍰', pts:divPts, max:20, color:divPts>=16?'var(--accent)':divPts>=10?'var(--accent2)':'var(--danger)', feedback:topCatPct<=35?'Well balanced!':topCatPct<=50?`One category at ${Math.round(topCatPct)}%.`:totalExp===0?'No expenses yet.':`${Math.round(topCatPct)}% in one category — risky.` });
  totalScore += divPts;
  const txCount=allTx.length, consPts=txCount>=20?15:txCount>=10?10:txCount>=5?6:txCount>=1?3:0;
  factors.push({ name:'Tracking Consistency', icon:'📋', pts:consPts, max:15, color:consPts>=12?'var(--accent)':consPts>=6?'var(--accent2)':'var(--danger)', feedback:txCount>=20?`${txCount} transactions tracked!`:txCount>=10?`${txCount} transactions. Good habit.`:txCount>=5?`${txCount} transactions. Track everything.`:txCount>=1?'Just started. Log every expense.':'No transactions yet.' });
  totalScore += consPts;
  const completedGoals=goals.filter(g=>g.saved>=g.target).length, goalPts=goals.length===0?5:completedGoals>0?15:goals.length>=2?10:7;
  factors.push({ name:'Savings Goals', icon:'🎯', pts:goalPts, max:15, color:goalPts>=12?'var(--accent)':goalPts>=7?'var(--accent2)':'var(--danger)', feedback:goals.length===0?'No goals set. Goals improve saving behaviour.':completedGoals>0?`${completedGoals} goal${completedGoals>1?'s':''} completed!`:`${goals.length} active goal${goals.length>1?'s':''}. Keep contributing.` });
  totalScore += goalPts;
  const circumference=414.69, offset=circumference-(totalScore/100)*circumference;
  const scoreColor=totalScore>=80?'#6ee7b7':totalScore>=60?'#86efac':totalScore>=40?'#f59e0b':'#f87171';
  const arc=document.getElementById('scoreArc');
  if(arc){arc.style.strokeDashoffset=offset;arc.style.stroke=scoreColor;}
  const snEl=document.getElementById('scoreNumber'); snEl.textContent=totalScore; snEl.style.color=scoreColor;
  const grade=totalScore>=80?{text:'A — Excellent',cls:'A'}:totalScore>=60?{text:'B — Good',cls:'B'}:{text:'C — Needs Work',cls:'C'};
  const gEl=document.getElementById('scoreGrade'); gEl.textContent=grade.text; gEl.className=`score-grade ${grade.cls}`;
  const labels={A:['Your finances are in excellent shape!','Strong habits, good savings, solid discipline. Keep it up!'],B:['Solid foundations — room to grow.','Doing well in some areas. Focus on lowest-scoring factors.'],C:['Action needed on your finances.','Several risks identified. Even small changes improve your score.']};
  document.getElementById('scoreLabel').textContent=labels[grade.cls][0]; document.getElementById('scoreDesc').textContent=labels[grade.cls][1];
  document.getElementById('scoreBreakdown').innerHTML=factors.map(f=>{
    const barPct=Math.round((f.pts/f.max)*100);
    return `<div class="score-factor"><div class="sf-head"><div class="sf-name">${f.icon} ${f.name}</div><div class="sf-points" style="color:${f.color}">${f.pts}<span class="sf-points-max">/${f.max}</span></div></div><div class="sf-bar-track"><div class="sf-bar-fill" style="width:${barPct}%;background:${f.color}"></div></div><div class="sf-feedback">${f.feedback}</div></div>`;
  }).join('');
  const now=new Date(), monthKey=now.getFullYear()+'-'+(now.getMonth()+1);
  const idx=healthHistory.findIndex(h=>h.month===monthKey);
  if(idx>=0)healthHistory[idx].score=totalScore; else{healthHistory.push({month:monthKey,score:totalScore});if(healthHistory.length>6)healthHistory.shift();}
  localStorage.setItem('fintrack_health_history',JSON.stringify(healthHistory));
  const histEl=document.getElementById('scoreHistoryMini');
  if(histEl&&healthHistory.length)histEl.innerHTML=healthHistory.map(h=>{const ht=Math.round((h.score/100)*40);const col=h.score>=80?'var(--accent)':h.score>=60?'var(--accent2)':'var(--danger)';return `<div class="score-hist-bar" style="height:${ht}px;background:${col}" data-tip="${h.month}: ${h.score}/100"></div>`;}).join('');
}

/* ═══════════════════════════════════════════════════════════
   EDUCATION
═══════════════════════════════════════════════════════════ */
function renderEducation() {
  document.getElementById('eduGrid').innerHTML = EDU_CARDS.map((c,i) => `
    <div class="edu-card" onclick="openEduModal(${i})">
      <div class="edu-card-top"><div class="edu-emoji">${c.emoji}</div><div class="edu-meta"><span class="edu-tag ${c.tagClass}">${c.tag}</span><div class="edu-title">${c.title}</div></div></div>
      <div class="edu-card-body"><div class="edu-desc">${c.desc}</div></div>
      <div class="edu-card-footer"><span class="edu-read">Read article →</span></div>
    </div>`).join('');
}

function openEduModal(i) {
  const c=EDU_CARDS[i];
  document.getElementById('modalEmoji').textContent=c.emoji; document.getElementById('modalTag').className=`modal-tag ${c.tagClass}`; document.getElementById('modalTag').textContent=c.tag; document.getElementById('modalTitle').textContent=c.title; document.getElementById('modalContent').innerHTML=c.content;
  document.getElementById('modalOverlay').classList.add('open');
}

function closeModal(e) { if(!e||e.target===document.getElementById('modalOverlay'))document.getElementById('modalOverlay').classList.remove('open'); }

function rotateTip() { tipIndex=(tipIndex+1)%TIPS.length; document.getElementById('tipText').textContent=TIPS[tipIndex]; }

/* ═══════════════════════════════════════════════════════════
   AI COACH
═══════════════════════════════════════════════════════════ */
const COACH_WELCOME = `Hello! 👋 I'm **FinCoach**, your AI financial advisor — and I already know your numbers.

I can see your *income*, *expenses*, *budget*, *debts*, and *savings goals* in real time.

Ask me anything, or use a Quick Question to get started!`;

function buildFinancialContext() {
  const cats     = summary.byCategory||{};
  const catList  = Object.entries(cats).map(([c,v])=>`${c}: ${fmt(v)}`).join(', ');
  const budgetLine = budget?`Active ${PERIOD_LABELS[budget.period]} budget: ${fmt(budget.amount)} | Spent: ${fmt(getSpentInPeriod())} | Remaining: ${fmt(Math.max(budget.amount-getSpentInPeriod(),0))} | Days left: ${getDaysLeft()}`:'No budget set';
  const goalsLine  = goals.length?goals.map(g=>`${g.name}: ${fmt(g.saved)}/${fmt(g.target)} (${Math.round(g.saved/g.target*100)}%)`).join('; '):'No goals';
  const debtsLine  = debts.filter(d=>!d.settled).map(d=>`${d.type==='owed_to_me'?d.person+' owes me':'I owe '+d.person} ${fmt(d.amount)}`).join('; ')||'No active debts';
  return `USER: ${userProfile.name||'User'} | Occupation: ${userProfile.occupation} | Currency: ${userProfile.currency}
FINANCIAL SNAPSHOT:
- Total Income: ${fmt(summary.totalIncome||0)}
- Total Expenses: ${fmt(summary.totalExpense||0)}
- Balance: ${fmt(summary.balance||0)}
- Savings Rate: ${summary.savingsRate||0}%
- Spending: ${catList||'none'}
- Budget: ${budgetLine}
- Goals: ${goalsLine}
- Debts: ${debtsLine}
- Transactions tracked: ${allTx.length}`;
}

function buildSystemPrompt() {
  return `You are FinCoach, a friendly personal finance advisor. Adapt your advice to the user's occupation (${userProfile.occupation}) and currency (${userProfile.currency}). Be direct, practical, and reference real numbers.

${buildFinancialContext()}

Rules:
1. Always use the user's actual numbers — never generic advice
2. Be encouraging but honest about problems
3. Give specific, actionable steps
4. Keep responses under 200 words unless a detailed plan is needed
5. Use **bold** for key numbers and *italics* for emphasis
6. Format lists with dashes (-)`;
}

let coachTypingFlag = false;
async function sendCoachMessage(customMsg) {
  if (coachTypingFlag) return;
  const input = document.getElementById('coachInput');
  const msg   = (customMsg || input.value).trim();
  if (!msg) return;
  if (!customMsg) { input.value = ''; input.style.height = '42px'; }
  appendCoachMsg('user', msg); coachHistory.push({ role:'user', content:msg });
  coachTypingFlag = true; document.getElementById('coachSendBtn').disabled = true;
  const messages = document.getElementById('coachMessages');
  typingEl = document.createElement('div'); typingEl.className='msg ai'; typingEl.id='typingIndicator';
  typingEl.innerHTML=`<div class="msg-avatar">🤖</div><div class="msg-bubble"><div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div></div>`;
  messages.appendChild(typingEl); messages.scrollTop=messages.scrollHeight;
  try {
    const res  = await fetch('https://api.anthropic.com/v1/messages', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ model:'claude-sonnet-4-20250514', max_tokens:1000, system:buildSystemPrompt(), messages:coachHistory.slice(-12) }) });
    const data = await res.json();
    const reply= data.content?.map(b=>b.text||'').join('')||'Sorry, I couldn\'t respond. Try again.';
    if(typingEl){typingEl.remove();typingEl=null;}
    appendCoachMsg('ai',reply); coachHistory.push({role:'assistant',content:reply});
  } catch {
    if(typingEl){typingEl.remove();typingEl=null;}
    appendCoachMsg('ai','Connection issue. Please check your network and try again.');
  }
  coachTypingFlag=false; document.getElementById('coachSendBtn').disabled=false;
}

function appendCoachMsg(role, text) {
  const messages=document.getElementById('coachMessages');
  const div=document.createElement('div'); div.className=`msg ${role}`;
  div.innerHTML=`<div class="msg-avatar">${role==='ai'?'🤖':userProfile.avatar||'👤'}</div><div><div class="msg-bubble">${formatCoachText(text)}</div><div class="msg-time">${tsNow()}</div></div>`;
  messages.appendChild(div); messages.scrollTop=messages.scrollHeight;
}

function formatCoachText(text) {
  return text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>')
    .replace(/\n\n/g,'</p><p>').replace(/\n/g,'<br>').replace(/^/,'<p>').replace(/$/,'</p>');
}

function initCoach() {
  const messages=document.getElementById('coachMessages');
  if(messages&&messages.children.length===0) appendCoachMsg('ai',COACH_WELCOME);
  renderCoachInsights();
}

function askQuick(q) { sendCoachMessage(q); showSection('coach',document.querySelector('.nav button:nth-child(9)')); }
function coachKeyDown(e) { if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendCoachMessage();} }
function autoResize(el) { el.style.height='42px'; el.style.height=Math.min(el.scrollHeight,120)+'px'; }

function renderCoachInsights() {
  const el=document.getElementById('coachInsights'); if(!el)return;
  const cats=summary.byCategory||{}, totalExp=summary.totalExpense||0;
  const topCat=Object.entries(cats).sort((a,b)=>b[1]-a[1])[0], savRate=summary.savingsRate||0;
  const cards=[];
  const srColor=savRate>=20?'green':savRate>=10?'amber':'red';
  cards.push(`<div class="insight-card ${srColor}"><div class="ic-head"><span class="ic-label">Savings Rate</span></div><div class="ic-val">${savRate}%</div><div class="ic-desc">${savRate>=20?'Above recommended 20%.':savRate>=10?'Aim for 20%.':'Below safe minimum.'}</div></div>`);
  if(budget){const spent=getSpentInPeriod(),pct=Math.round(spent/budget.amount*100),bc=pct>=100?'red':pct>=80?'amber':'green';cards.push(`<div class="insight-card ${bc}"><div class="ic-head"><span class="ic-label">Budget Used</span></div><div class="ic-val">${pct}%</div><div class="ic-desc">${fmt(budget.amount-spent)} remaining with ${getDaysLeft()} days left.</div></div>`);}
  if(topCat&&totalExp>0){const[cat,val]=topCat,share=Math.round(val/totalExp*100);cards.push(`<div class="insight-card amber"><div class="ic-head"><span class="ic-label">Top Spend</span></div><div class="ic-val">${CAT_ICONS[cat]||'📦'} ${cat}</div><div class="ic-desc">${share}% of expenses (${fmt(val)}).</div></div>`);}
  if(budget&&getDaysLeft()>0){const daily=Math.max(budget.amount-getSpentInPeriod(),0)/getDaysLeft(),dc=daily>20?'green':daily>5?'amber':'red';cards.push(`<div class="insight-card ${dc}"><div class="ic-head"><span class="ic-label">Safe Daily Spend</span></div><div class="ic-val">${fmt(daily)}</div><div class="ic-desc">Max per day for your ${PERIOD_LABELS[budget.period].toLowerCase()} budget.</div></div>`);}
  const activeDebts=debts.filter(d=>!d.settled);
  if(activeDebts.length){const iOwe=activeDebts.filter(d=>d.type==='i_owe').reduce((s,d)=>s+d.amount,0);if(iOwe>0)cards.push(`<div class="insight-card red"><div class="ic-head"><span class="ic-label">You Owe</span></div><div class="ic-val">${fmt(iOwe)}</div><div class="ic-desc">${activeDebts.filter(d=>d.type==='i_owe').length} active debt${activeDebts.filter(d=>d.type==='i_owe').length>1?'s':''}. Check the Debts tab.</div></div>`);}
  el.innerHTML=cards.length?cards.join(''):'<div style="color:var(--muted);font-size:.8rem;padding:8px 0;">Add transactions and set a budget to see live insights.</div>';
}
