/**
 * 期限套利模拟游戏 - 游戏逻辑
 * 价差 = 远月 - 近月
 * 买近卖远 = 做空价差，价差缩小盈利
 * 卖近买远 = 做多价差，价差扩大盈利
 */

const TOTAL_ROUNDS = 20;
const VOLATILITY = 0.008;      // 每轮价格波动率
const SPREAD_MEAN_REVERT = 0.3; // 价差均值回归强度

let state = {
  round: 1,
  nearPrice: 5000,
  farPrice: 5050,
  capital: 1000000,
  initialCapital: 1000000,
  position: null,  // { direction: 'short'|'long', lots: n, entrySpread: number }
  history: [],
  tradeCount: 0
};

function getSpread() {
  return Math.round((state.farPrice - state.nearPrice) * 10) / 10;
}

function initState(capitalWan) {
  const capital = (Number(capitalWan) || 100) * 10000;
  state = {
    round: 1,
    nearPrice: 5000,
    farPrice: 5050,
    capital,
    initialCapital: capital,
    position: null,
    history: [],
    tradeCount: 0
  };
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function nextPrices() {
  // 随机波动 + 价差均值回归
  const spread = state.farPrice - state.nearPrice;
  const meanRevert = -spread * SPREAD_MEAN_REVERT * 0.01;
  
  const nearChange = (randRange(-1, 1) * VOLATILITY + meanRevert * 0.5) * state.nearPrice;
  const farChange = (randRange(-1, 1) * VOLATILITY - meanRevert * 0.5) * state.farPrice;
  
  state.nearPrice = Math.max(100, Math.round((state.nearPrice + nearChange) * 10) / 10);
  state.farPrice = Math.max(100, Math.round((state.farPrice + farChange) * 10) / 10);
}

function calcUnrealizedPnl() {
  if (!state.position) return 0;
  const currSpread = getSpread();
  const { direction, lots, entrySpread } = state.position;
  if (direction === 'short') {
    return (entrySpread - currSpread) * lots * 100; // 价差每点100元/手
  } else {
    return (currSpread - entrySpread) * lots * 100;
  }
}

function closePosition() {
  if (!state.position) return { closed: false };
  const pnl = calcUnrealizedPnl();
  state.capital += pnl;
  state.tradeCount++;
  const pos = state.position;
  state.position = null;
  state.history.unshift({
    type: 'close',
    direction: pos.direction,
    lots: pos.lots,
    entrySpread: pos.entrySpread,
    exitSpread: getSpread(),
    pnl
  });
  return { closed: true, pnl };
}

function openPosition(direction, lots) {
  if (state.position && state.position.direction !== direction) {
    closePosition();
  }
  const entrySpread = getSpread();
  const margin = entrySpread * Math.abs(lots) * 100 * 0.1; // 10% 保证金
  if (margin > state.capital * 0.9) return { ok: false, msg: '资金不足' };
  
  if (state.position && state.position.direction === direction) {
    const oldLots = state.position.lots;
    const avgEntry = (state.position.entrySpread * oldLots + entrySpread * lots) / (oldLots + lots);
    state.position = {
      direction,
      lots: oldLots + lots,
      entrySpread: Math.round(avgEntry * 10) / 10
    };
  } else {
    state.position = { direction, lots, entrySpread };
  }
  state.tradeCount++;
  state.history.unshift({
    type: 'open',
    direction,
    lots,
    entrySpread
  });
  return { ok: true };
}

function formatMoney(n) {
  if (Math.abs(n) >= 10000) {
    return (n / 10000).toFixed(2) + '万';
  }
  return '¥' + n.toLocaleString('zh-CN');
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id + '-screen').classList.add('active');
}

function updateMarketUI() {
  document.getElementById('near-price').textContent = state.nearPrice.toFixed(1);
  document.getElementById('far-price').textContent = state.farPrice.toFixed(1);
  const spread = getSpread();
  const spreadEl = document.getElementById('spread-value');
  spreadEl.textContent = spread.toFixed(1);
  spreadEl.className = 'contract-price ' + (spread >= 0 ? 'contango' : 'backwardation');
}

