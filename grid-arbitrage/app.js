/**
 * 期现套利 - 三岗分责 · 收益入八账户
 */

const ACCOUNTS = [
  { id: 'freedom', name: '财务自由', percent: 55 },
  { id: 'play', name: '玩乐', percent: 8 },
  { id: 'savings', name: '长期储蓄', percent: 6 },
  { id: 'education', name: '教育', percent: 6 },
  { id: 'living', name: '生活支出', percent: 10 },
  { id: 'give', name: '付出', percent: 4 },
  { id: 'alpha', name: 'Alpha', percent: 6 },
  { id: 'beta', name: '贝塔', percent: 5 }
];

let state = {
  capital: 1000000,
  longPos: 1000000,
  shortPos: 1000000,
  annualReturn: 80,
  day: 1,
  totalProfit: 0,
  totalAllocated: 0,
  accountCumulative: {},
  roleFramework: '',
  roleExecute: '',
  roleCheck: ''
};

function getEffectiveCapital() {
  const freedomCum = state.accountCumulative.freedom || 0;
  return state.capital + freedomCum;
}

function getDailyProfit() {
  const effectiveCapital = getEffectiveCapital();
  return Math.round(effectiveCapital * (state.annualReturn / 100) / 365);
}

function formatMoney(n) {
  return '¥' + Number(n).toLocaleString('zh-CN', { maximumFractionDigits: 0 });
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id + '-screen').classList.add('active');
}

function allocateToAccounts(amount) {
  return ACCOUNTS.map(a => ({
    ...a,
    amount: Math.round(amount * a.percent / 100)
  }));
}

function updateGameUI() {
  const dailyProfit = getDailyProfit();
  const allocations = allocateToAccounts(dailyProfit);
  
  document.getElementById('current-day').textContent = state.day;
  document.getElementById('day-income-display').textContent = dailyProfit.toLocaleString();
  document.getElementById('day-total').textContent = formatMoney(dailyProfit);
  const freedomCum = state.accountCumulative.freedom || 0;
  const effectiveCapital = getEffectiveCapital();
  document.getElementById('display-capital').textContent = formatMoney(state.capital);
  document.getElementById('display-effective-capital').textContent = formatMoney(effectiveCapital);
  document.getElementById('display-freedom-reinvest').textContent = formatMoney(freedomCum);
  document.getElementById('total-profit').textContent = formatMoney(state.totalProfit);
  document.getElementById('total-allocated').textContent = formatMoney(state.totalAllocated);

  document.getElementById('badge-framework').textContent = state.roleFramework || '-';
  document.getElementById('badge-execute').textContent = state.roleExecute || '-';
  document.getElementById('badge-check').textContent = state.roleCheck || '-';

  document.getElementById('step1-detail').textContent = `年化${state.annualReturn}%, 多${state.longPos/10000}万/空${state.shortPos/10000}万`;
  document.getElementById('step2-detail').textContent = `本日执行收益 ${formatMoney(dailyProfit)}`;
  document.getElementById('step3-detail').textContent = `已核对，分配入8账户`;

  document.getElementById('step1-by').textContent = state.roleFramework || '-';
  document.getElementById('step2-by').textContent = state.roleExecute || '-';
  document.getElementById('step3-by').textContent = state.roleCheck || '-';

  const grid = document.getElementById('allocation-grid');
  grid.innerHTML = allocations.map(a => {
    const cum = state.accountCumulative[a.id] || 0;
    const alphaNote = a.id === 'alpha' ? `
      <p class="alloc-alpha-note">Alpha 收入用于多个策略，<a href="../docs/grid-strategy-requirements-table.html" target="_blank" rel="noopener">网格策略</a>是其中之一（含完整需求与涨跌幅度次数逻辑）</p>
    ` : '';
    return `
    <div class="alloc-item ${a.id === 'alpha' ? 'alloc-item-alpha' : ''}">
      <span class="name">${a.name}</span>
      <span class="pct">${a.percent}%</span>
      <span class="amt-day">当天 ${formatMoney(a.amount)}</span>
      <span class="amt-cum">累积 ${formatMoney(cum)}</span>
      ${alphaNote}
    </div>
  `;
  }).join('');
}

function addDailyToCumulative() {
  const dailyProfit = getDailyProfit();
  const allocations = allocateToAccounts(dailyProfit);
  const dailyRate = state.annualReturn / 100 / 365;
  allocations.forEach(a => {
    if (a.id === 'freedom') {
      const oldFreedom = state.accountCumulative.freedom || 0;
      state.accountCumulative.freedom = Math.round((oldFreedom + a.amount) * (1 + dailyRate));
    } else {
      state.accountCumulative[a.id] = (state.accountCumulative[a.id] || 0) + a.amount;
    }
  });
  state.totalProfit += dailyProfit;
  state.totalAllocated += dailyProfit;
}

function nextDay() {
  addDailyToCumulative();
  state.day++;
  updateGameUI();
}

function showResult() {
  document.getElementById('final-profit').textContent = formatMoney(state.totalProfit);
  document.getElementById('final-days').textContent = state.day;
  showScreen('result');
}

document.getElementById('custom-param-type').addEventListener('change', () => {
  const group = document.getElementById('custom-param-value-group');
  const isInvest = document.getElementById('custom-param-type').value === 'invest-days';
  if (group) group.style.display = isInvest ? 'block' : 'none';
});

document.getElementById('param-capital').addEventListener('input', () => {
  const val = document.getElementById('param-capital').value;
  const num = Math.max(1, parseInt(val, 10) || 1);
  document.getElementById('param-long').value = num;
  document.getElementById('param-short').value = num;
});

document.getElementById('start-btn').addEventListener('click', () => {
  state.capital = (Number(document.getElementById('param-capital').value) || 100) * 10000;
  state.longPos = (Number(document.getElementById('param-long').value) || 100) * 10000;
  state.shortPos = (Number(document.getElementById('param-short').value) || 100) * 10000;
  state.annualReturn = Number(document.getElementById('param-annual').value) || 80;
  state.day = 1;
  state.totalProfit = 0;
  state.totalAllocated = 0;
  state.accountCumulative = {};
  state.roleFramework = document.getElementById('role-framework').value.trim();
  state.roleExecute = document.getElementById('role-execute').value.trim();
  state.roleCheck = document.getElementById('role-check').value.trim();

  if (!state.roleFramework || !state.roleExecute || !state.roleCheck) {
    alert('请填写三个岗位的责任人编号');
    return;
  }
  if (state.roleFramework === state.roleExecute || state.roleExecute === state.roleCheck || state.roleFramework === state.roleCheck) {
    alert('三岗责任人编号不能重复，须彼此独立');
    return;
  }

  const paramType = document.getElementById('custom-param-type').value;
  const paramVal = Number(document.getElementById('custom-param-value').value) || 1;
  const startDays = (paramType === 'invest-days' && paramVal >= 1) ? paramVal : 1;

  for (let d = 1; d < startDays; d++) {
    addDailyToCumulative();
    state.day++;
  }

  showScreen('game');
  updateGameUI();
});

document.getElementById('next-day-btn').addEventListener('click', nextDay);

document.getElementById('end-btn').addEventListener('click', () => {
  addDailyToCumulative();
  showResult();
});

document.getElementById('restart-btn').addEventListener('click', () => {
  showScreen('setup');
});

