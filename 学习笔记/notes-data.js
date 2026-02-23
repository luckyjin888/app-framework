// 文档库公共数据：每条 title, href, desc, date, category, status（定稿 | 讨论中）
window.notesData = [
  {
    title: '个人使用说明书模板',
    href: '/docs/个人使用说明书模板.html',
    desc: '每位用户写一份自己的使用说明书：常用主类/子类、定稿与讨论中用法、开新帖与回复习惯、个人约定。',
    date: '2025-02-24',
    category: '使用说明',
    status: '讨论中'
  },
  {
    title: '亚马逊六页纸备忘录模板',
    href: '/docs/亚马逊六页纸备忘录模板.html',
    desc: 'Amazon 六页纸叙事备忘录结构：引言、目标、原则、现状、经验教训、战略优先级 + 附录；提案与决策用。',
    date: '2025-02-24',
    category: '方法/模板',
    status: '讨论中'
  },
  {
    title: '我的花园世界 Demo（可玩）',
    href: '/我的花园世界-demo.html',
    desc: '种植收获小游戏：6 格、胡萝卜 15 秒 / 向日葵 30 秒，金币与进度存本地。',
    date: '2025-02-23',
    category: '其他',
    status: '讨论中'
  },
  {
    title: '我的幸福生活 Demo（可玩）',
    href: '/我的幸福生活-demo.html',
    desc: '同款种植收获：6 格、番茄/草莓/玫瑰，幸福值存本地。',
    date: '2025-02-23',
    category: '其他',
    status: '讨论中'
  },
  {
    title: '厦门麟贝互娱同款游戏 — 框架与怎么做',
    href: '/docs/厦门麟贝互娱同款游戏-框架与怎么做.html',
    desc: '做同款花园/种植类：目标与平台、推荐框架（A/B/C/D）、项目结构、分步实施。',
    date: '2025-02-23',
    category: '其他',
    status: '讨论中'
  },
  {
    title: '服务器磁盘满了 — 分析与建议',
    href: '/docs/服务器磁盘满了建议.html',
    desc: '根分区占用分析；mxn/SWAP/var/log 大户；日志与缓存清理；log 轮转清理（脚本在 SWAP/脚本/，不随 app 部署）。',
    date: '2025-02-23',
    category: '问答📱帖',
    status: '讨论中'
  },
  {
    title: '整份风控需求（多模块）详细范围',
    href: '/docs/整份风控需求多模块详细范围.html',
    desc: '基于风险控制需求说明书：选币/运行中风控/开仓约束/平仓规范/选币评分/配置与优先级；与超面值单点文档的区分。',
    date: '2025-02-23',
    category: '风控/需求',
    status: '讨论中'
  },
  {
    title: '游戏化投资策略框架 — 思维导图与流程图',
    href: '/docs/游戏化投资策略框架-思维导图与流程图.html',
    desc: '同主题的可视化帖：思维导图（整体框架、三岗与游戏机制）、流程图（期现套利+网格执行、主线与工具关系）。',
    date: '2025-02-23',
    category: '策略/网格',
    status: '讨论中'
  },
  {
    title: '游戏化投资策略框架：主线清晰、三岗约束、零回撤套利',
    href: '/docs/游戏化投资策略框架-主线与三岗约束.html',
    desc: '投资纪律与三岗责任人、游戏化主线/工具/检查点、期现套利为主框架+网格/马丁为下单方式，防止走样的建议与实例。',
    date: '2025-02-23',
    category: '策略/网格',
    status: '讨论中'
  },
  {
    title: '我的花园世界小游戏脚本怎么写',
    href: '/docs/我的花园世界小游戏脚本怎么写.html',
    desc: '脚本的几种含义、技术选型、花园类游戏常见结构、JavaScript 种植/收获示例与下一步建议。',
    date: '2025-02-23',
    category: '其他',
    status: '讨论中'
  },
  {
    title: '多用户注册说明',
    href: '/docs/多用户注册说明.html',
    desc: '注册页、/api/register、文件用户存储、登录页「去注册」与 redirect 说明。',
    date: '2025-02-23',
    category: '架构与运维',
    status: '讨论中'
  },
  {
    title: '登录系统设计方案',
    href: '/docs/登录系统设计方案.html',
    desc: '登录目标与范围、方案对比、推荐分阶段方案、流程与接口示意、与 app 框架的关系。',
    date: '2025-02-23',
    category: '架构与运维',
    status: '讨论中'
  },
  {
    title: '文档库命名与定稿/讨论中说明',
    href: '/docs/文档库命名与定稿讨论中说明.html',
    desc: '为何改名为文档库，定稿与讨论中两大状态的含义与用法。',
    date: '2025-02-23',
    category: '使用说明',
    status: '讨论中'
  },
  {
    title: 'output-app-framework-web.mdc 是什么？',
    href: '/docs/output-app-framework-web规则说明.html',
    desc: 'Cursor 规则文件说明：回答整理成网页、可回复形式、存放位置与入口。',
    date: '2025-02-23',
    category: '使用说明',
    status: '讨论中'
  },
  {
    title: '超 maxNotionalValue 自动平仓：实例推演与可行性评估',
    href: '/docs/超面值自动平仓实例推演与可行性评估.html',
    desc: '仓位超过面值上限自动平掉超出部分：实例推演、两种参数方案、利弊与可行性评分。',
    date: '2025-02-23',
    category: '风控/需求',
    status: '讨论中'
  },
  {
    title: '风险控制需求说明书（小妮 · 帖子）',
    href: '/docs/风险控制需求说明书.html',
    desc: '对冲网格/网格套利风控需求，帖子形式可反复回复讨论。',
    date: '2025-02-23',
    category: '风控/需求',
    status: '讨论中'
  },
  {
    title: '排版与查找说明',
    href: '/docs/排版与查找说明.html',
    desc: '文档库如何按定稿/讨论中、按日期、按类别查找，以及排版约定。',
    date: '2025-02-23',
    category: '使用说明',
    status: '讨论中'
  },
  {
    title: '网格 + 滚仓浮盈加仓 + 止盈止损 结合方案',
    href: '/docs/网格滚仓止盈止损结合方案.html',
    desc: '三者角色、结合逻辑、扩展字段与配置示例。',
    date: '2025-02-23',
    category: '策略/网格',
    status: '讨论中'
  },
  {
    title: '网格策略（gridStrategy）完整需求文档',
    href: '/docs/grid-strategy-requirements-table.html',
    desc: '网格策略功能、参数、状态与业务流程（表格版）。',
    date: '2025-01',
    category: '策略/网格',
    status: '讨论中'
  },
  {
    title: '网页运营：什么时候要数据库？完整架构长什么样？',
    href: '/学习笔记/网页运营架构说明.html',
    desc: '静态页 vs 后端+数据库、人多要不要加库、完整网页运营架构说明。',
    date: '2025-01',
    category: '架构与运维',
    status: '讨论中'
  }
];
