// 文档库分类：主类别 + 子类别（分级），用于按类别展示与开新帖选择
(function () {
  // 主类别显示顺序
  var mainCategoryOrder = [
    '量化策略',
    '爱情',
    '人际关系',
    '读书笔记',
    '风控/需求',
    '架构与运维',
    '使用说明',
    '方法/模板',
    '问答📱帖',
    '其他'
  ];

  // 主类别下的子类别（仅量化策略有细分）
  var subCategoriesByMain = {
    '量化策略': [
      '策略开发需求',
      '运营框架',
      '总体宏观发展战略/路线图',
      '具体细节战术',
      '策略/网格'
    ]
  };

  // 旧分类 → 主类别 映射（兼容 notes-data 里未带 "主类 · " 的写法；也兼容「问答三帖」等变体）
  var legacyCategoryToMain = {
    '策略/网格': '量化策略',
    '风控/需求': '风控/需求',
    '架构与运维': '架构与运维',
    '使用说明': '使用说明',
    '方法/模板': '方法/模板',
    '问答📱帖': '问答📱帖',
    '问答三帖': '问答📱帖',
    '其他': '其他'
  };

  function parseCategory(category) {
    var c = (category || '其他').trim();
    var main, sub;
    if (c.indexOf(' · ') !== -1) {
      var parts = c.split(' · ');
      main = parts[0].trim();
      sub = parts.slice(1).join(' · ').trim() || null;
    } else {
      if (legacyCategoryToMain[c] !== undefined) {
        main = legacyCategoryToMain[c];
        sub = (subCategoriesByMain[main] && subCategoriesByMain[main].indexOf(c) !== -1) ? c : null;
        if (sub === null && main === '量化策略' && c !== '量化策略') sub = c;
      } else if (mainCategoryOrder.indexOf(c) !== -1) {
        main = c;
        sub = null;
      } else {
        main = '其他';
        sub = c;
      }
    }
    return { main: main || '其他', sub: sub };
  }

  function getMainCategoryOrder() {
    return mainCategoryOrder.slice();
  }

  function getSubCategories(main) {
    return (subCategoriesByMain[main] || []).slice();
  }

  // 供新帖下拉使用的完整选项：主类一项；有子类时再列「主类 · 子类」
  function getCategoryOptions() {
    var opts = [];
    mainCategoryOrder.forEach(function (main) {
      var subs = subCategoriesByMain[main];
      opts.push({ value: main, label: main }); // 仅主类
      if (subs && subs.length) {
        subs.forEach(function (sub) {
          opts.push({ value: main + ' · ' + sub, label: main + ' → ' + sub });
        });
      }
    });
    return opts;
  }

  window.categoriesData = {
    mainCategoryOrder: mainCategoryOrder,
    subCategoriesByMain: subCategoriesByMain,
    legacyCategoryToMain: legacyCategoryToMain,
    parseCategory: parseCategory,
    getMainCategoryOrder: getMainCategoryOrder,
    getSubCategories: getSubCategories,
    getCategoryOptions: getCategoryOptions
  };
})();
