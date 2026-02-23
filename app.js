/**
 * 靳家庄子变现系统 - 六账户理财模拟 + 记账本
 */

const JARS_BASE = [
  { id: 'freedom', name: '财务自由', icon: '💰', color: '#3b82f6', essence: '只投资不花，退休前不动，让钱为你工作' },
  { id: 'play', name: '玩乐', icon: '🎮', color: '#8b5cf6', essence: '每月花光享受，保持动力，避免报复性消费' },
  { id: 'savings', name: '长期储蓄', icon: '🏦', color: '#06b6d4', essence: '为大目标存钱，旅游买车等梦想储备' },
  { id: 'education', name: '教育', icon: '📚', color: '#10b981', essence: '投资自己，最好的投资是投资自己' },
  { id: 'living', name: '生活支出', icon: '🏠', color: '#f59e0b', essence: '区分需要和想要，日常必需支出' },
  { id: 'give', name: '付出', icon: '❤️', color: '#ec4899', essence: '越舍得给，越有能力赚，财富才会流动' },
  { id: 'alpha', name: 'Alpha账户', icon: 'α', color: '#6366f1', essence: '超额收益，主动投资捕捉超额回报' },
  { id: 'beta', name: '贝塔账户', icon: 'β', color: '#14b8a6', essence: '市场基准，被动跟踪稳健配置' }
];

const DEFAULT_PERCENTS = [55, 8, 6, 6, 10, 4, 6, 5];
const DEFAULT_FREEDOM_RATE = 6;

let state = {
  monthlyIncome: 10000,
  currentMonth: 1,
  jars: {},
  totalPlaySpent: 0,
  jarsConfig: [],
  ledgerEntries: [],
  freedomRateAnnual: 6,
  investStartMonth: 1  // 投资时间：起始月份，1 表示从第 1 月开始
};

function getJarsConfig() {
  return JARS_BASE.map((j, i) => ({
    ...j,
    percent: Number(document.getElementById('pct-' + j.id)?.value) || DEFAULT_PERCENTS[i]
  }));
}

function getPercentSum() {
  return getJarsConfig().reduce((s, j) => s + j.percent, 0);
}

function initState(income, config) {
  state.monthlyIncome = Number(income) || 10000;
  state.currentMonth = 1;
  state.totalPlaySpent = 0;
  state.freedomRateAnnual = Number(document.getElementById('freedom-rate')?.value) || DEFAULT_FREEDOM_RATE;
  const paramType = document.getElementById('custom-param-type')?.value;
  const paramVal = Number(document.getElementById('custom-param-value')?.value) || 1;
  state.investStartMonth = (paramType === 'invest-months' && paramVal >= 1) ? paramVal : 1;
  state.jarsConfig = config || getJarsConfig();
  state.jars = {};
  state.jarsConfig.forEach(j => {
    state.jars[j.id] = { balance: 0, totalAdded: 0 };
  });
  if (!state.ledgerEntries) state.ledgerEntries = [];
}

function allocateIncome() {
  state.jarsConfig.forEach(j => {
    const amount = Math.round(state.monthlyIncome * j.percent / 100);
    state.jars[j.id].balance += amount;
    state.jars[j.id].totalAdded += amount;
  });
  const freedom = state.jars.freedom;
  if (freedom.balance > 0) {
    const monthlyRate = (state.freedomRateAnnual || 6) / 100 / 12;
    freedom.balance *= (1 + monthlyRate);
    freedom.balance = Math.round(freedom.balance);
  }
}

function spendPlay() {
  const play = state.jars.play;
  state.totalPlaySpent += play.balance;
  play.balance = 0;
}

function formatMoney(n) {
  return '¥' + Number(n).toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id + '-screen').classList.add('active');
}

function renderJars() {
  const container = document.querySelector('.jars-container');
  if (!container) return;
  container.innerHTML = state.jarsConfig.map(j => {
    const data = state.jars[j.id];
    const displayAmount = j.id === 'play' && state.currentMonth > 1 ? 0 : Math.round(data.balance);
    return `
      <div class="jar-card" style="--jar-color: ${j.color}">
        <div class="jar-icon">${j.icon}</div>
        <div class="jar-name">${j.name}</div>
        <div class="jar-essence">${j.essence || ''}</div>
        <div class="jar-percent">${j.percent}%</div>
        <div class="jar-amount">${formatMoney(displayAmount)}</div>
        <div class="jar-total">累计: ${formatMoney(data.totalAdded)}</div>
      </div>
    `;
  }).join('');
}

function updateSummary() {
  const f = document.getElementById('freedom-total');
  const s = document.getElementById('savings-total');
  const p = document.getElementById('play-spent');
  if (f) f.textContent = formatMoney(Math.round(state.jars.freedom?.balance || 0));
  if (s) s.textContent = formatMoney(state.jars.savings?.balance || 0);
  if (p) p.textContent = formatMoney(state.totalPlaySpent);
}

