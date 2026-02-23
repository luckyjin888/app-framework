window.notesRender = (function () {
  function byDateDesc(a, b) {
    return (b.date || '').localeCompare(a.date || '');
  }
  function dateLabel(d) {
    if (!d) return '未标日期';
    var parts = d.split('-');
    if (parts.length >= 2) return parts[0] + '年' + parseInt(parts[1], 10) + '月';
    return d;
  }
  function listItem(n) {
    return '<li><a href="' + n.href + '"><span class="title">' + n.title + '</span><span class="desc">' + n.desc + '</span><div class="meta"><span>' + (n.date || '') + '</span><span>' + n.category + '</span></div></a></li>';
  }
  function listItemWithAction(n, actionHtml) {
    return '<li class="notes-list-item-with-action"><a href="' + n.href + '"><span class="title">' + n.title + '</span><span class="desc">' + n.desc + '</span><div class="meta"><span>' + (n.date || '') + '</span><span>' + n.category + '</span></div></a>' + (actionHtml ? '<span class="item-action">' + actionHtml + '</span>' : '') + '</li>';
  }
  function renderByDateWithAction(notes, targetId, getActionHtml) {
    getActionHtml = getActionHtml || function () { return ''; };
    notes = notes.slice().sort(byDateDesc);
    var byMonth = {};
    notes.forEach(function (n) {
      var key = (n.date || '').substring(0, 7) || 'other';
      if (!byMonth[key]) byMonth[key] = [];
      byMonth[key].push(n);
    });
    var keys = Object.keys(byMonth).sort().reverse();
    var html = '';
    keys.forEach(function (key) {
      var label = key === 'other' ? '未标日期' : dateLabel(key + '-01');
      html += '<div class="date-group"><div class="date-group-title">' + label + '</div><ul class="notes-list">';
      byMonth[key].forEach(function (n) { html += listItemWithAction(n, getActionHtml(n)); });
      html += '</ul></div>';
    });
    var el = document.getElementById(targetId);
    if (el) el.innerHTML = html || '<p class="subtitle">暂无。</p>';
  }
  function renderByCategoryWithAction(notes, targetId, getActionHtml) {
    getActionHtml = getActionHtml || function () { return ''; };
    var byCat = {};
    notes.forEach(function (n) {
      var c = n.category || '其他';
      if (!byCat[c]) byCat[c] = [];
      byCat[c].push(n);
    });
    var keys = Object.keys(byCat).sort(function (a, b) {
      var ia = categoryOrder.indexOf(a);
      var ib = categoryOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
    var html = '';
    keys.forEach(function (key) {
      html += '<div class="category-group"><div class="category-group-title">' + key + '</div><ul class="notes-list">';
      byCat[key].sort(byDateDesc).forEach(function (n) {
        html += listItemWithAction(n, getActionHtml(n));
      });
      html += '</ul></div>';
    });
    var el = document.getElementById(targetId);
    if (el) el.innerHTML = html || '<p class="subtitle">暂无。</p>';
  }

  function renderByDate(notes, targetId) {
    notes = notes.slice().sort(byDateDesc);
    var byMonth = {};
    notes.forEach(function (n) {
      var key = (n.date || '').substring(0, 7) || 'other';
      if (!byMonth[key]) byMonth[key] = [];
      byMonth[key].push(n);
    });
    var keys = Object.keys(byMonth).sort().reverse();
    var html = '';
    keys.forEach(function (key) {
      var label = key === 'other' ? '未标日期' : dateLabel(key + '-01');
      html += '<div class="date-group"><div class="date-group-title">' + label + '</div><ul class="notes-list">';
      byMonth[key].forEach(function (n) { html += listItem(n); });
      html += '</ul></div>';
    });
    var el = document.getElementById(targetId);
    if (el) el.innerHTML = html || '<p class="subtitle">暂无。</p>';
  }
  var categoryOrder = ['策略/网格', '风控/需求', '架构与运维', '使用说明', '其他'];
  function renderByCategory(notes, targetId) {
    var byCat = {};
    notes.forEach(function (n) {
      var c = n.category || '其他';
      if (!byCat[c]) byCat[c] = [];
      byCat[c].push(n);
    });
    var keys = Object.keys(byCat).sort(function (a, b) {
      var ia = categoryOrder.indexOf(a);
      var ib = categoryOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
    var html = '';
    keys.forEach(function (key) {
      html += '<div class="category-group"><div class="category-group-title">' + key + '</div><ul class="notes-list">';
      byCat[key].sort(byDateDesc).forEach(function (n) {
        html += '<li><a href="' + n.href + '"><span class="title">' + n.title + '</span><span class="desc">' + n.desc + '</span><div class="meta"><span>' + (n.date || '') + '</span></div></a></li>';
      });
      html += '</ul></div>';
    });
    var el = document.getElementById(targetId);
    if (el) el.innerHTML = html || '<p class="subtitle">暂无。</p>';
  }
  return {
    renderByDate: renderByDate,
    renderByCategory: renderByCategory,
    listItemWithAction: listItemWithAction,
    renderByDateWithAction: renderByDateWithAction,
    renderByCategoryWithAction: renderByCategoryWithAction,
    byDateDesc: byDateDesc,
    dateLabel: dateLabel
  };
})();