function updatePositionUI() {
  const noPos = document.getElementById('no-position');
  const detail = document.getElementById('position-detail');
  if (!state.position) {
    noPos.style.display = 'block';
    detail.style.display = 'none';
    return;
  }
  noPos.style.display = 'none';
  detail.style.display = 'block';
  const dirText = state.position.direction === 'short' ? '买近卖远' : '卖近买远';
  document.getElementById('pos-direction').textContent = dirText;
  document.getElementById('pos-lots').textContent = state.position.lots;
  document.getElementById('pos-entry-spread').textContent = state.position.entrySpread;
  const pnl = calcUnrealizedPnl();
  const pnlEl = document.getElementById('unrealized-pnl');
  pnlEl.textContent = formatMoney(pnl);
  pnlEl.className = pnl >= 0 ? 'profit' : 'loss';
}

function updateEquityUI() {
  const equity = state.capital + calcUnrealizedPnl();
  document.getElementById('total-equity').textContent = formatMoney(equity);
  const ret = ((equity - state.initialCapital) / state.initialCapital * 100).toFixed(2);
  const pnlEl = document.getElementById('total-pnl');
  pnlEl.textContent = (parseFloat(ret) >= 0 ? '+' : '') + ret + '%';
  pnlEl.className = parseFloat(ret) >= 0 ? 'profit' : 'loss';
}

function updateHistoryUI() {
  const list = document.getElementById('history-list');
  list.innerHTML = state.history.slice(0, 10).map(h => {
    if (h.type === 'open') {
      return `<div class="hist-item">开仓 ${h.direction === 'short' ? '买近卖远' : '卖近买远'} ${h.lots}手 @ ${h.entrySpread}</div>`;
    } else {
      return `<div class="hist-item">平仓 盈亏 ${formatMoney(h.pnl)} <span class="${h.pnl >= 0 ? 'profit' : 'loss'}">${h.pnl >= 0 ? '✓' : '✗'}</span></div>`;
    }
  }).join('');
}

function nextRound() {
  nextPrices();
  state.round++;
  updateMarketUI();
  updatePositionUI();
  updateEquityUI();
  updateHistoryUI();
  document.getElementById('current-round').textContent = state.round;
  document.getElementById('round-date').textContent = 'Day ' + state.round;
  
  if (state.round > TOTAL_ROUNDS) {
    if (state.position) closePosition();
    showResult();
  }
}

function showResult() {
  const ret = ((state.capital - state.initialCapital) / state.initialCapital * 100).toFixed(2);
  document.getElementById('final-equity').textContent = formatMoney(state.capital);
  document.getElementById('final-return').textContent = (parseFloat(ret) >= 0 ? '+' : '') + ret + '%';
  document.getElementById('final-trades').textContent = state.tradeCount;
  
  let msg = '';
  if (parseFloat(ret) > 5) msg = '🎉 套利高手！';
  else if (parseFloat(ret) > 0) msg = '👍 盈利不错';
  else if (parseFloat(ret) > -5) msg = '📉 小亏，下次注意风险';
  else msg = '💡 多练习价差规律';
  document.getElementById('result-msg').textContent = msg;
  
  showScreen('result');
}

// 事件
document.getElementById('start-btn').addEventListener('click', () => {
  const cap = document.getElementById('initial-capital').value;
  initState(cap);
  showScreen('game');
  updateMarketUI();
  updatePositionUI();
  updateEquityUI();
  updateHistoryUI();
  document.getElementById('current-round').textContent = 1;
  document.getElementById('round-date').textContent = 'Day 1';
});

document.getElementById('btn-buy-near-sell-far').addEventListener('click', () => {
  const lots = parseInt(document.getElementById('lots').value) || 1;
  const res = openPosition('short', lots);
  if (res.ok) nextRound();
  else alert(res.msg || '操作失败');
});

document.getElementById('btn-sell-near-buy-far').addEventListener('click', () => {
  const lots = parseInt(document.getElementById('lots').value) || 1;
  const res = openPosition('long', lots);
  if (res.ok) nextRound();
  else alert(res.msg || '操作失败');
});

document.getElementById('btn-close').addEventListener('click', () => {
  const res = closePosition();
  if (res.closed) nextRound();
  else alert('当前无持仓');
});

document.getElementById('btn-skip').addEventListener('click', () => {
  nextRound();
});

document.getElementById('restart-btn').addEventListener('click', () => {
  showScreen('welcome');
});