function updateGameUI() {
  const cm = document.getElementById('current-month');
  const id = document.getElementById('income-display');
  const rateDisp = document.getElementById('freedom-rate-display');
  if (cm) cm.textContent = state.currentMonth;
  if (id) id.textContent = state.monthlyIncome.toLocaleString();
  if (rateDisp) rateDisp.textContent = state.freedomRateAnnual ?? 6;
  renderJars();
  updateSummary();
}

function nextMonth() {
  spendPlay();
  state.currentMonth++;
  allocateIncome();
  updateGameUI();
}

function showResult() {
  const ff = document.getElementById('final-freedom');
  const fs = document.getElementById('final-savings');
  const fe = document.getElementById('final-education');
  const intro = document.getElementById('result-intro');
  if (ff) ff.textContent = formatMoney(Math.round(state.jars.freedom?.balance || 0));
  if (fs) fs.textContent = formatMoney(state.jars.savings?.balance || 0);
  if (fe) fe.textContent = formatMoney(state.jars.education?.totalAdded || 0);
  if (intro) intro.textContent = `经过 ${state.currentMonth} 月的八账户理财实践...`;
  showScreen('result');
}

// ========== 记账本 ==========
function addMonthlyIncomeToLedger() {
  const income = state.monthlyIncome || 0;
  if (income <= 0) {
    alert('请先开始模拟游戏并设置月收入');
    return;
  }
  const config = state.jarsConfig.length ? state.jarsConfig : getJarsConfig();
  const date = new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  state.ledgerEntries = state.ledgerEntries || [];
  config.forEach(j => {
    const amount = Math.round(income * j.percent / 100);
    if (amount > 0) {
      state.ledgerEntries.unshift({
        id: Date.now() + Math.random(),
        account: j.id,
        type: 'income',
        amount,
        note: j.name + ' ' + j.percent + '%',
        date
      });
    }
  });
  updateLedgerUI();
}

function addLedgerEntry(account, type, amount, note) {
  const amt = Math.abs(Number(amount)) || 0;
  if (amt <= 0) return;
  state.ledgerEntries = state.ledgerEntries || [];
  state.ledgerEntries.unshift({
    id: Date.now(),
    account,
    type,
    amount: type === 'income' ? amt : -amt,
    note: note || '',
    date: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
  });
  updateLedgerUI();
}

function getLedgerBalance(accountId) {
  if (!state.ledgerEntries) return 0;
  return state.ledgerEntries
    .filter(e => e.account === accountId)
    .reduce((s, e) => s + e.amount, 0);
}

function updateLedgerUI() {
  const grid = document.getElementById('ledger-balance-grid');
  const list = document.getElementById('ledger-entries');
  const incomeDisp = document.getElementById('ledger-income-display');
  if (incomeDisp) incomeDisp.textContent = (state.monthlyIncome || 0).toLocaleString();
  if (!grid || !list) return;

  const jars = state.jarsConfig.length ? state.jarsConfig : JARS_BASE.map((j, i) => ({ ...j, percent: DEFAULT_PERCENTS[i] }));
  grid.innerHTML = jars.map(j => {
    const bal = getLedgerBalance(j.id);
    return `
      <div class="ledger-balance-item" style="--jar-color: ${j.color}">
        <span class="name">${j.name}</span>
        <span class="essence">${j.essence || ''}</span>
        <span class="amt ${bal >= 0 ? 'pos' : 'neg'}">${formatMoney(bal)}</span>
      </div>
    `;
  }).join('');

  const entries = (state.ledgerEntries || []).slice(0, 50);
  list.innerHTML = entries.length ? entries.map(e => {
    const jar = jars.find(j => j.id === e.account);
    return `
      <div class="ledger-entry">
        <span class="acc">${jar?.name || e.account}</span>
        <span class="type">${e.type === 'income' ? '收入' : '支出'}</span>
        <span class="amt ${e.amount >= 0 ? 'pos' : 'neg'}">${e.amount >= 0 ? '+' : ''}${formatMoney(e.amount)}</span>
        <span class="note">${e.note || '-'}</span>
        <span class="date">${e.date}</span>
        <button class="btn-del" data-id="${e.id}">×</button>
      </div>
    `;
  }).join('') : '<p class="no-entries">暂无记录</p>';

  list.querySelectorAll('.btn-del').forEach(btn => {
    btn.onclick = () => {
      state.ledgerEntries = state.ledgerEntries.filter(x => x.id !== Number(btn.dataset.id));
      updateLedgerUI();
    };
  });
}

// ========== 标签页 ==========
function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const panel = document.getElementById('tab-' + btn.dataset.tab);
      if (panel) panel.classList.add('active');
      if (btn.dataset.tab === 'ledger') updateLedgerUI();
    };
  });
}

// ========== 百分比合计与自动平衡 ==========
function updatePercentSum() {
  const sum = getPercentSum();
  const el = document.getElementById('percent-sum');
  if (el) {
    el.textContent = '当前合计: ' + sum + '%';
    el.className = 'percent-sum ' + (sum === 100 ? 'ok' : 'err');
  }
}

function rebalancePercents(changedId) {
  const ids = JARS_BASE.map(j => j.id);
  const changedIdx = ids.indexOf(changedId);
  if (changedIdx < 0) return;
  const newVal = Math.max(0, Math.min(100, Number(document.getElementById('pct-' + changedId)?.value) || 0));
  const remaining = 100 - newVal;
  const others = ids.filter((_, i) => i !== changedIdx);
  const oldVals = others.map(id => Math.max(0, Number(document.getElementById('pct-' + id)?.value) || 0));
  const sumOthers = oldVals.reduce((a, b) => a + b, 0);
  if (sumOthers <= 0) {
    const each = Math.floor(remaining / 7);
    const mod = remaining - each * 7;
    others.forEach((id, i) => {
      const inp = document.getElementById('pct-' + id);
      if (inp) inp.value = each + (i < mod ? 1 : 0);
    });
  } else {
    const newVals = oldVals.map(v => Math.round(remaining * v / sumOthers));
    let assigned = newVals.reduce((a, b) => a + b, 0);
    let diff = remaining - assigned;
    const indices = newVals.map((_, i) => i);
    if (diff > 0) indices.sort((a, b) => newVals[a] - newVals[b]);
    else indices.sort((a, b) => newVals[b] - newVals[a]);
    for (let k = 0; k < Math.abs(diff) && k < indices.length; k++) {
      newVals[indices[k]] += diff > 0 ? 1 : -1;
    }
    others.forEach((id, i) => {
      const inp = document.getElementById('pct-' + id);
      if (inp) inp.value = Math.max(0, newVals[i]);
    });
  }
  updatePercentSum();
}

// ========== 事件 ==========
function doStart(switchToTeach) {
  const income = document.getElementById('monthly-income').value;
  const sum = getPercentSum();
  if (!income || income < 1000) {
    alert('请输入有效的月收入（至少 1000 元）');
    return;
  }
  if (sum !== 100) {
    alert('八个账户比例之和必须为 100%，当前为 ' + sum + '%');
    return;
  }
  initState(income, getJarsConfig());
  allocateIncome();  // 第 1 月
  const startMonths = state.investStartMonth || 1;
  for (let m = 2; m <= startMonths; m++) {
    spendPlay();
    state.currentMonth++;
    allocateIncome();
  }
  showScreen('game');
  updateGameUI();
  updateLedgerUI();
  if (switchToTeach) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.querySelector('[data-tab="teach"]')?.classList.add('active');
    document.getElementById('tab-teach')?.classList.add('active');
  }
}

document.getElementById('custom-param-type')?.addEventListener('change', () => {
  const group = document.getElementById('custom-param-value-group');
  const isInvest = document.getElementById('custom-param-type')?.value === 'invest-months';
  if (group) group.style.display = isInvest ? 'block' : 'none';
});

document.getElementById('start-btn')?.addEventListener('click', () => doStart(false));
document.getElementById('learn-first-btn')?.addEventListener('click', () => doStart(true));

document.getElementById('next-month-btn')?.addEventListener('click', nextMonth);
document.getElementById('end-now-btn')?.addEventListener('click', showResult);

document.getElementById('back-to-welcome')?.addEventListener('click', (e) => {
  e.preventDefault();
  showScreen('welcome');
});
document.getElementById('back-to-welcome-result')?.addEventListener('click', (e) => {
  e.preventDefault();
  showScreen('welcome');
});
document.getElementById('restart-btn')?.addEventListener('click', () => {
  showScreen('welcome');
  document.getElementById('monthly-income').value = state.monthlyIncome;
  const rateInp = document.getElementById('freedom-rate');
  if (rateInp) rateInp.value = state.freedomRateAnnual ?? DEFAULT_FREEDOM_RATE;
  const paramType = document.getElementById('custom-param-type');
  const paramVal = document.getElementById('custom-param-value');
  const paramGroup = document.getElementById('custom-param-value-group');
  if (paramType) paramType.value = state.investStartMonth > 1 ? 'invest-months' : '';
  if (paramVal) paramVal.value = state.investStartMonth > 1 ? state.investStartMonth : 1;
  if (paramGroup) paramGroup.style.display = state.investStartMonth > 1 ? 'block' : 'none';
  getJarsConfig().forEach((j, i) => {
    const inp = document.getElementById('pct-' + j.id);
    if (inp) inp.value = j.percent;
  });
  updatePercentSum();
});

document.getElementById('ledger-monthly-btn')?.addEventListener('click', addMonthlyIncomeToLedger);

document.getElementById('ledger-add-btn')?.addEventListener('click', () => {
  const account = document.getElementById('ledger-account').value;
  const type = document.getElementById('ledger-type').value;
  const amount = document.getElementById('ledger-amount').value;
  const note = document.getElementById('ledger-note').value;
  addLedgerEntry(account, type, amount, note);
  document.getElementById('ledger-amount').value = '';
  document.getElementById('ledger-note').value = '';
});

JARS_BASE.forEach(j => {
  const inp = document.getElementById('pct-' + j.id);
  if (inp) {
    inp.addEventListener('change', () => { rebalancePercents(j.id); });
    inp.addEventListener('blur', () => { rebalancePercents(j.id); });
  }
});

updatePercentSum();
initTabs();
