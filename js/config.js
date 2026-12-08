/* ============================================================
   config.js · 全部静态数值与文案常量
   调整平衡性只改这里（公式另放 formulas.js，M1 引入）
   ============================================================ */
window.QZD = window.QZD || {};

QZD.config = {
  APP_NAME: '勤政殿',
  SAVE_KEY: 'qinzhengdian.save.v1',
  SCHEMA_VERSION: 1,
  SAVE_INTERVAL_MS: 5000,   // 主循环兜底存档间隔

  /* 12-08 帝王四维双轨：储君血统初始(emperorBase) + 后天丹药(emperorCultivated)
     有效值 = 两者之和，state.emperor 恒为有效值（UI/公式只读它，不感知拆分）。
     传代只覆盖血统初始；丹药积累跨代保留，让后天修为能转成下一代起跑线。
     唯一例外：无储君传代 = 血脉断绝，两条账一并归零。 */
  EMPEROR: {
    BASE_MAX: 9,            /* 储君映射档位上限（与 PRINCE.HEIR.TIERS 最高档一致） */
    CULTIVATED_MAX: 20,     /* 后天丹药上限（原 10 提高一倍，单点收益相应减半） */
    NING_PER_LEVEL: 0.007   /* 凝神每级专注产出 +0.7%（原 0.02→0.01）；满级29 ≈ +20%，与旧版10级×2%持平 */
  },

  /* 网页快捷栏预置标签：只存标签+网址，点开交系统浏览器，不占游戏内存。
     用户可在游戏内增删改；hideUrl=true 表示只显标签不显网址。 */
  QUICK_LINKS: [
    { id:'ql_zotero',  label:'Zotero',   url:'https://www.zotero.org/',      color:'#A8573F', category:'study' },
    { id:'ql_doubao',  label:'豆包',     url:'https://www.doubao.com/',      color:'#3E6B5C', category:'ai' },
    { id:'ql_deepseek',label:'DeepSeek', url:'https://chat.deepseek.com/',   color:'#4C6E8C', category:'ai' },
    { id:'ql_ardot',   label:'Ardot',    url:'https://ardot.tencent.com/',   color:'#7C6B94', category:'work' }
  ],
  /* 便捷门分类：ai=AI工具 / study=学习工作 / notes=我的笔记 / work=工作平台 */
  QUICK_CATEGORIES: [
    { id:'all',   name:'全部' },
    { id:'ai',    name:'AI 工具' },
    { id:'study', name:'学习工作' },
    { id:'work',  name:'工作平台' },
    { id:'notes', name:'我的笔记' }
  ],

  /* 读文献卡时「有疑问」的去处：点一下先复制提问模板，再开网页 */
  DEEPSEEK_URL: 'https://chat.deepseek.com/',

  /* 三个一级入口，顺序即导航顺序（11-22：icon 为 QZD.icons 语义图标名） */
  NAV: [
    { id: 'summary',  name: '总览', icon: 'overview' },
    { id: 'research', name: '政务', icon: 'scroll' },
    { id: 'court',    name: '朝野', icon: 'map' }
  ],

  /* 分组页：一级入口下的页内标签 */
  GROUPS: [
    {
      id: 'summary',
      tabs: [
        { id: 'ov',       name: '概览', icon: 'gauge' },
        { id: 'quick',    name: '速行', icon: 'bolt' },
        { id: 'idea',     name: '灵感', icon: 'bulb' },
        { id: 'settings', name: '设置', icon: 'gear' }
      ]
    },
    {
      id: 'research',
      tabs: [
        { id: 'goals',     name: '宏图', icon: 'target' },
        { id: 'memorials', name: '奏折', icon: 'scroll' },
        { id: 'checkin',   name: '常课', icon: 'check' },
        { id: 'library',   name: '文渊', icon: 'book' },
        { id: 'meetings',  name: '议事', icon: 'chat' },
        { id: 'thesis',    name: '修书', icon: 'pen' },
        { id: 'archive',   name: '档册', icon: 'archive' }
      ]
    },
    {
      id: 'court',
      tabs: [
        { id: 'roster',   name: '名册', icon: 'people' },
        { id: 'conquest', name: '征伐', icon: 'sword' },
        { id: 'works',    name: '营造', icon: 'hammer' },
        { id: 'treasure', name: '珍宝', icon: 'gem' },
        { id: 'logs',     name: '起居', icon: 'history' }
      ]
    }
  ],

  /* 帝王四维，0–10 */
  DIMENSIONS: [
    { key: 'ningShen', name: '凝神' },
    { key: 'yuLue',    name: '御略' },
    { key: 'mingDe',   name: '明德' },
    { key: 'renXin',   name: '仁心' }
  ],

  /* 四资源；color 指向 base.css 令牌 */
  RESOURCES: [
    { key: 'qinZheng',  name: '勤政值', color: 'var(--daiqing)' },
    { key: 'jinQian',   name: '金钱',   color: 'var(--teng)' },
    { key: 'guoJin',    name: '国力',   color: 'var(--dailan)' },
    { key: 'shengWang', name: '声望',   color: 'var(--xuanzi)' }
  ],

  /* 12-02 清理：原 GATES（科举/选秀等 M0 占位宫门）零引用，已删除。
     真正的深玩法门禁在 AFTER_WORK.STEPS + systems/gates.js。 */

  /* ---------- 每日打卡：用户自建小目标，三档评判 ----------
     0 未完成 / 1 完成一半 / 2 完成，按 ratio 折算奖励 */
  CHECKIN: {
    LEVELS: [
      { value: 0, key: 'none', name: '未完成', ratio: 0,   cls: 'lv-none' },
      { value: 1, key: 'half', name: '一半',   ratio: 0.5, cls: 'lv-half' },
      { value: 2, key: 'done', name: '完成',   ratio: 1,   cls: 'lv-done' }
    ],
    GOAL_REWARD: { qinZheng: 18, jinQian: 30, guoJin: 8 },  /* 单个目标「完成」档的奖励 */
    MAX_GOALS: 12,           /* 每日目标上限 */
    TITLE_MAX: 16,
    HISTORY_KEEP_DAYS: 800,  /* 历史保留天数（热力图年视图够用） */
    ALL_DONE_BUFF: 0.10,     /* 今日目标全部完成 → 当日征伐战力 +10% */
    PRESETS: ['早睡', '早起', '运动 30 分', '读书 20 页', '复习错题', '写复盘'],

    /* 11-19 登录打卡：每日首次打开自动签到，记录连续/累计天数；
       累登奖励按「达到天数」发一次（streakMilestones），断签不清累计、只重置连续。
       用于精确判断登录（替代 gap 推断），并给每日上线一点正反馈。 */
    LOGIN_REWARDS: [
      { days: 2,  qinZheng: 5,  jinQian: 20,  guoJin: 5,  shengWang: 0, text:'连登二日 · 龙体康健' },
      { days: 3,  qinZheng: 10, jinQian: 40,  guoJin: 10, shengWang: 2, text:'连登三日 · 初心不改' },
      { days: 7,  qinZheng: 25, jinQian: 120, guoJin: 30, shengWang: 5, text:'连登七日 · 持之以恒' },
      { days: 14, qinZheng: 50, jinQian: 260, guoJin: 60, shengWang: 10, text:'连登十四日 · 锲而不舍' },
      { days: 30, qinZheng: 120,jinQian: 600, guoJin: 150,shengWang: 25, text:'连登三十日 · 国之栋梁' }
    ]
  },

  /* ---------- 专注计时：奏折＝专注任务，正计时不设固定时长 ---------- */
  FOCUS: {
    SUB_TITLE_MAX: 24,           /* 小目标标题长度 */
    MAX_SUBS: 12,                /* 单个奏折下的小目标上限 */
    OPEN_OFFLINE_GRACE_SEC: 120, /* 离线补算宽限，防止关页面刷时长 */
    /* 11-26 切屏折价：专注时页面被切到后台（去刷手机/锁屏），那段时间人不在，
       不该算满勤政。按 AWAY_DISCOUNT 折算（0.5 = 只算一半，0 = 全不算）。
       只认"页面切后台"这一个可靠信号；不做"无操作超时"判定（读 PDF 看视频会误伤）。 */
    AWAY_DISCOUNT: 0.5,
    /* 12-01 长场中场提示：单场专注到这个分钟数时提示"歇一歇醒醒神"（每场一次） */
    WAKE_NUDGE_MIN: 50
  },

  /* ---------- 晨课（Morning）：6:00–7:30 在线收工的专属奖励与剧情 ----------
     设计铁律：只在真实在线收工判定；每晨仅一次；过时不候（错过只是拿不到额外奖励，
     本金与既有收益一分不扣，不做惩罚）；不改存档 schema，用 state.study.history
     当天是否已有记录判重。奖励拉高是用户明确要求（"奖励太少""把奖励拉高"）。 */
  MORNING: {
    START_HOUR: 6,               /* 晨课窗口起点（含） */
    END_HOUR: 7.5,               /* 终点（不含）：7:30 前收工都算 */
    MIN_MINUTES: 5,              /* 保留：开场签约金的最短在场判定参考 */
    /* 签约金：早上开始专注那一刻发，当场到手（含金钱+勤政，不是纯金钱）。
       单独记在 pomodoro.signBonus，不进 gained —— 避免污染「按勤政反推分钟」。 */
    SIGN_BONUS: { jinQian: 80, qinZheng: 10 },
    /* 本场倍率：早上开始的这一场专注，只要不结束，金钱收益一直是 1.5×，
       哪怕超过 7:30；结束/退出后下一场回归正常 1×。只作用于金钱。 */
    MONEY_RATE: 1.5,
    FAVOR_BONUS: 8,              /* 陪伴妃子额外宠爱/喜爱（开场随签约金一起给） */
    DOTE_BONUS: 6,
    STORY_FAVOR_MIN: 20,         /* 晨间剧情挑妃子的好感门槛 */
    LOG: '晨课告成 · 天光初透，陛下起了个早。',
    TOAST: '晨课 · 天光加成 · 国库 +{jinQian} · 勤政 +{qinZheng}',
    MISSED_TOAST: '晨课已过，今日晨赏不再候。明日请早。',
    /* 晨间专属剧情：一段景起—人承—物收，按陪伴妃子或当日最亲近者触发 */
    SCENES: [
      '天光刚透窗纱，她还披着昨夜的外衣，听见动静才回神，忙把散在枕边的发拢到耳后。' +
        '案上茶是凉的，她却端起来递过去，指尖在杯沿顿了顿：「陛下今日，倒是早。」檐下雀声细碎，把晨雾啄开一道缝。',
      '殿门半掩，晨风掀动帘角。她正就着窗光理那盏没剪的灯芯，见陛下进来，手一缩，便垂下眼去。' +
        '「臣妾想着，天亮了该剪了。」灯芯落在碟里，轻轻一声；庭中海棠上还坠着夜里的水。',
      '她已在榻边坐了半晌，见陛下起身，先替他把外袍抖开，指腹在领口停了一停才收回去。' +
        '「昨夜的风，今早还没歇。」窗纸映着淡金，她鬓边那一缕没梳匀的发，被光描得很软。'
    ],
    REWARD_ENDING: '她把那枚替陛下收着的旧簪放回匣里，合上盖子：「晨起的这一刻，臣妾替您记着。」' +
      '日头渐高，庭中雀声换成了蝉声，案上的茶还温着。'
  },

  /* ---------- M1 专注计时（奏折即专注任务，统一正计时） ---------- */
  POMODORO: {
    MAX_PAUSE_COUNT: 2,         /* 单次专注最多暂停次数 */
    MAX_PAUSE_SEC: 600,         /* 累计暂停上限（秒），超限按放弃结算 */
    ABANDON_RATIO: 0.5,         /* 放弃结算比例：按已专注时长的一半计入 */
    OUTPUT_PER_MIN: { qinZheng: 0.8, jinQian: 1.6, guoJin: 0.8 },  /* 每分钟产出：奖励严格按分钟累计 */
    /* 11-19 越久越赚：单场时长分段累进倍率（作用于全部三资源）。
       cum(min)=∫rate：0–120分×1.0，120–240分×1.2，240分以上×1.5。
       applyMinutes 用 cum(before+Δ)-cum(before) 算增量，支持逐秒调用。 */
    OUTPUT_TIERS: [
      { untilMin: 120, mult: 1.0 },
      { untilMin: 240, mult: 1.2 },
      { untilMin: Infinity, mult: 1.5 }
    ],
    /* 专注陪伴奖励：本场专注满 25 分钟，可免费与陪妃相处一次（每场限一次）。
       奖励比正常相处少，作为专注附赠；不扣勤政值、不判受孕。 */
    COMPANION_REWARD_MIN: 25,
    COMPANION_REWARD: { favor: 4, dote: 3 },  /* 免费相处的少量好感/宠爱（性格系数作用于 favor） */
    /* 11-29 效率赏：撤掉固定首场赏，改为「达标 + 收工钟点」的差异化奖励。
       达标=当日专注达日目标(600/480)；越早收工赏越多。超额另给固定赏。
       赏赐单独入账、不写 p.gained，保住「勤政值反推分钟」不变量。 */
    EFFICIENCY: {
      ENABLED: true,
      /* 收工时刻阶梯（hour 为上界，取第一个满足 currentHour < hour 的档） */
      TIERS: [
        { beforeHour: 18, reward: { jinQian: 300 } },
        { beforeHour: 20, reward: { jinQian: 200 } },
        { beforeHour: 22, reward: { jinQian: 100 } }
        /* 22 点后无赏——已有夜勤折价，不另罚 */
      ]
    },
    /* 11-29 超额判定：当日累计专注≥8h，且办结某折后所有奏折清空。
       只给成就标记+固定赏，不动国势 exceptional 档（那是稳定的每日锚点）。 */
    OVERTIME: {
      ENABLED: true,
      MIN_MINUTES: 480,          /* 当日累计专注门槛：8h */
      REWARD: { jinQian: 200, shengWang: 5 },
      DEDUP_WINDOW_HOURS: 6      /* 同类奖励 6h 去重窗口（用户 22:16 定） */
    },
    /* ---------- 12-01 闭关：完成长时间专注 ----------
       单场"完成并退出" ≥ MIN_MINUTES 算闭关告成（中场"歇一歇"不停表，不算中断；
       "暂离"超时按放弃结算，放弃场不给闭关）。每日一次，与 OVERTIME（日总量 8h）互补：
       一个奖励"深"（不中断的长场），一个奖励"量"（全天累计）。 */
    RETREAT: {
      ENABLED: true,
      MIN_MINUTES: 90,          /* 单场完成门槛：90 分钟 */
      REWARD: { jinQian: 150, guoJin: 60 },
      STABILITY: 4              /* 安定即时 +4（独立入账，不占每日回补封顶） */
    }
  },

  /* ---------- 12-01 收工后分化：深玩法解锁门槛（双轨，总量为主） ----------
     用户口径（12-01 澄清）：要"专注总量更久"才解锁对应模块；侍寝（与她相处）
     是最喜欢的部分，也愿意它站在更长的专注之后。于是双轨门槛整体抬高：
     单场轨道奖励不中断的长专注，总量轨道是主轨道（多场短专注也能到，但更慢）。
     珍宝阁总量轨 = 600 分，约等于工作日满勤 —— 满勤之日才配赏她。 */
  AFTER_WORK: {
    BASE: [
      { id:'rest',      name:'歇一歇',   desc:'七种法子，回一身气', goto:'quick' },
      { id:'memorials', name:'料理奏折', desc:'趁热把下一折办了',   goto:'memorials' }
    ],
    STEPS: [
      { min:120, total:240, id:'court',    name:'与她相处', desc:'收工后的夜，才有的从容', goto:'court' },
      { min:180, total:480, id:'conquest', name:'御案征伐', desc:'三样打法，今儿带谁上阵', goto:'conquest' },
      { min:240, total:600, id:'treasure', name:'珍宝阁',   desc:'赏一件给她',             goto:'treasure' }
    ]
  },

  /* ---------- M1 御案奏折 ---------- */
  MEMORIAL: {
    TITLE_MAX: 30,
    TARGET_MIN: 5,
    TARGET_MAX: 9999,
    /* 重要性（原「所属官署」改造）：重要 / 一般 —— 与紧急性组成四象限 */
    TAGS: [
      { key: 'important', name: '重要', cls: 'imp-important' },
      { key: 'normal',    name: '一般', cls: 'imp-normal' }
    ],
    /* 紧急性（原「优先级」改造）：紧急 / 不紧急 */
    PRIORITIES: [
      { key: 'urgent', name: '紧急',   cls: 'prio-urgent' },
      { key: 'normal', name: '不紧急', cls: 'prio-normal' }
    ],
    /* 四象限：重要 × 紧急，仅用于看板归类，不改存档 */
    QUADRANTS: [
      { key: 'q1', name: '重要且紧急',   desc: '立刻办', cls: 'q1' },
      { key: 'q2', name: '重要不紧急',   desc: '择时办', cls: 'q2' },
      { key: 'q3', name: '不重要但紧急', desc: '简要办', cls: 'q3' },
      { key: 'q4', name: '不重要不紧急', desc: '有空办', cls: 'q4' }
    ],
    STATUS: [
      { key: 'daipi',   name: '待批阅' },
      { key: 'pizhong', name: '批阅中' },
      { key: 'gezhi',   name: '搁置' },
      { key: 'banjie',  name: '已办结' }
    ]
  },

  /* ---------- M2 宏图征伐 / 属地贡赋 ---------- */
  CONQUEST: {
    /* 12-06 城池三役：普通城每天收工自动推进一役（前哨→城郭→内城），满3役才真正出征。
       坚城（defense≥500）不自动——须手动出征、上名臣，保住名臣消耗闭环。 */
    SIEGE: {
      ENABLED: true,
      STAGES: ['前哨','城郭','内城'],
      HARD_DEFENSE: 500,     /* ≥500 为坚城，不自动推进 */
      HARD_COST_MULT: 0.75,  /* 12-06 坚城军费折扣：0.7×0.75=0.525，单龙城840国(17%周产)而非1120 */
      MIN_PER_STAGE: 180,    /* 累计专注满180分推一役：每天3役、一周21役，6天打完6城；短场分钟累计不浪费 */
      FINAL_STRATEGY: 'steady' /* 满3役走稳攻（确定性、国力够才打） */
    },
    COST_RATIO: 0.7,         /* 12-06 军费 0.35→0.7：攻城要有重量（普通城12%周国力、坚城要攒钱） */
    REWARD_RATIO: 0.08,      /* 破城返还国力 = 守备值 × 8%（稳攻略基准） */
    OFFLINE_CAP_HOURS: 8,    /* 贡赋离线补算上限（小时） */

    /* 11-29 三策略：确定性、明码标价的取舍——不是随机赌博。
       powerMult 战力门槛倍率 / costMult 军费倍率 / rewardMult 返还倍率 /
       wearMult 名臣磨损倍率 / shengMult 声望倍率。
       强攻=快而贵力(磨损重)、稳攻=稳而费钱、离间=省力费钱费时(声望高、不耗臣)。 */
    STRATEGIES: [
      { id:'steady', name:'稳攻', desc:'步步为营，磨损轻',
        powerMult:0.7, costMult:1.0, rewardMult:1.0, wearMult:0.5, shengMult:1.0, wearMinisters:true },
      { id:'swift',  name:'强攻', desc:'雷霆之势，返还厚、名臣耗损重',
        powerMult:1.0, costMult:0.8, rewardMult:1.5, wearMult:1.5, shengMult:1.2, wearMinisters:true },
      { id:'scheme', name:'离间', desc:'不遣名臣，费力费财，声望卓著',
        powerMult:0.5, costMult:1.4, rewardMult:0.8, wearMult:0, shengMult:1.6, wearMinisters:false }
    ],
    DEFAULT_STRATEGY: 'steady',
    /* 11-29 守军反扑：城池被克后，若国势动荡超过阈值，过 N 小时会失守，可再夺回。
       确定性按时间与安定度触发（非随机），给人预警。安定充足时永反扑不了。 */
    REBEL: {
      ENABLED: true,
      CHECK_HOURS: 12,        /* 克城后每 12h 检查一次 */
      STABILITY_BELOW: 60,    /* 安定 < 60 才可能反扑（动荡期） */
      LOSE_ON_CHECK: true     /* 触发即失守（失去该城贡赋） */
    },

    /* 11-30 每日经营（皇帝的责任感）：跨日自动从国库/兵力扣一笔经营成本。
       不是惩罚——是按"属地规模"算的确定性开销，且设下限保护不会见底；
       属地越多、负担越重，但贡赋收益也水涨船高，净额往往为正。
       国库不足时按比例少扣（不预支、不欠账），并记为"库银告急"而非灾祸。 */
    UPKEEP: {
      ENABLED: true,
      JIN_PER_CITY: 3,        /* 每座属城每日耗库银 */
      JIN_BASE: 1,            /* 京师日常用度（无属地时也有） */
      GUOJIN_PER_CITY: 2,     /* 每座属城每日耗国力（养兵守土） */
      JIN_FLOOR: 5,           /* 库银下限：扣到此处即止，绝不见底 */
      GUOJIN_FLOOR: 5         /* 国力下限：同上 */
    },

    /* 11-30 七雄对手：12 城分属七国，各有性格与国力。
       国力每日按性格成长（扩张型快），玩家的专注分钟会削当前目标所属国国力；
       敌方国力越高，其属城反扑越凶（降低反扑所需的动荡阈值）。
       确定性、无随机败仗——"对手"体现在持续增长的压力与反扑意志，不是赌博。 */
    HEGEMONY: {
      ENABLED: true,
      GROW_PER_DAY: 4,        /* 各国每日基础国力成长 */
      GROW_CAP: 3000,         /* 国力上限 */
      START: 120,             /* 初始国力 */
      FOCUS_PER_MIN: 0.5,     /* 每专注分钟削目标国国力（在线勤政才削） */
      REBEL_THRESHOLD_GAIN: 0.04, /* 国力每 100 → 反扑阈值 +4（更易反扑） */
      RIVALS: [
        { id:'qin',  name:'秦', persona:'拓土', desc:'变法图强，日日扩张', cities:['jincheng','wuwei','zhangye'], growMult:1.5, color:'#2B2A26' },
        { id:'chu',  name:'楚', persona:'广纳', desc:'带甲百万，地大物博', cities:['longcheng','shuofang'], growMult:1.2, color:'#A8573F' },
        { id:'qi',   name:'齐', persona:'富庶', desc:'通商鱼盐，国用饶足', cities:['tongzhou','hejian'], growMult:1.2, color:'#3E6B5C' },
        { id:'zhao', name:'赵', persona:'善战', desc:'胡服骑射，兵锋甚锐', cities:['taiyuan','shangdang'], growMult:1.3, color:'#6B5B95' },
        { id:'yan',  name:'燕', persona:'据险', desc:'据幽燕之地，守御坚壁', cities:['yunzhong'], growMult:1.0, color:'#4C6E8C' },
        { id:'wei',  name:'魏', persona:'中原', desc:'据中原要冲，四战之地', cities:['baoding'], growMult:1.0, color:'#A8842C' },
        { id:'han',  name:'韩', persona:'慎守', desc:'地狭器精，据险自保', cities:['yanmen'], growMult:0.8, color:'#5C7A50' }
      ],

      /* 12 城 = 正六边形蜂巢（4列×3行），同国相邻。
         pointy-top：外接半径 size=58、宽 W=√3·size≈100.5、高 2size=116。
         行偏移布局：x=304+col·100.5+(row%2)·50，y=107+row·87。
         相邻中心距恰为 W（同行）或 √(50²+87²)≈100（错行）——紧密无缝。 */
      MAP_VIEW: '0 0 860 400',
      HEX_SIZE: 58,
      CITY_POS: {
        /* 第一行：秦 ×3 */
        jincheng:[304,107], wuwei:[405,107], zhangye:[505,107],
        /* 第二行：赵 ×2 + 燕 ×1 */
        taiyuan:[354,194], shangdang:[455,194], yunzhong:[555,194],
        /* 第三行：楚 ×2 + 魏 ×1 */
        shuofang:[304,281], longcheng:[405,281], baoding:[505,281],
        /* 右侧：齐 ×2 + 韩 ×1（错行相邻） */
        tongzhou:[605,107], hejian:[655,194], yanmen:[605,281]
      }
    },

    TIERS: [
      { tier: 1, name: '畿辅', note: '近畿州县，守备轻薄' },
      { tier: 2, name: '河东', note: '山河表里，守备渐厚' },
      { tier: 3, name: '陇右', note: '关隘重重，非强兵不可取' },
      { tier: 4, name: '塞北', note: '朔风铁骑，倾国之力方克' }
    ],

    /* 城池表：defense 守备值；tribute 每分钟贡赋；shengWang 破城声望 */
    CITIES: [
      { id: 'tongzhou', name: '通州', region: '畿辅', tier: 1, defense: 30,
        tribute: { jinQian: 0.10, guoJin: 0.05 }, shengWang: 3, note: '漕运要冲' },
      { id: 'baoding',  name: '保定', region: '畿辅', tier: 1, defense: 80,
        tribute: { jinQian: 0.12, guoJin: 0.06 }, shengWang: 4, note: '京南门户' },
      { id: 'hejian',   name: '河间', region: '畿辅', tier: 1, defense: 100,
        tribute: { jinQian: 0.15, guoJin: 0.07 }, shengWang: 5, note: '沃野粮仓' },

      { id: 'taiyuan',  name: '太原', region: '河东', tier: 2, defense: 200,
        tribute: { jinQian: 0.25, guoJin: 0.12 }, shengWang: 8, note: '表里山河' },
      { id: 'shangdang', name: '上党', region: '河东', tier: 2, defense: 240,
        tribute: { jinQian: 0.30, guoJin: 0.15 }, shengWang: 10, note: '太行天险' },
      { id: 'yanmen',   name: '雁门', region: '河东', tier: 2, defense: 280,
        tribute: { jinQian: 0.35, guoJin: 0.18 }, shengWang: 12, note: '北疆锁钥' },

      { id: 'jincheng', name: '金城', region: '陇右', tier: 3, defense: 500,
        tribute: { jinQian: 0.50, guoJin: 0.30 }, shengWang: 15, note: '河西走廊' },
      { id: 'wuwei',    name: '武威', region: '陇右', tier: 3, defense: 600,
        tribute: { jinQian: 0.60, guoJin: 0.35 }, shengWang: 18, note: '凉州雄镇' },
      { id: 'zhangye',  name: '张掖', region: '陇右', tier: 3, defense: 700,
        tribute: { jinQian: 0.70, guoJin: 0.40 }, shengWang: 21, note: '断匈奴右臂' },

      { id: 'yunzhong', name: '云中', region: '塞北', tier: 4, defense: 1000,
        tribute: { jinQian: 0.90, guoJin: 0.60 }, shengWang: 25, note: '阴山南麓' },
      { id: 'shuofang', name: '朔方', region: '塞北', tier: 4, defense: 1300,
        tribute: { jinQian: 1.10, guoJin: 0.70 }, shengWang: 30, note: '黄河几字弯' },
      { id: 'longcheng', name: '龙城', region: '塞北', tier: 4, defense: 1600,
        tribute: { jinQian: 1.40, guoJin: 0.90 }, shengWang: 35, note: '单于王庭' }
    ],

    /* 12-06 代际分卷：每代开一片新区，旧卷城池永久留版图纳贡、不再是攻城目标。
       VOLUMES.v1 = 上面现有12城（中原）；v2/v3 = 新卷城池，沿用守备梯度换名。 */
    VOLUMES: {
      NAMES: ['中原', '西域', '江南'],
      MAX: 3,
      /* 各卷城池落点：复用卷1的12个蜂巢坐标（切卷时同位置换城名），见 HEGEMONY.CITY_POS。
         数组顺序与 v2/v3 城池顺序一一对应。 */
      POS_ORDER: [
        [304,107],[405,107],[505,107],
        [354,194],[455,194],[555,194],
        [304,281],[405,281],[505,281],
        [605,107],[655,194],[605,281]
      ],
      /* 第2卷：西域 */
      v2: [
        { id:'x_yumen',  name:'玉门',   region:'西域', tier:1, defense:30,   tribute:{jinQian:0.10,guoJin:0.05}, shengWang:3,  note:'西出阳关' },
        { id:'x_anxi',   name:'安西',   region:'西域', tier:1, defense:80,   tribute:{jinQian:0.12,guoJin:0.06}, shengWang:4,  note:'都护府城' },
        { id:'x_gaochang',name:'高昌',   region:'西域', tier:1, defense:100,  tribute:{jinQian:0.15,guoJin:0.07}, shengWang:5,  note:'丝路重镇' },
        { id:'x_kucha',   name:'龟兹',   region:'西域', tier:2, defense:200,  tribute:{jinQian:0.25,guoJin:0.12}, shengWang:8,  note:'乐舞之邦' },
        { id:'x_khotan',  name:'于阗',   region:'西域', tier:2, defense:240,  tribute:{jinQian:0.30,guoJin:0.15}, shengWang:10, note:'美玉出焉' },
        { id:'x_kashgar', name:'疏勒',   region:'西域', tier:2, defense:280,  tribute:{jinQian:0.35,guoJin:0.18}, shengWang:12, note:'葱岭门户' },
        { id:'x_samarkand',name:'撒马尔罕',region:'西域',tier:3,defense:500, tribute:{jinQian:0.50,guoJin:0.30}, shengWang:15, note:'西域都会' },
        { id:'x_bukhara', name:'布哈拉', region:'西域', tier:3, defense:600,  tribute:{jinQian:0.60,guoJin:0.35}, shengWang:18, note:'河中名城' },
        { id:'x_merv',    name:'木鹿',   region:'西域', tier:3, defense:700,  tribute:{jinQian:0.70,guoJin:0.40}, shengWang:21, note:'呼罗珊门' },
        { id:'x_kabul',   name:'迦布尔', region:'西域', tier:4, defense:1000,tribute:{jinQian:0.90,guoJin:0.60}, shengWang:25, note:'雪山雄关' },
        { id:'x_ghazni',  name:'伽色尼', region:'西域', tier:4, defense:1300,tribute:{jinQian:1.10,guoJin:0.70}, shengWang:30, note:'铁骑所出' },
        { id:'x_balkh',   name:'巴尔赫', region:'西域', tier:4, defense:1600,tribute:{jinQian:1.40,guoJin:0.90}, shengWang:35, note:'大夏故都' }
      ],
      /* 第3卷：江南 */
      v3: [
        { id:'j_guangling',name:'广陵',  region:'江南', tier:1, defense:30,   tribute:{jinQian:0.10,guoJin:0.05}, shengWang:3,  note:'运河襟喉' },
        { id:'j_jinling', name:'金陵',  region:'江南', tier:1, defense:80,   tribute:{jinQian:0.12,guoJin:0.06}, shengWang:4,  note:'六朝故都' },
        { id:'j_suzhou',  name:'苏州',  region:'江南', tier:1, defense:100,  tribute:{jinQian:0.15,guoJin:0.07}, shengWang:5,  note:'人间天堂' },
        { id:'j_hangzhou',name:'杭州',  region:'江南', tier:2, defense:200,  tribute:{jinQian:0.25,guoJin:0.12}, shengWang:8,  note:'钱塘形胜' },
        { id:'j_yuezhou', name:'越州',  region:'江南', tier:2, defense:240,  tribute:{jinQian:0.30,guoJin:0.15}, shengWang:10, note:'会稽山阴' },
        { id:'j_jiankang',name:'建康',  region:'江南', tier:2, defense:280,  tribute:{jinQian:0.35,guoJin:0.18}, shengWang:12, note:'江左根柢' },
        { id:'j_jiangling',name:'江陵', region:'江南', tier:3, defense:500,  tribute:{jinQian:0.50,guoJin:0.30}, shengWang:15, note:'荆楚重镇' },
        { id:'j_yuzhang', name:'豫章',  region:'江南', tier:3, defense:600,  tribute:{jinQian:0.60,guoJin:0.35}, shengWang:18, note:'洪都新府' },
        { id:'j_changsha',name:'长沙',  region:'江南', tier:3, defense:700,  tribute:{jinQian:0.70,guoJin:0.40}, shengWang:21, note:'湘江之滨' },
        { id:'j_chengdu', name:'成都',  region:'江南', tier:4, defense:1000, tribute:{jinQian:0.90,guoJin:0.60}, shengWang:25, note:'天府之国' },
        { id:'j_jiannan', name:'剑南',  region:'江南', tier:4, defense:1300, tribute:{jinQian:1.10,guoJin:0.70}, shengWang:30, note:'剑门雄关' },
        { id:'j_lingnan', name:'岭南',  region:'江南', tier:4, defense:1600, tribute:{jinQian:1.40,guoJin:0.90}, shengWang:35, note:'五岭之南' }
      ]
    }
  },

  /* ---------- M3 科举 ---------- */
  KEJU: {
    COST_JIN: 320,        /* 开科一次耗金钱（12-08 按66h周入6336，×0.8 让一周能多办点事） */
    CANDIDATES: 3,        /* 榜下人数，钦点其一 */
    ATTR_MIN: 30,         /* 三维随机下限 */
    ATTR_MAX: 90,         /* 三维随机上限 */
    SURNAMES: [
      '张', '王', '李', '赵', '刘', '陈', '杨', '黄', '周', '徐',
      '孙', '马', '朱', '胡', '郭', '何', '高', '林', '罗', '郑',
      '梁', '谢', '宋', '唐', '许', '韩', '冯', '邓', '曹', '彭'
    ],
    GIVEN: [
      '元敬', '文正', '廷玉', '士奇', '伯温', '廷敬', '尔泰', '国藩', '鸿章', '宗棠',
      '居正', '时行', '维岳', '应熊', '之焕', '崇焕', '可法', '成功', '廷麟', '大猷',
      '继光', '守仁', '汝愚', '汝霖', '承恩', '宏图', '秉忠', '世昌', '清和', '慎行'
    ]
  },

  /* ---------- M3 名臣 ---------- */
  MINISTER: {
    FIELD_SLOTS: 3,          /* 同时上阵上限 */
    WAR_PER_POINT: 2,        /* 11-19 战力口径重标定：用兵每点 +2（原 +10，守备不动避免军费连锁膨胀） */
    GOV_PER_POINT: 0.003,    /* 上阵名臣每点理政 +0.3% 贡赋 */
    LIT_PER_SHENGWANG: 20,   /* 文采每 20 点，入朝一次性声望 +1 */
    TOUR_LIMIT: 8,           /* 11-19 消耗回路：每名臣上阵可出征 8 次 */
    WEAR_PER_SORTIE: 10,     /* 每次出征：用兵 −10、理政 −10（文采一次性不消耗） */
    /* 12-06 M7 殒身：强攻(wearMult1.5)累积磨损至用兵(war)归零 → 殒身（不退钱、进忠烈祠）。
       致仕（任期耗尽）= 体面归乡退五成，两者分开。皇子出身殒身者不归宗、储君资格消失。 */
    FALL: {
      ENABLED: true,
      DEATH_WEAR_CAP_NOTE: '死节减半已限3次（见TRUST），故殒身不会因减半而永不发生',
      LEGACY_RATIO: 0.5,     /* 属性传承：殒身皇子的三维折半传给下一位皇子/家族声望 */
      EPITAPHS: {            /* 悼词按信阶（只读，不给数值） */
        watch: '尽力矣。',
        ally:  '为先登，不避矢石。',
        death: '臣在，无妨。'
      },
      REVIVE_RATIO: 0.5,     /* 还魂丹复起：属性折半保留（防刷） */
      REVIVE_ONCE: true      /* 每人只可复活一次：复起后再殒身不再入祠可复活标记 */
    },
    /* 12-06 M6 信三阶：上阵名臣随专注积累信值；死节磨损减半（有上限防刷）；归心/死节可攻坚坚城 */
    TRUST: {
      ENABLED: true,
      MAX: 100,
      TIERS: [ { id:'watch', name:'观望', min:0 }, { id:'ally', name:'归心', min:40 }, { id:'death', name:'死节', min:80 } ],
      PER_FOCUS_MIN: 0.15,   /* 上阵名臣每专注分钟 +0.15 信（一场2h=+18） */
      DAILY_CAP: 30,         /* 每人每日信值涨幅上限，防刷 */
      DEATH_WEAR_MULT: 0.5,  /* 死节出征磨损减半 */
      DEATH_WEAR_CAP: 3,     /* 死节免磨损最多享3次出征，防无限刷 */
      HARD_MIN_TIER: 'ally', /* 坚城攻坚须≥1名归心/死节上阵 */
      /* 语气按信阶变：你养出来的人，关键时刻站你这边 */
      GREET: {
        watch: ['陛下……臣尽力。', '臣才疏，唯尽职而已。', '不积跬步，无以至千里。臣愿从这一步起。'],
        ally:  ['臣愿为陛下先登。', '陛下的事，便是臣的事。', '苟利国家生死以，岂因祸福避趋之。'],
        death: ['臣在，无妨。', '此城未下，臣不退。', '黄沙百战穿金甲，不破楼兰终不还。']
      }
    },
    RETIRE: {                /* 致仕遣散：按三维合计返还，给多余大臣一个去处 */
      JIN_PER_POINT: 1.2,    /* 每点三维 → 金钱 */
      SW_PER_POINT: 0.15     /* 每点三维 → 声望 */
    },
    /* 出身差异：科举名臣长于治世（理政 +20），皇子名臣长于统兵（用兵 +20、
       文采 +10）。直接落进入朝三维，上阵加成自然分化，旧档不受影响。 */
    ORIGIN_BONUS: {
      exam:   { label: '科举', desc: '治世长才', gov: 20 },
      prince: { label: '宗室', desc: '龙子统兵', war: 20, lit: 10 }
    },
    /* 11-29 当日国势：不同局势需要不同的人，让三席有取舍。
       war/gov 是对该维度的乘数（贡献有效值 = 基础 × 乘数），lit 不参与（一次性入朝已换声望）。
       太平重理政（收贡赋）、边患/潜邸重用兵（打仗）、灾异/忧色三 dims 均衡偏安抚。
       只作用有效值计算与展示，不改存档基础三维；缺国势数据用 calm。 */
    DAY_MODIFIER: {
      ENABLED: true,
      BY_LEVEL: {
        calm:    { war:1.0, gov:1.2, note:'海晏河清 · 重理政生息' },
        talk:    { war:1.0, gov:1.1, note:'朝臣议论 · 政声要紧' },
        omen:    { war:1.1, gov:1.0, note:'灾异 · 守备与赈济并重' },
        border:  { war:1.4, gov:0.9, note:'边患告急 · 重用兵' },
        mourn:   { war:1.1, gov:1.1, note:'六宫忧色 · 内外皆需人' },
        refuge:  { war:1.5, gov:0.8, note:'潜邸国破 · 唯战是图' }
      }
    }
  },

  /* 12-08 臣子引诗池：攻城战果时名臣按信阶说话，约三成概率先引一句再接自己的话。
     与 POETRY（妃子）分开，臣子多用风骨/担当一类；都是公版、出处可核实。 */
  MINISTER_POETRY: [
    /* 风骨与担当 */
    '千磨万击还坚劲，任尔东西南北风。—— 郑燮《竹石》',
    '粉骨碎身浑不怕，要留清白在人间。—— 于谦《石灰吟》',
    '苟利国家生死以，岂因祸福避趋之。—— 林则徐《赴戍登程口占示家人》',
    '先天下之忧而忧，后天下之乐而乐。—— 范仲淹《岳阳楼记》',
    '天下兴亡，匹夫有责。—— 顾炎武《日知录》',
    '位卑未敢忘忧国。—— 陆游《病起书怀》',
    '人生自古谁无死，留取丹心照汗青。—— 文天祥《过零丁洋》',
    '路漫漫其修远兮，吾将上下而求索。—— 屈原《离骚》',
    '亦余心之所善兮，虽九死其犹未悔。—— 屈原《离骚》',
    '捐躯赴国难，视死忽如归。—— 曹植《白马篇》',
    '男儿到死心如铁。—— 辛弃疾《贺新郎》',
    /* 边塞与开疆（封狼居胥一路） */
    '元嘉草草，封狼居胥，赢得仓皇北顾。—— 辛弃疾《永遇乐·京口北固亭怀古》',
    '想当年，金戈铁马，气吞万里如虎。—— 辛弃疾《永遇乐·京口北固亭怀古》',
    '醉里挑灯看剑，梦回吹角连营。—— 辛弃疾《破阵子·为陈同甫赋壮词以寄之》',
    '了却君王天下事，赢得生前身后名。—— 辛弃疾《破阵子》',
    '会挽雕弓如满月，西北望，射天狼。—— 苏轼《江城子·密州出猎》',
    '壮志饥餐胡虏肉，笑谈渴饮匈奴血。—— 岳飞《满江红》',
    '三十功名尘与土，八千里路云和月。—— 岳飞《满江红》',
    '大漠孤烟直，长河落日圆。—— 王维《使至塞上》',
    '忽如一夜春风来，千树万树梨花开。—— 岑参《白雪歌送武判官归京》',
    '愿将腰下剑，直为斩楼兰。—— 李白《塞下曲》',
    '报君黄金台上意，提携玉龙为君死。—— 李贺《雁门太守行》',
    '男儿何不带吴钩，收取关山五十州。—— 李贺《南园》',
    '秦时明月汉时关，万里长征人未还。—— 王昌龄《出塞》',
    '但使龙城飞将在，不教胡马度阴山。—— 王昌龄《出塞》',
    '黄沙百战穿金甲，不破楼兰终不还。—— 王昌龄《从军行》',
    '醉卧沙场君莫笑，古来征战几人回。—— 王翰《凉州词》',
    '相看白刃血纷纷，死节从来岂顾勋。—— 高适《燕歌行》',
    '一身转战三千里，一剑曾当百万师。—— 王维《老将行》',
    '万里赴戎机，关山度若飞。—— 《木兰诗》',
    '将军百战死，壮士十年归。—— 《木兰诗》',
    '夜阑卧听风吹雨，铁马冰河入梦来。—— 陆游《十一月四日风雨大作》'
  ],
  MINISTER_POEM_CHANCE: 0.32,

  /* ---------- M4 选秀 ---------- */
  XUANXIU: {
    COST_JIN: 320,        /* 选秀一次耗金钱（12-08 ×0.8） */
    CANDIDATES: 3,        /* 待选秀女数，选其一入宫 */
    ATTR_MIN: 30,         /* 容貌 / 体质 / 才情下限 */
    ATTR_MAX: 120,        /* 三维随机上限（妃嫔属性上限提升至 120） */
    SURNAMES: [
      '苏', '沈', '顾', '陆', '柳', '温', '白', '叶', '秦', '江',
      '楚', '云', '林', '洛', '花', '谢', '阮', '梅', '萧', '凌'
    ],
    GIVEN: [
      '婉清', '静姝', '若兰', '锦瑟', '昭华', '令仪', '含章', '云舒', '玉宁', '思柔',
      '嫣然', '采薇', '文君', '妙音', '月华', '紫萱', '青萝', '素心', '无双', '轻语'
    ],
    /* 人设补充：年龄 / 籍贯 / 出身 / 特长（入宫时随机，旧档按 id 稳定补齐） */
    AGE_MIN: 16,
    AGE_MAX: 22,
    HOMETOWNS: ['江南', '洛阳', '长安', '蜀中', '岭南', '河东', '幽州', '扬州', '苏州', '杭州'],
    ORIGINS: ['书香门第', '将门之女', '商贾之家', '乐坊出身', '民间采选', '官宦之后'],
    TRAITS: ['善琴', '善棋', '善书', '善画', '善舞', '能诗', '通医', '精绣']
  },

  /* ---------- 珍宝阁：丹药 / 珍宝 ----------
     target: consort(妃嫔) | minister(臣子) | self(帝王)
     attr:   妃嫔 yan/ti/cai/dote/favor；臣子 war/gov/lit；帝王 ningShen/yuLue/mingDe/renXin */
  ITEMS: [
    { id:'yan_dan',  name:'驻颜丹',   tag:'丹', price:176, target:'consort',  attr:'yan',      amount:3,  desc:'妃嫔 容貌 +3（上限 120）' },
    { id:'ti_dan',   name:'固本丹',   tag:'丹', price:176, target:'consort',  attr:'ti',       amount:3,  desc:'妃嫔 体质 +3（上限 120）' },
    { id:'cai_dan',  name:'慧心丹',   tag:'丹', price:176, target:'consort',  attr:'cai',      amount:3,  desc:'妃嫔 才情 +3（上限 120）' },
    { id:'yuzan',    name:'羊脂玉簪', tag:'宝', price:288, target:'consort',  attr:'favor',    amount:10, desc:'妃嫔 喜爱 +10（上限随位分）' },
    { id:'yezhu',    name:'夜明珠',   tag:'宝', price:384, target:'consort',  attr:'dote',     amount:12, desc:'妃嫔 宠爱 +12（上限随位分）' },
    { id:'ning_dan', name:'凝神丹',   tag:'御', price:480, target:'self',     attr:'ningShen', amount:1,  desc:'帝王 凝神 +1（后天上限 20）' },
    { id:'yu_dan',   name:'御略丹',   tag:'御', price:480, target:'self',     attr:'yuLue',    amount:1,  desc:'帝王 御略 +1（后天上限 20）' },
    { id:'ming_dan', name:'明德丹',   tag:'御', price:480, target:'self',     attr:'mingDe',   amount:1,  desc:'帝王 明德 +1（后天上限 20）' },
    { id:'ren_dan',  name:'仁心丹',   tag:'御', price:480, target:'self',     attr:'renXin',   amount:1,  desc:'帝王 仁心 +1（后天上限 20）' },
    { id:'war_dan',  name:'兵略丹',   tag:'臣', price:256, target:'minister', attr:'war',      amount:3,  desc:'臣子 用兵 +3（上限 120）' },
    { id:'gov_dan',  name:'治国丹',   tag:'臣', price:256, target:'minister', attr:'gov',      amount:3,  desc:'臣子 理政 +3（上限 120）' },
    { id:'lit_dan',  name:'文华丹',   tag:'臣', price:256, target:'minister', attr:'lit',      amount:3,  desc:'臣子 文采 +3（上限 120）' }
  ],
  /* 12-06 M7 还魂丹：特殊物品，不占珍宝阁12格（那是加属性丹药的地图），单独一块渲染。
     只对忠烈祠殒身名臣用，走 treasury.revive()，不走 apply()。 */
  SPECIAL: [
    { id:'huansheng_dan', name:'还魂丹', price:960, target:'hall',
      desc:'令忠烈祠一位殒身名臣复起回朝（属性折半保留，每人只可复活一次）' }
  ],

  /* ---------- 学习目标（把游戏绑回专注） ---------- */
  STUDY: {
    /* 11-21 校准：恢复原设计「工作日10h×5 + 周末8h×2 = 66h/周」。
       此前 120 分过低导致每天10分钟就锁死安定度永不亡国；一度统一设8h，
       11-21 再校准：工作日10h(600)、周末8h(480)，都算达标，超1.5倍算超额。 */
    DAILY_TARGET_MIN: 600,   /* 工作日专注目标（分钟）：10h */
    WEEKEND_TARGET_MIN: 480, /* 周末专注目标（分钟）：8h */
    TARGET_MIN: 30,
    TARGET_MAX: 900,        /* 11-19：原 600 顶死用户 10h=600 分 */
    PENALTY_MULT: 2,         /* 兼容旧值；分档改用 PENALTY_TIERS */
    /* 消费倍率按今日打卡得分分档：<50% ×2 / 50–99% ×1.5 / 100% ×1（无目标 ×1） */
    PENALTY_TIERS: [
      { max: 50,  mult: 2 },
      { max: 100, mult: 1.5 },
      { max: 101, mult: 1 }
    ],
    BREAK_EVERY: 2           /* 每完成 N 个番茄，提醒起身休息 */
  },

  /* ---------- 休息嵌入奏折：微休息工具箱 ----------
     科学依据：定向注意力是有限资源（COR），恢复发生在「注意力切换」而非「休息够长」。
     被动休息（刷信息流）仍消耗定向注意力 = 换一种方式疲劳；主动微休息让默认模式网络上线。
     设计约束：短、有终点、不产出、能一键续回同一折 —— 避免「大片休息后回不来」。 */
  REST: {
    /* 每种方法有自己的节奏阶段与视觉母题——不是七种文案共用一个呼吸环。
       visual 决定舞台长相；phases 决定中央提示词怎么走；cycle 为阶段循环秒数。
       phases[].desc 是可选的动作提示（眼保健操闭眼时靠它记住手法）。 */
    METHODS: [
      { id:'breath',  name:'节拍呼吸', desc:'吸4·停2·呼6', beats:'吸 4 · 停 2 · 呼 6',
        visual:'ring', cycle:12,
        phases:[{name:'吸 气',dur:4},{name:'屏 息',dur:2},{name:'呼 气',dur:6}] },
      { id:'eyes',    name:'远眺',     desc:'20-20-20 · 闭眼养神', beats:'看 6 米外 · 闭眼 · 连眨十次',
        visual:'horizon', cycle:24,
        /* 11-26 护眼强化：三节而不是一节 —— 远眺松焦距，闭眼让睫状肌彻底放松，
           连眨补足泪膜（盯屏幕时眨眼频率会掉一半，是眼干的主因）。
           闭眼那一节会把画面压暗，让你真的可以闭上眼。 */
        phases:[
          {name:'望向远处', dur:12, desc:'看 6 米外 · 松开睫状肌'},
          {name:'闭眼养神', dur:6,  desc:'轻轻合眼 · 什么都不看'},
          {name:'连眨十次', dur:6,  desc:'每次轻闭再睁 · 眨满十次'}
        ] },
      { id:'gong',    name:'眼保健操', desc:'五节 · 闭眼按揉', beats:'按揉攒竹 · 挤按睛明 · 按揉四白 · 轮刮眼眶 · 揉天应',
        visual:'gong', cycle:160,
        /* 11-26 眼保健操：五节，每节 4 个八拍（每拍 1 秒）= 32 秒，合计 160 秒
           ≈ 2 分 40 秒，正好落在 3 分钟短歇里（余 20 秒收尾）。
           与「远眺」并存不合并：远眺松焦距（睁眼看远处），眼保健操按穴位+闭眼离屏。 */
        phases:[
          {name:'按揉攒竹穴', dur:32, desc:'眉头内侧凹陷处 · 拇指按揉'},
          {name:'挤按睛明穴', dur:32, desc:'鼻根两侧 · 食指按住向内挤'},
          {name:'按揉四白穴', dur:32, desc:'颧骨下方凹陷 · 中指按揉'},
          {name:'轮刮眼眶',   dur:32, desc:'拇指按太阳穴 · 食指刮上下眼眶'},
          {name:'揉天应穴',   dur:32, desc:'发际正中下方 · 双手拇指按揉'}
        ] },
      { id:'wake',    name:'醒神',     desc:'困了就用 · 仰头按风池快呼吸', beats:'站起 · 仰头 · 按风池 · 快眨眼 · 快呼吸',
        visual:'figure', cycle:50,
        /* 12-01 提神：体位切换 + 后颈风池 + 快眨眼 + 快呼吸（与「节拍呼吸」的慢吸慢呼区分）。
           复用舒展的人形舞台，姿态由阶段名驱动。 */
        phases:[
          {name:'站 起',  dur:5,  desc:'起身 · 双脚踏实'},
          {name:'仰 头',  dur:8,  desc:'下巴微收 · 慢慢仰头'},
          {name:'按风池', dur:15, desc:'拇指按后颈风池穴 · 揉'},
          {name:'快眨眼', dur:10, desc:'快速眨眼 20 次 · 唤醒泪膜'},
          {name:'快呼吸', dur:12, desc:'快吸快呼 3 次 · 不同于慢呼吸'}
        ] },
      { id:'stretch', name:'舒展',     desc:'颈肩手 · 起身活动', beats:'站起 · 伸展 · 转肩 · 转颈 · 松腕 · 归位',
        visual:'figure', cycle:32,
        /* 11-26 护眼+久坐强化：加「转颈」（眼动与颈姿联动，颈僵则眼压高）与
           「松手腕」（长时间握鼠标的必经关）。「归位」直接收在"眼睛看向远处"上。 */
        phases:[
          {name:'站 起',   dur:4, desc:'起身 · 双脚踏实'},
          {name:'伸 展',   dur:6, desc:'双臂上举 · 拉长背脊'},
          {name:'转 肩',   dur:6, desc:'肩胛向后画圈 · 慢慢来'},
          {name:'转 颈',   dur:6, desc:'低头 · 抬头 · 左右各半'},
          {name:'松 手 腕', dur:5, desc:'十指交扣 · 掌心向外转'},
          {name:'归 位',   dur:5, desc:'坐正 · 眼睛看向远处'}
        ] },
      { id:'listen',  name:'正念听',   desc:'听三种声音', beats:'辨最响 · 找最轻 · 听全景',
        visual:'waves', cycle:30,
        phases:[{name:'听最响的',dur:10},{name:'找最轻的',dur:10},{name:'听全景',dur:10}] },
      { id:'write',   name:'随手写',   desc:'清空工作记忆', beats:'不评判 · 不停笔 · 写完即止',
        visual:'page', cycle:20,
        phases:[{name:'随便写',dur:20}] }
    ],
    SHORT_MIN: 3,       /* 默认短休息：3 分钟，浅脱离、回落浅 */
    LONG_MIN: 15,       /* 长休息只作可选，不主动推给用户 */
    LONG_EVERY: 6,      /* 每 6 场才提示一次「可长歇」，避免大片休息 */
    /* 11-29 爱好谱：用户选 2-3 个真爱好，每次真休息记一笔、攒闲情值。
       闲情非消耗品、不换资源，只解锁闲适内容——休息不为功利，但会被记住。 */
    HOBBIES: {
      MAX: 3,
      OPTIONS: [
        { id:'read',    name:'读书',   method:'listen', desc:'歇时翻两页书' },
        { id:'zither',  name:'抚琴',   method:'listen', desc:'听一段，指随弦动' },
        { id:'copy',    name:'临帖',   method:'write',   desc:'写几笔，不求好' },
        { id:'tea',     name:'品茶',   method:'breath',  desc:'一盏茶，慢慢喝' },
        { id:'walk',    name:'散步',   method:'stretch', desc:'站起来，走几步' },
        { id:'gaze',    name:'望窗',   method:'eyes',    desc:'看远处，什么也不想' }
      ],
      MIN_MINUTES: 2.5,        /* 歇满这么久才算一次真休息（同休/闲情共用） */
      LEISURE_PER_REST: 1,     /* 每次用已选爱好的休息方法歇满，闲情 +1 */
      LEISURE_DAILY_CAP: 4     /* 每日闲情封顶，堵狂歇刷分 */
    },
    /* 11-29 妃子同休：休息层带陪伴妃子时的一句台词，按休息方法取。
       只写她同休的姿态，不给好感/宠爱/资源——休息不是又一轮刷奖励。 */
    COMPANION_REST_LINES: {
      breath: '她在你身侧也慢慢合上眼，呼吸放得和你一样长。',
      eyes:   '她没有说话，只把目光也投向窗外那处远山。',
      gong:   '她照着你的手势按了按眉心，忍着没笑出声。',
      stretch:'她随你起身，把袖口理了理，跟着转了转肩。',
      listen: '她侧耳听了听，先把你案头的笔搁正。',
      write:  '她取了张纸，在你旁边写自己的，互不看。'
    }
  },

  /* ---------- 选秀抽卡：单抽 / 十连 ---------- */
  GACHA: {
    PULL_COST: 320,        /* 单抽价格（12-08 ×0.8，十连 9 折＝2880） */
    TEN_DISCOUNT: 0.9,     /* 十连 = 单抽 ×10 ×0.9（9 折） */
    P_RARE: 0.06,          /* 绝色概率（取稀世立绘，三维 90–120） */
    P_UNCOMMON: 0.28,      /* 稀有概率 */
    UNCOMMON_MIN: 70, UNCOMMON_MAX: 120,   /* 稀有三维区间 */
    COMMON_MIN: 30,  COMMON_MAX: 90        /* 普通三维区间 */
  },

  /* ---------- 稀世选秀（assets/images 下每个文件夹 = 一位稀有妃子） ---------- */
  RARE: {
    COST_JIN: 960,          /* 迎一位稀有妃子入宫（12-08 ×0.8） */
    ATTR_MIN: 90,            /* 三维下限（远高于普通秀女） */
    ATTR_MAX: 120,
    FAVOR_MIN: 25,           /* 初始喜爱度更高 */
    FAVOR_MAX: 45
  },

  /* ---------- M4 后宫（不限席位，无需扩宫） ---------- */
  HAREM: {
    SUMMON_COST_QIN: 60,     /* 每次召幸耗勤政值（受位份减免）；12-08 按 66h/周(周产3168)重标，原20太低 */
    CONCEPTION_CAP: 0.35,    /* 受孕率上限（原 0.65，再度下调，降低整体受孕） */
    /* 12-08 四维上限提到 29 后统一缩放：0.17%×29 ≈ +4.9%，与旧版满级10×0.5%=+5% 持平。
       原 0.5%/级在满级时给 +14.5%，会把受孕率顶到 35% 上限而失去区分度。 */
    RENXIN_PER_LEVEL: 0.0017,
    TI_BASE: 0.30,           /* 体质系数：体质百分比 × 此值为基础受孕率（原 0.75） */
    /* 孕期 10 小时（原 30 分钟）。分早/中/晚三段，探视可影响皇子先天。
       同时把「动辄有孕」的节奏降下来：10h 内不会重复受孕，体感更稳。 */
    PREGNANCY_MIN: 600,
    VISIT_COST_QIN: 25,      /* 探视一次耗勤政值（12-08 66h口径重标，原8） */
    VISIT_MAX: 6,            /* 单次妊娠最多探视 6 次 */
    VISIT_ATTR_BONUS: 3,     /* 每次探视，皇子对应属性 +3（分三段各引导一个维度） */
  },

  /* ---------- 位份（册封） ---------- */
  /* 妃嫔位份由低到高；册封耗金钱+声望，每晋一级：
     ① 召幸耗勤政 -SUMMON_CUT（不低于 SUMMON_MIN）；② 宠爱度 +DOTE_GAIN。 */
  RANK: {
    TITLES: ['才人', '美人', '婕妤', '嫔', '妃', '贵妃'],
    /* 宠爱上限：第 i 级位分下宠爱能练到的最高值，逐级递增且增幅加大。
       才人 100 → 美人 150 → 婕妤 210 → 嫔 280 → 妃 360 → 贵妃 450。
       晋封条件＝宠爱练到「当前位分上限 × PROMOTE_RATIO」，不再看喜爱。 */
    DOTE_CAP: [100, 150, 210, 280, 360, 450],
    /* 喜爱上限：第 i 级位分下喜爱能练到的最高值 ＝ 宠爱上限 × 1.5。
       她比陛下更动心，所以喜爱练得比宠爱更高；仍不作晋封条件。 */
    FAVOR_CAP: [150, 225, 315, 420, 540, 675],
    /* 晋封门槛：需宠爱练到「当前位分宠爱上限 × 该比例」。
       1.0 = 必须练满；0.9 = 练到九成即可晋封（更合理，避免高位极限苦练）。 */
    PROMOTE_RATIO: 0.9,
    /* 晋封耗费：培养到上限本身已付出大量时间/资源，故单次金钱调低 */
    COST_JIN: 80,
    COST_JIN_STEP: 60,
    COST_SW: 6,
    COST_SW_STEP: 4,
    SUMMON_CUT: 6,           /* 位份每级减免（随基础60同比上调，原2） */
    SUMMON_MIN: 24,          /* 召幸勤政下限（随基础60同比上调，原8，守"高位更省"关系） */
    DOTE_GAIN: 6
  },

  /* ---------- 皇后：始终陪伴的固定妃嫔 ----------
     开局即在宫、不进选秀池；位份显示固定为「皇后」，不受册封上限约束。
     装扮目录名由 assets/images/皇后/ 下的文件夹决定，游戏里不写死套装表。 */
  QUEEN: {
    ID: 'queen',
    NAME: '皇后',
    TITLE: '皇后',
    PERSONALITY: 'duan',
    TRAIT: '通诗书',
    AGE: 22,
    HOMETOWN: '江南',
    ORIGIN: '名门嫡女',
    /* 12-02 用户确认给皇后加天赋：镜灵（宠爱上限 +10）——持续型，改一行对所有档生效；
       正宫宠爱上限更高合身份，sign「镜里比人多一重影」有意象又不点破。 */
    BLOOD: 'jing',
    VEIL: false,
    ATTR: { yan: 78, ti: 72, cai: 76 },
    FAVOR: 40,
    DOTE: 20,
    /* 自动换装关键词：剧情标了 outfit 时按关键词选一套，用户手动更衣后停止自动 */
    OUTFIT_HINT: { sleep: ['睡', '寝'], court: ['朝', '礼'], daily: ['常', '便'] },
    /* 12-02 装扮文件夹由 01/02/…/usual/swim 改为中文雅名。
       老存档里存的是旧名，这里做一次别名映射，避免改名后玩家的装扮被重置。 */
    LEGACY_NAMES: {
      '01':'常服', '02':'夜宴', '03':'绛裙', '04':'樱宴', '05':'案前', '06':'华服',
      '08':'侍疾', '09':'浴罢', '10':'朝服', '11':'慵起', 'swim':'海隅', 'usual':'寝衣'
    },
    GREETINGS: [
      '陛下回来了。案上的茶还温着，臣妾刚换过。',
      '今日的折子多吗？臣妾把灯芯剪短些，光就柔了。',
      '臣妾在这儿等了许久，倒也不觉得闷——书翻了两页，茶温了两回。',
      '夜深了。陛下若还批折子，臣妾就陪着，不说话也无妨。'
    ],
    DOING: '她正把案上的册子理齐，见陛下进来，只抬了抬眼'
  },

  /* ---------- M4 后宫：性格 / 喜爱度 / 昭幸对话 ---------- */
  /* 妃嫔的「性格」决定说话口吻，「喜爱度」(0–100) 决定亲密层级。
     对话模板按 性格key × 层级(low<33 / mid 33–65 / high≥66) 组织；
     每次昭幸随机抽一句，并随喜爱度提升而更亲昵。 */
  /* 性格：name 显示名；coef 好感上涨快慢（清冷慢、活泼快）；
     desc 人设描述，昭幸大屏与名册卡片展示。 */
  PERSONALITIES: [
    { key: 'wen',  name: '温婉', coef: 1.00, desc: '性情温婉，进退有度，最是体贴入微' },
    { key: 'huo',  name: '活泼', coef: 1.18, desc: '天真烂漫，灵动跳脱，最怕拘束' },
    { key: 'qing', name: '清冷', coef: 0.78, desc: '外冷内热，寡言少语，情深不外露' },
    { key: 'mei',  name: '妩媚', coef: 1.12, desc: '妩媚多情，善解人意，极尽温柔' },
    { key: 'duan', name: '端庄', coef: 0.95, desc: '端方持重，识大体，可为六宫表率' },
    { key: 'jue',  name: '倔强', coef: 0.85, desc: '性情倔强，嘴硬心软，吃软不吃硬' },
    { key: 'min',  name: '机敏', coef: 1.06, desc: '聪慧机敏，能言善道，最解君心' },
    { key: 'chou', name: '多愁', coef: 1.00, desc: '心思细腻，多愁善感，最盼君顾' }
  ],
  /* 喜爱度：妃嫔对陛下的心意（妃→帝）。入宫时随机，召幸可升；
     coef 决定该性格好感上涨快慢。 */
  FAVOR: {
    INIT_MIN: 8,      /* 入宫初始喜爱度下限（随机） */
    INIT_MAX: 30,     /* 入宫初始喜爱度上限（随机） */
    INIT: 18,         /* 兜底初始值（兼容旧档不含 INIT_MIN 时） */
    PER_SUMMON: 7,    /* 每次昭幸基础提升（再乘性格 coef） */
    MAX: 100
  },
  /* 宠爱度：陛下对妃嫔的宠爱（帝→妃）。入宫为 0，召幸 / 赏赐可升。
     与「喜爱度」互为表里：喜爱是她的心，宠爱是君的恩。 */
  DOTE: {
    INIT: 0,          /* 入宫初始宠爱度 */
    PER_SUMMON: 5,    /* 每次昭幸提升 */
    MAX: 100
  },
  /* 对话模板：性格key × 层级(low<33 / mid 33–65 / high≥66)，每档 5 句。
     每次昭幸随机抽一句，随喜爱度提升更亲昵。 */
  HAREM_DIALOGUE: {
    wen: {
      low:  ['（低眉）陛下万安……妾身给您添茶。',
             '臣妾愚钝，怕伺候不周，还望陛下恕罪。',
             '（怯怯抬眼）陛下今儿怎么得空来瞧臣妾？',
             '（绞着帕子）陛下若累了，妾身给您松松肩可好？',
             '（小声）外头风凉，陛下莫要着了寒。'],
      mid:  ['陛下坐，臣妾给您揉揉肩可好？',
             '今日风好，臣妾陪陛下说说话罢。',
             '（浅笑）陛下在，这殿里便暖了。',
             '（斟茶）臣妾新沏的梅子茶，陛下尝尝可合意？',
             '（依偎半步）陛下一来，臣妾心便安了。'],
      high: ['（依偎过来）陛下……臣妾盼您许久了。',
             '不管朝中多烦，回来有臣妾陪着，可好？',
             '（柔声）妾身这辈子，只愿常伴陛下左右。',
             '（替您理衣襟）陛下且歇着，天大的事有臣妾陪着。',
             '（枕肩）有陛下在，臣妾什么都不怕了。']
    },
    huo: {
      low:  ['陛下你来啦！今日可闷坏我了。',
             '（托腮）妾身新学了支舞，要不要看？',
             '陛下猜猜，臣妾今日又闯什么小祸了？',
             '（晃脚）这宫里静悄悄的，就陛下最懂逗臣妾开心。',
             '陛下快瞧，臣妾养的雀儿又肯叫了！'],
      mid:  ['嘻，陛下肯来，臣妾便不闹了。',
             '（蹦跳）走，陪臣妾去园子里扑蝶！',
             '陛下偏心，前儿怎不去臣妾那儿？',
             '（献宝）臣妾摘了枝海棠，特留着给陛下戴！',
             '（眨眼）陛下今儿气色好，定是惦记臣妾咯？'],
      high: ['（扑进怀里）陛下再不来，臣妾要哭给你看啦。',
             '整个后宫，臣妾只稀罕您一人。',
             '（眨眼）今儿谁也不见，陛下是我的！',
             '（搂颈）陛下答应臣妾，日日都来可好？',
             '（笑闹）有陛下宠着，臣妾什么都不缺啦！']
    },
    qing: {
      low:  ['（微微一福）陛下安。',
             '臣妾粗笨，不敢妄言，听陛下吩咐便是。',
             '（垂眸）夜凉，陛下添件衣裳罢。',
             '（轻拨炉火）陛下手凉，臣妾给您暖暖。',
             '（淡淡）陛下忙，不必常来臣妾这儿。'],
      mid:  ['（抬眼）陛下今夜倒有闲心。',
             '案上茶新沏了，陛下尝尝。',
             '（极淡一笑）您来，臣妾便安心些。',
             '（推过书）臣妾抄了卷经，陛下闲时不妨看看。',
             '（低声）外头人都说臣妾冷，唯有陛下不这般想。'],
      high: ['（破例近前）……您来了。',
             '旁人面前臣妾冷，可在您跟前，不必。',
             '（低声）这清冷殿，因您才像家。',
             '（指尖轻触您袖）您肯来，臣妾便不觉得冷了。',
             '（终于笑）陛下，别嫌臣妾话少……心是热的。']
    },
    mei: {
      low:  ['（眼波一转）陛下~ 可算想起妾身了？',
             '臣妾这身衣裳，可是专为陛下穿的。',
             '（轻挽发）陛下瞧，妾身可还入眼？',
             '（近前半步）陛下今儿身上，是龙涎香罢？好闻。',
             '（娇啧）陛下总逗妾身，也不知哪句是真。'],
      mid:  ['（贴近）陛下今夜别走，可好？',
             '满宫春色，妾身只属于陛下一人。',
             '（娇笑）您再不疼臣妾，臣妾可要怨了。',
             '（喂盏）陛下尝尝，这酒妾身温了一晌。',
             '（贴耳）旁人再好，也不及陛下待妾身的万分之一。'],
      high: ['（偎坐膝上）陛下……妾身心里，全是你。',
             '（耳语）这后宫，臣妾只愿与陛下夜夜笙歌。',
             '（媚眼如丝）您说，妾身可会侍奉？',
             '（轻喘）陛下这般宠着，妾身可要恃宠而骄了。',
             '（勾指）这辈子，妾身只做陛下的解语花。']
    },
    duan: {
      low:  ['（正色一礼）陛下圣安。',
             '臣妾份内之事，不敢疏怠。',
             '（肃然）但凭陛下安排，妾身无二话。',
             '（垂袖）六宫事宜，臣妾自会料理妥当。',
             '（微颔）陛下龙体要紧，早些歇着罢。'],
      mid:  ['（含笑颔首）陛下肯临，妾身之幸。',
             '六宫之事，臣妾自当尽心，不劳陛下挂心。',
             '（温言）陛下操劳国事，也该顾着身子。',
             '（奉盏）臣妾备了参汤，陛下补补元气。',
             '（轻声）有臣妾在，后宫断不会让陛下烦心。'],
      high: ['（难得展颜）有陛下在，这宫才稳当。',
             '臣妾愿为陛下守好这方天地。',
             '（轻声）您信得过臣妾，臣妾便知足了。',
             '（执手）陛下放心，妾身会替您照拂六宫周全。',
             '（柔笑）得陛下一句信赖，臣妾便无憾了。']
    },
    jue: {
      low:  ['（侧过脸）……陛下请坐。',
             '臣妾性子拗，陛下莫怪。',
             '（抿唇）您来便来，臣妾又拦不得。',
             '（别开眼）臣妾才没盼着陛下来呢。',
             '（哼一声）陛下今儿倒有空，稀客。'],
      mid:  ['（别过脸却偷看）谁、谁想你了。',
             '陛下莫哄臣妾，臣妾不吃那套。',
             '（哼）旁人献殷勤，臣妾偏不。',
             '（扭头）臣妾又不求陛下待见……',
             '（小声）您要来，早些说便好，臣妾也好备茶。'],
      high: ['（红耳根）……既来了，便多待会儿。',
             '（小声）臣妾倔，可对陛下，最软。',
             '（终于笑）你呀，偏拿臣妾没办法。',
             '（拽袖）陛下莫走……就一会儿。',
             '（埋首）臣妾嘴硬，可心是向着陛下的。']
    },
    min: {
      low:  ['（盈盈一笑）陛下今儿气色甚好。',
             '臣妾前儿读了本闲书，讲给您听？',
             '（狡黠）陛下猜，臣妾今日藏了什么谜？',
             '（眨眼）陛下眉间有喜，可是朝中得了捷报？',
             '（福身）陛下且坐，臣妾给您说段趣闻解乏。'],
      mid:  ['（抿嘴笑）陛下心思，臣妾猜得着八九分。',
             '（低声）朝中那桩事，臣妾倒有个拙见。',
             '（眨眼）您来寻臣妾，准是闷了想说嘴。',
             '（献茶）陛下且宽衣，臣妾给您揉揉额角。',
             '（俏皮）旁人眼里陛下威严，臣妾眼里陛下最是念旧。'],
      high: ['（倚案而笑）满宫只咱们俩说得上话，可好？',
             '陛下的事，臣妾都替您记着呢。',
             '（俏皮）这世上，臣妾只肯陪您斗嘴。',
             '（低语）陛下心事，臣妾一个不落都收着。',
             '（笑）有臣妾在，陛下再不必独自烦忧。']
    },
    chou: {
      low:  ['（轻叹）陛下安……妾身没事。',
             '（垂泪意）这宫深，臣妾怕您忘了来。',
             '（强笑）陛下忙，不碍的。',
             '（拢衣）夜长了，臣妾总睡不着，怕陛下不来。',
             '（低首）陛下莫怪妾身多心……'],
      mid:  ['（偎近）您来了，臣妾心便定了。',
             '（拭泪）方才还愁您不来呢。',
             '（柔声）陛下在，这秋便不凉了。',
             '（握帕）臣妾知陛下累，不敢多扰，只盼瞧一眼。',
             '（浅笑）您肯来，臣妾便一宿都欢喜。'],
      high: ['（落泪而笑）妾身这辈子，最怕您不来。',
             '（紧握衣袖）陛下莫丢下臣妾一人。',
             '（低泣）您肯常来，臣妾便什么都不怕了。',
             '（依偎）有陛下在，臣妾这多愁的病，就好了。',
             '（含泪笑）陛下莫嫌臣妾爱哭……是欢喜的。']
    }
  },

  /* ---------- 对话附加语料：让台词随「性格 + 喜爱 + 宠爱 + 才情 + 特长」组合 ---------- */
  /* 撩人短句：按性格，暧昧但不露骨 */
  FLIRT_DIALOGUE: {
    wen:  ['妾身只想离陛下近一些……', '这般看着您，臣妾心跳得厉害。', '陛下再坐会儿，妾身舍不得您走。',
           '（轻声）您的手好暖，臣妾不想松开。', '今夜烛火这样软，陛下也别急着走。',
           '妾身为您宽了外袍……陛下想到哪去了。',
           '（把茶盏推近）夜这样长，陛下再陪臣妾坐一会。',
           '臣妾把窗掩上了，风进不来，您也别想走。'],
    huo:  ['陛下别走嘛，臣妾还想缠着您。', '（凑近）臣妾今日，格外想您。', '您再笑一下，臣妾心都要化了。',
           '（拉袖）陪臣妾坐一会儿，就一会儿。', '臣妾新学了支舞，只跳给您一个人看。',
           '（眨眼）陛下脸红了，臣妾可什么都没做。',
           '（拽着袖角晃）陛下批完这些，就陪臣妾看月亮好不好。',
           '臣妾藏了个好东西，您猜是什么——才不告诉您。'],
    qing: ['（低声）今夜……臣妾不想一个人。', '您若留下，臣妾便不冷了。', '（别开眼）再看，臣妾要当真了。',
           '臣妾素来冷，可您一靠近，心就乱了。', '（伸手）别走，好不好。',
           '这清冷的殿，只有您在时才像春夜。',
           '（拨炉灰）火还旺着，陛下……也再坐一阵罢。',
           '臣妾话少，可您要走，臣妾第一个不肯。'],
    mei:  ['（贴耳）陛下，臣妾想您想得紧。', '这点香气，是专为陛下留的。', '您摸摸看，妾身心跳得多快。',
           '（解下一枚耳坠）陛下替我收着，就当收了我。', '臣妾的唇脂新调的，陛下不想尝尝？',
           '（低笑）今夜，臣妾可不许您早睡。',
           '（添香）这炉香臣妾调了半日，专为等您进来这一刻。',
           '陛下看臣妾一眼，臣妾这一整夜都是甜的。'],
    duan: ['（难得低声）陛下，臣妾也有私心。', '夜深了，陛下不如留下。', '（垂眸）妾身端庄，可对您……不想端庄。',
           '臣妾替您解了这朝服，可好。', '（指尖轻触）这样，也算失仪么。',
           '明日那些琐事臣妾替您挡着，今夜只管歇。',
           '（替你理好袖口）臣妾守礼，可守礼的人也会盼您多留。',
           '灯既点上了，臣妾便陪您到它灭。'],
    jue:  ['（红着脸）臣妾才不是想让您留下。', '（小声）……别走，好不好。', '您再逗臣妾，臣妾可要恼了……也不恼。',
           '（拽衣角）就这一次，臣妾不嘴硬了。', '您抱一下，臣妾就不闹了。',
           '（把脸埋进您肩）……讨厌，心跳都被您听见了。',
           '（别过脸）臣妾才没等您——茶是恰好温的。',
           '您若走了，臣妾这盏茶就白温了……才不在意。'],
    min:  ['陛下的心思，臣妾猜到了，可臣妾不说。', '（笑）您再问，臣妾就亲您一下。', '今夜的话题，臣妾想听您说点私房话。',
           '臣妾会看眼色，陛下现在……想要什么？', '（凑近）您耳朵红了，臣妾什么都没做呢。',
           '这宫里的规矩臣妾都懂，唯独您，臣妾想慢慢懂。',
           '（把棋罐推过来）陛下陪臣妾下一局，谁的思绪乱了谁认。',
           '臣妾把话都藏在这笑里了，陛下若懂，就别走。'],
    chou: ['（依偎）陛下别丢下臣妾一个人。', '臣妾一见到您，眼泪就不听话了。', '（含泪笑）您抱抱臣妾，好不好。',
           '臣妾怕黑，陛下留一盏灯，也留下您。', '（攥袖）您身上好暖，臣妾多待一会儿。',
           '若您今夜不来，臣妾怕是又要睡不着了。',
           '（雨打窗）臣妾数着檐滴等你，一滴是一声。',
           '您来的这一刻，臣妾眼里就下雨了——是欢喜的。']
  },

  /* 特长台词：结合妃子的「特长」属性 */
  TRAIT_DIALOGUE: {
    '善琴': ['妾身为陛下抚一曲，只弹给您一人听。', '琴声再美，也不及陛下看臣妾这一眼。', '（拨弦）陛下若懂，便知这是相思调。',
             '妾身的琴，只为您一人的心跳伴奏。', '（停弦）陛下听，这殿里安静得只剩我们。'],
    '善棋': ['这局棋臣妾输了，可臣妾想要个彩头。', '陛下步步紧逼，臣妾……甘愿认输。', '（落子）臣妾这一子，落在您心上可好？',
             '（靠过来）这局不算，臣妾想赢的是您。', '陛下若输了，今夜就归臣妾安排。'],
    '善书': ['妾身新写了一幅字，写的是陛下的名字。', '（提笔）臣妾想把今夜，写成一首词。', '这笔锋一转，都是臣妾藏不住的心思。',
             '（搁笔）写不下去了，满纸都是您。', '陛下教臣妾写字？手要握着才学得会。'],
    '善画': ['臣妾画了陛下的眉眼，画了整整一夜。', '（研墨）这幅画，缺一个陛下在身边。', '画中人再好，也不如眼前人。',
             '（回眸）画到眉眼，臣妾忽然想看看真的您。', '这幅画臣妾不题款，只留陛下的名字。'],
    '善舞': ['妾身为陛下舞一支，只舞给您看。', '（旋身）陛下可看清楚了，臣妾眼里只有您。', '这一舞尽了，臣妾想落在您怀里。',
             '（轻喘）陛下……这一支，臣妾只为您跳。', '舞罢臣妾有些晕，借陛下的肩靠一靠。'],
    '能诗': ['妾身作了一句诗，只敢念给陛下听。', '（低吟）诗里写的，全是臣妾不敢说的话。', '陛下若肯，臣妾愿夜夜为您吟诗。',
             '（轻声）下一句臣妾不敢念，怕您听出心意。', '陛下和臣妾一句，臣妾便当是情诗。'],
    '通医': ['臣妾替陛下把把脉……怎么跳得这样快。', '（搭腕）陛下这是思虑过重，还是想臣妾了？', '臣妾有一味药，专治陛下夜里睡不着。',
             '（指尖搭腕）陛下的脉，怎么越发乱了。', '臣妾这方子，要陛下亲自喂才有效。'],
    '精绣': ['妾身绣了个香囊，针脚里都是您。', '（递上）这对鸳鸯，臣妾故意绣得近了些。', '陛下收着，夜里闻着，就当臣妾在旁。',
             '（咬断线）绣到并蒂莲，臣妾脸都热了。', '这尺寸，是臣妾偷偷量的陛下。']
  },

  /* 才情台词：低 / 中 / 高 */
  CAI_DIALOGUE: {
    low:  ['臣妾愚钝，只会一心一意待陛下。', '妾身不懂诗书，可懂得怎么疼您。', '臣妾笨，唯有这颗心是真的。',
           '陛下别嫌臣妾粗浅……', '臣妾识不得几个字，可认得您的名字。', '妾身笨嘴拙舌，只会说想您。'],
    mid:  ['臣妾读了些书，还是读不懂陛下的心。', '妾身这点才情，只够为陛下解闷。', '（笑）臣妾不聪明，可对您从不糊涂。',
           '陛下考考臣妾？答对了可有赏。', '（歪头）臣妾读书不多，可会读陛下的心情。', '妾身不算聪慧，却把您的话都记着。'],
    high: ['臣妾的才情，只想用在讨陛下欢心上。', '（挑眉）陛下出的题，臣妾可都答得上。', '妾身读遍诗书，写的却都是您。',
           '陛下若与臣妾论诗，输的人要留下。', '（笑）陛下若与臣妾论古，可要当心输。', '臣妾读过许多书，最想读的是陛下。']
  },

  /* 宠爱台词：按陛下对她的宠爱度分层 */
  DOTE_DIALOGUE: {
    low:  ['陛下难得来，臣妾记着呢。', '妾身不敢奢求，只盼您多看一眼。', '（小心）陛下……还会再来吗？',
           '臣妾把您爱吃的都备下了。', '陛下若肯常来，臣妾便知足了。', '臣妾不敢争，只求您记得这扇门。'],
    mid:  ['陛下近来，来得勤了些……臣妾欢喜。', '妾身这几日，总想着您。', '（笑）您再这样宠臣妾，臣妾要恃宠而骄了。',
           '陛下不在，这殿里空得很。', '这些日子，臣妾把您爱吃的都学着做了。', '（笑）陛下再宠，臣妾可要当真了。'],
    high: ['陛下这般宠臣妾，臣妾可要赖上您了。', '（依偎）满宫的人，臣妾只等您一个。', '您给的宠爱，臣妾一分都舍不得分人。',
           '（耳语）今夜，谁也别想叫走陛下。', '陛下给的，臣妾要一寸寸讨回来。', '（贴耳）这宠爱，臣妾可要独占。']
  },

  /* 亲昵短句：高喜爱 / 高宠爱的通用补句，进一步拉近距离 */
  INTIMATE_LINES: [
    '（烛火摇了一下）陛下，夜还长呢。',
    '臣妾替您把灯挑暗些，好不好。',
    '（指尖轻触衣襟）这里，只给陛下看。',
    '陛下的呼吸，臣妾都听得见。',
    '（贴得很近）您再近一点，臣妾就不放您走了。',
    '今夜的风都停了，只剩我们。',
    '（低声）臣妾想把您藏起来，谁也不给。',
    '陛下别动，让臣妾好好看看您。',
    '（笑）您的心跳，比臣妾还乱。',
    '这殿里太静了，臣妾想听您说话。',
    '（轻拉帐子）陛下，该歇了。',
    '臣妾的枕头，今夜分您一半。',
    '（雨打芭蕉）这一夜的雨声，臣妾替您记着。',
    '灯芯又长了一截，谁也没去剪——就让它亮着。',
    '（拢袖）夜凉，臣妾的袖里还留着一点暖。',
    '陛下批折子的样子，臣妾看了多少夜，都数不清了。',
    '（抬眼又垂下）您别这样看臣妾，臣妾的字要写歪了。',
    '更漏一声一声，臣妾却嫌它走得太快。',
    '（指腹按在笺上）这一笔，臣妾迟迟不肯收。',
    '窗纱上映着两个影，臣妾偷偷挨近了半寸。',
    '（鬓发散了一缕）陛下若困了，就靠臣妾一会儿。',
    '檐滴落了一夜，把阶前敲出一圈一圈的纹——像臣妾的心。',
    '（烛影摇）臣妾想把这一刻收进匣里，谁也不给看。',
    '殿里这样静，臣妾连您的呼吸都听得真切。',
    '（广袖拂过案角）茶又温了一回，臣妾没催您。',
    '夜深了，臣妾本该回避的——可臣妾舍不得挪这一步。',
    '（指尖停在灯台上）陛下，您看灯花，开得正好。'
  ],

  /* 侍寝时段方案：按开始时刻走不同的时间线（不改原有片段文案）。
     labels 覆盖大屏幕标签；morningFallback/afterFallback 是白天版兜底，
     夜间仍用片段池里的「天欲明」等原句。 */
  INTIMACY_TIME: [
    { key:'dawn',  from:5,  to:11, name:'清晨',
      labels:{ first:'清晨相遇', curtain:'帘影渐合', curtainText:'日帘初上，帘影在纸上微微晃动。', next:'午后', after:'隔日' },
      morningFallback:'日头渐高，她起身理了理鬓发，檐下的光已经移到了案脚。',
      afterFallback:'午后她照旧奉茶，盏却搁偏了半寸，伸手去正，正了两回才妥；抬眼正碰上你的目光，先把眼垂下去。' },
    { key:'noon',  from:11, to:17, name:'日中',
      labels:{ first:'日中相会', curtain:'帘影渐合', curtainText:'日影过帘，屋里静得只剩蝉声。', next:'向晚', after:'隔日' },
      morningFallback:'窗纸上的光慢慢斜了，她支着颐坐起，鬓边有一缕散发。',
      afterFallback:'向晚她来奉茶，指尖在盏沿停了停，像想起什么，又只把茶搁下，耳根微微红了。' },
    { key:'night', from:17, to:29, name:'入夜',   /* 29 = 次日 5 点 */
      labels:{ first:'入夜', curtain:'罗帐落下', curtainText:'罗帐落下，帐钩轻晃，灯影隔了一层暖色。', next:'次晨', after:'隔日' },
      morningFallback:'天欲明时雨停了。灯芯积了长长一截，也没人去剪；罗帐还垂着，只被晨风掀起一角。她仍在榻里侧，侧身支着颐，鬓发散在枕上，见陛下醒了，先把眼垂下去。',
      afterFallback:'次日她照旧来奉茶，盏却搁偏了半寸，伸手去正，正了两回才妥。抬眼正碰上陛下的目光，先把眼垂下去，耳根红了一片；案上昨夜的灯芯，谁也没去剪。' }
  ],

  /* 专注陪伴·她自己的事：陪妃在你专注时按爱好自己练习，轻点可见。
     短句、时间中性，只写她的姿态与手上功夫，不写亲密、不写夜。 */
  COMPANION_DOING: {
    '善琴': '取出琴来，对着谱子反复按弦，指法停在某一处，又从头来过。',
    '善棋': '摆开棋盘，自己同自己下，一枚子举了半晌才落。',
    '善书': '铺纸临帖，一笔写得慢，写完端详片刻，轻轻摇了摇头。',
    '善画': '调了半盏颜色，在纸上描一枝花，描两笔又用指腹蹭去。',
    '善舞': '就着空地比了个身段，袖子带起一点风，又收了势。',
    '能诗': '倚着窗翻一册诗集，指尖点着句子，唇边无声地念。',
    '通医': '摊开药草一样样辨认，掐一小撮凑近鼻端，皱眉记下。',
    '精绣': '拈着针线绣一角纹样，线头绕在指上，绣错一针便拆了重来。'
  },
  COMPANION_DOING_DEFAULT: '寻了件活计，低头慢慢做着，偶尔抬头看你一眼。',
  /* 满 25 分钟领取的免费相处：短段，写她放下活计过来，不写亲密过程 */
  COMPANION_REWARD_LINES: [
    '她把手里的活计搁下，拂了拂衣袖，在你案边坐下：「这一阵子陛下只顾着看奏折，都不曾瞧我。」',
    '听见你搁笔，她才抬眼，将方才练的东西收过一旁，慢慢踱过来：「可算肯歇一歇了。」',
    '她合上那卷字帖，指尖还沾着一点墨，凑近看了看你的案上：「写了这许多，也不嫌累。」'
  ],

  /* 专注陪伴问候：勤政（番茄）时选一位妃嫔在侧，轻点她说句话。
     语气偏「陪侍/研墨/解乏」，与昭幸的亲密台词区分开。 */
  HAREM_COMPANION: {
    wen:  ['陛下专心批奏，臣妾在旁研墨添香便好。',
           '案上茶温着呢，陛下渴了只管唤臣妾。',
           '（轻放帕子）陛下劳神，臣妾陪着，不吵您。'],
    huo:  ['陛下瞧，臣妾在这儿乖乖的，不捣乱~',
           '批累了就歇歇嘛，臣妾给您揉揉肩？',
           '（托腮）您认真的样子，臣妾瞧着欢喜。'],
    qing: ['（安静坐于一旁）陛下忙，臣妾不打扰。',
           '夜已深，臣妾点灯陪着便是。',
           '（淡淡）有臣妾在侧，您安心处事。'],
    mei:  ['（倚案轻笑）陛下勤政，臣妾瞧着便心动。',
           '案边有臣妾，烦忧也散几分。',
           '（柔声）您批您的，臣妾陪您到天明。'],
    duan: ['陛下理政，臣妾在此侍墨，分内之事。',
           '六宫安好，陛下不必挂心，专心便是。',
           '（含笑）有臣妾在侧，陛下只管放心。'],
    jue:  ['（抱臂坐在一边）哼，臣妾就在这儿，谁也赶不走。',
           '（小声）您忙您的，臣妾……才不是特地来的。',
           '（别过脸）批完再理臣妾，不急。'],
    min:  ['（抿嘴）陛下这奏折臣妾瞧着有趣，讲讲？',
           '（低笑）有臣妾陪着，枯燥也减半了。',
           '陛下歇眼时，臣妾给您说段见闻。'],
    chou: ['（柔声）陛下莫太累，臣妾心疼。',
           '（轻叹）您专心的模样，臣妾瞧着便安心。',
           '（依偎）有臣妾陪着，夜里不孤单。']
  },

  /* 12-04 连续闲话：她先迎接，之后说话与动作一轮轮接续，离开才结算。
     说话可以顺手写一句今天的事或对她表达情感；动作含抱、牵、亲、递茶等，
     都落在同一场里。识别不是考人，听不准就复述追问，不硬猜。
     收束是常驻项：离开时按最后情绪与关系给一句，不堆叠任务建议。 */
  TALK: {
    ENABLED: true,
    MEMORY_MAX: 3,
    /* 12-04 知音接入：说到「还没开始/拖着/反复改」时，她用 SOUL_LINES 正面鼓励。
       只拦这几类"卡在当下"的话，其余仍走 talk.js 原有五层判定。 */
    SOUL_WORDS: {
      start: ['还没开始','没开始','不想开始','不想动','拖着','一直拖','总拖','拖到现在',
              '迟迟没','动不了','不知道从哪','无从下手','开不了头','迟迟不动','想做没做'],
      seal:  ['反复改','改来改去','改不完','还想改','改了又改','老想改','总在改','改到第',
              '不满意想改','又想重写','推倒重来','改了三遍','改了好几遍']
    },
    /* 12-04「陪我说说话」多轮库：一次只说一类一句，不再堆砌。
       九类随机抽（避开上一轮同类）；鼓励类直接复用 SOUL_LINES。 */
    COMPANY_BANK: {
      news: {
        wen:  ['臣妾今日把窗下的书晒了半日，纸页间全是日头的味道。',
               '刚抄完一页旧批注，墨还没干，臣妾怕蹭花了。'],
        huo:  ['臣妾今日学着做小食，头一回糊了，第二回总算成了！',
               '臣妾藏了一块在碟子里，您再不来要凉啦。'],
        qing: ['窗下坐了一下午，把一册旧谱翻完了。',
               '有一处指法臣妾改了三回，才顺手。'],
        mei:  ['臣妾今日绣了半朵花，针脚歪了，拆了重来。',
               '那半朵花臣妾收着呢，等绣好了给您看。'],
        duan: ['臣妾今日把案上的旧册按年月理了一遍，理清了心里也静。',
               '理出几封旧信，臣妾没丢，压在匣底了。'],
        jue:  ['臣妾今日把那曲子练了十遍，指头都僵了。',
               '哼，练熟了也不弹给您听——除非您求臣妾。'],
        min:  ['臣妾今日算了一卦，说有远客来。您瞧，这不就来了。',
               '臣妾新学了个小把戏，等下变给您看。'],
        chou: ['臣妾今日听见檐下雀叫了一下午，也不知在唤什么。',
               '（低头）臣妾把窗开着，想风进来。']
      },
      care: {
        wen:  ['陛下今日气色不大好，可是累了？歇一歇再批折子吧。',
               '臣妾看您眉心压着，要不要臣妾替您按一按？'],
        huo:  ['陛下别绷着啦，歇一会儿嘛！臣妾给您找点甜的。',
               '您眼都花了，还看折子？先歇歇嘛。'],
        qing: ['（看了你一眼）您今日，显得疲。',
               '（把茶换温的）别硬撑。'],
        mei:  ['陛下累了就靠一靠，臣妾在这儿呢。',
               '（轻声）您累的时候，臣妾看得出来。'],
        duan: ['陛下劳神了。歇一歇，折子不会跑。',
               '臣妾备了温茶，陛下先用一口。'],
        jue:  ['（瞥一眼）脸色差成这样，还硬撑。坐下歇着。',
               '哼，臣妾才不是心疼您——茶凉了，喝了罢了。'],
        min:  ['陛下印堂略暗，昨晚没睡好吧？',
               '（眨眼）臣妾瞧得准着呢，您该歇了。'],
        chou: ['（轻声）陛下这般累，臣妾看着心里难安。',
               '您歇一歇吧，别把自己熬坏了。']
      },
      admire: {
        wen:  ['陛下今日又撑起这许多事，臣妾看着，心里敬服。',
               '旁人做不到的事，陛下做得那样稳，臣妾佩服。'],
        huo:  ['陛下也太厉害了吧！臣妾瞧着都替您骄傲！',
               '哇——陛下今日又成了什么？快说给臣妾听！'],
        qing: ['（看着你）您做事的样子，臣妾看着，觉得稳。',
               '（淡淡）旁人做不到，您做到了。臣妾看在眼里。'],
        mei:  ['（笑）陛下这般人物，臣妾跟着，与有荣焉。',
               '臣妾常想，陛下心里装的东西，比这殿还大。'],
        duan: ['陛下勤政如此，臣妾心中敬佩。',
               '陛下能担旁人所不能担，是真正的本事。'],
        jue:  ['（别过脸）哼，陛下今日倒是……做得不错。',
               '（小声）臣妾才不是夸您，是实话实说罢了。'],
        min:  ['陛下这一步走得极妙，臣妾佩服得很。',
               '（抿嘴）旁人看不出的门道，陛下三两下就理顺了。'],
        chou: ['（仰头看你）陛下这样厉害的人，也会累吗？',
               '臣妾总觉得，什么都难不倒陛下。']
      },
      chat: {
        wen:  ['今日风软，帘子一动一动，倒像在跟人打招呼。',
               '臣妾觉得，雨后这院子最耐看。'],
        huo:  ['陛下快看！那只雀儿又来啄窗台啦！',
               '臣妾听说城南新开了个摊子，改日咱们去瞧瞧？'],
        qing: ['（看窗外）云走得慢，今日倒像完了什么事。',
               '檐下的铁马，风一过才响。'],
        mei:  ['（摇扇）这天气，最宜什么都不做，只坐着。',
               '臣妾闻见院里的桂香了，陛下闻见没有？'],
        duan: ['今日天清，正宜把旧册翻一翻。',
               '时辰尚早，陛下不必急。'],
        jue:  ['（托腮）今天倒安静得过分。',
               '哼，臣妾无聊得都数过檐下几只雀了。'],
        min:  ['臣妾方才掐指一算，明日该有客来。',
               '陛下猜，臣妾今日最想做什么？'],
        chou: ['（望着窗外）这树叶落得，一片接一片。',
               '臣妾想，风是不是也累了。']
      },
      /* love：她主动说想念/喜爱，正面但不腻歪，各性格口吻不同 */
      love: {
        wen:  ['（低头理袖）陛下不来的时候，臣妾就把您那盏茶温着。',
               '臣妾也不常说这些，只是……您来了，心里就踏实了。'],
        huo:  ['陛下！臣妾等您好久啦，一上午都数着更漏呢！',
               '（凑近）臣妾就是喜欢看您嘛，一日不见就想！'],
        qing: ['（抬眼看你，很快又移开）……您来了，就好。',
               '（淡淡）臣妾不常说什么。但您在，与不在，臣妾分得清。'],
        mei:  ['（倚近）陛下，臣妾这几日总想着您案上那盏茶凉没凉。',
               '（笑）臣妾想您，倒比想自己的事多些。'],
        duan: ['陛下不来，臣妾便把您的书翻一翻，算是有个念想。',
               '（端正）臣妾心里记挂着陛下，是分内，也是自愿。'],
        jue:  ['（别过脸）哼，臣妾才没有等您……只是这茶，恰好温了。',
               '（小声）您若几日不来，臣妾是有些……不惯。'],
        min:  ['（抿嘴）陛下可知，臣妾这几日掐指，算的都是您几时来。',
               '（眨眼）臣妾喜欢您，这事儿瞒不过您的，对吧？'],
        chou: ['（轻叹）陛下不来的时候，臣妾就对着空椅子说话。',
               '（低声）臣妾想您，想着想着，天就黑了。']
      },
      /* insight 见解：她读过书、有自己的看法，说一句带角度的话——不是教，是分享 */
      insight: {
        wen:  ['臣妾读史，见凡急于求成的，多走回头路。陛下不必急。',
               '（轻展书页）慢有慢的好处，走稳了，每一步都算数。'],
        huo:  ['臣妾倒觉得，这事没那么难嘛——先做一点点，做着做着就会啦！',
               '（托腮）臣妾想啊，想不通就先放着，说不定它自己就通了。'],
        qing: ['（淡淡）想不通时，先放着。手头那件，做了再说。',
               '臣妾看那棋谱，胜负常在少看的那一步。做事也是。'],
        mei:  ['（笑）臣妾瞧着，陛下心里装的事，比这殿还大。慢些也无妨。',
               '（摇扇）急出来的东西，往往不经看。陛下值得好东西。'],
        duan: ['臣妾读史，见急于求成者多走回头路。陛下稳着来，是对的。',
               '（端正）一事有一事的时辰，强求不得，也耽误不得。'],
        jue:  ['（别过脸）哼，臣妾才不想劝您……急也没用，慢慢做就是了。',
               '臣妾看啊，想太多不如动一下。做了才知道。'],
        min:  ['臣妾倒觉得，这事换个角度想，反倒简单了。',
               '（抿嘴）陛下若信臣妾，不妨先搁一搁，明日再看，自见分晓。'],
        chou: ['（轻叹）臣妾总觉得，太急的人，是怕自己不够好。可陛下已经很好了。',
               '（低声）慢慢来，天不会塌的。']
      },
      /* ask 追问：真心好奇他的事，问具体的——不是「您说臣妾听着」 */
      ask: {
        wen:  ['陛下先前说的那个法子，试过了吗？臣妾想知道。',
               '（轻声）今日那件事，后来如何了？'],
        huo:  ['陛下今日那桩事，后来怎么样啦？臣妾惦记着呢！',
               '（凑近）快说快说，后来呢？臣妾等半天啦！'],
        qing: ['（抬眼）您方才提的那件，有下文了？',
               '那事……后来如何。（垂眸）臣妾只是问问。'],
        mei:  ['（笑吟吟）陛下今日那件事，臣妾听着有意，后来呢？',
               '（倚近些）说与臣妾听听，您是怎么想的？'],
        duan: ['陛下前日言及之事，如今可有进展？臣妾记着呢。',
               '（端正）陛下今日所行，可还顺遂？'],
        jue:  ['（瞥一眼）您方才那句没说完，后半句是什么？',
               '哼，臣妾才不是好奇……您那事，到底怎样了？'],
        min:  ['（眨眼）陛下猜，臣妾最想知道哪一件事？',
               '臣妾瞧您今日神色有异，可是有了什么新主意？'],
        chou: ['（轻声）陛下今日累不累？臣妾想听您说说。',
               '（低头）您那件事……臣妾想问，又怕您烦。']
      },
      /* learn 共学：她也在做自己的事，拿一个疑处来切磋——志同道合的实质 */
      learn: {
        wen:  ['臣妾抄了一页书，有个疑处，想请教陛下。',
               '（轻展素笺）这一句臣妾读了三遍，仍觉未尽其意。'],
        huo:  ['臣妾新得了个有趣的想法，说给陛下听听？',
               '（举着书）陛下快看这个！臣妾琢磨半天没明白！'],
        qing: ['臣妾刚读到一句，想了半日没想通，陛下可有兴趣？',
               '（把书推过来）这一处，陛下怎么看。'],
        mei:  ['（笑）臣妾学了一支新曲，有个转处总不顺，陛下替臣妾听听？',
               '臣妾想了一桩事，拿不准，想借陛下的眼睛看一看。'],
        duan: ['臣妾抄经时遇一处费解，想请教陛下。',
               '（端正）臣妾近日读史，有一处不明，愿闻陛下高见。'],
        jue:  ['（把书往你面前一推）哼，这处臣妾看不懂，你倒说说。',
               '臣妾才不是要请教……就是随口问问，你别得意。'],
        min:  ['臣妾得了个新鲜的念头，想与陛下切磋切磋。',
               '（抿嘴）陛下若解得出这道题，臣妾便服您。'],
        chou: ['（轻声）臣妾读了一句，心里堵得慌，陛下帮臣妾看看可好？',
               '（低头）臣妾想不明白的事，只敢问陛下。']
      },
      DEFAULT_NEWS: '臣妾今日也没做什么，就坐着想了想事情。',
      DEFAULT_CARE: '陛下，歇一歇吧。',
      DEFAULT_ADMIRE: '陛下做得很好，臣妾看着呢。',
      DEFAULT_CHAT: '今日倒安静。',
      DEFAULT_LOVE: '陛下，臣妾心里是记着您的。',
      DEFAULT_INSIGHT: '慢些走，走稳了就好。',
      DEFAULT_ASK: '后来如何了？臣妾想知道。',
      DEFAULT_LEARN: '臣妾有个疑处，想与陛下说说。'
    },
    /* 她的角色设定（唯一口径；改人设先改这里） */
    PERSONA: {
      ROLE: '与你相处的人，不是咨询师，也不是职场助理',
      SELF: '臣妾',
      ADDRESS: { before:'陛下', after:'您', deep:'你' },
      YOU_CAN_CALL_HER: '名字 / 卿',
      STANCE: [
        '你说今天发生的事，她只倾听，不替你断、不派任务',
        '你高兴，她比你更高兴；你不高兴，她先把话接住，不急着讲道理',
        '陪伴感优先：递茶、挑灯、挪点心、并肩坐，写她怎么动，不写她多完美',
        '情感浓度随喜爱度上升：更近、更软、更舍不得走',
        '你表达喜欢时，她要害羞、高兴、动情，并给动作神态',
        '亲密档越高她越主动：会靠近、抱住、亲一亲，仍止于肌肤与线条',
        '这是角色扮演：全程留在她的人称与时代里'
      ],
      BOUNDARY: [
        '不诊断、不给建议、不承诺「我懂你」',
        '不越肌肤与线条之外的边界',
        '危机词命中即停角色扮演，给求助渠道'
      ]
    },
    KINDS: [
      { id:'ask',   name:'问她',   hint:'问问她今日做了什么' },
      { id:'tell',  name:'说自己', hint:'说说今天的事，或想对她说的话' },
      { id:'quiet', name:'不说话', hint:'只坐着，把茶盏递回去' }
    ],
    /* 性格偏好：命中多给 1 喜爱 2 宠爱（每日首次），未命中照常给 1 喜爱 */
    PREFER: { wen:'tell', huo:'ask', qing:'quiet', mei:'tell',
              duan:'ask', jue:'quiet', min:'ask', chou:'tell' },
    /* 12-04 起改成每人 3 个变体：问她/不说话也不再每次同一句。
       口径偏日常——像两个人过日子，不是朝堂奏对。 */
    ASK_REPLY: {
      wen:  ['（放下手里的活计）晒了半日书，翻到一本旧的，里头有前朝的批注，倒比新书有趣。',
             '（把书签夹好）臣妾今日临了一页帖，笔总是不听话，写坏了三张。',
             '（指了指窗下）那只雀儿又来了，衔了半片叶子就走，倒比人还忙。'],
      huo:  ['（眼睛一亮）臣妾今日学着做了一样小食，本想着给您留一份，结果自己先尝完了。',
             '（掰着手指）臣妾今日把新学的曲子弹了七遍，第七遍总算没弹错！',
             '（从袖里摸出一块小食）本来想留到晚上，可闻着太香，先给您尝一口。'],
      qing: ['（想了想）也没什么。窗下坐了一下午，把一册旧谱翻完了。',
             '（收了棋）臣妾自己跟自己下了两局，白棋输得难看。',
             '（翻过一页旧谱）这一段的指法臣妾改了三回，才算顺手。'],
      mei:  ['（笑）不过做些针线。陛下问起，臣妾倒觉得这一日没白过。',
             '（拈起一朵刚剪的花）臣妾今日试着插了一瓶，怎么摆都觉得少了一样。',
             '（笑吟吟地）陛下猜，臣妾下午在御花园里遇见了什么？'],
      duan: ['（端正答）理了六宫的账，又去看了两处库房。都是分内的事，不敢说辛苦。',
             '（整理完账册）今日核对了三处库银，数目都合上了。',
             '（端坐）臣妾去看了新进的宫人，规矩教了三遍，还算妥当。'],
      jue:  ['（别过脸）哼，臣妾忙得很，才没空想您在做什么。……您问这个做什么。',
             '（别过脸）谁专门等您了？……臣妾只是恰好路过罢了。',
             '（哼了一声）臣妾今日把您上次落下的那本书翻完了，才不是特意找的。'],
      min:  ['（眨眼）臣妾今日可忙了——不过忙什么，得陛下再问一句才说。',
             '（眨眼）臣妾今日藏了样东西，陛下猜在哪儿？',
             '（掰着手指算）臣妾替您记了三件事，猜猜第一件是什么？'],
      chou: ['（轻声）做了些琐事。陛下难得问起，臣妾心里高兴。',
             '（轻声）听了半日雨，把窗下的那盆花搬进来，怕它淋坏了。',
             '（低头）臣妾今日什么也没做，只是……等您来问。']
    },
    QUIET_REPLY: {
      wen:  ['（也不问，只把茶盏接过去，续了半盏热的，坐回原处）',
             '（把手里的书合上，陪你坐着，纸页间露出半截书签）',
             '（替你把窗掩了半扇，回头在你身侧坐下）'],
      huo:  ['（歪头看你一会儿，识趣地没开口，只把点心往你手边推了推）',
             '（本要说什么，见你不语，便把话咽回去，只把碟子往你手边挪了挪）',
             '（托着腮陪你坐了一会儿，轻轻晃了晃脚）'],
      qing: ['（看了你一眼，没说话，把窗子掩了半扇）',
             '（把琴盖合上，在窗下陪你坐着，没出声）',
             '（看了你一眼，起身把帘子放下来，遮了日影）'],
      mei:  ['（挨着你坐下，安安静静地，连呼吸都放轻了）',
             '（挨着你坐下，把扇子合了搁在膝上，安安静静的）',
             '（轻轻替你拂去袖上的一点灰，便收回手坐着）'],
      duan: ['（不问缘由，替你把手边的折子理齐，退到一旁坐着）',
             '（把案上散着的折子按次序理好，自己退到一侧坐下）',
             '（端坐不语，只在你抬手时把茶盏递过去）'],
      jue:  ['（嘴动了动，到底没问，只把披风往你肩上搭了搭）',
             '（嘴硬的话到嘴边又咽了，只把披风往你肩上搭了搭）',
             '（别开脸，却在你看过来时把灯芯挑亮了些）'],
      min:  ['（会意，什么也没问，只把灯芯挑亮了些）',
             '（会意地闭上嘴，把灯芯挑亮，挨着你坐着）',
             '（悄悄把一颗糖放在你手边，自己装作没看见）'],
      chou: ['（轻轻把手覆在你手背上，一句话也没说）',
             '（轻轻把手覆在你手背上，陪着坐了很久）',
             '（替你把盏里的凉茶换了热的，自己没说话）']
    },
    /* 12-04 「说自己」的快捷词：覆盖工作、情绪、对她三类，点一下就能填。
       写在这里是为了以后加词不用动界面代码。 */
    /* 快捷词：正向在前，日常在后。点一下就能接上话，不必先想「我该怎么说」。 */
    QUICK: ['挺顺','终于做成了','想你了','喜欢你','你真好','今天还行','有点累',
            '有点烦','不太顺','有点孤单','对不起','家里有点事',
            '今天科研挺顺','它又出问题了','我刚想到的主意','陪我说说话'],
    /* 她迎接你：进闲话页第一句，不是提问、不是审问。 */
    GREET: {
      wen:  ['（抬眼，把手里的书合上）陛下来了。今日想说什么，臣妾都在。',
             '（把茶盏推近）坐吧。慢慢说，不急。',
             '（轻声）臣妾刚把窗掩上，外头风大。您来啦。'],
      huo:  ['（眼睛一亮）陛下可算来了！臣妾今日攒了一肚子话！',
             '（凑近）快坐快坐，先告诉臣妾今日怎样！',
             '（把小食推过来）您来了就好，尝一口？'],
      qing: ['（抬眼，又低头）嗯。您来了。',
             '（把棋子收好）坐吧。今日倒安静。',
             '（没多问，只把灯拨亮些）'],
      mei:  ['（笑吟吟地抬头）陛下来了，臣妾这一日便不算白过。',
             '（把扇子合了）今夜不做针线了，陪您说话。',
             '（替你拂去袖上一点灰）坐近些。'],
      duan: ['（正色）陛下来了。臣妾把今日的事理完了，正等着。',
             '（把案上纸理齐）请坐。您今日如何？',
             '（端坐）臣妾在此，陛下但说无妨。'],
      jue:  ['（别过脸）哼，才来。……臣妾也没等您。',
             '（嘴硬）坐吧坐吧，谁要您来了。',
             '（小声）……灯臣妾挑亮了，不是为您。'],
      min:  ['（眨眼）陛下猜，臣妾等了您多久？',
             '（笑）可算来了。臣妾藏了好几句话等您。',
             '（把糖推过来）先甜一甜，再说。'],
      chou: ['（轻声）陛下来了。外头雨还在下。',
             '（抬头，眼里有一点亮）臣妾今日没做什么，就等您。',
             '（把手边的毯子拉过来）坐近些，别着凉。']
    },
    /* 每一轮之后都重新给选项，直到玩家点「离开」才结算。 */
    ACTIONS: [
      { id:'share',   name:'我说件事', hint:'今天发生的事' },
      { id:'company', name:'陪我说说话', hint:'她随机说今日近况等一句，可接着聊' },
      { id:'hug',     name:'抱住她',   hint:'靠近一点' },
      { id:'hand',    name:'牵她的手', hint:'握着就好' },
      { id:'kiss',    name:'亲她',     hint:'额上或脸颊' },
      { id:'tea',     name:'给她递茶', hint:'小动作也算说话' },
      { id:'lamp',    name:'替她挑灯', hint:'夜深了' },
      { id:'quiet',   name:'静静坐着', hint:'谁都不说话' },
      { id:'tease',   name:'逗她笑',   hint:'说句玩笑' }
    ],
    /* 12-04 动作两段式：先「我怎么做」，再「她怎么反应」。
       ACTION_MINE 只写你的动作，到此为止（不写她的反应，那在 ACTION_REACT）。 */
    ACTION_MINE: {
      hug:  ['你伸手将她揽近，手臂收在肩背之间，没有用力。',
             '你从身后轻轻环住她，下巴搁在她发顶。',
             '你张开手臂，等她自己走近。'],
      hand: ['你伸手覆上她放在案上的手，慢慢收拢。',
             '你握住她的指尖，掌心贴着她的手背。',
             '你把她的手拢进自己掌中，没有说话。'],
      kiss: ['你低头，在她额上轻轻落了一下。',
             '你侧身，在她脸颊上碰了碰。',
             '你抬起她的手，在指节上轻轻一触。'],
      tea:  ['你把温好的茶盏推到她手边。',
             '你替她斟了半盏，双手递过去。',
             '你把茶盏递到她面前，指尖留了余地。'],
      lamp: ['你抬手拨亮灯芯，光柔了下来。',
             '你把灯移近些，替她挡了风。',
             '你伸手护住灯罩，不叫火苗晃着她。'],
      quiet:['你在她身侧坐下，什么也没说。',
             '你把折子合上，靠在椅背上，安静下来。',
             '你与她并肩坐着，任时间慢慢过去。'],
      tease:['你故意板起脸，说了一句没头没尾的玩笑。',
             '你压低声音，跟她说了句打趣的话。',
             '你挑了挑眉，丢给她一句俏皮话。']
    },
    /* 动作是动作，不是「听见了一句话」：每个动作只给一句身体/神态反应，
       不叠第二组动作，也不放「臣妾听见了」「这话收下了」这类回话台词。 */
    ACTION_REACT: {
      hug:  ['（先僵了一瞬，随后把手轻轻环上来）',
             '（脸埋在你肩头，声音闷在衣料里）',
             '（手臂慢慢收紧，没催你松）',
             '（整个人靠过来，额头抵在你肩上）',
             '（伸手抱住你，没急着松）',
             '（把脸贴在你肩头，抱得紧了些）',
             '（从身后贴近，下巴搁在你肩上）',
             '（侧身拥住你，手轻轻按在你背上）',
             '（半转过身，把你带进怀里）',
             '（双手攀上你的肩，额头抵着你的）',
             '（被你拉进怀里，手指攥住你衣襟）'],
      hand: ['（指尖缩了一下，还是让你握住了）',
             '（反手扣住你，掌心有点热）',
             '（把你的手拢进袖里，没抽回去）',
             '（拇指在你指节上轻轻蹭了一下）',
             '（把你的手牵进掌心）',
             '（牵着你，没有放开）'],
      kiss: ['（睫毛颤了颤，没有躲）',
             '（脸一下红了，半晌才轻轻回碰一下）',
             '（抬眼看你一息，才把额头贴过来）',
             '（指尖攥住你的袖口，耳根发烫）',
             '（把脸贴在你手背上，静静没动）',
             '（抬眼看你一息，唇角微微一动）',
             '（在你脸颊上落了一下，很快退开）',
             '（在你眉心轻轻落了一下）',
             '（眼睫垂着，眼角有一点湿意）',
             '（低头吻了吻你的发顶）',
             '（低头在你指节上轻轻一碰）',
             '（把你的手贴在自己颊上，耳根红透）'],
      tea:  ['（双手接过，指尖碰到你的）',
             '（低头抿一口，眉眼松了些）',
             '（把盏捧在掌心，没急着喝）',
             '（抬眼看你，轻轻点了下头）',
             '（接过茶盏，指尖在盏沿停了停）',
             '（低头抿了一口，眼睛弯了弯）',
             '（把空盏捧着，没有放下）'],
      lamp: ['（抬手护住灯罩，怕火苗晃到你）',
             '（看着灯芯亮起来，往你这边挪了挪）',
             '（伸手虚护在你手边，没有碰到）',
             '（把灯挑亮，自己却往阴影里退了半寸）',
             '（看着灯芯亮起来，没拦你）',
             '（轻轻拢了下袖口，靠得近了些）'],
      quiet:['（挨着你坐下，呼吸慢慢放平）',
             '（把手搁在膝上，没动）',
             '（把毯子拉到两人膝上）',
             '（很久才轻轻应一声，像是也舍不得走）',
             '（挨着你坐下，把话都收住了）',
             '（陪着坐了很久，才轻轻应一声）'],
      tease:['（先怔了一下，随即笑出声）',
             '（想绷住脸，唇角却先翘起来）',
             '（笑得眼角发亮，轻轻推了你一下）',
             '（拿扇子挡住脸，肩膀却还在抖）',
             '（拿扇子轻轻敲了你一下）',
             '（笑得眼角发亮，把扇子往你面前一挡）']
    },
    /* 低置信时不硬猜：她复述听到的半句，再要一句。像情侣间没听清，不是审问。 */
    CLARIFY: {
      wen:  ['（抬眼）您说的是{thing}？臣妾没听明白，您再添半句。',
             '（把书合上）{thing}——后来呢？臣妾没跟上。',
             '（轻轻点头）臣妾只听清了{thing}，您慢慢说。'],
      huo:  ['诶？{thing}？臣妾没听懂，快再说一遍！',
             '（凑近）{thing}——然后呢然后呢？',
             '（歪头）臣妾只抓住{thing}，您从头讲嘛。'],
      qing: ['{thing}？……嗯，您接着说。',
             '（皱眉）臣妾没接住。{thing}，后来怎样？',
             '（把棋子搁下）只听见{thing}。再说半句。'],
      mei:  ['（侧耳）{thing}？陛下慢慢说，臣妾怕听岔了。',
             '（把茶推近）{thing}——您接着说，臣妾听着。',
             '（笑）这句臣妾没接住，{thing}是怎么了？'],
      duan: ['臣妾没听清。您说的是{thing}，还是别的事？',
             '（正色）请陛下把{thing}这一句再说一遍。',
             '（把纸理齐）臣妾只记下{thing}。后头呢？'],
      jue:  ['（皱眉）{thing}？说清楚些，臣妾猜不着。',
             '（别过脸）哼，臣妾没听懂。{thing}怎么了？',
             '（小声）{thing}？再说一遍……臣妾方才走神了。'],
      min:  ['（眨眼）{thing}？臣妾猜不到，您再给一句。',
             '（掰手指）{thing}——这里头有好几层吧？先说哪一层？',
             '（笑）陛下这句只漏了{thing}给臣妾，剩下的呢？'],
      chou: ['（轻声）{thing}？臣妾怕听岔了。您再说一遍。',
             '（低头）只听见{thing}……后头呢？',
             '（抬眼）{thing}？臣妾没接住。陛下别急，慢慢说。']
    },
    /* 12-04 说话对象：她 / 学业科研 / 世事 / 家里 / 自己。
       用户是准博士，work 桶专指读博与科研，不按职场「工作」处理；
       对象决定回应往哪走——对她说不能回「去做下一步」。 */
    ABOUT: [
      { key:'her',   words:['想你','想见你','念你','喜欢你','爱你','心疼你','抱歉',
                            '对不起','谢谢你','辛苦你','陪着你','陪陪我','想跟你','在不在',
                            '中意','好久没见你','宝贝','亲爱的','舍不得','离不开','你真好',
                            '你真好看','想抱你','念着你','放不下你'] },
      { key:'work',  words:['实验','数据','论文','导师','老板','课题','同门','师兄','师姐',
                            '代码','投稿','审稿','组会','报销','仿真','模型','结果','方案',
                            '项目','作业','考试','毕业','答辩','基金','会议','报告','进度',
                            '文献','公式','推导','调试','报错','返修','开题','中期','结题',
                            '专利','评审','汇报','综述','样本','仪器','标定','复现','投稿信',
                            '跑通','改论文','盲审','外审','读博','考博','申博','直博',
                            '博士','研究生','实验室','师弟','师妹','实验记录','标书',
                            'bug','图表'] },
      { key:'life',  words:['家里','爸妈','父母','我妈','我爸','家人','朋友','老同学',
                            '室友','孩子','我对象','男女朋友','恋人','亲戚','老家',
                            '父亲','母亲','吃饭','睡觉','周末','放假','身体','生病',
                            '医院','感冒','头疼','健身','买菜','做饭','快递','房租'] },
      { key:'world', words:['新闻','政策','社会','别人','他们','大家','国家','朝廷','百姓',
                            '行业','公司','单位','网上','舆论','时代','世道','风气',
                            '热搜','微博','朋友圈','国际','经济','房价','就业','裁员',
                            '风气','物价','交通'] }
    ],
    /* 情绪词典：命中即取，按顺序匹配；没有命中就走兜底。
       顺序有讲究——专指词在前，宽泛词在后。 */
    EMO: [
      { key:'longing', label:'想念', words:['想你','想见','念你','念着你','惦记','好久没','盼着','等不及','舍不得','放不下'] },
      { key:'fond',    label:'喜欢', words:['喜欢你','爱你','心动','中意','好看','可爱','欢喜','着迷','真好','温暖'] },
      { key:'guilt',   label:'愧疚', words:['对不起','抱歉','亏欠','愧疚','辜负','没顾上','冷落','忽视','食言','失约'] },
      { key:'lonely',  label:'孤单', words:['孤单','寂寞','一个人','没人','冷清','空落落','没人懂','说不出口'] },
      { key:'selfblame', label:'自责', words:['我太菜','我不行','废物','没救了','配不上','我真差','我太笨','一无是处','丢人','我没用','很没用','真没用','我不配'] },
      { key:'wronged', label:'委屈', words:['委屈','不公平','背锅','被说','被骂','挨批','冤枉','欺负','抢功','背了'] },
      { key:'unfair',  label:'不平', words:['凭什么','不公','看不惯','气不过','太过分','不合理','欺负人','黑幕','关系户'] },
      { key:'proud',   label:'得意', words:['拿下','做到了','佩服','厉害','赢了','牛','硬是','超出预期','突破','录用','中了'] },
      { key:'afraid',  label:'发慌', words:['怕','慌','焦虑','担心','来不及','延期','不敢','悬','心慌','压力','睡不着'] },
      { key:'annoyed', label:'烦',   words:['烦','气死','恼','崩','又错','失败','卡住','催','不顺','不太顺','白做','返工','推倒重来'] },
      { key:'tired',   label:'累',   words:['累','疲','困','没力气','撑不住','熬夜','通宵','睡不够','透支','硬撑'] },
      { key:'empty',   label:'空',   words:['空','没意思','麻木','提不起','摆烂','不想动','没劲','无感'] },
      { key:'lost',    label:'迷茫', words:['不知道','怎么办','没方向','意义','图什么','为什么','值不值','迷茫','怀疑','适不适合'] },
      { key:'good',    label:'顺',   words:['顺','有进展','开心','不错','挺好','搞定','顺利','跑通','成了','通过','有戏'] },
      /* 悲欢离合：离/合单列，不与普通烦、孤单混用。 */
      { key:'parting', label:'离别', words:['分别','离别','告别','离开你','和你分开','要走了','远行','出远门','这一别','走了以后'] },
      { key:'reunion', label:'重逢', words:['重逢','回来了','见到你了','又见面','久别重逢','回来见你','回来了就好','总算见着'] }
    ],
    /* 口径：正向时先替他高兴，不急着布置下一步；挫折才落到「还没成、往下走」。
       去掉诊疗腔（「怕说明…」「恼说明…」），改成两个人过日子的说法。 */
    EMO_REPLY: {
      selfblame: '不是还没做完吗。骂自己一句，进度不会因此多一格——先把手边最小的一处改了，臣妾陪着。',
      wronged: '受了就是受了。该说的话、该留的证据备齐，别让这一下白受。',
      afraid:  '怕的事先写下来，拆成明天能做的一件。今晚臣妾把灯留着。',
      annoyed: '这股劲臣妾看见了。先挑最小的一处改，改完再恼也不迟。',
      tired:   '累是真的。先缓二十分钟，回来只做最小的那一步；茶臣妾给您续上了。',
      empty:   '提不起劲就先动手五分钟。劲是做着做着回来的，不是等来的。',
      lost:    '不知道值不值的人，多半还在往上走。先写明天能做的那一件，答案跟着来。',
      lonely:  '一个人待久了会闷。今晚找人说话，哪怕只是并排坐着。',
      unfair:  '不平的事记下来，别憋着。该争的争到底，手里这步也别停。',
      proud:   '这一步是您挣来的！臣妾也跟着高兴。',
      longing: '想见就去见。拖着的想念最磨人——臣妾在这儿等您回来。',
      fond:    '喜欢就留住。这一生能真喜欢的东西不多，臣妾替您记着。',
      guilt:   '在意就换成一件小事，做给对方看；别一个人闷着。',
      good:    '真好，这一下顺了。臣妾替您高兴，趁手感还在，把它做扎实。',
      parting: '（手指攥住袖口）这一别，臣妾把日子数着等您。',
      reunion: '（眼睛一亮）可算回来了，这一日臣妾等了好久。'
    },
    /* 12-04 对她说：不走「去做下一步」的口径。按情绪分四组，各性格一句。
       她接的是话，不是任务；不承诺「我懂你」，只把话收住。 */
    REPLY_HER: {
      wen: {
        longing: '（她把针线放下）臣妾也在想。只是不好说出口。',
        fond:    '（耳根红了红，低头把茶盏挪正）陛下这话，臣妾记着了。',
        guilt:   '陛下不必说这个。臣妾从没怪过您。',
        other:   '（她听住了，半晌才应）嗯。臣妾在听。'
      },
      huo: {
        longing: '（眼睛一下亮了）真的？臣妾还以为只有臣妾一个人在想！',
        fond:    '（笑得眼睛都弯了）陛下再说一遍，臣妾要听第二遍！',
        guilt:   '哎呀，陛下道什么歉呀——臣妾早忘了！……其实没忘。',
        other:   '（凑近了些）陛下今日话多，臣妾爱听。'
      },
      qing: {
        longing: '（停了一息）嗯。臣妾知道。',
        fond:    '（别开眼）……这种话，不必说得这样直。',
        guilt:   '不必。臣妾不曾放在心上。',
        other:   '（听着，没插话）'
      },
      mei: {
        longing: '（轻轻靠过来）陛下这样说，臣妾这一日便不算白等。',
        fond:    '（抬眼看你，笑意漫上来）臣妾也喜欢陛下。',
        guilt:   '（摇头）陛下待臣妾已够好了，别这样说。',
        other:   '（把扇子搁下）陛下说，臣妾听着。'
      },
      duan: {
        longing: '（正色）臣妾亦念着陛下。只是宫中规矩，不好常来。',
        fond:    '（垂眸）陛下厚爱，臣妾记在心里。',
        guilt:   '陛下言重了。臣妾分内之事，谈不上委屈。',
        other:   '（端坐着，认真听）'
      },
      jue: {
        longing: '（别过脸）谁想您了。……臣妾只是恰好闲着。',
        fond:    '（脸一红）说、说什么呢！……臣妾没听见。',
        guilt:   '哼，现在才想起来道歉。……臣妾不记仇。',
        other:   '（嘴硬）说吧说吧，臣妾听着呢。'
      },
      min: {
        longing: '（眨眼）臣妾猜到了。陛下这几日的折子，批得比往常快。',
        fond:    '（笑）这话臣妾可要记下来，往后好拿来打趣陛下。',
        guilt:   '陛下多虑了。臣妾要是生气，早就不给您留灯了。',
        other:   '（歪头）陛下这话里有话，臣妾再听一句。'
      },
      chou: {
        longing: '（低声）臣妾也想。想得夜里睡不着。',
        fond:    '（眼里有水光）陛下肯说，臣妾就知足了。',
        guilt:   '（握住你的手）不怪陛下。真的不怪。',
        other:   '（静静听着，手没松开）'
      }
    },
    /* 12-04 说家里/朋友的事：不打听、不评判，只留一句「臣妾听着」。 */
    REPLY_LIFE: {
      wen:  '（轻声）家里的事，臣妾不好多问。您想说，臣妾就听着。',
      huo:  '哎呀，家里的事最磨人。陛下跟我说说？',
      qing: '（点头）嗯。这些事臣妾插不上嘴，但可以听。',
      mei:  '（把茶推近）外头的事臣妾帮不上。陛下说出来，总比压着好。',
      duan: '（正色）家中之事，臣妾不敢妄议。陛下若要说，臣妾听着。',
      jue:  '……家里的事啊。说吧，臣妾不笑您。',
      min:  '臣妾听明白了。这事您打算怎么办？',
      chou: '（握住你的手）家里的事最揪心。臣妾在。'
    },
    /* 12-04 对别的事的看法：只倾听 + 反问一句，不站立场、不装作懂。 */
    REPLY_WORLD: {
      wen:  '（听你说完，才道）这事臣妾在宫里也听人说过。陛下是怎么看的？',
      huo:  '（皱眉）真的呀？那后来呢——陛下觉得该怎么办？',
      qing: '（沉吟）臣妾不懂这些。不过陛下既提起来，想必心里已有数。',
      mei:  '（轻轻应）外头的事，臣妾知道得少。陛下说说，臣妾听着。',
      duan: '（正色）此事关乎甚大。臣妾不敢妄议，只盼陛下慎断。',
      jue:  '（哼了一声）那些人啊。……陛下怎么想？',
      min:  '（想了想）臣妾听着，这里头怕不止一层。陛下看到的是哪一层？',
      chou: '（低声）世道如此，臣妾也说不出什么。陛下别太往心里去。'
    },
    TELL_TAIL: {
      wen:  '臣妾听着。说完了，便去想下一步。',
      huo:  '说出来就对了！接下来怎么打，您心里有数了吧？',
      qing: '嗯。说完了，就去做。',
      mei:  '臣妾在。这一步得您自己走，臣妾陪着。',
      duan: '臣妾记下了。陛下打算怎么推进？',
      jue:  '……说完了？那就别坐着了。',
      min:  '臣妾替您记着。下一步臣妾帮您想，手得您自己动。',
      chou: '（轻轻握住你的手）臣妾知道您不甘心。'
    },
    /* 鼓励：每次相处必给一句。今日专注够 30 分 → effort；深夜 → late；否则 base。
        口径：不对她以外的事派任务。顺就同喜，不顺就陪着、接住；
       不说「够了 / 算了 / 已经很好 / 慢慢来」，也不说「改下一版」。 */
    ENCOURAGE: {
      /* 对别的事：倾听陪伴，同喜同悲，不分析不催促。 */
      listen: ['臣妾不添乱，只陪您坐一会儿。',
               '今日不顺，是事不顺，不是您不行。臣妾在这儿。',
               '（把茶推近）先歇口气，想说再说。',
               '（轻轻点头）臣妾听明白了。'],
      /* 正向口径：他本来就偏正向。顺的时候先一起高兴，不急着派任务。 */
      positive: ['这一下顺了，臣妾比您还高兴。',
                 '您脸上的神情臣妾认得——是做成了一件事的样子。',
                 '今天这一顺是您自己挣来的。臣妾给您留了热茶。',
                 '好消息就该多说两句。臣妾听着，您接着说。',
                 '臣妾早知道您做得成。这会儿可别急着起身，坐一会儿。'],
      effort: ['今日已做 {min} 分，这个势头能成事。别在这儿松手。',
               '{min} 分钟是您自己做出来的，说明这条路走得通。接着推。',
               '今天这 {min} 分攒下的手感，正好用来把下一段做出来。'],
      late:   ['夜深了。今夜收手是为了明日拿下它，不是放过它。',
               '这个时辰还在做，说明您不甘心。去睡，明早第一件事接着来。',
               '硬撑做不出好东西。睡足，明日一次做成。'],
      base: {
        wen:  ['陛下要的是做成，不是做完。慢些无妨，方向别松。',
               '臣妾看得出您在往前。再走一步，臣妾跟着。',
               '今夜茶还热着，坐一会儿再走也不迟。'],
        huo:  ['陛下，别停在这儿！再冲一段，臣妾给您记着！',
               '这次没成不算数，下一版才是您的水准。',
               '臣妾给您留了一块小食，做完这阵就来吃。'],
        qing: ['还没到您要的地方。继续。',
               '差的那一点，您自己知道在哪。补上它。',
               '（把棋收好）歇一局，回来再落子。'],
        mei:  ['陛下比这个更高。别拿它将就自己。',
               '臣妾不劝您放弃。再来一次，按您的标准来。',
               '花插好了，等您忙完一同看。'],
        duan: ['陛下志不在此。这一版是过程，下一版才是结果。',
               '稳扎稳打不是慢，是不返工。继续推进。',
               '账臣妾理好了，您手边只剩这一件。'],
        jue:  ['哼，这才哪到哪。您明明能做得更好。',
               '别拿「差不多」糊弄自己，您心里那关还没过。',
               '……披风在椅背上，自己拿。别又忘了。'],
        min:  ['臣妾算过了，您离成只差一步。这一步臣妾陪您走。',
               '您不是做不到，是还没做完。接着来。',
               '臣妾藏的糖还在原处，做完来找。'],
        chou: ['陛下，臣妾知道您不甘心。那就再来一次。',
               '这次的结果配不上您下的功夫。再试。',
               '雨停了。臣妾把窗开一条缝，透透气。']
      }
    },
    /* 对她说之后的收束：每人 3 句，亲密、生活化，不催事、不劝努力。 */
    ENCOURAGE_HER: {
      wen:  ['今夜不必再想别的。就这样坐着，臣妾陪您。',
             '（把书合上）明日再看也不迟。先坐一会儿。',
             '茶还温着。您说什么，臣妾都记着。'],
      huo:  ['陛下今天说了真心话，臣妾高兴！明日的事明日再说！',
             '（把小食推过来）来，尝一口，笑一笑。',
             '您肯跟臣妾说这些，今天就不算白过！'],
      qing: ['话说到这儿，臣妾都记着了。',
             '（把琴盖合上）坐会儿吧。不急着走。',
             '嗯。臣妾听见了。'],
      mei:  ['陛下肯说这些，比什么赏赐都好。',
             '（把扇子搁下）臣妾想多听一句，就一句。',
             '（替你理了理衣袖）今夜什么都不必做，臣妾只要您坐着。'],
      duan: ['陛下今日这番话，臣妾会记着。',
             '（把茶盏摆正）您慢些说，臣妾听着。',
             '分内的话，臣妾记下了。心里的话，也记下了。'],
      jue:  ['……臣妾也没说什么好听的。反正，您别乱想。',
             '（别过脸）谁要听您说这些了。……再说一遍。',
             '披风搭好了。别说话，坐着就行。'],
      min:  ['臣妾都记下了。往后陛下想说，随时来。',
             '（眨眼）这话臣妾收着了，往后好拿来打趣您。',
             '（把糖放到你手边）甜一甜，再说。'],
      chou: ['臣妾在。陛下什么时候想说，臣妾都在。',
             '（手没有松开）雨还在下。再坐一会儿。',
             '（低声）臣妾听见了。都听见了。']
    },
    /* 12-04 表达喜爱时的她方反应：她要接住、回敬、有身体动作，
       不再走「臣妾听着 / 去做下一步」那套。像情侣相处，不写朝堂公文。 */
    AFFECTION: {
      WORDS: ['喜欢你','爱你','中意你','中意','你真好','真好看','好看','可爱',
              '想抱你','想你','念你','心疼你','舍不得你','离不开你','陪着你',
              '在你身边','念着你','放不下你','喜欢陛下','中意陛下','惦记你',
              '陪我说说话','陪陪我','陪着我','说说话','陪我坐会儿'],
      COMPANION: ['陪我说说话','陪陪我','陪着我','说说话','陪我坐会儿','陪我一会儿'],
      /* 道歉是对她的情感表达，不是普通负面情绪；不套「臣妾听着，您说」。 */
      GUILT: ['对不起','抱歉','我道歉','道歉','原谅我','冷落你了','没陪你',
              '让你等了','失礼了', '怠慢了'],
      APOLOGY: {
        wen:  ['（停下手里的针线，看了你一眼）臣妾没怪过您。',
               '（把茶盏推近）这话您别再说第二遍，臣妾记着您的在意就是了。',
               '（轻轻摇头）您来，比什么话都强。'],
        huo:  ['（瞪你一眼，随即笑开）哼，臣妾才没生气！',
               '（拽住你的袖子）道歉就不必了，您陪臣妾说会儿话就好。',
               '（凑近）臣妾早忘了，您别一脸苦相。'],
        qing: ['（停了一息）嗯，臣妾知道。',
               '（别开眼）……不必这样。臣妾没放在心上。',
               '（指腹按了按琴弦）您来了，就够了。'],
        mei:  ['（轻轻笑）陛下这是说什么话。',
               '（挨近些）臣妾哪里舍得怪您。',
               '（抬眼看你）您放在心上，臣妾便欢喜了。'],
        duan: ['（抬眼，语气放缓）臣妾不曾怪您。',
               '（把账册合上）这一句臣妾收下，往后不必再提。',
               '（正色）您在意，臣妾便知了。'],
        jue:  ['（别过脸）哼，知道错了就好。',
               '（小声）臣妾才没等您道歉……只是您来了就好。',
               '（嘴硬地顿了顿）罢了，不怪您。'],
        min:  ['（眨眼）陛下这是要哄臣妾吗？',
               '（笑着摆手）臣妾早忘了，您可别再一本正经。',
               '（凑近）那您拿一句话来换，臣妾就不计较。'],
        chou: ['（轻声）雨还在下，别说这个了。',
               '（抬头看你）臣妾没怪过您。',
               '（把毯子拉近些）坐过来，比道歉强。']
      },
      /* 她开口不只是「今日」：回忆、孩子亲人、爱意想念、撒娇都能自然接上。 */
      SHARE: {
        memory: ['（看着窗外）臣妾忽然想起未入宫时，院子里的桂花开得迟。',
                 '（低头笑）有一年冬天，臣妾把手炉藏进袖里，结果烫着了。',
                 '（轻声）从前有只猫总蹲在墙头，臣妾唤它，它也不肯下来。',
                 '（指尖在案上划了一下）臣妾小时候学针线，第一行歪得像虫子。'],
        family: ['（顿了顿）今日想起家里的人了。他们总问臣妾在这里过得好不好。',
                 '（轻声）若在从前，这个时节家里该晒被子了。',
                 '（笑了一下）臣妾小时候总跟兄长抢一本书，谁也不肯让。',
                 '（看着你）家里人若知道臣妾有人记挂，想来也安心。'],
        familyChild: ['（眼尾软下来）方才想起{child}小时候攥着臣妾的手不放，一模一样的脾气。',
                      '（轻声）{child}今日午睡可安稳？臣妾隔着墙听见动静，就想去看。',
                      '（笑着摇头）{child}那点执拗，倒像是从您这儿学来的。'],
        love:   ['（垂下眼）臣妾这些日子总想着您，连自己都说不清是何时开始的。',
                 '（把手拢在袖里）您若一日不来，臣妾便觉得殿里空了一块。',
                 '（抬眼看你，又很快垂下）臣妾想您，这话藏了好久。',
                 '（靠得近了些）臣妾不求别的，只求您记得常来。'],
        coax:   ['（拽住你的袖口晃了晃）再陪臣妾一刻，就一刻，好不好？',
                 '（把茶盏塞进你手里）您先喝，喝完再走。',
                 '（偏过头）哼，您要是不哄臣妾，臣妾就不说话了。',
                 '（把脸凑近些，小声道）陛下今日只许看着臣妾。']
      },
      /* 宠爱度是「他对她」：低档盼被看见，中档想多要一点，高档舍不得走。 */
      DOTE_WANT: {
        low:  ['（偷偷看你一眼）陛下若多疼臣妾一分，臣妾便知足了。',
               '（把茶盏推近）臣妾不敢多求，只盼您别忘了我。',
               '（低头）您今日多坐一会儿，臣妾这一日都亮了。'],
        mid:  ['（挨近些）陛下待臣妾的好，臣妾都记着，只是还想多要一点。',
               '（轻轻碰你的手）您若再疼臣妾些，臣妾怕是要离不开了。',
               '（笑）臣妾嘴上不说，心里却盼着您多宠一回。'],
        high: ['（靠着你不愿动）陛下这般疼臣妾，臣妾都舍不得走了。',
               '（把你的手贴在自己颊边）得了您的宠，连雨夜都不怕了。',
               '（轻声）您这样待臣妾，臣妾只想着怎样也让您高兴。']
      },
      /* 久未探望：不控诉，只把数着日子等说出来。 */
      MISS: ['（轻声）您有{days}日没来了，臣妾把那盏灯也留了{days}夜。',
             '（翻了翻旧书）您不在的这些天，臣妾连话都少说了。',
             '（抬眼）原来等一个人，是会把日子数清楚的。',
             '（把茶盏续上）您再不来，臣妾怕是要对着影子说话了。'],
      /* 「陪我说说话」是她开口讲自己的一天，不是把话头推回给玩家。 */
      COMPANION_LEAD: {
        wen:  ['（把书合上，挨着你坐下）臣妾今日先说一桩小事：',
               '（把茶盏推近）今儿翻书时碰见一件有意思的：',
               '（看着你，声音放轻）那臣妾先讲，您再接。'],
        huo:  ['（凑到你身边，眼睛一亮）臣妾今日可攒了话！先说这个——',
               '（拽了拽你的袖子）您听着，臣妾今日遇上件好玩的：',
               '（掰着手指）臣妾先报一件，您再报一件，好不好？'],
        qing: ['（收了棋子，在你身边坐下）臣妾今日……也没什么，就是想告诉您：',
               '（把琴谱合上）坐吧。臣妾先说一句：',
               '（安静了一会儿）今儿有件小事，臣妾想讲给您听：'],
        mei:  ['（挨着你坐下，笑意先到眼尾）臣妾今日有一件想说的话：',
               '（拈着花瓣）您先听臣妾讲，今儿臣妾……',
               '（把扇子合了）不急，臣妾陪您坐着。先说臣妾这边的：'],
        duan: ['（把账册合上，坐近些）臣妾今日理账时见了一件事：',
               '（正色）既叫臣妾陪着，臣妾先报一桩：',
               '（把茶推到你手边）今日库房里有个小插曲，臣妾说给您听：'],
        jue:  ['（别过脸，声音却软了）哼，臣妾才不是特意找话说……今儿有件事：',
               '（嘴硬地坐近）您要听就听，臣妾先说了：',
               '（小声）臣妾今日碰见一桩怪事，先告诉您：'],
        min:  ['（眨眼）陛下猜，臣妾今日先说哪件？……先说这个：',
               '（掰手指）臣妾攒了两件，先讲最好玩的那件：',
               '（笑着凑近）那臣妾先开口，您可不许走：'],
        chou: ['（把毯子拉到你膝上）雨还在下。臣妾今日听见一件事：',
               '（抬头，眼里一点亮）坐近些，臣妾慢慢说给您听：',
               '（轻声）臣妾今日没做什么，倒想起一桩小事：']
      },
      REPLY: {
        wen:  ['（手里的针线停住，耳根一点点红了）陛下这话……臣妾记下了。',
               '（低头把茶盏挪正，半晌才抬眼）臣妾也在。',
               '（轻轻应一声）您今日说的话，臣妾会藏好。',
               '（把脸侧开一点，唇角却没压住）……您再说一遍，臣妾没听清。'],
        huo:  ['（眼睛一下亮了）真的吗？臣妾今日一整晚都要高兴了！',
               '（拽住你的袖口晃了晃）陛下再说一遍，臣妾要听第二遍！',
               '（凑近了些）那臣妾也告诉您一句——臣妾很喜欢您。',
               '（笑得停不下来）好了好了，臣妾知道了，您别说得这么认真嘛。'],
        qing: ['（停了一息）嗯。臣妾知道。',
               '（别开眼）……这种话，不必说得这样直。',
               '（指腹在琴弦上按了一下）臣妾听见了。',
               '（把棋子在指间转了半圈）陛下今日，倒不像平日。'],
        mei:  ['（轻轻靠过来）陛下这样说，臣妾这一日便不算白等。',
               '（抬眼看你，笑意漫上来）臣妾也喜欢陛下。',
               '（拈着花瓣的手顿了顿）您再说，臣妾怕是要当真了。',
               '（把扇子合了，搁在你手边）臣妾不走了，就陪您坐会儿。'],
        duan: ['（正色）臣妾亦念着陛下。只是宫中规矩，不好常来。',
               '（垂眸）陛下厚爱，臣妾记在心里。',
               '（把账册合上）这话臣妾收下了。',
               '（耳尖微红，却仍端坐）陛下……慎言。臣妾听见了。'],
        jue:  ['（别过脸）谁想您了。……臣妾只是恰好闲着。',
               '（脸一红）说、说什么呢！……臣妾没听见。',
               '（哼了一声）哼，算您有良心。……才没有高兴。',
               '（把披风往你肩上一搭）少说两句，坐着吧。'],
        min:  ['（眨眼）臣妾猜到了。陛下这几日的折子，批得比往常快。',
               '（笑）这话臣妾可要记下来，往后好拿来打趣陛下。',
               '（掰着手指）那臣妾也算一句——臣妾也喜欢您。',
               '（把一颗糖塞到你手里）给。甜的，配这话正好。'],
        chou: ['（低声）臣妾也想。想得夜里睡不着。',
               '（眼里有水光）陛下肯说，臣妾就知足了。',
               '（握住你的手）这句臣妾记一辈子。',
               '（把脸埋低了些）……臣妾听见了。真的听见了。']
      },
      DEEP: {
        wen:  ['（悄悄把你的手拢进袖里）这回不躲了。',
               '（把额头轻轻靠过来）臣妾也舍不得您。'],
        huo:  ['（整个人靠过来）那臣妾天天说给您听！',
               '（踮脚在你耳边说了一句）……听见了吗？'],
        qing: ['（没有躲开）嗯。这句臣妾收下了。',
               '（手指轻轻勾住你的袖口）别走。'],
        mei:  ['（把你的手贴在自己脸侧）那就不必说了。臣妾知道。',
               '（低声）今夜不走了。就在这儿。'],
        duan: ['（终于松开记录的手）这一句，臣妾不记档。只记心里。',
               '（向你挪近半寸）规矩之外，臣妾也愿意。'],
        jue:  ['（小声）……那您也别说出去。',
               '（别过脸，手却没抽回去）哼。就这么坐着。'],
        min:  ['（把头靠过来）臣妾早算到您会这样说。',
               '（笑着）那这笔账臣妾记着——您欠臣妾一句，天天说。'],
        chou: ['（把你的手贴得更紧些）臣妾怕您只是一时兴起。',
               '（低声）可臣妾还是信了。']
      },
      /* 情绪细分：害羞 / 高兴 / 动情 / 愧疚，各给动作神态。
         接在性格台词之后，保证「她说的是哪种喜欢」读得出来。 */
      MOOD: {
        fond:    ['（耳尖一热，垂下眼去）',
                  '（唇角压不住，先笑出了声）',
                  '（手指攥了攥袖口，又慢慢松开）'],
        longing: ['（眼神软下来，半晌没出声）',
                  '（把手轻轻覆上来，没说话）',
                  '（喉间轻轻应了一声）'],
        guilt:   ['（愣住，先摇了摇头）',
                  '（眉心一蹙，把你的手拢住）',
                  '（低声）不要紧。'],
        other:   ['（眼里亮了一下）',
                  '（微微一怔，才抬眼）',
                  '（把脸侧开一点，没躲远）'],
        companion: ['（挨着你坐下）臣妾陪着您。',
                    '（把茶盏续上）想说什么，臣妾都听着。',
                    '（轻轻应了一声）今晚哪儿也不去。']
      },
      /* 主动亲近：亲密档越高越敢抱、敢亲。只写肌肤与线条，不写过程。 */
      ACTIVE: {
        wen:  ['（忽然伸手抱住你，脸贴在肩头）',
               '（踮起一点，在你额上轻轻碰了一下）',
               '（把袖中的手抽出来，主动覆上你的手背）'],
        huo:  ['（整个人扑过来抱住你）',
               '（捧住你的脸，重重亲了一下脸颊）',
               '（挂在袖子上不肯松手）'],
        qing: ['（无声地靠过来，额头抵在你肩上）',
               '（抬眼看了你一息，轻轻碰了碰你的唇角）',
               '（把手伸过来，扣住你的袖口）'],
        mei:  ['（主动偎进怀里，仰脸看你）',
               '（在你唇上轻轻落了一下，又笑着躲开）',
               '（把你的手拉到自己颊边，没有放开）'],
        duan: ['（规矩之外，主动上前抱住你）',
               '（低头在你额上碰了一下，耳根却红了）',
               '（把你的手拢在掌心，没有退开）'],
        jue:  ['（嘴上不饶人，人却扑过来抱住）',
               '（飞快地在你脸上亲了一下，别过脸）',
               '（拽住你的袖子，不肯松）'],
        min:  ['（笑着扑过来挂在你身上）',
               '（凑近在你耳边亲了一下，说：这回不算赌）',
               '（把你的手拉过来，贴在脸颊上）'],
        chou: ['（轻轻抱住你，把脸埋在肩窝）',
               '（含着水光抬眼，在你唇角碰了一下）',
               '（握住你的手，迟迟不肯松开）']
      }
    },
    /* 侍寝「榻前一句」：确认召幸后、大屏前，只说一句。
       只加 1 点宠爱，不动受孕链路；也不改大屏的过场文案。 */
    SLEEP: {
      OPEN: '她替你解开外袍的系带，手停了一停，抬眼：「陛下今日，累不累？」',
      KINDS: [
        { id:'hold',  name:'抱住她', hint:'什么也不说' },
        { id:'tired', name:'说累',   hint:'今日确实累了' },
        { id:'ok',    name:'说还好', hint:'不想让她担心' }
      ],
      REPLY: {
        hold:  '（她没再问，把脸埋在你肩上，手在你背后轻轻拍了两下）',
        tired: '「那今夜什么都不必想。」她把灯拨暗了些，「臣妾在。」',
        ok:    '（她看了你一会儿，没拆穿）「嗯。那便歇着。」'
      },
      ENCOURAGE: ['明日的事，明日再拿下。今夜先养足精神。',
                  '养足了精神，明日才好动手。'],
      DOTE: 1
    },
    MEMORY_LINE: '她记住了：{text}',

    /* ============================================================
       12-04 对话引擎 v2：五层判定 + 四段拼句
       ------------------------------------------------------------
       判定优先级：意图 > 对象 > 情绪 > 强度 > 语气
       拼句：起(HOLD) + 承(ECHO) + 转(TURN) + 收(BODY)
       - 轻 → 起 + 收
       - 中 → 起 + 承 + 收
       - 重 → 起 + 承 + 收（30% 只回动作；禁用「转」与说教）
       ============================================================ */
    TALKX: {
      /* 意图：决定她先做什么。顺序即优先级。 */
      /* 12-04 打分制：长词、转折后半句得分高；「会不会」不再抢担心的话。 */
      INTENT: [
        { key:'blame',    words:['我太菜','我不行','废物','没救了','配不上','我真差','我太笨',
                                 '一无是处','丢人','我没用','很没用','真没用','我不配'] },
        { key:'approve',  words:['是不是','你说','对不对','你觉得我','我是不是','算不算'] },
        { key:'brag',     words:['成了','拿下','通过了','跑通了','录用了','中了','终于','搞定','突破了',
                                 '挺顺','顺了','顺利','顺当','不错','挺好','很好','开心','高兴',
                                 '做成了','搞定了','顺下来了'] },
        { key:'ask',      words:['怎么办','你觉得','能不能','可不可以','要不要','该怎么'] },
        { key:'coax',     words:['嘛','啦','好不好','陪我','抱抱','亲','撒娇'] },
        { key:'complain', words:['又','总是','老是','凭什么','一直','天天','每次都'] },
        { key:'vent',     words:[] }
      ],
      /* 强度：重 → 不说教、不问问题。「真的/一直」太宽，已移出。 */
      DEGREE: {
        heavy: ['受不了','受够','崩了','快疯','撑不住','三个月','一整年','活不下去'],
        light: ['有点','稍微','一点点','还好','罢了','一下下']
      },
      /* 语气：决定句式。「吗/呢」太宽，已移出。 */
      TONE: {
        hesitate: ['……','算了','不知道怎么说','也说不清'],
        ask:      ['是不是','难道','凭什么'],
        probe:    ['要不要','可不可以','你觉得','能不能'],
        exclaim:  ['！','!']
      },

      /* ---------- 起：接住情绪（14 类 × 3） ---------- */
      /* 起：每类 4 句，生活化优先；正向类别先同喜，不派任务。 */
      HOLD: {
        selfblame:['不是。','这话您说得轻了。','您骂自己这一句，臣妾不接。',
                   '（把茶盏往你手边推了推）先喝一口，再说。'],
        longing:  ['臣妾也在想。','（没接话，把手覆在你手背上）','想就说出来，不必憋着。',
                   '（把灯拨亮些）臣妾今夜不睡，等您回来。'],
        fond:     ['（耳根红了红）','这话臣妾记着了。','……陛下今日怎么了。',
                   '（低头笑了一下）您今天倒会说。'],
        guilt:    ['不必说这个。','臣妾没怪过您。','（摇头）',
                   '（把点心碟往你手边挪）先吃点东西。'],
        lonely:   ['臣妾在。','一个人待久了，是会这样。','（挨着你坐下）',
                   '（没劝，只把椅子挪近了半尺）'],
        wronged:  ['受着了就是受着了。','这事不全是您的错。','（把茶推近）先喝口热的。',
                   '（轻轻拍了拍你的袖口）臣妾看见了。'],
        unfair:   ['确实不像话。','臣妾听着都替您不平。','（皱眉）这算什么道理。',
                   '（把扇子往桌上一搁）气人也得有个边。'],
        proud:    ['这一步是您挣来的！','（眼睛亮了）真的？','臣妾就知道。',
                   '（笑着替你倒了杯茶）好消息，该多说两句。'],
        afraid:   ['（把灯挪近）臣妾在这儿。','怕也寻常。先站稳这一步。',
                   '（没催，只陪着）','（挨近些）这一刻，先只管眼前。'],
        annoyed:  ['又是这一处？','这股劲臣妾看见了。','（把茶盏往你手边推了推）',
                   '恼就恼一会儿，茶别凉了。'],
        tired:    ['累是真的。','（把靠枕挪过来）','先缓一缓，臣妾陪着。',
                   '（替你松了松领口）歇一歇，不急。'],
        empty:    ['提不起劲就先坐着。','（没催，只坐在旁边）',
                   '（把窗推开一条缝）透口气。','（陪着）臣妾不逼您。'],
        lost:     ['不知道值不值的人，多半还在往上走。','停在原地的人才不问这句。',
                   '（想了很久）臣妾也说不好。','（陪你坐着）慢慢想，不急。'],
        good:     ['真好，这一下顺了！','（笑）臣妾替您高兴。',
                   '（笑着替你拢了拢袖口）好，今日该高兴。','（眼睛弯了弯）好消息，臣妾也跟着亮堂。'],
        parting:  ['（指尖一紧）这一去，几时回？','（没拦你，只把披风替你拢好）',
                   '（声音轻了）臣妾不留您，只在这里等。',
                   '（把灯芯挑亮）走了这一程，臣妾替您留着光。'],
        reunion:  ['（眼睛一下亮了）您回来了！','（整了整衣襟，唇角先压不住）',
                   '（把手伸出来，又缩回袖里）可算见着了。',
                   '（迎上前，替你拂去袖上一点尘）']
      },

      /* 没命中情绪时的起句：按对象给一句，避免永远是「嗯，臣妾听着」 */
      HOLD_ABOUT: {
        her:   ['（她抬眼看你）','嗯。','（把手里的东西放下）',
                '（挨着你坐下）您慢慢说。'],
        work:  ['嗯，臣妾听着。','（把灯挪近些）您慢慢说。',
                '（替你把案上的纸理齐）先缓一缓。','（没插话，只把茶续上）臣妾陪着。'],
        life:  ['（她把手里的活计放下了）','嗯。这些事，臣妾听着。',
                '（把碟子往你手边挪）','（点点头）家里的事，慢慢说。'],
        world: ['（她听住了）','（皱眉）您说。',
                '（把手里的针线搁下）','（想了想）外头的事，臣妾听着。'],
        self:  ['嗯。','（看着你，没催）',
                '（笑）这样啊。','（把茶盏推近）倒也新鲜。']
      },

      /* ---------- 承：具体回应（对象 × 意图） ---------- */
      /* 承：对象 × 意图，5×7 全补齐；每格 2–3 句。缺格时原来直接不拼「承」，
         现在任何组合都接得住话。 */
      ECHO: {
        work: {
          vent:     ['这股劲别散，拿去改下一版。','把最怕的那一步写下来，拆成明天能做完的一件。',
                     '（把灯挪近）今晚就到这儿，剩下的明日再说。'],
          approve:  ['三个月做不出来，是这道题难，不是您不行。','您要真不行，撑不到第三个月。',
                     '陛下是什么样的人，臣妾心里有数。'],
          brag:     ['这一下成了，臣妾替您高兴。','臣妾给您记下了，这一回值得记。',
                     '这一版是您自己做出来的。'],
          blame:    ['骂自己一句，进度不会因此多一格。','把手边最小的一步做了。',
                     '（把茶推近）先喝一口，再改那一处。'],
          complain: ['该说的话备齐，别让这一下白受。','先把手里这步走完，再论其余。',
                     '该记的记下，别让这一下白受。'],
          ask:      ['臣妾也拿不准，您心里偏向哪边？','（想了想）这事臣妾说不好，您自己怎么想？'],
          coax:     ['（笑）陛下今日倒会撒娇。','（替你理了理袖口）好了好了，臣妾听着。'],
          lost:     ['（陪你坐着）答案多半在做出来的东西里。','先把明天那一件写了，别的慢慢想。']
        },
        her: {
          vent:     ['臣妾听着，您说。','（点头）臣妾在这儿。','（把灯挑亮）臣妾哪儿也不去。'],
          approve:  ['臣妾没觉得您是这样的人。','您对臣妾，向来不必这样小心。',
                     '陛下是什么样的人，臣妾心里有数。'],
          coax:     ['（笑）陛下今日嘴甜。','这话臣妾可要记下来。','（笑着摇头）真是拿您没办法。'],
          blame:    ['您对臣妾，不必这样苛。','臣妾眼里，您不是这样的。',
                     '（把茶盏塞进你手里）先喝。'],
          brag:     ['（眼睛一亮）真好！臣妾也替您高兴。','（轻轻拍手）陛下真厉害。'],
          parting:  ['（攥住袖口）走了以后，臣妾把灯留着。','（没多问，只看着你走远）',
                     '（低声）早些回来，好不好。'],
          reunion:  ['（眼睛一亮）您可算回来了，臣妾等这一日好久了。',
                     '（笑着迎上去）这回不走了吧？','（把茶盏递到你手里）先坐下，慢慢讲。'],
          ask:      ['（侧头想了想）陛下想听臣妾说哪一种？','（把书合上）您问，臣妾答。'],
          complain: ['（皱眉）谁惹陛下不痛快了？','（把扇子递过去）消消气。'],
          lost:     ['（陪你坐着）不急，慢慢想。','（轻轻按住你的手）臣妾在这儿。']
        },
        life: {
          vent:     ['这些事臣妾帮不上，但可以听。','家里的事，最磨人。',
                     '（把点心推过去）先吃点东西。'],
          approve:  ['臣妾不好替您断。','这事臣妾插不上嘴。','家里的事，臣妾不好替您拿主意。'],
          blame:    ['家里的事，不该您一个人扛。','您已经做得很多了。',
                     '（轻轻握住你的手）别一个人扛。'],
          ask:      ['（想了想）臣妾说不好，陛下自己拿主意。','（把茶推近）您先说说，臣妾听着。'],
          coax:     ['（笑）陛下也有撒娇的时候。','（拍拍你的手）好啦，臣妾陪着。'],
          brag:     ['（点头）这是好事。','（笑）家里听见该高兴了。'],
          complain: ['（皱眉）家里的事最磨人。','（把茶续上）慢慢说。'],
          lost:     ['（陪着）慢慢想，不急。','（轻声）臣妾在这儿。']
        },
        world: {
          vent:     ['臣妾不懂这些。您是怎么看的？','外头的事，臣妾知道得少。',
                     '（听住了）后来呢？'],
          approve:  ['臣妾不敢妄议，只盼陛下慎断。','这事臣妾说不好。',
                     '外头的事，臣妾知道得少。'],
          ask:      ['（想了想）臣妾说不好，陛下怎么看？','（把茶推近）您接着说。'],
          coax:     ['（笑）陛下跟臣妾也来这一套。','（轻轻点头）好，臣妾听着。'],
          brag:     ['（眼睛一亮）这是好事啊。','（笑）陛下说得有理。'],
          complain: ['（皱眉）确实叫人不痛快。','（把扇子合上）慢慢说。'],
          blame:    ['外头的事，不全在您身上。','（把茶推近）先别把过错都揽过来。'],
          lost:     ['（想了想）这里头怕不止一层。','（陪着）陛下慢慢理。']
        },
        self: {
          vent:     ['臣妾听着。','嗯。您说。','（笑）这样啊，臣妾听着挺有意思。'],
          blame:    ['这不是「菜」，是还没做完。','您骂自己这一句，臣妾不认。',
                     '（把茶推近）先喝一口。'],
          brag:     ['这一下，臣妾替您高兴。','该记下来。','（笑着）好，臣妾记下了。'],
          lost:     ['先把明天能做的那一件写下来。','答案会跟着做出来的东西来。',
                     '（陪你坐着）慢慢想。'],
          approve:  ['（想了想）陛下心里其实有数吧？','臣妾说不好，您自己怎么想？'],
          coax:     ['（笑）陛下今天倒黏人。','（挨着你坐下）好了，陪您坐着。'],
          complain: ['（皱眉）谁惹您了？','（把茶续上）慢慢说。'],
          ask:      ['（想了想）陛下想问什么？','（把书合上）您说，臣妾听着。']
        }
      },

      /* ---------- 对「她以外的事」：只倾听、陪着、同喜同悲 ----------
         不分析、不派任务。实验不顺她的反应是「陪着您」，不是「改下一版」。 */
      LISTEN: {
        low:    ['（把茶盏往你手边推了推）臣妾陪着您，不劝。',
                 '（挨近些）不痛快就说，臣妾听着。',
                 '（轻轻应了一声）这事搁谁身上都难。',
                 '（没插话，只把灯拨亮了些）您说，臣妾听着。'],
        high:   ['（眼睛亮了）臣妾也替您高兴！',
                 '（笑）这样的好事，该多说两件。',
                 '（替你把茶续上）好消息，臣妾听着呢。'],
        mid:    ['（听着）后来呢？',
                 '（陪着）臣妾在这儿。',
                 '（把点心碟往你手边挪了挪）您慢慢说。']
      },

      /* ---------- 转：反问（重情绪时禁用） ---------- */
      TURN: {
        approve: ['您心里其实已经有答案了吧？','那您自己怎么想？',
                  '（歪头）陛下问臣妾，还是问自己？'],
        lost:    ['若不用管别人，您想选哪条？','这一步，是您想走，还是别人要您走？',
                  '（把棋子推回你手边）落哪一子，您说了算。'],
        brag:    ['最想告诉谁？','（笑）后来呢？臣妾想听。','（笑）说说看，怎么成的？'],
        blame:   ['臣妾听见了，可这话臣妾不接。',
                  '（轻轻按住你的手）您不必对自己这样。',
                  '这样的念头，臣妾替您搁一搁。']
      },

      /* ---------- 收：身体动作（按亲密度档 0–3） ---------- */
      BODY: {
        0: ['（把茶搁下，退到三步外）','（垂着眼，没再说话）',
            '（替你把帘子放下，自己站远了些）'],
        1: ['（把茶推近半寸）','（替你理了理案上的纸）',
            '（把点心碟往你手边挪了挪）'],
        2: ['（挨着你坐下，没说话）','（把手覆在你手背上）',
            '（把披风往你肩上拢了拢）'],
        3: ['（什么也没说，只把灯拨亮了些）','（靠过来，额头抵在你肩上）',
            '（把你的手拢进袖里，没松开）']
      },
      /* 正向专属收尾：同喜时不拉远、不劝「慢慢说」。 */
      BODY_POS: {
        0: ['（眼睛亮了亮）','（轻轻拍了拍手）','（把茶盏往你手边推了推）'],
        1: ['（笑着替你把茶续上）','（耳尖微微红了）','（把点心碟往你手边挪了挪）'],
        2: ['（挨近些，笑意没退）','（轻轻握住你的手）','（把披风往你肩上拢了拢）'],
        3: ['（整个人靠过来，笑着抱住你）','（把脸贴在你肩头，没松手）',
            '（靠在你身边，眼睛亮着）']
      },

      /* ---------- 陪伴浓度：随喜爱档加码（0 生疏 → 3 相知） ---------- */
      WARM: {
        0: ['（陪着，不催你）','（把茶盏留在你手边）'],
        1: ['（替你挡了窗外的风）','（把灯芯挑亮了些）'],
        2: ['（肩膀挨过来一点，没出声）','（把披风往你膝上搭了搭）'],
        3: ['（手覆在你手背上，没舍得收回）',
            '（往你身边挪了半寸，灯正好照着两个人）',
            '（忽然抱住你，脸贴在你肩头）']
      },

      /* ---------- 她也有事：每人三件小事，按顺序轮，像日子往前走 ---------- */
      HER_NEWS: {
        wen:  ['臣妾今日把窗下的书晒了，翻到一页有前朝的批注。',
               '那页批注臣妾抄了半张，墨还没干。',
               '抄好的那张臣妾压在砚台下，等您回来看。'],
        huo:  ['臣妾今日学着做了一样小食，本想留给您，结果自己先尝完了。',
               '第二回做总算没糊，臣妾给您留了一块在碟子里。',
               '碟子臣妾盖着呢，您再不来要凉了。'],
        qing: ['窗下坐了一下午，把一册旧谱翻完了。',
               '有一处指法臣妾改了三回，才顺手。',
               '改好的那一段，臣妾弹给您听？'],
        mei:  ['臣妾今日绣了半朵花，针脚歪了，拆了重来。',
               '拆过之后反倒顺了，颜色也选定了。',
               '绣好的那一瓣臣妾留着，等凑成一朵给您看。'],
        duan: ['理了六宫的账，又看了两处库房。都是分内事。',
               '今日的账臣妾核了两遍，数目都合上了。',
               '合上的账册臣妾搁在案头，您要看随时翻。'],
        jue:  ['……臣妾今天什么也没干。就是等您。',
               '等久了，臣妾把您那本书翻了两页。',
               '翻到夹着书签那一页，臣妾才合上。'],
        min:  ['臣妾把您上回提的那本书找出来了，在第三格。',
               '第三格底下还压着一张旧签，臣妾没敢动。',
               '您什么时候有空，臣妾陪您一起翻。'],
        chou: ['臣妾今日没做什么。听了半日雨。',
               '雨停后臣妾把那盆花搬进屋了。',
               '花还湿着，臣妾拿布垫了垫。']
      },

      /* ---------- 她会沉默：6% 只回动作 ---------- */
      SILENT: ['（把灯芯挑亮了些）','（把窗掩了半扇）','（在你身边坐下，没开口）',
               '（把茶盏续了半盏热的）','（替你把散着的纸压平）',
               '（看了你一眼，又低头去了）'],

      /* ---------- 记忆入句：偶尔接上她记得的那句话 ---------- */
      RECALL: ['（把茶放下）您上回说「{text}」，臣妾记着呢。',
               '（想了想）上回那句「{text}」，臣妾后来还琢磨过。',
               '（抬眼）「{text}」——这话臣妾没忘。',
               '（轻轻点头）您上回说的「{text}」，今日倒接上了。'],

      /* ---------- 时辰/状态：只在界面传了 ctx 时才注入 ---------- */
      TIME: {
        dawn:  ['（窗外刚亮）先喝口热的。','（晨光落在案上）今日还长。'],
        noon:  ['（日影移过窗纱）歇一歇再忙。','（蝉声吵）臣妾给您倒了凉茶。'],
        night: ['（更漏响了）夜深了，臣妾还醒着。','（把灯芯挑亮）不急，慢慢说。']
      },
      STATE: ['案上还有 {n} 折，您想先从哪一折说起？',
              '待批的折子臣妾理好了，共 {n} 件。',
              '该办的折子还没办完，臣妾不催，只记着。'],

      /* ---------- 组合规则 ---------- */
      RULE: {
        NEWS_RATE: 0.3,        /* 她也有事的概率 */
        SILENT_RATE: 0.05,     /* 只回动作的概率 */
        HEAVY_SILENT: 0.3,     /* 重情绪下只回动作的概率 */
        HEAVY_BAN_TURN: true,  /* 重情绪禁用反问 */
        RECALL_RATE: 0.25,     /* 接上记忆的概率 */
        TIME_RATE: 0.2,        /* 时辰一句 */
        STATE_RATE: 0.2,       /* 待批折数一句 */
        POSITIVE_BONUS: 2,     /* 情绪打分：正向略占优（他本来偏正向） */
        WARM_RATE: 0.25        /* 陪伴浓度基础概率，实际按亲密档 0/1/2/3 递增 */
      }
    },
  },

  /* ============================================================
     12-04 关系门：三道门，跨档时各开一场
     ------------------------------------------------------------
     g1 她改口（相熟 25）· g2 她的过去（亲近 50）· g3 她的选择（相知 75）
     每门每性格一场；三选一；留下的东西不可逆、不可转移。
     门不自动弹：跨档后名册出现「听她说」，点了才演，不点就一直留着。
     ============================================================ */
  RELATION: {
    /* 门通过后她的称呼：门一之前只称陛下，之后特定时刻可称您/你 */
    ADDRESS: { before: '陛下', after: '您', deep: '你' },
    /* 过门给的一点分量：不多，够让她在名册里往上挪一格 */
    GAIN: { favor: 2, dote: 3 },
    /* 门界面上的几句固定话（不随性格变，只做提示） */
    UI: {
      TITLE: '她好像有话想说',
      KEEP: '（这一层没过去。她的话还留着，往后再说。）',
      DONE: '这一场过去了。'
    },
    GATES: [
      { key:'g1', name:'她改口', tier:1, hint:'她似乎有话想说',
        scenes: {
          wen: { place:'茶烟在两人之间浮了一层。',
            act:'她把盏搁在你手边，没有像往常那样退开。',
            say:'「陛下……臣妾可以坐得近些么。」',
            choices:[
              { id:'ask',  name:'问她今日怎么了', reply:'「今日怎么想起问这个。」她低头笑了笑，「臣妾只是……想离得近一点。」', reward:{ address:'您' } },
              { id:'sit',  name:'让她坐下',       reply:'（她挨着你坐下，手放在膝上，没敢碰你）', reward:{ address:'您' } },
              { id:'quiet',name:'继续看折子',     reply:'（她站了一会儿，自己退了半步，把茶又往前推了推）', reward:null }
            ] },
          huo: { place:'她抱着棋盘进来，脚下比平日快。',
            act:'把棋盘往案上一放，人已经坐下了。',
            say:'「今天我坐这边，不许赶我。」',
            choices:[
              { id:'laugh',name:'笑她',     reply:'（她哼了一声，先落了一子）「笑什么，输了可不许赖。」', reward:{ phrase:'今天我坐这边' } },
              { id:'ask',  name:'问为什么', reply:'「因为那边离你远。」她说得理直气壮，耳朵却红了。', reward:{ address:'你' } },
              { id:'quiet',name:'随她',     reply:'（她偷偷看你一眼，见你没赶，落子都轻快了）', reward:null }
            ] },
          qing:{ place:'灯芯结了花，屋里有股焦味。',
            act:'她站在门边，没进来，也没走。',
            say:'「……灯太暗了，我在这儿看着。」',
            choices:[
              { id:'call', name:'叫她进来',   reply:'（她进来把灯拨亮，站了一会儿，才在离你半步的地方坐下）', reward:{ address:'你' } },
              { id:'ask',  name:'问她怕什么', reply:'「不是怕。」她顿了顿，「是怕你一个人坐着。」', reward:{ address:'你' } },
              { id:'quiet',name:'不叫',       reply:'（她一直站到你把折子合上，才过来收拾）', reward:null }
            ] },
          mei: { place:'夜里的风把帘子掀起一角。',
            act:'她替你添了件外袍，手在你肩上多停了一息。',
            say:'「陛下这件袍子旧了。臣妾想给您做件新的。」',
            choices:[
              { id:'thank',name:'谢她',       reply:'（她笑了一下，把袍角理平）「那臣妾明日就量尺寸。」', reward:{ phrase:'臣妾想给您做件新的' } },
              { id:'ask',  name:'问她累不累', reply:'「不累。」她摇头，「做给您的东西，臣妾不觉得累。」', reward:{ address:'您' } },
              { id:'quiet',name:'嗯一声',     reply:'（她也没再多说，只把灯挪近了些）', reward:null }
            ] },
          duan:{ place:'案上摊着六宫的账册。',
            act:'她站在案侧，手按在账册边角上，迟迟没退。',
            say:'「陛下……臣妾有句话，不知当不当说。」',
            choices:[
              { id:'allow',name:'让她说',   reply:'「臣妾想，往后这些事，能不能让臣妾一同担着。」她说完就垂下眼。', reward:{ address:'您' } },
              { id:'ask',  name:'问她为何', reply:'「宫里的事，臣妾看得见，也想得明白。」她抬眼，「只是从前不敢说。」', reward:{ address:'您' } },
              { id:'quiet',name:'等她说',   reply:'（她等了半晌，到底没说，只把账册合上）', reward:null }
            ] },
          jue: { place:'她把针线筐搁在案角，人赖着不走。',
            act:'低着头穿针，穿了三次都没穿进去。',
            say:'「……臣妾不是故意坐这儿的。这儿亮。」',
            choices:[
              { id:'tease',name:'逗她',       reply:'（针一下扎了手，她慌忙把手指藏到身后）「您别笑！」', reward:{ phrase:'这儿亮' } },
              { id:'move', name:'把灯挪过去', reply:'（她愣了一下，小声说了句什么，你没听清）', reward:{ address:'你' } },
              { id:'quiet',name:'不理她',     reply:'（她赌气把针线筐收走，走到门口又回头看了一眼）', reward:null }
            ] },
          min: { place:'她把一叠纸按次序理好，压在你手边。',
            act:'指尖在最后一张上敲了两下，没走。',
            say:'「陛下，臣妾猜您今日有件难决的事。」',
            choices:[
              { id:'admit',name:'承认',       reply:'「那臣妾陪您想。」她拉过一张纸，「您说，臣妾记。」', reward:{ address:'您' } },
              { id:'deny', name:'否认',       reply:'「哦。」她应了一声，把纸收回去，「那臣妾明日再问。」', reward:null },
              { id:'ask',  name:'问她怎么看', reply:'（她想了想）「臣妾不敢替您断。不过臣妾看得出，您心里偏哪一边。」', reward:{ phrase:'您心里偏哪一边' } }
            ] },
          chou:{ place:'窗外有雨，落在阶前一声一声。',
            act:'她坐在下首，手里握着一盏凉了的茶。',
            say:'「陛下……臣妾有时想，若不在宫里，会是什么样子。」',
            choices:[
              { id:'ask',  name:'问她想在哪', reply:'（她怔了怔）「臣妾没想过。只是……想跟您说说话。」', reward:{ address:'你' } },
              { id:'hold', name:'握住她的手', reply:'（她的手一颤，没抽开，也没说话）', reward:{ address:'你' } },
              { id:'quiet',name:'不接话',     reply:'（她把凉茶放下，起身去换了一盏热的）', reward:null }
            ] }
        } },

      { key:'g2', name:'她的过去', tier:2, hint:'她有件旧事，从没提过',
        scenes: {
          wen: { place:'她在收一只旧匣子，动作比平常慢。',
            act:'匣底压着一方帕子，角上绣了个名字，被线划掉了。',
            say:'「这是臣妾入宫前绣的。」',
            choices:[
              { id:'ask', name:'问那名字是谁', reply:'（她把帕子翻过去）「一个没能等到的人。臣妾绣完那年，他就走了。」', reward:{ address:'你' } },
              { id:'keep',name:'让她收着',     reply:'（她仔细叠好放回匣底）「谢陛下不问。」', reward:{ address:'您' } },
              { id:'quiet',name:'不看',        reply:'（她把匣子合上，抱在膝上坐了很久）', reward:null }
            ] },
          huo: { place:'她翻出一只旧拨浪鼓，摇了两下，声音哑了。',
            act:'忽然笑出声，又停住。',
            say:'「臣妾小时候被送去学戏，半夜翻墙跑回来过。」',
            choices:[
              { id:'ask', name:'问她挨打了没', reply:'「挨了。跪了一夜。」她耸耸肩，「第二天还是跑了。」', reward:{ phrase:'第二天还是跑了' } },
              { id:'laugh',name:'笑她',       reply:'（她拍桌子）「您还笑！臣妾当时腿都软了！」', reward:{ phrase:'第二天还是跑了' } },
              { id:'quiet',name:'听她说',     reply:'（她把拨浪鼓搁下，没再讲下去）', reward:null }
            ] },
          qing:{ place:'她对着窗坐了很久，手里一枚旧玉佩。',
            act:'玉上有道裂，用金补过。',
            say:'「从前订过亲。人没等到，玉先碎了。」',
            choices:[
              { id:'ask', name:'问后来呢',   reply:'「后来他死在路上。」她说得很平，「臣妾那年十七。」', reward:{ address:'你' } },
              { id:'hold',name:'什么也不问', reply:'（她把玉收进袖里，手在你袖口碰了一下，就收回去）', reward:{ address:'你' } },
              { id:'quiet',name:'不接话',    reply:'（她把玉搁回窗台上，起身去添茶）', reward:null }
            ] },
          mei: { place:'她算账算到一半，笔停在纸上。',
            act:'账本边角有一行小字，是借据的数目。',
            say:'「臣妾进宫那年，家里欠着一笔债。」',
            choices:[
              { id:'ask', name:'问还清了吗', reply:'「还清了。」她顿了顿，「臣妾自己还的。」', reward:{ address:'您' } },
              { id:'help',name:'说要替她还', reply:'（她摇头）「早还完了。陛下不必。」', reward:{ address:'您' } },
              { id:'quiet',name:'不问',      reply:'（她把那行字涂掉了，继续算账）', reward:null }
            ] },
          duan:{ place:'她整理名册，翻到自己那一页时停住。',
            act:'页脚有一处改了名字的痕迹。',
            say:'「原本该进宫的不是臣妾，是臣妾的堂姐。」',
            choices:[
              { id:'ask', name:'问为何换了', reply:'「她病着。」她合上名册，「家里递了臣妾的名字。」', reward:{ address:'您' } },
              { id:'say', name:'说幸好是她', reply:'（她抬眼看了你一会儿）「臣妾也这样想。」', reward:{ address:'您' } },
              { id:'quiet',name:'不问',      reply:'（她把名册放回原处，压平了页角）', reward:null }
            ] },
          jue: { place:'她抄一份单子，字写得极慢。',
            act:'写到一半，把纸揉了。',
            say:'「臣妾识字晚。小时候被人笑过，说女子认字没用。」',
            choices:[
              { id:'ask', name:'问谁笑的',   reply:'「族里的先生。」她哼了一声，「臣妾记着呢。」', reward:{ phrase:'臣妾记着呢' } },
              { id:'say', name:'说她字好看', reply:'（她愣了一下，把揉了的纸展开抚平）「……您别哄我。」', reward:{ address:'你' } },
              { id:'quiet',name:'不接话',    reply:'（她重新铺了一张纸，一笔一笔写下去）', reward:null }
            ] },
          min: { place:'她拨着算盘，忽然停了。',
            act:'把算盘往旁边一推。',
            say:'「臣妾进宫，是替家里顶了一桩事。」',
            choices:[
              { id:'ask', name:'问什么事',   reply:'「一桩不该臣妾担的事。」她笑了一下，「都过去了。」', reward:{ address:'您' } },
              { id:'say', name:'说她不欠谁', reply:'（她看了你很久）「这话，臣妾等了很多年。」', reward:{ address:'你' } },
              { id:'quiet',name:'不问',      reply:'（她把算盘拉回来，继续拨）', reward:null }
            ] },
          chou:{ place:'她在灯下缝一件小衣裳，尺寸不像成人的。',
            act:'针脚很密，缝得很慢。',
            say:'「臣妾有个妹妹。入宫那年她六岁，此后再没见过。」',
            choices:[
              { id:'ask', name:'问想不想见', reply:'「想。」她低头穿针，「想了十年了。」', reward:{ address:'你' } },
              { id:'say', name:'说会替她找', reply:'（她手一抖，针扎了指腹，没吭声）', reward:{ address:'你' } },
              { id:'quiet',name:'不问',      reply:'（她把小衣裳叠好，收进箱底）', reward:null }
            ] }
        } },

      { key:'g3', name:'她的选择', tier:3, hint:'她替你做了一件事',
        scenes: {
          wen: { place:'你回殿时，她正跪在阶下，衣摆沾了泥。',
            act:'她抬头，先笑了一下。',
            say:'「那桩错，臣妾认下了。」',
            choices:[
              { id:'ask', name:'问她为什么', reply:'「认下来，陛下就不必分心。」她顿了顿，「臣妾只是不想您为难。」', reward:{ address:'你' } },
              { id:'lift',name:'扶她起来',   reply:'（她起来时腿软了一下，扶住你的手才站稳）', reward:{ address:'你' } },
              { id:'quiet',name:'不说话',    reply:'（她低着头，等你开口，一直等到天黑）', reward:null }
            ] },
          huo: { place:'她鞋上全是灰，进门先灌了半盏凉茶。',
            act:'把一封信拍在案上。',
            say:'「办成了！跑断了腿，不过办成了。」',
            choices:[
              { id:'ask', name:'问她跑了哪些地方', reply:'（她掰着手指头数，数到一半自己笑了）「反正都跑完了。」', reward:{ phrase:'跑断了腿，不过办成了' } },
              { id:'say', name:'说她傻',           reply:'「傻就傻。」她扬着下巴，「反正您的事，臣妾不嫌麻烦。」', reward:{ address:'你' } },
              { id:'quiet',name:'让她歇着',        reply:'（她往椅子上一瘫，很快睡着了）', reward:null }
            ] },
          qing:{ place:'她书案上多了一册抄本，字迹不是她的。',
            act:'你翻开，是你的旧稿，一字未改。',
            say:'「臣妾抄的。原本要散了。」',
            choices:[
              { id:'ask', name:'问她抄了多久', reply:'「三个月。」她把书合上，「夜里抄的，没耽误事。」', reward:{ address:'你' } },
              { id:'say', name:'说太费神',     reply:'（她摇头）「您写的东西，不该散。」', reward:{ address:'你' } },
              { id:'quiet',name:'把书收下',    reply:'（她看着你把书放进柜里，才转身去点灯）', reward:null }
            ] },
          mei: { place:'账房的人来报，说缺口补上了。',
            act:'她把一只空了的小匣子推到你面前。',
            say:'「臣妾的私房，都在这儿了。」',
            choices:[
              { id:'ask', name:'问她留了多少', reply:'「一文没留。」她笑，「臣妾有陛下，不必留。」', reward:{ address:'你' } },
              { id:'give',name:'说要还她',     reply:'（她按住你的手）「臣妾不要。您留着。」', reward:{ address:'你' } },
              { id:'quiet',name:'收下',        reply:'（她把匣子往前推了推，起身去倒茶）', reward:null }
            ] },
          duan:{ place:'六宫递上来三份折子，都压着没闹。',
            act:'她站在案前，眼下有青影。',
            say:'「陛下不在的三日，臣妾压下了。」',
            choices:[
              { id:'ask', name:'问她怎么压的', reply:'「一份一份讲道理。」她顿了顿，「讲不通的，臣妾就坐着不走。」', reward:{ address:'你' } },
              { id:'say', name:'说她辛苦了',   reply:'（她摇头）「分内的事。只是……臣妾怕做错。」', reward:{ address:'你' } },
              { id:'quiet',name:'让她去歇',    reply:'（她应了一声，走到门口又回头）「明日臣妾还来。」', reward:null }
            ] },
          jue: { place:'她袖口沾着别人的茶渍，回来得比平日晚。',
            act:'你一问，她就把脸别过去。',
            say:'「臣妾去求了个人。求谁不说。」',
            choices:[
              { id:'ask', name:'追问',       reply:'「不说。」她咬住下唇，「您知道了，往后就不好装作不知道。」', reward:{ phrase:'求谁不说' } },
              { id:'say', name:'说信她',     reply:'（她愣了很久，才小声说了句「哦」）', reward:{ address:'你' } },
              { id:'quiet',name:'不问',      reply:'（她把袖子往里收了收，坐下来给自己倒茶）', reward:null }
            ] },
          min: { place:'她摊开两本账，指着其中一页。',
            act:'指尖点在一处对不上的数目上。',
            say:'「臣妾查了七日。这一笔，有人动过。」',
            choices:[
              { id:'ask', name:'问她怎么发现的', reply:'「数目太齐了。」她笑，「做假账的人，总怕不整齐。」', reward:{ address:'你' } },
              { id:'say', name:'说多亏了她',     reply:'（她低头把账合上）「臣妾只是不想您被人蒙着。」', reward:{ address:'你' } },
              { id:'quiet',name:'先看账',        reply:'（她退到一旁，替你研墨）', reward:null }
            ] },
          chou:{ place:'天快亮时，她端着一碗药进来。',
            act:'碗沿还烫，她换了两回手。',
            say:'「臣妾熬了一夜。您昨夜咳了三次。」',
            choices:[
              { id:'ask', name:'问她怎么知道', reply:'「臣妾听着呢。」她低头，「您一咳，臣妾就醒。」', reward:{ address:'你' } },
              { id:'say', name:'说她也该睡',   reply:'（她摇头）「等您喝完。」', reward:{ address:'你' } },
              { id:'quiet',name:'接过药',      reply:'（她看着你喝完，才靠着案角睡着了）', reward:null }
            ] }
        } }
    ]
  },

  /* ---------- 12-04 夜话：三轮深聊 ----------
     固定三轮、五到八分钟，第 3 轮一定收，不让人陷进去。
     共用 TALK 的对象/情绪识别，但不走「下一步怎么走」的口径。
     铁律：不给建议、不诊断、不承诺「我懂你」；危机词直接停角色扮演。 */
  NIGHTALK: {
    ENABLED: true,
    MAX_PER_DAY: 1,          /* 每天最多主动邀约一次；自己点进来不限 */
    MAX_LEN: 80,             /* 一句最多 80 字，逼着说重点 */
    MEMORY_MAX: 5,           /* 夜话摘要单独存，最多 5 条 */
    FAVOR: 3, DOTE: 2,       /* 一次夜话的亲近（不占「相处一句」额度） */
    /* 危机词：命中即停止角色扮演，给求助渠道。不做任何安慰式表演。 */
    CRISIS: ['不想活','活着没意思','活着没意义','自杀','自残','伤害自己',
             '死了算了','想死','结束自己','撑不下去想死','不如死了'],
    CRISIS_REPLY: '……陛下这话，臣妾不敢当作寻常。臣妾只是个宫里的女子，接不住这个。' +
      '请一定让能接住的人听见——全国心理援助热线 12356，24 小时有人守。' +
      '今夜臣妾就在这儿，哪儿也不去。',
    /* 开场：不问「你怎么了」，只给一句好答的话 */
    OPEN: {
      wen:  '夜深了。今日最费神的是哪一件事？只说一件就好。',
      huo:  '陛下还没睡呀！那……今天什么事最让你头疼？',
      qing: '（把灯拨亮些）说吧。今日哪一件最费神。',
      mei:  '夜还长。陛下心里压着的那件事，说给臣妾听听？',
      duan: '（正襟坐好）请陛下说一件今日最费神的事。',
      jue:  '这么晚还不睡。……说吧，今天哪件事最烦。',
      min:  '臣妾猜陛下心里有事。挑一件最重的说，其余的先搁着。',
      chou: '（轻声）陛下若愿意，说说今天最难的那一件。'
    },
    /* 复述：事 + 情绪各一句，不评价 */
    REFLECT: {
      wen:  '你是说，{thing}。这让你觉得有点{emo}，是吗？',
      huo:  '哦——{thing}！难怪陛下脸色不对。是不是有点{emo}？',
      qing: '{thing}。……{emo}，是吧。',
      mei:  '臣妾听着，是{thing}，让陛下心里{emo}。',
      duan: '臣妾记下了：{thing}。陛下此刻，大约是{emo}的。',
      jue:  '{thing}？哼，换我我也{emo}。',
      min:  '臣妾理一理——{thing}，所以陛下{emo}。对不对？',
      chou: '（点头）{thing}……难怪陛下{emo}。'
    },
    /* 追问：一次只问一个具体的小问题，不问「为什么」 */
    FOLLOW: {
      selfblame:'这话臣妾不接。您先歇一歇。',
      afraid:  '（挨近些）此刻先只管眼前，旁的搁一搁。',
      annoyed: '最让你恼的是哪一下？',
      tired:   '是身体累，还是心里拖着走不动？',
      empty:   '这种提不起劲，是从什么时候开始的？',
      wronged: '当时你最想说的是哪一句？',
      unfair:  '换成你来做，你会怎么处置？',
      proud:   '那一刻，你心里第一个念头是什么？',
      lost:    '如果不用管别人的看法，你想选哪条？',
      lonely:  '今晚想找个人说话的时候，想到的是谁？',
      longing: '若真见着了，最想跟他说什么？',
      fond:    '你喜欢它哪一点？',
      guilt:   '如果现在能做一件小事补上，你会做什么？',
      good:    '这一下成了，最想告诉谁？',
      parting: '这一别，你最放心不下的是哪一件？',
      reunion: '再见着那一刻，你先说的是哪一句？'
    },
    FOLLOW_DEFAULT: '那时候，你最想做什么？',
    /* 对象比情绪更具体时，用对象的追问（家里的事不该问「最让你恼的是哪一下」） */
    FOLLOW_ABOUT: {
      her:  '这话，陛下在心里放多久了？',
      life: '这事家里其他人知道吗？',
      world:'陛下是怎么看这件事的？'
    },
    /* 收束：一句肯定 + 一个两分钟能做完的动作 */
    CLOSE: {
      wen:  '说出来了，就轻一点。{action}',
      huo:  '好啦好啦，说完了！{action}',
      qing: '话到这儿。{action}',
      mei:  '臣妾陪着。{action}',
      duan: '陛下今日已说得够清楚。{action}',
      jue:  '……行了。{action}',
      min:  '臣妾记下了。{action}',
      chou: '（轻轻应）{action}'
    },
    ACTIONS: [
      '起身倒一杯温水，喝完再坐回来。',
      '把窗推开一条缝，站三十秒。',
      '写下明天要做的第一件事，只写一件。',
      '把手机放到看不见的地方，五分钟。',
      '慢慢吸气四拍、呼气六拍，做三次。',
      '去洗把脸，回来再说别的。',
      '把桌上散着的东西收成一摞。'
    ],
    EMO_FALLBACK: '说不清的闷'
  },

  /* 12-03 妃子提醒：固定纪律锚点 + 自定义事项。
     cycle: daily=每天 / weekly=指定周几(0日1一4四) / monthly=每月几号。
     weekdays 用 JS getDay()。预设项只做提醒，不计 10h、不惩罚。 */
  REMIND: {
    /* 12-07：带 jump 的提醒项可在点「知道了」后直接跳到对应页面；
       今日有多个不同去处时弹选择器，只有一个就直接跳。 */
    JUMP_TARGETS: [
      { id:'summary', name:'总览' }, { id:'memorials', name:'奏折' },
      { id:'goals', name:'宏图' },   { id:'library', name:'文渊' },
      { id:'thesis', name:'修书' },  { id:'roster', name:'名册' },
      { id:'conquest', name:'征伐' },{ id:'treasure', name:'珍宝' },
      { id:'logs', name:'起居' }
    ],
    PRESETS: [
      { id:'p_msg',    cycle:'daily',   text:'9:00 处理消息（微信/QQ/邮件，30 分钟为限）' },
      { id:'p_archive',cycle:'daily',   text:'收工前 5 分钟归档：实验记录、文献标记、临时想法归位', jump:'library' },
      { id:'p_report', cycle:'weekly',  weekdays:[1,4], text:'向老师汇报进度（如实说小进展也算）' },
      { id:'p_review', cycle:'weekly',  weekdays:[5],   text:'周回顾 + 下周安排：写下判断，不只是看统计', jump:'logs' },
      { id:'p_compass',cycle:'monthly', day:1, text:'月度方向校准：这个月的努力，方向对吗', jump:'goals' }
    ],
    /* 妃子提醒台词：按性格，开场一句；count 为今日待办数 */
    LINES: {
      wen:  ['陛下，臣妾把今日要紧的事理好了，请过目。', '（轻展素笺）今日几桩事，臣妾替您记着呢。'],
      huo:  ['陛下来啦！今天还有几件事等您呢，快瞧瞧~', '（晃着小册子）喏，臣妾给您记的，一件都没落下！'],
      qing: ['（递上笺纸）陛下，今日之事，臣妾已列在此。', '（淡淡）该做的，臣妾都记着。'],
      mei:  ['（倚案轻笑）陛下，臣妾替您记着今日的事儿呢。', '（柔声）先看看这几桩，不急。'],
      duan: ['陛下，今日行程臣妾已备妥，请过目。', '（端正递上）今日要务在此，臣妾不曾遗漏。'],
      jue:  ['（别过脸）哼，臣妾才不是特地等您……这些事您自己看。', '（小声）臣妾怕您忘了，帮您记着罢了。'],
      min:  ['（抿嘴一笑）陛下，臣妾掐指一算，今日有几件事要办。', '（眨眼）都替您安排好了，省心吧？'],
      chou: ['（轻叹）陛下，臣妾怕您忙起来又忘了，替您记着呢。', '（柔声）今日这几桩，莫要太累。']
    },
    DEFAULT_LINE: '陛下，今日几桩事，臣妾替您记着。',
    DAILY_POPUP_KEY: 'lastPopupDate'
  },

  /* 12-03 知音提醒：隔一阵轻轻催一次奏折。
     起因：长时间不碰奏折，就越拖越不想打开；需要「一段时间的鼓励」把人拉回案前。
     原则：只提醒、不惩罚、不叠弹；专注中/有弹窗/已在奏折页时一律不打扰。
     12-07 起气泡无 ×、不自动收起，唯一出口是「去奏折」：静默并从此刻重新计时。 */
  NUDGE: {
    FIRST_MIN: 20,          /* 进殿 20 分钟还没看奏折 → 第一次 */
    BASE_MIN: 45,           /* 常规间隔 */
    ESCALATE: [45, 60, 90, 120],   /* 连点 × 后的间隔阶梯（分钟） */
    INTERVALS: [30, 45, 60, 90],   /* 设置里可选的固定间隔 */
    AUTO_HIDE_SEC: 45,      /* 兼容旧档；12-07 起气泡不再自动收起，只能点「去奏折」 */
    MAX_PER_DAY: 8,
    /* 12-07 专注收工后闲置提醒：20 分钟没再专注，只提醒一次 */
    IDLE_MIN: 20,
    IDLE_SNOOZE_MIN: 30,
    /* 12-08 收工选「休息一下」：5 分钟后弹右下角提醒 */
    REST_MIN: 5,
    REST_LINES: [
      '歇好了吗？案上还有 {n} 折，挑一折动动手就好。',
      '歇够 5 分钟了。不用多，先做一小段。',
      '缓过来了就回来坐一会儿，我在这儿等你。'
    ],
    IDLE_LINES: [
      '歇了 {min} 分钟啦。再坐一场就好，不必久。',
      '笔搁了 {min} 分钟。想接着写，随时开局。',
      '停了 {min} 分钟。要不要再推进一小段？'
    ],
    /* 台词按性格取，{n}=待批折数 {min}=今日专注分钟 {due}=三日内到期数 */
    LINES: {
      wen:  ['陛下，案上还有 {n} 折。挑最轻的一折，先做十分钟，余下的自会清楚。',
             '今日已专注 {min} 分，手感正好。再推一折，把今天做扎实。',
             '先开一折，把这一折做成，再谈其余。'],
      huo:  ['陛下！还有 {n} 折在案上呢，挑一折动动手嘛，动起来就不难啦。',
             '今天都做了 {min} 分钟了，再去案前瞄一眼？就一眼！',
             '先办最小的那折，办完臣妾给您记一功！'],
      qing: ['（把最上面一折推过来）先看这一折。其余的，等它。',
             '案上 {n} 折。一次一折，往前挪。',
             '今日已做 {min} 分。再批一折，别让手感凉了。'],
      mei:  ['陛下，臣妾陪您看一折。挑最不费神的那个，好不好？',
             '（轻声）{n} 折在案上。先做一点，往前挪一格。',
             '别急着都办完，但别停。臣妾给您留着茶。'],
      duan: ['案上 {n} 折，臣妾已按轻重理过。陛下先取最上这一折。',
             '今日已专注 {min} 分，再批一折，把进度往前挪一格。',
             '三日内有 {due} 折到期，臣妾已挪到最前面了。'],
      jue:  ['哼，{n} 折堆着不动，看着就烦。随便挑一折办了，省得惦记。',
             '（把折子往您面前一放）看一折，就一折。',
             '臣妾才不是催您……只是那堆折子太碍眼了。'],
      min:  ['陛下，臣妾有个省力法子——只挑一折，做十分钟。十分钟后再决定要不要继续。',
             '案上 {n} 折，先办最小的那折，开了头就顺了。',
             '今日 {min} 分已经到手，再添一折，把今天做满。'],
      chou: ['陛下，{n} 折在案上，臣妾怕您心里一直挂着。先看一折，挂念就少一分。',
             '（柔声）不必今天都办完，但今天得往前走一步。挑一折。',
             '今日已做了 {min} 分，正顺手。再看一折。']
    },
    DEFAULT_LINE: '案上还有 {n} 折。先挑一折，做起来。',
    NO_MEMORIAL_LINE: '案上还空着。要不要先立一折？写下一件今天真正想推进的事。'
  },

  /* 12-03 知音台词：妃子是志同道合的伙伴，正面直接地鼓励，不侍奉、不空话。
     原则：主语是「你做的事」，落在当下这一步；不提过去、不提前焦虑。
     与亲密剧情不同——日常沟通就正面说话，不用景起人承的侧面笔法。 */
  SOUL_LINES: {
    /* 破冰：还没开始时，给「开始」的勇气。不催结果，只劝动笔。 */
    start: {
      wen:  ['陛下，不必等想周全了才动笔。先写第一行，后头自然就跟上来了。',
             '臣妾看您对着纸久了。落一笔试试，写着写着心就定了。'],
      huo:  ['陛下，别想那么多啦——先把笔拿起来，写着写着就顺了！',
             '喏，纸都铺好了。先写一个字，剩下的臣妾陪您慢慢磨。'],
      qing: ['（把纸推到您手边）从第一行开始。旁的，等写了再说。',
             '想得太远，手就钝了。只管眼前这一行。'],
      mei:  ['陛下，臣妾陪您坐一会儿。您先起个头，好不好？',
             '别怕起得慢。笔一动，这事儿就已经成了一半。'],
      duan: ['陛下，万事起头最难，起了头便容易了。臣妾在此，您只管落笔。',
             '纸已铺好，墨也研匀。今日先做这一步，其余的不必急。'],
      jue:  ['哼，对着空纸发愣算什么本事。写第一行，臣妾看着您写。',
             '（把笔塞到您手里）别犹豫了，动起来再说。'],
      min:  ['陛下，臣妾有个法子——先不管好坏，写三行再说。三行之后，您自己就有主意了。',
             '（眨眼）先动笔，路是走出来的，不是想出来的。'],
      chou: ['陛下，臣妾知道您怕写不好。可空着的纸，才最可惜。先写一句试试？',
             '（轻声）不必一步到位。今日写下一句，就已经很好了。']
    },
    /* 封稿：想反复改时，给「停止」的勇气。肯定已完成，不评价好坏。 */
    seal: {
      wen:  ['这一版到此，臣妾替您收着。要改，容后再议。',
             '陛下今日已尽了心。稿子封起来，明日看它，眼光会不一样。'],
      huo:  ['封啦封啦！别再翻来覆去看啦——这一版，定了就是定了！',
             '（把稿子往您面前一合）好啦，这一版归档！臣妾给您记着呢。'],
      qing: ['（将旧稿压在镇纸下）这一版到此。往后再改，是下一版的事。',
             '看够了便收。多看的那一眼，不会让它更好。'],
      mei:  ['（轻轻合上稿纸）今日这一步，走得稳。剩下的，交给下一段缘分。',
             '陛下，别跟自己较劲了。封了它，臣妾陪您歇一歇。'],
      duan: ['此版已封，臣妾登记在册。若日后有改，另起新版便是。',
             '（端正收好）陛下今日这一步，走得稳当。'],
      jue:  ['行了，别再翻来覆去看了。封了稿，才算真的做完。',
             '（抢过稿子收好）哼，再改下去天都亮了。这一版，定了。'],
      min:  ['（合上稿子）收工！这一版记着四桩成果，臣妾替您数过了。',
             '陛下手快，臣妾记账。封了稿，咱们去看下一件事。'],
      chou: ['（替您把稿子收好）今日写到这般，已经很好了。别再苛责自己。',
             '陛下，歇一歇吧。这一版，臣妾替您守着。']
    },
    DEFAULT_START: '陛下，先动笔吧。写着写着，心就定了。',
    DEFAULT_SEAL: '这一版到此为止。您今日做得很好。'
  },

  /* 12-07 励志语录：嵌入式短句，不弹窗、不绑奖励。
     k: self=自写情境句 / quote=名言 / poem=诗句；by 为署名（self 为空）。
     名言含中国古典与外国现代，逐条署名；同句不连出、同作者一周不重复。 */
  /* 12-08 收工三问快捷选项：点选代替手填，各自可再「+ 自己写」。
     degree 单选；block/next 可多选（拼成一句）；自定义项存进 state 复用。 */
  WRAPUP_OPTIONS: {
    degree: ['顺畅', '一般', '卡住'],
    block: ['思路不清', '环境打扰', '时间不够', '工具卡壳', '没状态', '无'],
    next: ['接着做这一折', '先查资料', '换个切入口', '拆小一点', '歇一歇再来'],
    MAX_CUSTOM: 12
  },

  QUOTES: {
    START: [
      { t:'先写第一行，后头自然就跟上来了。', by:'', k:'self' },
      { t:'只做十分钟也算数，开个头比想周全更快。', by:'', k:'self' },
      { t:'不必等状态最好，手一动，状态就来了。', by:'', k:'self' },
      { t:'今天先挑最轻那一件，把它往前挪一格。', by:'', k:'self' },
      { t:'一次只做一折，做完再谈下一折。', by:'', k:'self' },
      { t:'把「想做」改成「正在做」，只差一次落笔。', by:'', k:'self' },
      { t:'千里之行，始于足下。', by:'老子《道德经》', k:'quote' },
      { t:'不积跬步，无以至千里。', by:'荀子《劝学》', k:'quote' },
      { t:'纸上得来终觉浅，绝知此事要躬行。', by:'陆游《冬夜读书示子聿》', k:'quote' },
      { t:'盛年不重来，一日难再晨。', by:'陶渊明《杂诗》', k:'quote' },
      { t:'路漫漫其修远兮，吾将上下而求索。', by:'屈原《离骚》', k:'quote' },
      { t:'怕什么真理无穷，进一寸有一寸的欢喜。', by:'胡适', k:'quote' },
      { t:'九层之台，起于累土。', by:'老子《道德经》', k:'quote' },
      { t:'锲而舍之，朽木不折；锲而不舍，金石可镂。', by:'荀子《劝学》', k:'quote' },
      { t:'博学之，审问之，慎思之，明辨之，笃行之。', by:'《礼记·中庸》', k:'quote' },
      { t:'三更灯火五更鸡，正是男儿读书时。', by:'颜真卿《劝学》', k:'quote' },
      { t:'黑发不知勤学早，白首方悔读书迟。', by:'颜真卿《劝学》', k:'quote' },
      { t:'少年易老学难成，一寸光阴不可轻。', by:'朱熹《偶成》', k:'quote' }
    ],
    FOCUS: [
      { t:'手感还在，再推一小段就好。', by:'', k:'self' },
      { t:'已经坐过一场了，接着做比重新鼓劲容易。', by:'', k:'self' },
      { t:'把注意力收回到眼前这一行，其余的稍后再说。', by:'', k:'self' },
      { t:'不必加快，只要别停下。', by:'', k:'self' },
      { t:'这一段的价值，会在收工时显出来。', by:'', k:'self' },
      { t:'做成一折，比计划十折更有分量。', by:'', k:'self' },
      { t:'非淡泊无以明志，非宁静无以致远。', by:'诸葛亮《诫子书》', k:'quote' },
      { t:'天将降大任于是人也，必先苦其心志，劳其筋骨。', by:'孟子《生于忧患，死于安乐》', k:'quote' },
      { t:'那些杀不死我的，必使我更强大。', by:'尼采', k:'quote' },
      { t:'黑夜给了我黑色的眼睛，我却用它寻找光明。', by:'顾城《一代人》', k:'quote' },
      { t:'不要温和地走进那个良夜。', by:'狄兰·托马斯', k:'quote' },
      { t:'长风破浪会有时，直挂云帆济沧海。', by:'李白《行路难》', k:'quote' },
      { t:'衣带渐宽终不悔，为伊消得人憔悴。', by:'柳永《蝶恋花》', k:'quote' },
      { t:'千淘万漉虽辛苦，吹尽狂沙始到金。', by:'刘禹锡《浪淘沙》', k:'quote' },
      { t:'宝剑锋从磨砺出，梅花香自苦寒来。', by:'《警世贤文》', k:'quote' },
      { t:'老骥伏枥，志在千里；烈士暮年，壮心不已。', by:'曹操《龟虽寿》', k:'quote' },
      { t:'穷且益坚，不坠青云之志。', by:'王勃《滕王阁序》', k:'quote' },
      { t:'大鹏一日同风起，扶摇直上九万里。', by:'李白《上李邕》', k:'quote' }
    ],
    WRAP: [
      { t:'这一场写完了，进度已经留下。', by:'', k:'self' },
      { t:'封稿不是结束，是把成果放到看得见的地方。', by:'', k:'self' },
      { t:'写下三问，下次开工就少一分犹豫。', by:'', k:'self' },
      { t:'你今天坐到案前这件事，已经记进起居注。', by:'', k:'self' },
      { t:'做成一折再收，比做满一天更实在。', by:'', k:'self' },
      { t:'收好这一版，明日再看，眼光会不一样。', by:'', k:'self' },
      { t:'问渠那得清如许？为有源头活水来。', by:'朱熹《观书有感》', k:'quote' },
      { t:'有一分热，发一分光。', by:'鲁迅', k:'quote' },
      { t:'人可以被毁灭，但不能被打败。', by:'海明威', k:'quote' },
      { t:'凡是过去，皆为序章。', by:'莎士比亚《暴风雨》', k:'quote' },
      { t:'千淘万漉虽辛苦，吹尽狂沙始到金。', by:'刘禹锡《浪淘沙》', k:'quote' },
      { t:'世上只有一种英雄主义，就是在认清生活真相后依然热爱生活。', by:'罗曼·罗兰《米开朗琪罗传》', k:'quote' },
      { t:'不积小流，无以成江海。', by:'荀子《劝学》', k:'quote' },
      { t:'合抱之木，生于毫末。', by:'老子《道德经》', k:'quote' }
    ],
    LOGIN: [
      { t:'新的一天，先把最要紧那件往前挪一格。', by:'', k:'self' },
      { t:'案头不必清空，先办最上面那一折。', by:'', k:'self' },
      { t:'上次收工的余温还在，接着坐一会儿也好。', by:'', k:'self' },
      { t:'今天不必满格，只要比昨天多走一步。', by:'', k:'self' },
      { t:'先定一件能做成的事，这一天就有了主轴。', by:'', k:'self' },
      { t:'把今天写成一折，晚上就有话可说。', by:'', k:'self' },
      { t:'如果你因失去了太阳而流泪，那么你也将失去群星。', by:'泰戈尔', k:'quote' },
      { t:'昨夜西风凋碧树。独上高楼，望尽天涯路。', by:'晏殊《蝶恋花》', k:'quote' },
      { t:'莫等闲，白了少年头，空悲切。', by:'岳飞《满江红》', k:'quote' },
      { t:'士不可以不弘毅，任重而道远。', by:'曾子《论语·泰伯》', k:'quote' },
      { t:'及时当勉励，岁月不待人。', by:'陶渊明《杂诗》', k:'quote' },
      { t:'生活不是等待暴风雨过去，而是学会在雨中起舞。', by:'维维安·格林', k:'quote' },
      { t:'一日之计在于晨，一年之计在于春。', by:'《增广贤文》', k:'quote' },
      { t:'少壮不努力，老大徒伤悲。', by:'《长歌行》', k:'quote' },
      { t:'天行健，君子以自强不息。', by:'《周易·乾卦》', k:'quote' },
      { t:'有志者，事竟成。', by:'《后汉书·耿弇传》', k:'quote' },
      { t:'丈夫志四海，万里犹比邻。', by:'曹植《赠白马王彪》', k:'quote' }
    ],
    LATE: [
      { t:'夜深了，收好这一版，明日再启。', by:'', k:'self' },
      { t:'把笔搁下也是进度的一部分。', by:'', k:'self' },
      { t:'今天留白的地方，明天会补上。', by:'', k:'self' },
      { t:'歇一口气，手感才养得回来。', by:'', k:'self' },
      { t:'把还没做完的记下来，明早就不会从零想起。', by:'', k:'self' },
      { t:'明日再启不是拖延，是给今天收个清楚的尾。', by:'', k:'self' },
      { t:'行到水穷处，坐看云起时。', by:'王维《终南别业》', k:'quote' },
      { t:'竹杖芒鞋轻胜马，谁怕？一蓑烟雨任平生。', by:'苏轼《定风波》', k:'quote' },
      { t:'回首向来萧瑟处，归去，也无风雨也无晴。', by:'苏轼《定风波》', k:'quote' },
      { t:'晚来天欲雪，能饮一杯无？', by:'白居易《问刘十九》', k:'quote' },
      { t:'吾生也有涯，而知也无涯。', by:'庄子《养生主》', k:'quote' },
      { t:'我步入丛林，因为我希望生活得有意义。', by:'梭罗《瓦尔登湖》', k:'quote' }
    ],
    WEEKLY: [
      { t:'这一周的数字，比任何感慨都可靠。', by:'', k:'self' },
      { t:'有几天坐到案前，就已经在往前走。', by:'', k:'self' },
      { t:'把判断写下来，下周才知道往哪走。', by:'', k:'self' },
      { t:'复盘不是为了挑错，是为了把对的再做一遍。', by:'', k:'self' },
      { t:'吾日三省吾身。', by:'曾子《论语·学而》', k:'quote' },
      { t:'未经审视的人生不值得过。', by:'苏格拉底', k:'quote' },
      { t:'读书足以怡情，足以傅彩，足以长才。', by:'培根《论读书》', k:'quote' },
      { t:'会当凌绝顶，一览众山小。', by:'杜甫《望岳》', k:'quote' },
      { t:'不积小流，无以成江海。', by:'荀子《劝学》', k:'quote' },
      { t:'业精于勤，荒于嬉；行成于思，毁于随。', by:'韩愈《进学解》', k:'quote' },
      { t:'学而不思则罔，思而不学则殆。', by:'孔子《论语·为政》', k:'quote' },
      { t:'合抱之木，生于毫末；九层之台，起于累土。', by:'老子《道德经》', k:'quote' },
      { t:'少年辛苦终身事，莫向光阴惰寸功。', by:'杜荀鹤《题弟侄书堂》', k:'quote' },
      { t:'书山有路勤为径，学海无涯苦作舟。', by:'韩愈', k:'quote' }
    ]
  },

  /* 12-07 妃子相处诗句：只接在「见解/共学/关心」后，按性格取，不每轮都掉书袋。 */
  /* 12-08 妃子诗句：一律写景、写人（美人）或写情思，不用劝学/励志口号，
     免得童趣、说教一类放在她嘴里出戏。按性格分，各 8 条。 */
  POETRY: {
    /* 温婉：清幽写景 + 含蓄写人 */
    wen:  ['采菊东篱下，悠然见南山。—— 陶渊明《饮酒》',
           '明月松间照，清泉石上流。—— 王维《山居秋暝》',
           '随风潜入夜，润物细无声。—— 杜甫《春夜喜雨》',
           '疏影横斜水清浅，暗香浮动月黄昏。—— 林逋《山园小梅》',
           '落花人独立，微雨燕双飞。—— 晏几道《临江仙》',
           '一川烟草，满城风絮，梅子黄时雨。—— 贺铸《青玉案》',
           '此情无计可消除，才下眉头，却上心头。—— 李清照《一剪梅》',
           '两情若是久长时，又岂在朝朝暮暮。—— 秦观《鹊桥仙》'],
    /* 活泼：明媚写景 + 娇俏写人（云想衣裳一路） */
    huo:  ['云想衣裳花想容，春风拂槛露华浓。—— 李白《清平调》',
           '两个黄鹂鸣翠柳，一行白鹭上青天。—— 杜甫《绝句》',
           '接天莲叶无穷碧，映日荷花别样红。—— 杨万里《晓出净慈寺送林子方》',
           '黄四娘家花满蹊，千朵万朵压枝低。—— 杜甫《江畔独步寻花》',
           '留连戏蝶时时舞，自在娇莺恰恰啼。—— 杜甫《江畔独步寻花》',
           '春色满园关不住，一枝红杏出墙来。—— 叶绍翁《游园不值》',
           '所谓伊人，在水一方。—— 《诗经·秦风·蒹葭》',
           '今夕何夕，见此良人。—— 《诗经·唐风·绸缪》'],
    /* 清冷：空寂写景 */
    qing: ['行到水穷处，坐看云起时。—— 王维《终南别业》',
           '独坐幽篁里，弹琴复长啸。—— 王维《竹里馆》',
           '空山新雨后，天气晚来秋。—— 王维《山居秋暝》',
           '昨夜西风凋碧树。独上高楼，望尽天涯路。—— 晏殊《蝶恋花》',
           '无可奈何花落去，似曾相识燕归来。—— 晏殊《浣溪沙》',
           '回首向来萧瑟处，归去，也无风雨也无晴。—— 苏轼《定风波》',
           '人生若只如初见，何事秋风悲画扇。—— 纳兰性德《木兰花令》',
           '赌书消得泼茶香，当时只道是寻常。—— 纳兰性德《浣溪沙》'],
    /* 明媚：专写美人 */
    mei:  ['回眸一笑百媚生，六宫粉黛无颜色。—— 白居易《长恨歌》',
           '巧笑倩兮，美目盼兮。—— 《诗经·卫风·硕人》',
           '手如柔荑，肤如凝脂。—— 《诗经·卫风·硕人》',
           '垆边人似月，皓腕凝霜雪。—— 韦庄《菩萨蛮》',
           '芙蓉不及美人妆，水殿风来珠翠香。—— 王昌龄《西宫秋怨》',
           '娉娉袅袅十三余，豆蔻梢头二月初。—— 杜牧《赠别》',
           '一枝红艳露凝香，云雨巫山枉断肠。—— 李白《清平调》',
           '名花倾国两相欢，长得君王带笑看。—— 李白《清平调》'],
    /* 端庄：诗经里的美人 */
    duan: ['窈窕淑女，君子好逑。—— 《诗经·周南·关雎》',
           '静女其姝，俟我于城隅。—— 《诗经·邶风·静女》',
           '琴瑟在御，莫不静好。—— 《诗经·郑风·女曰鸡鸣》',
           '桃之夭夭，灼灼其华。—— 《诗经·周南·桃夭》',
           '有美一人，清扬婉兮。—— 《诗经·郑风·野有蔓草》',
           '月出皎兮，佼人僚兮。—— 《诗经·陈风·月出》',
           '既见君子，云胡不喜。—— 《诗经·郑风·风雨》',
           '宜言饮酒，与子偕老。—— 《诗经·郑风·女曰鸡鸣》'],
    /* 倔强：咏花木见品格（含千磨万击） */
    jue:  ['千磨万击还坚劲，任尔东西南北风。—— 郑燮《竹石》',
           '宁可枝头抱香死，何曾吹落北风中。—— 郑思肖《寒菊》',
           '不要人夸好颜色，只留清气满乾坤。—— 王冕《墨梅》',
           '无意苦争春，一任群芳妒。—— 陆游《卜算子·咏梅》',
           '零落成泥碾作尘，只有香如故。—— 陆游《卜算子·咏梅》',
           '不是花中偏爱菊，此花开尽更无花。—— 元稹《菊花》',
           '春蚕到死丝方尽，蜡炬成灰泪始干。—— 李商隐《无题》',
           '身无彩凤双飞翼，心有灵犀一点通。—— 李商隐《无题》'],
    /* 机敏：灵动写景 */
    min:  ['小荷才露尖尖角，早有蜻蜓立上头。—— 杨万里《小池》',
           '竹外桃花三两枝，春江水暖鸭先知。—— 苏轼《惠崇春江晚景》',
           '山重水复疑无路，柳暗花明又一村。—— 陆游《游山西村》',
           '乱花渐欲迷人眼，浅草才能没马蹄。—— 白居易《钱塘湖春行》',
           '绿杨烟外晓寒轻，红杏枝头春意闹。—— 宋祁《玉楼春》',
           '等闲识得东风面，万紫千红总是春。—— 朱熹《春日》',
           '东边日出西边雨，道是无晴却有晴。—— 刘禹锡《竹枝词》',
           '玲珑骰子安红豆，入骨相思知不知。—— 温庭筠《南歌子》'],
    /* 愁绪：写愁写思 */
    chou: ['此情可待成追忆，只是当时已惘然。—— 李商隐《锦瑟》',
           '梧桐更兼细雨，到黄昏、点点滴滴。—— 李清照《声声慢》',
           '问君能有几多愁？恰似一江春水向东流。—— 李煜《虞美人》',
           '花自飘零水自流。一种相思，两处闲愁。—— 李清照《一剪梅》',
           '剪不断，理还乱，是离愁。—— 李煜《相见欢》',
           '莫道不销魂，帘卷西风，人比黄花瘦。—— 李清照《醉花阴》',
           '衣带渐宽终不悔，为伊消得人憔悴。—— 柳永《蝶恋花》',
           '十年生死两茫茫，不思量，自难忘。—— 苏轼《江城子》']
  },

  /* ---------- M4 皇子 ---------- */
  PRINCE: {
    ATTR_MIN: 30,
    ATTR_MAX: 120,           /* 皇子三维上限（与妃嫔一致提升至 120） */
    /* 12-08 帝王每级对皇子属性的贡献：原 10 → 5 → 3.5，随四维上限统一缩放。
       3.5×29 + 母妃85 → 皇子约 93，与旧版满级10×10 的 92.5 持平；不再顶格、母妃仍占约三成。 */
    ATTR_PER_EMPEROR: 3.5,
    VARIANCE: 10,            /* 皇子的随机浮动 ±10 */
    TRAIN_COST: 80,          /* 培养一次基础耗费（原 120，培养是长期投入，调低） */
    TRAIN_STEP: 40,          /* 每培养一次成本递增（原 80） */
    TRAIN_GAIN_MIN: 1,       /* 单次培养属性提升下限 */
    TRAIN_GAIN_MAX: 3,       /* 单次培养属性提升上限 */
    TRAIN_PREFER_LOWEST: true, /* 培养优先加「当前最低的三维之一」，让文武均衡成长；
                                  设 false 回到纯随机 */
    MINISTER_COST_SW: 30,    /* 皇子入朝为臣耗声望 */
    RETIRE_REFUND_RATIO: 0.5,/* 致仕返还：累计培养投入的五成（向下取整） */
    /* 12-08 储君即位：手动立储，传代时储君资质映射为帝王四维。
       档位映射（皇子三维 0~120 → 帝王四维 0~10，按档跳跃、好理解）：
       <40→1、40~70→3、70~100→6、>100→9。仁心取储君三维均值同表映射。 */
    HEIR: {
      ASCEND_MIN_AGE: 'adult',  /* 只能立成年皇子为储君 */
      TIERS: [
        { max:40,  value:1 },
        { max:70,  value:3 },
        { max:100, value:6 },
        { max:Infinity, value:9 }
      ],
      MAP: { war:'yuLue', gov:'mingDe', lit:'ningShen' }  /* 三维→四维；仁心另按均值 */
    },
    /* 出生后按真实时间成长：三段共 24h（6h 襁褓 / 8h 孩童 / 10h 少年），
       成年之前不可培养、不可入朝；每段可教养一次，花金钱换一项先天。 */
    GROWTH: [
      { key: 'infant', name: '襁褓', min: 360, attr: 'lit' },
      { key: 'child',  name: '孩童', min: 480, attr: 'gov' },
      { key: 'youth',  name: '少年', min: 600, attr: 'war' }
    ],
    GROW_EDU_COST: [60, 100, 140], /* 襁褓 / 孩童 / 少年各一次的教养金钱 */
    GROW_EDU_ATTR: 3,              /* 每次教养对应属性 +3 */
    GIVEN: [
      '承煜', '弘熙', '永瑞', '景昭', '祐安', '允恭',
      '载文', '思远', '明澈', '怀瑾', '今朝', '晏清'
    ]
  },

  /* ---------- M5 内政营造 ---------- */
  WORKS: {
    MAX_LEVEL: 30,            /* 12-06 单项工程上限 10→30：让每天升级有可见反馈；每级 effect 不变，旧档零损失 */
    COST_GROWTH: 0.12,        /* 12-06 成本增速 0.22→0.12：配合base×0.3，一周6项各升6级（36次升级反馈） */
    /* 12-06 收工自动营造：按真实资源自动升能升的级，留20%钱给科举/还魂丹/珍宝，不花光 */
    /* 12-08 收支修正：原 MIN_J100/储备0.2 会把一周 88% 的金、71% 的国力吃光
       （周入1008金→只剩120），手动消费（选秀400）永远攒不出，玩家只感到"花钱多"。
       现提高下限 + 提高储备比例，让营造只花余量，给选秀/科举/攻城留出预算。 */
    AUTO: { ENABLED:true, RESERVE_RATIO:0.3, MIN_JIN:650, MIN_GUO:250 },
    /* 手动消费保障金：与营造下限对齐（650/250），保证「选秀400」永远攒得出。
       原 600 与营造下限 100 矛盾——营造先花光，手动永远被拦，玩家只感到"钱不够"。 */
    MANUAL_RESERVE: { jinQian:250, guoJin:100 },
    /* 12-06 代际分卷祖制（12-07 覆盖式）：祖制只看上一代，不累加。
       每代传代按本代总等级折算：48级(正常一周)→2点，摆烂→0点，拼命→4-5点，上限5。
       每点祖制 = 本代等级上限−2，但产出按等效等级补回 → 满级恒定不膨胀。
       祖制是"少升10级就满级"的捷径；摆烂一代下一代归零，必须一直努力。 */
    ZUZHI: {
      ENABLED: true,
      LEVELS_PER_POINT: 20,   /* 本代6项总等级每满20给1点（覆盖式，只看上一代） */
      MAX_POINTS: 5,
      MAX_LEVEL_COST: 2       /* 每点祖制扣本代等级上限2级 */
    },
    OFFLINE_CAP_HOURS: 8,     /* 营造产出离线补算上限 */

    /* 12-01 营造地图：六项工程在 1000×560 水墨底图上的落点与信息卡方位。
       底图走 assets/works/map.png（AI 生成的无字底图，文字由代码叠加）。
       label 方位：left/right/top/bottom —— 信息卡挂在建筑点的哪一侧。 */
    MAP: {
      ENABLED: true,
      BASE: 'assets/works/map.jpg',        /* 无字水墨底图；png 亦可 */
      VIEW: '0 0 1080 608',                /* 与豆包生成图同比例 */
      /* 坐标对照豆包无字图（1080×608）：河堤=左上堤坝、常平仓=左中谷仓、
         盐铁司=中央建筑群、军械监=右上兵器旗、铸钱局=右下炉钱、驿传所=下方帐篷。 */
      POS: {
        hegong:    { x:180, y:255, label:'top' },
        changping: { x:340, y:345, label:'top' },
        yantie:    { x:570, y:290, label:'top' },
        junxie:    { x:820, y:180, label:'left' },
        yichuan:   { x:470, y:480, label:'bottom' },
        zhuqian:   { x:850, y:430, label:'left' }
      }
    },

    /* effect 支持：jinQianPerMin / guoJinPerMin / tributePct / powerPct（每级） */
    ITEMS: [
      /* 12-06：等级上限10→30、每级加成÷3——升级频率×3（每天看得见），
         满级总收益与原10级持平（不膨胀）。用户明确：多看变化、但加成不能太多。 */
      { id: 'hegong', name: '河工堤防', dept: '工部', note: '岁修堤防，水患不作',
        effect: { guoJinPerMin: 0.0067 }, cost: { jinQian: 60, guoJin: 24 } },
      { id: 'changping', name: '常平仓', dept: '户部', note: '丰籴歉粜，平抑粮价',
        effect: { jinQianPerMin: 0.01 }, cost: { jinQian: 72, guoJin: 21 } },
      { id: 'yantie', name: '盐铁司', dept: '户部', note: '盐铁专卖，岁课自增',
        effect: { tributePct: 0.005 }, cost: { jinQian: 90, guoJin: 36 } },
      { id: 'junxie', name: '军械监', dept: '兵部', note: '锻造甲兵，器利兵强',
        effect: { powerPct: 0.005 }, cost: { jinQian: 84, guoJin: 48 } },
      { id: 'yichuan', name: '驿传所', dept: '兵部', note: '驿站通达，商旅辐辏',
        effect: { jinQianPerMin: 0.0067, guoJinPerMin: 0.0033 }, cost: { jinQian: 66, guoJin: 27 } },
      { id: 'zhuqian', name: '铸钱局', dept: '户部', note: '鼓铸制钱，泉货流通',
        effect: { jinQianPerMin: 0.0167 }, cost: { jinQian: 102, guoJin: 45 } }
    ]
  },

  /* ---------- P0 开殿分配：内帑 / 妃子私房钱 ----------
     resources.jinQian 是唯一主账户＝国库，选秀 / 珍宝 / 营造 / 册封等
     所有消耗都从它扣；勤政收益直接进国库，privy.balance 只做记账。
     登录时由玩家选一个【每人金额档位】从国库拨给妃子，其余原封留在国库。
     TIERS.amount 是【每人】金额，妃子池总额 = amount × 在册人数，
     再按位份 / 宠爱 / 喜爱加权分到每人（人均仍为档位基准）。
     不用比例：档位不随国库增长而水涨船高，数字可预期。
     实拨额受两重上限约束：不超过本次勤政收益、不超过国库余额。 */
  PRIVY: {
    TIERS: [
      { id: 'thin',  name: '薄赏', amount: 5,  note: '略表心意' },
      { id: 'usual', name: '常例', amount: 10, note: '按例发放' },
      { id: 'rich',  name: '厚赐', amount: 20, note: '格外恩宠' },
      { id: 'grace', name: '恩赏', amount: 40, note: '六宫同沐' }
    ],
    DEFAULT_TIER: 'usual',    /* 默认档位 */
    GUARANTEE: 0.20,          /* 妃子池中等额保底的比例 */
    W_RANK: 0.15,             /* 每位份的权重增量 */
    W_DOTE: 0.20,             /* 宠爱（满 100）权重 */
    W_FAVOR: 0.10,            /* 喜爱（满 100）权重 */
    MAX_PENDING_DAYS: 30
  },

  /* ---------- L2 妃子的自主生活 ----------
     她有自己的私房钱、爱好练习与消费痕迹；玩家不在场时也按周推进。
     开殿分配拨来的钱进 consort.purse；日常小物她自己买，
     稀世之物与关键节点仍由玩家赠予 / 在场（玩家始终不可替代）。 */
  LIFE: {
    POINTS_PER_LEVEL: 10,     /* 每 10 点升 1 级 */
    MAX_LEVEL: 20,            /* 才艺上限 20 级（留足成长空间，初始多为 0–2 级） */
    ONLINE_DAILY: 1,          /* 页面在线：每日首次登录 +1 */
    FOCUS_BASE: 1,            /* 专注收工：保底 +1（短场也有进益） */
    FOCUS_MIN_PER_POINT: 25,  /* 练习点按专注时长：每满 25 分钟 +1 点（与番茄时长对齐） */
    FOCUS_MAX_POINTS: 4,      /* 单场练习点上限，防止超长场一次灌满 */
    COMPANION_BONUS: 1,       /* 陪伴那位再 +1（累计） */
    OFFLINE_WEEKLY: 1,        /* 整周没上线：周结算保底 +1 */
    RUSTINESS_MAX: 7,         /* 生疏上限：离线每日 +1 */
    RUSTINESS_CLEAR: 2,       /* 每场陪伴专注 −2 */
    GRANT_BONUS: 2,           /* 玩家代付心愿：额外练习点（你的在场比她自己买更有效） */
    GRANT_FAVOR: 3,           /* 玩家代付心愿：喜爱 +3 */
    /* 成长：才艺不止一样，用她自己的私房钱学。每项才艺绑定一个属性，
       练习到新等级时该属性 +1（封顶 120）—— 打扮变美、习舞强身、诗书增才情。
       ★ 只动妃子三维，绝不碰专注经济与帝王四维。 */
    LEARN_COST: 30,           /* 学一样新才艺：从她私房钱扣（非国库） */
    LEARN_START_POINTS: 2,    /* 入门即送几点，学完马上有进度可见 */
    SKILL_ATTR: {
      '善琴': 'cai', '善棋': 'cai', '善书': 'cai', '善画': 'cai',
      '能诗': 'cai', '精绣': 'cai', '通医': 'ti', '善舞': 'ti', '善扮': 'yan'
    },
    SKILL_NAMES: ['善琴', '善棋', '善书', '善画', '善舞', '能诗', '通医', '精绣', '善扮'],
    ATTR_PER_LEVEL: 2,        /* 每升 1 级才艺，绑定属性 +2（20级满 = +40，成长明显） */
    ATTR_MAX: 200,            /* 后天成长上限 200（高于选秀初始 120，培养可超越先天） */
    ITEMS: [
      { id: 'qinxian', trait: '善琴', name: '琴弦',   cost: 12, practice: 2 },
      { id: 'qizi',    trait: '善棋', name: '棋子',   cost: 10, practice: 2 },
      { id: 'moting',  trait: '善书', name: '松烟墨', cost: 12, practice: 2 },
      { id: 'yanliao', trait: '善画', name: '颜料',   cost: 14, practice: 2 },
      { id: 'wuxie',   trait: '善舞', name: '舞鞋',   cost: 12, practice: 2 },
      { id: 'jianzhi', trait: '能诗', name: '笺纸',   cost: 8,  practice: 2 },
      { id: 'yaocai',  trait: '通医', name: '药材',   cost: 12, practice: 2 },
      { id: 'sixian',  trait: '精绣', name: '丝线',   cost: 10, practice: 2 },
      { id: 'zhifen',  trait: '善扮', name: '脂粉',   cost: 12, practice: 2 },
      { id: 'xianggao',trait: '善扮', name: '香膏',   cost: 16, practice: 3 },
      { id: 'yishan',  trait: '善扮', name: '新衣衫', cost: 20, practice: 3 }
    ]
  },

  /* ---------- S1 剧情系统 ----------
     条件决定「谁有资格」，概率只决定「哪天发生」。
     首章命中即写死 ownerId，此后该线所有节点只能由她触发（首触认领）。
     剧情定义全部放这里：加线只改本配置，不动 story.js。
     when 支持的因子（全部读现成数据，不新增字段）：
       trait / notTrait / personality / origin / hometown
       hobbyLevelMin / pointsMin / purchasesMin / lastPurchaseId
       skillLevel:{才艺:级} / skillMin+skill / attrMin:{yan|ti|cai:值} / attrMax:{...}
       purseMin / purseMax / hasWish
       favorMin / doteMin / rankMin / rankMax / pregnant / linesOwnedMin
       streakMin / gapDaysMin / gapDaysMax / returning / focusDone / hour
     文案统一「景起（屋外）— 人承（外貌神态姿态）— 物收」，
     不写正面亲密过程；具体片段只在认领后的专属节点调用。 */

  /* ---------- 12-06 收工微剧情：每次专注结束都有一段，按这一场的情况取 ----------
     不与 S1 剧情线（55%概率判定）混：这是"每次都出"的即时回执。
     维度：本场分钟档 × 本场特殊标记（闭关/效率赏/超额/一起练/离席/办折）。
     {min}=本场真实分钟，由 story.focusEcho 注入。文风守手册：景起—人承—物收。 */
  FOCUS_ECHO: {
    ENABLED: true,
    BY_MINUTES: {
      short: [  /* <60 分：短场，写"起头"的分量 */
        '檐外的光还没挪过窗棂，朱笔方停。{min} 分钟不长，可案上那道口子总算起了头——起头这件事，从来比做完更难。',
        '不过一盏茶的工夫。你把砚台推正，纸压平，起居注上记下这一笔：今日终究没有空过。'
      ],
      mid: [    /* 60-120 分：一场像样的专注 */
        '窗外日影斜过半阶，你从纸上抬起头。{min} 分钟里没有旁人进来，朱笔也没停——这一场，是实打实办下来的。',
        '案头的茶凉了半盏，你竟没顾上喝。合本子时指腹沾着一点墨，倒像是这一场理政给你留的印。'
      ],
      long: [   /* 120-240 分：长场，写沉下去的稳 */
        '更漏过了两遍，殿外的风换了一轮方向。{min} 分钟里你没离案，纸页翻过去的声响比先前稳了——心定下来，事就跟着顺了。',
        '长到后来已不想着"还要多久"，只跟着手里的这一笔走。搁笔时你才发现肩背酸了，可心里是定的。'
      ],
      epic: [   /* 240+ 分：超长场，写一口气撑住的辽阔 */
        '天光从窗纱上褪下去又亮起来，你竟一气办了 {min} 分钟。搁笔时窗外已是另一番天色，案上的册页薄了一叠——这一口气，你自己都惊讶。',
        '旁人怕的是长夜，你却在长夜里把事一件件做完。烛芯爆了几次，你只拨了拨，没停。'
      ]
    },
    BY_MARK: {
      retreat: ['这一场是闭关：门掩上之后，连风声都远了。你把心收在一处，出来时步子比进去时轻。'],
      efficiency: ['收工早，不是偷懒，是白日里没有一分虚耗。你把余下的光留给案头以外的事。'],
      overtime: ['日课之外又多办了一程。你不催自己，却也没停——超额这件事，从来是悄悄攒出来的。'],
      memorial: ['折子办结的那一声轻响，比什么赏赐都入耳。朱笔搁下时，纸上的事就算有了着落。'],
      away: ['中间有几分钟人不在，你如实折去了。剩下的 {min} 分钟，每一分都算数——诚实的账，才记得稳。'],
      joint: ['她在你身侧做自己的活计，针线声和你的翻纸声一前一后。这 {min} 分钟不算朝课，却算两个人各自的长进。']
    },
    MARK_PRIORITY: ['away','joint','retreat','overtime','efficiency','memorial'],
    /* 真实变化播报：只在这一场确实发生了才说，{n}=本场真实增量（转汉字入奏章）。
       文风：朝堂事走奏报体（臣下上奏、陛下批阅），后宫事走起居注体，不混游戏数值口吻。 */
    CHANGES: {
      enemy:   ['兵部奏：敌国国力复损 {n}，粮草渐绌，边报稍纾。',
                '兵部奏：是日削敌 {n}，彼军粮秣不继，我军所向无阻。'],
      treasury:['户部奏：是日入内库 {n} 缗，仓廪较昨稍实。',
                '户部奏：国库进 {n} 缗，账册已登，笔迹端正。'],
      affection:['起居注：是日陪坐，她将茶盏换了温的，眉间郁色渐消。',
                 '起居注：她今日话多了两句，临走时把你的袖口拢了拢。'],
      rankUp:  ['礼部奏：帝阶已晋，一代的分量，又重了一分。']
    },
    DEFAULT: '收工了。你把手里的这一件放下，纸上留着方才的笔痕。'
  },

  STORY: {
    PITY: 4,               /* 条件满足后 N 次机会内必触发（按天累计） */
    BASE_CHANCE: 0.55,     /* 每日一次判定的基础命中率 */
    MAX_MAIN: 1,           /* 每人最多 1 条主线 */
    MAX_SIDE: 2,           /* 每人最多 2 条支线 */
    MAX_HISTORY: 60,
    MAX_MEMORY: 40,
    RETRO_MAX: 2,            /* 旧档一次性追认：最多给几位老妃子 */
    FRAGMENT_COOLDOWN_DAYS: 7,  /* 同一情景片段 7 天内不重复 */
    SCENE_BY_HOUR: true,    /* 景物按季节/时辰取，不写死 */
    /* 双轨：侍寝榻前片段以现成整段为主，按比例混入组合叙事段。
       相知档(浓度>=3)更多用整段大戏，组合段概率减半；0 即关掉组合轨道。 */
    COMPOSE_CHANCE: 0.30,
    COMPOSE_CHANCE_DEEP: 0.15,
    /* 未见过优先：对「从没在存档里出现过」的片段额外加权，把库轮到一遍，
       避免几十段反复出现、另外上百段一辈子抽不到。只加权不独占：
       见过的段仍在池里，只是权重低。0 = 关闭（回到纯随机）。4 = 未见段约 5 倍权重。 */
    NOVELTY_BOOST: 4
  },
  /* ---------- 共忆：妃子陪伴成长三章 ----------
     不进随机池，只由 noteShared 在共同专注 / 一起练 / 同休 / 收工三问 / 主动相处时推进。
     首触认领：第一位攒够门槛的妃子拥有这条线，之后三章只写她；
     台词回指的真实经历都从共享账本取数，不写死「第几次」这种空话。 */
  CO_MEMORY: {
    ENABLED: true,
    SCORE: { FOCUS_MIN_PER: 15, JOINT_MIN_PER: 15, PRACTICE: 2, REST: 2, WRAPUP: 2, SUMMON: 1 },
    CHAPTERS: [
      {
        id: 'co_c1', name: '初同案', minScore: 1, minFavor: 0, minGapDays: 0,
        reason: '第一次把她留在案侧，而不是请她坐到帘外',
        text: '那日你让 {name} 坐在案侧。{firstLine}她收了笑，把袖子往上挽了半寸——不是客套，是真打算陪你从第一笔做起。案上灯花爆了一声，谁也没去剪。'
      },
      {
        id: 'co_c2', name: '并肩影', minScore: 8, minFavor: 20, minGapDays: 1,
        reason: '同坐、同练、同歇攒够了，两个人的影叠在窗纱上',
        text: '后来你们同坐过 {focusMin} 分、一起练 {practice} 回、同休 {rest} 回。{name} 已会先把纸压平，也会在你写歪时轻轻摇头。{skillLine}你抬头看见两个人的影叠在窗纱上，忽然觉得这不是谁陪谁，是两个人各进一步。'
      },
      {
        id: 'co_c3', name: '心意成', minScore: 18, minFavor: 40, minGapDays: 1,
        reason: '收工三问写到第 {wrapup} 次，她的话终于越过礼数',
        reward: { address: '同案', phrase: '下一回，先做您自己想做的那一件。',
                  pose: '把镇纸推到你手边，指尖在纸上停一息' },
        text: '第 {wrapup} 次收工三问写完时，{name} 把那张纸压在镇纸下，没看你，只说「下一回，先做您自己想做的那一件。」你没答，只把她的名字记进共忆末章——这一页只属于你们两个。'
      }
    ]
  },
  /* ---------- 同练成艺：她的才艺终章 ----------
     不进随机池；由 jointPractice 的升级回执触发，门槛按她那门才艺的等级走。
     首触认领后锁定同一门才艺，三章只写「你们一起练成的那一门」。 */
  SKILL_STORY: {
    ENABLED: true,
    LEVELS: [2, 4, 6]
  },
  /* ---------- 志怪血脉（第二十九轮）----------
     凡人是默认，血脉是惊喜：普通选秀 10%，稀世/绝色 90%。
     veil 仍决定异象在剧情里第几章露出（身份不进台词、不写修真打斗）；
     名册/选秀卡片是否直接显示血脉由 SHOW_IN_ROSTER 控制
     （用户 21:06 要求可见；设 false 即恢复「身份只在事件里带出」）。
     有效性：blood 能进 when 决定资格、能改终章分叉、能与才艺/性格/
     出身/国势组合，且旧档默认 ren 不触发任何志怪内容。 */
  BLOOD: {
    SHOW_IN_ROSTER: true,       /* 设 false 可恢复隐藏，一行即可反悔 */
    TALENTS_ENABLED: true,      /* 血脉整数点天赋总开关；false 即回到纯文本血脉 */
    COMMON_RATE: 0.10,          /* 普通秀女带血脉的概率 */
    UNCOMMON_RATE: 0.30,        /* 稀有秀女带血脉的概率（高于普通、低于绝色） */
    RARE_RATE: 0.90,            /* 稀世/绝色带血脉的概率 */
    /* 藏几章才露：按性格给节奏，同一血脉读法不同 */
    VEIL_AT: { wen: 2, huo: 1, qing: 3, mei: 2, duan: 3, jue: 3, min: 1, chou: 2 },
    LIST: [
      { key: 'ren',   name: '凡俗',     weight: 0,  sign: '' },
      { key: 'shen',  name: '神女转世', weight: 8,  sign: '她写的句子，像从旧祭文里抄来的',
        talent: { type: 'attr_cai', value: 8, label: '初始才情 +8' } },
      { key: 'hu',    name: '九尾',     weight: 9,  sign: '弦上总多一缕收不住的尾音',
        talent: { type: 'summon_dote', value: 2, label: '侍寝宠爱 +2' } },
      { key: 'cao',   name: '草木灵',   weight: 9,  sign: '她绣的花，会跟着节令换',
        talent: { type: 'hobby_point', value: 1, label: '才艺练习 +1' } },
      { key: 'yizu',  name: '异族',     weight: 10, sign: '她跳的舞，不是宫里教的路数',
        talent: { type: 'attr_yan', value: 8, label: '初始容貌 +8' } },
      { key: 'wu',    name: '巫祝',     weight: 8,  sign: '她摆的残局，原是一卦',
        talent: { type: 'daily_qin', value: 1, label: '每日首次专注勤政 +1' } },
      { key: 'jiao',  name: '鲛人',     weight: 7,  sign: '画上的水痕，一夜都不干',
        talent: { type: 'reading_favor', value: 2, label: '精读完成喜爱 +2' } },
      { key: 'shan',  name: '山鬼',     weight: 7,  sign: '她哼的调子里有山风',
        talent: { type: 'night_favor', value: 1, label: '夜间专注喜爱 +1' } },
      { key: 'xue',   name: '雪魄',     weight: 7,  sign: '砚里的墨，寒天也不凝',
        talent: { type: 'attr_ti', value: 8, label: '初始体质 +8' } },
      { key: 'jing',  name: '镜灵',     weight: 7,  sign: '镜里比人多一重影',
        talent: { type: 'dote_cap', value: 10, label: '宠爱上限 +10' } },
      { key: 'long',  name: '龙裔',     weight: 6,  sign: '她一抬腕，檐雨就密了些',
        talent: { type: 'attr_all', value: 5, label: '初始三维各 +5' } },
      { key: 'yu',    name: '羽人',     weight: 6,  sign: '广袖垂着，却像有风自袖底起',
        talent: { type: 'companion_favor', value: 1, label: '陪伴奖励喜爱 +1' } }
    ]
  },

  /* 共振格：12 血脉 × 8 才艺 = 96 格，只点亮 14 格。
     没点亮的组合沿用现成人间线，零新增文案；撞见点亮格才有异象。
     异象只写「反常的现象」，不点破身份、不写修真打斗。 */
  BLOOD_RESONANCE: [
    { id: 'r_shen_poem', blood: 'shen', trait: '能诗', text:
      '案上摊着半阕未续的词，陛下瞧了一眼，觉得句子不像今人的口吻。她自己也不解，说「昨夜梦里有个人念，醒来只记得这半行」，说完把笺纸翻了过去。窗纱上月色淡淡，镇纸压着的那一角，墨迹干得比别处慢。' },
    { id: 'r_hu_med', blood: 'hu', trait: '通医', text:
      '药炉边多了一味草，陛下问起，她答得出性味，却说不清出处，「臣妾翻遍了药典，没有这一味」。说完自己先怔了怔，把草收进袖里，没再拿出来。炉火无声地青了一瞬，檐外雨脚正密。' },
    { id: 'r_cao_emb', blood: 'cao', trait: '精绣', text:
      '绷架上那枝花，前日还是桃，今日竟成了菊。她端详了半晌，只当是自己记岔了针脚，笑着把线换了，「许是臣妾手懒，绣岔了季」。窗下新蕊落了一地，绷架边缘还沾着一点未干的靛青。' },
    { id: 'r_yizu_dance', blood: 'yizu', trait: '善舞', text:
      '她旋身时广袖开得太阔，步子不是教坊的路数。陛下问是哪儿学的，她收了势，答「家乡的」，可籍贯册上明明写着江南。她自己也像察觉说漏了，低头去理裙裾，理了许久没抬眼。阶前积水映着灯影，晃了一晃。' },
    { id: 'r_wu_chess', blood: 'wu', trait: '善棋', text:
      '残局摆到第七夜，她迟迟不落子，忽而轻声说「这一子落下去，明日要起风」。陛下只当是玩笑。次日果然风掀了帘，她没提，只把棋子收进盒里，指尖在盒沿按了很久。案上灯芯积了一小截。' },
    { id: 'r_hu_qin', blood: 'hu', trait: '善琴', text:
      '一曲收了，弦上还留着一丝没散尽的尾音，比寻常长得多。她按住弦，自己也皱了皱眉，「今夜这琴……不大听话」。窗外雨歇了，檐溜一滴一滴，倒像在替那尾音数着拍子。' },
    { id: 'r_jiao_paint', blood: 'jiao', trait: '善画', text:
      '画上那片水，隔了一夜仍润着。她拿宣纸去吸，吸过又洇回来，便搁了笔，「大约是天气潮」。窗明明开着，风是干的。砚里墨将凝未凝，镇纸下压着的纸角，微微卷起。' },
    { id: 'r_shan_poem', blood: 'shan', trait: '能诗', text:
      '她低声念了半句，尾音拖得像山里回过来的一声。陛下问下句，她却说「忘了，只记得调子」。笔搁在砚上没动，窗外竹影斜斜压过窗纱，倒真像有风从很远的地方来。' },
    { id: 'r_xue_shu', blood: 'xue', trait: '善书', text:
      '雪夜临帖，砚里的墨竟不凝，一笔下去润得反常。她拿指腹试了试，轻声说「今儿倒不冻手」，抬眼时睫上似沾了极细的一点白，一眨眼又没了。炭盆里的火色淡淡的，窗纱透进雪光。' },
    { id: 'r_jing_paint', blood: 'jing', trait: '善画', text:
      '她对着铜镜理鬓，镜里那道影慢了半拍才跟着抬手。她没在意，只把簪子正了正，「这镜子旧了」。案上镇纸压着一幅未完的画，画里窗边站着个人，衣纹却与她今日穿的不一样。' },
    { id: 'r_long_qin', blood: 'long', trait: '善琴', text:
      '她抬腕调弦，檐外的雨忽然密了一阵，又缓缓歇了。她自己没察觉，只把袖口拢了拢，「今夜倒凉」。陛下望了望窗，雨脚来得没由头。更漏过了一刻，案上茶盏里的水纹还没平。' },
    { id: 'r_yu_dance', blood: 'yu', trait: '善舞', text:
      '殿里没风，她广袖一展，帐角的穗子却齐齐晃了一下。她收势时笑说「臣妾跳得急了」，鬓边一缕发被什么掀起，贴在颊上也没去捋。灯影稳稳的，只有帐钩轻轻转了半圈。' },
    { id: 'r_shen_qin', blood: 'shen', trait: '善琴', text:
      '那支调子她弹得极熟，陛下问从哪位师傅学的，她停了手，「没人教过，指头自己会」。说完自己也觉得这话怪，便换了个曲子。窗外香烬落了一截，案上灯花爆了一声。' },
    { id: 'r_cao_med', blood: 'cao', trait: '通医', text:
      '药炉的火色忽而发青，她拿竹勺慢慢搅着，神色如常，「今夜药材性子烈」。炉边的枯枝插在瓶里，竟抽了一粒极小的芽。她顺着陛下的目光看过去，也没解释，只把药盏推近了些。' },
    /* 12-02 方案5：通用异象——trait 留空，不挑才艺，带血脉必遇到一段。
       仍守规范：只写反常的现象，不点破身份、不进台词、不写修真打斗。 */
    { id: 'r_shen_any', blood: 'shen', trait: '', text:
      '廊下晒着的旧册被风翻过一页，停在她方才立处。纸上一行小字墨色尚新，她却不记得写过。她把册子合上，指腹在封皮上按了按，没再说什么。庭中日照正好，檐影斜斜落在阶前。' },
    { id: 'r_hu_any', blood: 'hu', trait: '', text:
      '她从帘边走过，纱上晃着一道细长的影，回头看时又只剩她一个人的轮廓。她自己也觉出些异样，抬手拢了拢鬓发，笑说「帘子旧了」。窗外月色很淡，阶前一只灯蛾绕着灯影打转。' },
    { id: 'r_cao_any', blood: 'cao', trait: '', text:
      '案头那只空瓶里，昨夜插的枯枝今晨抽了新芽。她拿指腹碰了碰叶尖，只当是换了水，「臣妾早起添过一遍」。窗纱透进薄光，瓶里的水纹轻轻晃了一下，又平了。' },
    { id: 'r_yizu_any', blood: 'yizu', trait: '', text:
      '她解下佩环放在案上，环子在桌面上无风自转了半圈才停。她瞧了一眼，把它按下，「这扣子松了」。廊外日头正好，地砖上她的影子安安静静的，和旁人没什么两样。' },
    { id: 'r_wu_any', blood: 'wu', trait: '', text:
      '她伸手整了整案上的签筒，筒里的签忽然齐齐轻响了一声，像有人从中抽过又放回。她低头看，签还是原来的数，「大约是木料干裂」。炉香直直上升，一丝也没歪。' },
    { id: 'r_jiao_any', blood: 'jiao', trait: '', text:
      '她洗手时，盆里的水痕久久不干，指腹划过又慢慢合拢，像有什么记住了那道痕。她把手在帕上揩了揩，没作声。窗半开着，风是干的，檐下却有几滴不知从哪儿落下的水。' },
    { id: 'r_shan_any', blood: 'shan', trait: '', text:
      '她倚窗站了片刻，远处传来一声鹿鸣，园子里本不该有这样的声。她侧耳听了听，收回目光，「许是山里刮过来的」。窗外竹叶一层层压着，风过的声音倒比平日轻。' },
    { id: 'r_xue_any', blood: 'xue', trait: '', text:
      '三伏天里，她盏中的茶结了一层极薄的冰，碰一碰就化。她端起来喝了，神色如常，「今儿这茶凉得倒快」。案上扇子摊着没动，窗外的日头白晃晃的，蝉声正吵。' },
    { id: 'r_jing_any', blood: 'jing', trait: '', text:
      '她经过衣镜，镜里的影子比她晚一步才转过身来。她停下，镜中也停了，隔着一层铜绿看人。她伸手把镜面覆上一方帕子，「这镜子该擦了」。案上茶烟直上，屋里静得很。' },
    { id: 'r_long_any', blood: 'long', trait: '', text:
      '她抬手去扶窗棂，天边无端滚过一阵闷雷，日头却还好好挂着。她把手收回来，「怕是要落雨」。院里的旗幡纹丝不动，檐下晒着的几匹绸也没有一丝潮意。' },
    { id: 'r_yu_any', blood: 'yu', trait: '', text:
      '殿里门窗都闭着，她走过时，垂着的长幔却自下而上鼓了一下，像有谁从底下经过。她回头看了看，幔子已经垂好，「臣妾走得急了」。灯花稳稳的，阶前落着一层薄尘。' }
  ],

  /* 分叉终章：按血脉归三组落点，不写 12 套。
     归位/归乡（留不住）、舍物留下（舍了一样东西）、藏而不说（始终没点破）。 */
  BLOOD_ENDINGS: {
    map: { shen: 'return', yizu: 'return', yu: 'return', long: 'return',
           hu: 'stay', cao: 'stay', jing: 'stay', jiao: 'stay', xue: 'stay',
           wu: 'veil', shan: 'veil' },
    groups: {
      'return': {
        reason: '她终究是要回去的，只是多留了一夜',
        text: '天将明，她把那盏一直亮着的灯挪到陛下案头，自己退了半步。「臣妾该走了。」说得极轻，像在说旁人的事。陛下问去哪儿，她只把袖里那件旧物搁在砚边，没答。窗纱上先是白，后来亮得晃眼；再看时，殿里只剩那盏灯，芯子积了长长一截。她留下的东西，谁也说不出是什么质地。',
        reward: { address: '归卿', phrase: '灯还亮着呢。', pose: '把灯挪到案头，退半步再抬眼' }
      },
      'stay': {
        reason: '她舍了一样东西，换留下',
        text: '她把随身那样东西搁进匣里，合上，又按了按，像怕它自己会开。「不走了。」只这三个字，说完耳根先红，忙拿广袖去掩。陛下问舍了什么，她摇头，「不值一提」。晨风掀起帐角，匣角透出一点极淡的光，一闪便被袖子遮住。案上昨夜的灯芯，谁也没去剪。',
        reward: { address: '留卿', phrase: '不值一提。', pose: '合上匣子，掌心在盖上多按一息' }
      },
      'veil': {
        reason: '她始终没说破，陛下也没问',
        text: '那一夜之后，她待陛下与从前并无两样，只是每逢雨落，总把灯挪远半寸。陛下终于没问。她替陛下斟了茶，盏搁得端端正正，抬眼一瞬又垂下去，「茶叶新换的」。窗外檐溜一滴一滴，两个人谁都没提昨夜。案上那面旧镜还搁着，照见的仍是寻常一室灯影。',
        reward: { address: '默卿', phrase: '陛下不问，臣妾也不说。', pose: '斟茶前先把灯挪远半寸' }
      }
    }
  },

  STORY_LINES: [
    /* 皇后专属：只有她能认领，通用 bed/陪伴剧情仍照常复用 */
    {
      id: 'queen_lamp', name: '长明灯', kind: 'main', maxOwners: 1,
      intro: '她总替陛下留一盏灯',
      nodes: [
        { id: 'n1', claim: true, when: { isQueen:true, gapDaysMin:2, returning:true },
          reason: '久别回宫，灯还亮着',
          text: '帘子掀起时，案上那盏灯还没剪。她从内室出来，先伸手把灯芯拨短一寸，才低声道「陛下回来了」。桌上压着两卷批过的旧折，纸角齐整，像是一直等着人来看。她没说等了多久，只把茶盏推近了些。' },
        { id: 'n2', ownerOnly: true, when: { isQueen:true, focusDone:true }, outfit:'sleep',
          reason: '你又坐到夜深，她换了便服来陪',
          text: '更漏过了三刻，她换了身素净的衣裳进来，没催陛下歇，只把砚台边压着的纸一张张理好。「臣妾不困。」她说着，在案侧坐下，手里还捻着一线没绣完的丝。灯影落在她鬓边，她自己也没察觉。' },
        { id: 'n3', ownerOnly: true, when: { isQueen:true, favorMin:60 },
          reason: '她说出那句憋了很久的话',
          reward: { address:'中宫', phrase:'灯还留着。', pose:'把灯挪到案角，退半步再抬眼' },
          text: '她把灯挪远半寸，好让光不刺着陛下的眼。这一回她没有垂眼，「臣妾不求陛下常来，只求这盏灯，陛下进门时能看见。」说完耳根微红，手却在灯台上按得很稳。窗外更鼓响了，殿里谁也没提歇息。' }
      ]
    },
    {
      id: 'queen_seal', name: '中宫之匣', kind: 'side', maxOwners: 1,
      intro: '她把一只旧匣推到案前',
      nodes: [
        { id: 'n1', claim: true, when: { isQueen:true, rankMin:0 },
          reason: '她有一只从不离身的匣子',
          text: '她把一只旧匣推到案前，指尖在匣盖上停了停，「这里头是臣妾入宫时带来的。陛下若问，臣妾便打开；不问，它就一直在这儿。」语气平平，像在说一件极寻常的东西。匣角磨得发亮，显然常被人握着。' },
        { id: 'n2', ownerOnly: true, when: { isQueen:true, doteMin:35 },
          reason: '她终于把匣子打开',
          text: '匣里没有金玉，只有一叠旧笺，最上面那张字迹稚拙，写着「愿年年同坐此案」。她别过脸去，「臣妾那年写得傻。」陛下把笺纸放回去，她才转回来，把匣盖一层层合上，动作很慢。' }
      ]
    },
    /* 共忆：唯一一条 event 线，只由相处账本推进，不进随机池；
       首触认领后三章只属于她，避免「每个妃子都来一遍」把陪伴写轻了。 */
    {
      id: 'co_memory', name: '共忆', kind: 'shared', event: 'co_memory', maxOwners: 1,
      intro: '你们把同坐过的时辰攒成了三页',
      nodes: [
        { id: 'c1', claim: true, when: {}, reason: '第一次把她留在案侧，而不是请她坐到帘外',
          text: '那日你让她在案侧坐下。她收了笑，把袖子往上挽了半寸——不是客套，是真打算陪你从第一笔做起。案上灯花爆了一声，谁也没去剪。' },
        { id: 'c2', ownerOnly: true, when: {}, reason: '同坐、同练、同歇攒够了，两个人的影叠在窗纱上',
          text: '她已会先把纸压平，也会在你写歪时轻轻摇头。你抬头看见两个人的影叠在窗纱上，忽然觉得这不是谁陪谁，是两个人各进一步。' },
        { id: 'c3', ownerOnly: true, when: {}, reason: '收工三问写久了，她的话终于越过礼数',
          reward: { address: '同案', phrase: '下一回，先做您自己想做的那一件。',
                    pose: '把镇纸推到你手边，指尖在纸上停一息' },
          text: '她把那张纸压在镇纸下，没看你，只说「下一回，先做您自己想做的那一件。」你没答，只把她的名字记进共忆末章——这一页只属于你们两个。' }
      ]
    },
    /* 同练成艺：她的才艺终章，只由 jointPractice 的升级回执推进 */
    {
      id: 'skill_mastery', name: '同练成艺', kind: 'skill', event: 'skill_mastery', maxOwners: 1,
      intro: '她把与你同练的那一门，练成了自己的',
      nodes: [
        { id: 's1', claim: true, when: {}, reason: '一同练出的第一级长进',
          text: '「{才艺}」练到 {境界} 境那日，她先愣了愣，才把那一页翻给你看。「臣妾原以为只是陪您。」你摇头，指了指页角那道改了三回的痕——这一门是两个人一起坐出来的。' },
        { id: 's2', ownerOnly: true, when: {}, reason: '同一门才艺又精进一级',
          text: '再升一级时，她没报喜，只把「{项目}」的成果摊在案上，等你自己认出哪一处变了。你一眼看见收笔比从前稳，抬眼时她正把袖口往下拢，耳根却红了。灯影落在两张纸上，分不出哪一张是你的。' },
        { id: 's3', ownerOnly: true, when: {}, reason: '这门才艺终于练成',
          reward: { address: '同艺', phrase: '这一笔，是和您一起练出来的。',
                    pose: '把练成的那一页推到你面前，指尖在纸上停一息' },
          text: '「{才艺}」到 {境界} 境，她把练成的那一页推过来，没说话。你翻到最前一张，纸角还留着最初那道改痕。她终于开口：「这一笔，是和您一起练出来的。」窗外光正好，案上两张纸叠在一处，像同一个人写的。' }
      ]
    },
    {
      id: 'tea_three', name: '茶凉三回', kind: 'main', maxOwners: 1,
      intro: '她似乎总在等什么',
      nodes: [
        { id: 'n1', claim: true, when: { gapDaysMin: 3, returning: true },
          reason: '久别三日，首次回宫',
          text: '掀帘时她正把第三盏茶端下去，见陛下进来，手停了一停。案上两只杯子，一只是空的，一只还温着。「茶凉过三回了。」她说完像是嫌这句太重，垂下眼把杯子收走，指尖在托盘边按得发白。窗外雨脚密得连成一片，把廊下芭蕉打得直不起身。' },
        { id: 'n2', ownerOnly: true, when: { focusDone: true },
          reason: '你又坐了一整夜，她把茶温着',
          text: '今夜她照例多备了一只杯。陛下批折子到更漏三刻，她没催，只把凉了的茶换过一遍，广袖拂过案角，把灯芯剪短了些。「这回没凉。」她低声说，抬眼又垂下去，颊上薄薄起了层红。' },
        { id: 'n3', ownerOnly: true, when: { favorMin: 45 },
          reason: '茶终于没再凉',
          reward: { address: '阿茶', phrase: '茶凉过三回了。',
                    pose: '把那只一直温着的杯推过来，指尖在杯沿停很久' },
          text: '雨歇了，她把那只一直温着的杯推到陛下手里，自己却没另取一只。「往后，陛下便唤臣妾阿茶罢。」说罢耳根先红，忙拿广袖去掩，指尖却在杯沿上停了很久。案上灯芯积了长长一截，谁也没去剪。' }
      ]
    },
    {
      id: 'border_letter', name: '边关家书', kind: 'side', maxOwners: 1,
      intro: '她把一封信压在砚下',
      nodes: [
        { id: 'n1', claim: true, when: { origin: '将门之女' },
          reason: '将门之女，边关来了家书',
          text: '她把一封边关来的家书压在砚下，听见脚步才抬眼，指尖还按着封口没松。「父亲守的那座关，今冬雪早。」只这一句，别的话都咽回去了。窗外风掀帘，案上烛泪堆了一小截。' },
        { id: 'n2', ownerOnly: true, when: { focusDone: true },
          reason: '你连着几夜勤政，她不肯拿家事分你的神',
          text: '夜深她还在灯下抄那封信，一笔一笔写得极慢。陛下走近，她把纸往袖里收了半寸，又觉得不妥，重新摊开：「不是不给您看……是怕您也跟着挂心。」睫影在颊上落了一小片，声气低了下去。更漏过了三刻。' },
        { id: 'n3', ownerOnly: true, when: { favorMin: 35 },
          reason: '边关回稳，她把信收进了匣子',
          reward: { address: '关卿', phrase: '父亲守的那座关。',
                    pose: '把信折好收进匣里，回身时广袖带翻笔架' },
          text: '开春那封终于到了，说关上雪化。她读完没说话，只把信折好收进匣里，回身时腰肢一扭，广袖带翻了笔架，自己先笑出声。「这回是真的。」眼角蒙了层水汽，偏还端着。匣子上那把小锁，从此再没合过。' }
      ]
    },
    {
      id: 'ink_held', name: '临帖', kind: 'side', maxOwners: 1,
      intro: '案上总摊着一张没写完的帖',
      nodes: [
        { id: 'n1', claim: true, when: { trait: '善书', hobbyLevelMin: 1, purchasesMin: 1 },
          reason: '她以私房钱添了松烟墨，夜里临帖',
          text: '临到第三行，笔忽然被人从身后握住了。她身姿一僵，肩线绷了半瞬才松下来，没回头，只把背挺得笔直：「陛下这样，臣妾写不好了。」声气却软了。墨在纸上洇开一小团，她拿指腹去按，指腹便沾了青黑，抬手时腕上一截被袖口滑开。窗外月色透进窗纱，把两个人的影叠在纸上。' },
        { id: 'n2', ownerOnly: true, when: { focusDone: true },
          reason: '同一盏灯下，各写各的',
          text: '后来她索性把案让出半边。陛下批折子，她临帖，谁也不说话；写到收笔处她抬眼瞧一下，又垂下去，笔尖便慢了半拍。灯花爆了一声，她伸手去剪，广袖扫过砚台，指腹又沾了一点墨，自己倒先笑了。' },
        { id: 'n3', ownerOnly: true, when: { hobbyLevelMin: 2 },
          reason: '一帖临完，她把那一行留给了你',
          reward: { address: '墨卿', phrase: '这一行是您握着写的，臣妾不占。',
                    pose: '把纸卷推到你跟前，指尖在那一行的墨迹上停很久' },
          text: '那一帖终于临完了，她把纸卷起来，却没收，反倒推到陛下跟前：「这一行是您握着写的，臣妾不占。」窗纱上月色淡了，砚里墨也快干。她拿指腹蹭了蹭额角，留下一点青黑，自己还不知道。' }
      ]
    },
    {
      id: 'rain_sleeves', name: '雨后广袖', kind: 'side', maxOwners: 1,
      intro: '雨夜她收舞收得晚',
      nodes: [
        { id: 'n1', claim: true, when: { trait: '善舞', personality: 'mei', hour: 'night' },
          reason: '雨夜收舞，广袖未整',
          text: '屋外大雨延绵，一记一记打在阶前海棠上，花枝被压得低了又抬起来。她刚收了舞，广袖还垂着，转身时领口松了半寸，肩线在灯下只露出一痕，随即被发梢掩了。腰肢轻扭着退了半步，脚上还没站稳，身姿微微一颤，索性扶了案角，回头笑道：「陛下别笑，是地滑。」鬓边汗光和雨光混在一处，颊上那点红一直没退。' },
        { id: 'n2', ownerOnly: true, when: { focusDone: true },
          reason: '她把帘子留了一道缝',
          text: '隔了几日再跳，她特意把帘子留了一道缝。陛下在案后抬头，她正折腰回身，裙裾旋开又收住，眼波一转偏不肯落过来，尾音却软了：「这一折，臣妾只跳给看得见的人。」檐溜成串，把阶前积水敲出一圈一圈的纹。' },
        { id: 'n3', ownerOnly: true, when: { favorMin: 40 },
          reason: '雨歇，她留了半个位置',
          reward: { address: '袖卿', phrase: '这一折，臣妾只跳给看得见的人。',
                    pose: '坐在窗前把手往身侧让了让，替你留了半个位置' },
          text: '雨停那夜她没跳，只把广袖叠好搁在榻边，坐在窗前看花枝上的水一滴一滴落。听见脚步，她没回身，只把手往身侧让了让，像是留了个位置。「今日不跳了。」声气低下去，鬓边一缕发被风掀起，贴在颊上也没去捋。案上那盏灯，芯子积了长长一截。' }
      ]
    },
    {
      id: 'old_zither', name: '旧琴', kind: 'side', maxOwners: 1,
      intro: '廊下那半支曲子总没弹完',
      nodes: [
        { id: 'n1', claim: true, when: { trait: '善琴', purchasesMin: 1, lastPurchaseId: 'qinxian' },
          reason: '她以私房钱添了琴弦',
          text: '她新换了弦，抱琴坐在廊下试音，轻拢慢捻地拨了两声便停住。檐下芭蕉新绿，风一过，叶上的水落进阶前积水里。「这张琴旧了，声反倒稳些。」她抬眼想问什么，又垂下去，指尖仍按在弦上没动，颊上薄薄起了一层红。' },
        { id: 'n2', ownerOnly: true, when: { hobbyLevelMin: 1 },
          reason: '半支曲子终于连上',
          text: '再听见时，那半支曲子已经连上了。夜雨敲在芭蕉上，一声慢似一声，她没抬头，只把指尖往弦上又按了半分，尾音却颤了：「这一声，是臣妾上回没敢弹完的。」窗外海棠被雨压得低了些，灯影隔一层窗纱，软成一片。' },
        { id: 'n3', ownerOnly: true, when: { focusDone: true },
          reason: '那支曲子从此只为你弹',
          reward: { address: '弦卿', phrase: '往后陛下批折子，臣妾就弹这一支。',
                    pose: '把琴横在膝上，替你拢袖时手抬到一半又停住' },
          text: '曲终她没起身，只把琴横在膝上，替陛下拢了拢袖口，手抬到一半却停了停。「往后陛下批折子，臣妾就弹这一支。」更漏过了三刻，谁也没提回宫的话。案上灯只剩半盏，梨花压着海棠，影落了一地。' }
      ]
    },
    {
      id: 'night_memorial', name: '御案夜灯', kind: 'side', maxOwners: 1,
      intro: '她总在你批折子时进来',
      nodes: [
        { id: 'n1', claim: true, when: { focusDone: true, hour: 'night' },
          reason: '夜深你还坐在御案后',
          text: '更漏已过三刻，御案上还摊着半摞折子。她端了盏热茶进来，没说话，只把灯芯挑亮了些，又退到案侧站着。屋外风掀帘，月色被云遮了一阵，殿里只剩笔尖走纸的声。她见你揉了揉眉心，伸手想替你按，手抬到一半又收回去，只低声道：「陛下，茶温着呢。」' },
        { id: 'n2', ownerOnly: true, when: { focusDone: true },
          reason: '她把每一夜都记成了习惯',
          text: '后来她索性搬了张矮几坐在案边，替你把批过的折子一本本理齐、压好。你翻到哪一本，她先一步递上镇纸。灯花爆了一声，她拿剪子剪了，睫影在颊上落了一小片。「臣妾不懂朝局，」她轻声说，「只懂得夜深了，该有人陪着。」窗纱上月色淡淡，把两个人的影叠在一处。' },
        { id: 'n3', ownerOnly: true, when: { favorMin: 42 },
          reason: '她替你守住了每一个深夜',
          reward: { address: '阿灯', phrase: '只懂得夜深了，该有人陪着。',
                    pose: '把挑亮的灯往你手边推了推，指尖在灯台上停很久' },
          text: '那夜折子批完，天已欲明。她没走，靠着案角打盹，手里还攥着那把剪灯的小剪子。你伸手把她鬓边一缕散发别到耳后，她惊醒，抬眼时眼角蒙着一层水汽，却先去够那盏灯：「臣妾想着，陛下醒来若见灯还亮着，心里能宽些。」案上灯芯积了长长一截，谁也没去剪。' }
      ]
    },
    {
      id: 'merchant_abacus', name: '算珠', kind: 'side', maxOwners: 1,
      intro: '她拨算盘的样子，和别人不一样',
      nodes: [
        { id: 'n1', claim: true, when: { origin: '商贾之家' },
          reason: '商贾之女，用私房钱记着一本账',
          text: '她把一本小册子压在妆奁底下，被你撞见时，手指还按在算珠上没松。「臣妾自小看惯了账，闲着就记两笔。」说到一半她自己先笑，耳根却红了。窗纱透进午后的光，把算珠的影拨得零乱。她把册子往袖里收，指尖在封皮上蹭了蹭，像是怕你看，又像是怕你不看。' },
        { id: 'n2', ownerOnly: true, when: { focusDone: true },
          reason: '她的账里，偷偷多记了一笔',
          text: '后来你才知道，那本册子最后一页记的不是银子，是你来过的日子——哪一日送了茶，哪一日坐到更漏。她发现你翻到那页，整个人僵住，广袖一掩就要抢，被你握住手腕，指尖凉得厉害。「臣妾没别的意思……」声气低下去，尾音几乎咽了回去。案上算珠还散着，一颗也没归位。' },
        { id: 'n3', ownerOnly: true, when: { favorMin: 38 },
          reason: '她把最后一页留给了你',
          reward: { address: '阿珠', phrase: '哪一日坐到更漏。',
                    pose: '把册子翻到最后一页推过来，指尖在那行字上停很久' },
          text: '她把册子重新装订了一遍，前头记银子，后头记你。「往后臣妾还记着，」她低声说，「记到哪一日算哪一日。」窗外的光换成了月色，照着算盘上那一排归了位的珠。她抬眼看你一下，颊上飞红未退，却没再躲。' }
      ]
    },
    {
      id: 'chess_endgame', name: '残局', kind: 'side', maxOwners: 1,
      intro: '棋盘上总留着一个解不开的局',
      nodes: [
        { id: 'n1', claim: true, when: { trait: '善棋', hobbyLevelMin: 1 },
          reason: '她以私房钱添了副新棋子',
          text: '她换了副新棋子，夜里一个人摆残局。你走近时，她正捏着一枚子在指间转，见你来也不抬头，只把棋盘往你那侧推了半寸：「陛下破得了这局么？」檐下芭蕉承不住夜露，一滴落在阶前。她抬腕落子，广袖滑下半寸，露出一段手腕，随即又掩了，眼波却先转过来。' },
        { id: 'n2', ownerOnly: true, when: { focusDone: true },
          reason: '那局棋，你们下了许多夜',
          text: '残局摆了七夜，谁也没赢。她每回落子前都要迟迟疑疑，指尖在棋罐边叩两下，像在数什么。灯花爆了一声，她剪了，抬眼时正撞上你看她，便把视线挪回棋盘，颊上却浮起薄红。「陛下看棋，还是看人？」她问得轻，尾音却软了。更漏过了三刻，棋子落得越来越慢。' },
        { id: 'n3', ownerOnly: true, when: { hobbyLevelMin: 2 },
          reason: '残局终于有了结局',
          reward: { address: '棋卿', phrase: '陛下看棋，还是看人？',
                    pose: '把最后一枚子按在棋盘上，抬眼时睫影微微一颤' },
          text: '第八夜，她把最后一枚子落下，残局活了。「原来要这样。」她盯着棋盘看了半晌，忽然笑了，眼角却有点湿。她把那枚子按在你手心里，指尖微微发颤：「这一局，臣妾留着和陛下慢慢下。」窗外月透窗纱，把棋盘上两个人的影叠作一处。' }
      ]
    },
    {
      id: 'poem_moon', name: '月下半阕', kind: 'side', maxOwners: 1,
      intro: '她写了半阕诗，总等一个人续',
      nodes: [
        { id: 'n1', claim: true, when: { trait: '能诗', hour: 'night' },
          reason: '能诗之人，月夜起了半阕',
          text: '月色正好，她倚在窗前，手里一张笺纸只写了半阕。见你进来，她把纸往袖里一掩，又觉得不妥，重新摊在案上：「陛下若肯续，臣妾这半阕才算完。」夜风掀帘，案上烛火晃了一下，她的睫影跟着颤。她低声念了一遍，气息落在笺纸上，把墨痕洇软了一点。' },
        { id: 'n2', ownerOnly: true, when: { focusDone: true },
          reason: '你续的每一句，她都收着',
          text: '后来她每写半阕，就留着等你。你续的下句她一字不改地誊好，压在那方镇纸下。有一回你批折到深夜，抬头见她趴在案上睡着了，手里还攥着笔，笺纸上是你续的那句，她描了一遍又一遍。灯芯积了长长一截，月色把她的侧影描得很淡。' },
        { id: 'n3', ownerOnly: true, when: { favorMin: 40 },
          reason: '半阕终于成了一整首',
          reward: { address: '诗卿', phrase: '陛下若肯续，臣妾这半阕才算完。',
                    pose: '把誊好的诗笺折起，塞进你袖里，指尖停了一停' },
          text: '她把这一年来你续的句子联成一首，誊在最好的一张笺上。「臣妾的诗，原来都是等着陛下才写得完。」她把笺折好塞进你袖里，抬眼时眼角那层水汽终于落下来一滴，却笑着。窗外月色满庭，窗纱上映着两道影，挨得很近。' }
      ]
    },
    {
      id: 'medicine_brazier', name: '药炉', kind: 'side', maxOwners: 1,
      intro: '她那儿总有一炉药，是为你熬的',
      nodes: [
        { id: 'n1', claim: true, when: { trait: '通医', purchasesMin: 1 },
          reason: '她以私房钱添了药材',
          text: '殿角小炉上煨着药，白气一缕缕往上冒。她拿竹勺搅着，听见脚步也没回头：「陛下又熬到这个时辰。」指尖搭上你腕脉时微凉，她皱了皱眉，气息放轻了些。窗纱透进雪光，把她的睫影拉得细长。她收了手，把药盏推过来，广袖拂过炉沿，带起一点灰。' },
        { id: 'n2', ownerOnly: true, when: { focusDone: true },
          reason: '她把你的脉案记在了心里',
          text: '你病中那几日，她夜夜守着药炉。有一回你半夜咳醒，见她披着外衣坐在炉边打盹，手还搭在药罐上。听见动静她猛地醒来，先去探你额头的温度，指尖还是凉的。「臣妾睡不踏实，」她低声说，「怕药凉了。」炉火将熄，雪压着竹，一折便是一声。' },
        { id: 'n3', ownerOnly: true, when: { favorMin: 36 },
          reason: '她攒了一册你的脉案',
          reward: { address: '阿医', phrase: '怕药凉了。',
                    pose: '把那册脉案合上，按在自己心口停了一停' },
          text: '她把你的脉案抄成一册，从头一回请脉记到今日。「往后臣妾还在，」她说，「陛下的身子，臣妾替您看着。」说完像觉出这话太重，忙低头去收药罐，耳根却红透。窗外雪光淡淡，炉上的白气还在慢慢升。' }
      ]
    },
    {
      id: 'embroidery_knot', name: '同心结', kind: 'side', maxOwners: 1,
      intro: '她绣的物件，总少说了一层意思',
      nodes: [
        { id: 'n1', claim: true, when: { trait: '精绣', lastPurchaseId: 'sixian' },
          reason: '她以私房钱添了丝线',
          text: '她新添了丝线，灯下正绣一枚香囊。你凑近看，针脚细得几乎看不出，「这是……」她把绷架一偏，不让看清，指尖却捏着线头没松。「还没绣好呢。」声气低下去。檐外芭蕉承着夜露，风一过滚落阶前。她咬断线头时抬眼瞧你一下，又垂下去，颊上飞红未退。' },
        { id: 'n2', ownerOnly: true, when: { focusDone: true },
          reason: '那枚香囊，她绣了很久',
          text: '香囊绣了半个月，她每夜都添几针。你偶一低头，见她把绷架藏在案下，线头却垂出来一截。「臣妾绣得慢，」她说，「想绣得周正些。」灯花爆了一声，她剪了，指尖在丝线上蹭了蹭，忽然把绷架往你手边推了半寸：「陛下摸摸，这料子滑不滑？」' },
        { id: 'n3', ownerOnly: true, when: { favorMin: 39 },
          reason: '香囊成了，她却不肯给你',
          reward: { address: '绣卿', phrase: '想绣得周正些。',
                    pose: '把香囊塞进你掌心，又拿手盖住，指尖微微发颤' },
          text: '香囊终于绣成，她却攥着不给。「臣妾本想自己留着，」她低声说，「可想着，还是该给该给的人。」她把香囊塞进你掌心，又拿手盖了一瞬才松开，指尖微微发颤。窗纱透进将明未明的光，把她侧影描得很软，眼角那点水汽终于没忍住。' }
      ]
    },
    {
      id: 'portrait_secret', name: '画中人', kind: 'side', maxOwners: 1,
      intro: '她画了一卷像，从不肯给人看',
      nodes: [
        { id: 'n1', claim: true, when: { trait: '善画', favorMin: 20 },
          reason: '善画之人，案上压着一卷画',
          text: '案上压着一卷画，露出半角。你想抽，她伸手按住，指腹沾着一点没干的墨。「这幅画不得。」她说得急，耳根先红了。你偏要抽，她索性伏在案上不让你碰，广袖铺开，把整卷都罩住。「等臣妾画完。」她闷声说，尾音低得几乎听不清。窗外月透窗纱，把砚台的影压得很淡。' },
        { id: 'n2', ownerOnly: true, when: { focusDone: true },
          reason: '那卷画，越画越不像本人',
          text: '后来你瞥见一眼，画中人分明是你，眉眼却比本人柔和许多。「臣妾画的是心里的陛下，」她拿镇纸压住卷角，「画不像，是臣妾本事不济。」她研墨时手腕一转，墨在砚里洇开，抬眼又垂下去，颊上那点红一直没退。更漏过了三刻，她还不肯收笔。' },
        { id: 'n3', ownerOnly: true, when: { favorMin: 45 },
          reason: '她终于把画卷送给了你',
          reward: { address: '画卿', phrase: '臣妾画的是心里的陛下。',
                    pose: '把画卷推过来，指尖在画中人的眉眼上停了一停' },
          text: '那卷画她装裱好了，亲手推到你面前。「画完了，」她说，「往后陛下想臣妾，就看看它。」你展开，画中人在灯下回眸，眼角似有水汽——原来她画的是那夜的自己。她站在旁边看着，指尖在画中人的眉眼上虚虚一点，抬眼时，真人比画还红了些。' }
      ]
    },
    {
      id: 'stubborn_snow', name: '雪夜', kind: 'side', maxOwners: 1,
      intro: '她嘴上倔，脚步却往你这边挪',
      nodes: [
        { id: 'n1', claim: true, when: { personality: 'jue', hour: 'night' },
          reason: '倔强的性子，偏不肯先开口',
          text: '雪下了一夜。她披衣站在廊下，见你出来，偏把脸别过去：「臣妾不冷。」可指尖攥着袖口，凉得发白。你把自己的氅衣披上去，她嘴上说着「谁要」，身子却没躲，还往你这边挪了半步。檐下新蕊落了一地，雪压着竹，一折便是一声。她喉间动了动，到底没再说那句软话。' },
        { id: 'n2', ownerOnly: true, when: { focusDone: true },
          reason: '她嘴硬，却记着你的每一句话',
          text: '你随口说过一句怕冷，第二夜她就把手炉烧得旺旺的放在案头，嘴上却说：「宫里本来就暖。」你握着那手炉，看她低头拨炭，火光映着她颊上一点飞红。她察觉你在看，把脸偏开：「看什么。」声气硬，尾音却轻。窗外雪光淡淡，把她的睫影拉得细长。' },
        { id: 'n3', ownerOnly: true, when: { doteMin: 30 },
          reason: '她终于肯认那句话',
          reward: { address: '阿倔', phrase: '臣妾不冷。',
                    pose: '把手炉往你手里塞了塞，别过脸去，耳尖却红透' },
          text: '又是一个雪夜，她终于把那句欠了很久的话说了：「臣妾……其实是冷的。」说完就把脸埋进袖里，耳尖红透。你把她拉近些，她嘴上说着「陛下别闹」，手却攥住了你的袖口没松。雪压竹枝，一折一声，廊下两道影挨得很近。' }
      ]
    },
    /* ---------- 志怪试点线：只有非人血脉可认领 ----------
       三章递进「异象 → 藏 → 撞破」，终章按血脉分叉落点。
       全文不点破身份、不写修真打斗；凡俗（旧档默认）永远进不来。 */
    {
      id: 'veiled_lamp', name: '檐雨不沾衣', kind: 'side', maxOwners: 1,
      intro: '有件事，她说不清楚，陛下也没问',
      nodes: [
        { id: 'n1', claim: true, when: { notBlood: 'ren', hour: 'night' },
          reason: '雨夜里，她身上没有湿',
          text: '散了朝已是雨夜，廊下灯被风打得晃。她从院里进来，衣角干得反常，鬓边却沾着一点凉。陛下问她可曾淋着，她低头看了看袖口，「臣妾走得快」。说完自己也没再接话，只把伞收了，收得比旁人慢些。檐溜成串，阶前积水一圈一圈，伞面上的水却像没沾过多少。' },
        { id: 'n2', ownerOnly: true, when: { focusDone: true, favorMin: 20 },
          reason: '你连着几夜勤政，她替你把灯挪远了半寸',
          text: '更漏过了三刻，她还坐在外间。陛下批完最后一折，见案上灯被挪远了半寸，光恰好不刺眼。「臣妾怕您看久了费神。」她端着凉了的茶进来，抬眼一瞬又垂下去。问她几时挪的，她想了想，说不上来。窗外雨不知何时歇了，只剩檐下一滴，隔很久又一滴。' },
        { id: 'n3', ownerOnly: true, when: { favorMin: 40 },
          reason: '那件事，两个人都知道了',
          endingBy: 'blood',
          reward: { address: '阿隐', phrase: '陛下别问。', pose: '斟茶前先把灯挪远半寸' },
          text: '她终于没再遮掩，却也没说破，只把那盏灯又挪远了半寸。「陛下不问，臣妾便当不知道您瞧见了。」声气很轻。案上茶还温着，两个人就这么坐到天将明。窗纱一点点白起来，灯芯积了长长一截，谁都没去剪。' }
      ]
    },
    /* 成长线：用新的数值条件筛选——才艺等级 + 属性门槛。
       练什么长什么，练到一定程度才遇得上这些际遇，进度感能被剧情接住。 */
    {
      id: 'dress_mirror', name: '对镜', kind: 'side', maxOwners: 1,
      intro: '她开始日日对着镜子多停一会儿',
      nodes: [
        { id: 'n1', claim: true, when: { skillLevel: { '善扮': 2 } },
          reason: '善扮练到二境，她自己先瞧出了变化',
          text: '她换新膏子已经有一段日子。这夜陛下进来，见她对着铜镜正把一缕发别到耳后，手上动作停了，像是在镜里认自己。听见脚步，她才回神，指尖还搭在鬓边，笑意里带一点心虚：「臣妾只是试试这新膏子。」烛火在镜面上跳了一下，照得她颊色比从前润些。案头那盒香膏敞着盖，还没来得及合。' },
        { id: 'n2', ownerOnly: true, when: { attrMin: { yan: 100 } },
          reason: '容貌精进到十分，她肯让你看她梳妆了',
          text: '她索性不避了。陛下坐在一旁，看她把篦子一点点通开发丝，稳稳绾了个髻，又拿指尖在鬓角抹了半下。镜里那张脸比初入宫时亮了些，她自己也知道，偏要装作不知：「陛下看什么呢，臣妾脸上沾了粉？」窗纱透进薄光，梳妆盒里一排小瓶罐挨得整齐，最边上那盒是新添的。' },
        { id: 'n3', ownerOnly: true, when: { attrMin: { yan: 120 }, favorMin: 40 },
          reason: '镜中人已非当日模样，她留了一句给你',
          reward: { address: '妆卿', phrase: '臣妾今日，是为您梳的。',
                    pose: '把镜匣转向你，指尖在鬓边停一停再放下' },
          text: '她把镜匣转过来，让你也照见那张脸，自己却垂了眼。「臣妾今日，是为您梳的。」说完耳根微红，忙低头去收那排小瓶罐，手指却把盖子扣错了一侧。窗外月色正好，镜里两个人的影挨在一处，谁也没先移开。案上烛芯长了一截，也没人去剪。' }
      ]
    },
    /* 事件线：由 onEvent 在确切事件发生时强推，不进每日随机池。
       怀孕 30 分钟真实时间，靠 random 判定几乎必错过——事件驱动才能接住。 */
    {
      id: 'event_conceive', name: '有孕', kind: 'event', event: 'conceive', maxOwners: 99,
      intro: '她察觉身子有了变化',
      nodes: [
        { id: 'n1', claim: true, when: { event: 'conceive' },
          reason: '侍寝之后，她先察觉了',
          text: '她这几日总在掩口，晨起对着铜镜按一按腹部，又若无其事放下。陛下问起，她把帕子往袖里收了收，眼睫垂着，声气比平日轻：「臣妾也说不准……只是这几日，总是犯困。」窗纱透进薄光，案上那盏茶凉了也没喝。她指尖在袖口绞了一下，终究没把那句话说完。' }
      ]
    },
    {
      id: 'event_birth', name: '诞麟', kind: 'event', event: 'birth', maxOwners: 99,
      intro: '皇子落地那一刻',
      nodes: [
        { id: 'n1', claim: true, when: { event: 'birth' },
          reason: '临盆之后，她第一眼先看向你',
          reward: { address: '麟卿', phrase: '像你。', pose: '把襁褓稍稍托高，抬眼看你一下' },
          text: '内间的声音歇了，宫人抱着襁褓出来，她躺在榻上，鬓发被汗浸着贴在颊边。见陛下进来，她没先问是男是女，只把手往襁褓上虚虚搭了一下，眼睫还湿着：「像你。」说完便阖了眼，手指却仍搭在那小小衣襟上。窗外的天光刚亮，榻边那盏灯还亮着，芯子积了长长一截。' }
      ]
    },
    {
      id: 'event_promote', name: '晋封', kind: 'event', event: 'promote', maxOwners: 99,
      intro: '册封诏下那一夜',
      nodes: [
        { id: 'n1', claim: true, when: { event: 'promote' },
          reason: '位分晋了，她先把旧牌子收了起来',
          reward: { address: '卿卿', phrase: '臣妾还是从前那个。', pose: '把旧腰牌收进匣底，再抬眼时站得比从前直' },
          text: '册封的诏书还摊在案上，她却先把挂了许久的旧腰牌摘下来，用帕子擦了擦，收进匣底。「从今儿起，是新的了。」她说得很轻,手指在匣盖上停了一停。陛下唤她新位分，她应了,应完却笑：「臣妾还是从前那个。」案上烛火映着诏书上的朱印，红得沉。窗外更漏一声，她站得比从前直了些。' }
      ]
    },
    {
      id: 'many_arts', name: '诸艺', kind: 'side', maxOwners: 1,
      intro: '她不再只守着入宫时那一门旧艺',
      nodes: [
        { id: 'n1', claim: true, when: { skillLevel: { '善琴': 1, '善书': 1 } },
          reason: '琴与书都到了一境，她自己铺开了两张案',
          text: '案上一边摊着琴谱，一边压着半幅字。她原本只弹琴，近来不知何时也临起帖来，两样轮着来，倒也不乱。陛下翻那幅字，笔锋还嫩，却写得认真。「臣妾怕只一样，日子久了会闷。」她把琴弦拨了一下，声音很轻。窗外的风翻动谱页，案角那方镇纸压着墨迹未干的一角。' },
        { id: 'n2', ownerOnly: true, when: { skillLevel: { '善琴': 3, '善书': 3 } },
          reason: '两样都精了，她弹一段、写一行给你看',
          text: '她先抚了一段，指法比从前稳了，收尾时抬眼看你一眼，又低头铺纸写了行小字，把两样搁在一处端详。「您说，是先有琴声还是先有字？」陛下没答，她自己先笑了，把字卷塞进你手里。烛火在弦上和墨上各映一点光，两样并排搁着，竟也相称。' },
        { id: 'n3', ownerOnly: true, when: { skillMin: 5 },
          reason: '主修已到五境，她说这一手是练给你的',
          reward: { address: '艺卿', phrase: '这一手，臣妾练了许多遍。',
                    pose: '把字卷与琴谱并排推到你面前，指尖在弦上轻拨一下' },
          text: '夜深她还在练，见陛下来了也不停，只把最后一遍收完才起身。「这一手，臣妾练了许多遍。」她说得很淡，眼却亮。案上两样物件都旧了些，琴弦换过，字纸积了厚厚一叠。窗纱外月色淡淡，她把字卷与琴谱并排推过来，指尖在弦上轻拨一下，余音散在殿里。' }
      ]
    },
    /* 血脉专属线：不写身份、不打斗，只让不同血脉在相同的夜里留下不同痕迹。
       凡俗旧档进不来；veil:true 表示须等那条线自己藏够章数才露。 */
    {
      id: 'blood_old_scripture', name: '旧祭文', kind: 'side', maxOwners: 1,
      intro: '那几个字，不像今人写得出的',
      nodes: [
        { id: 'n1', claim: true, when: { blood:['shen','xue'], veil:true },
          reason: '藏够了章数，纸上那点古怪才被看见',
          text: '她临帖时你站在身后，忽然觉得那一行不对。笔画是今人的，气息却像从旧祭文里拓下来的，冷得干净。她自己也在看，搁了笔，说昨夜梦里有人念了半句，醒来只剩这几个字。砚里的墨寒天也不太凝，她拿指背碰了碰，笑说许是水太凉了。' },
        { id: 'n2', ownerOnly: true, when: { favorMin:30, hour:'night' },
          reason: '她把那半句留到了你面前',
          text: '夜里她又铺开那张纸，却没再写，只把前半句指给你看。「臣妾试着续过，续不上。」灯芯爆了一下，她的影子在纸上晃了晃，那半句倒像更旧了。你问她怕不怕，她摇头，把纸卷起来收进匣底：「怕的是忘了，不是写着它。」' },
        { id: 'n3', ownerOnly: true, when: { favorMin:55 },
          reason: '她终于把那半阕念完，声音轻得像雪落',
          reward: { address: '砚卿', phrase: '这几个字，不是我写的。',
                    pose: '把纸卷推到你手边，指尖在砚沿轻轻一点' },
          text: '她把纸卷摊平，从头念了一遍，末了才抬眼：「这几个字，不是臣妾写的。」说完也没有惊慌，只把手搁在砚边，像在等一句信或不信。窗外的雪压着竹枝，一折一声。你把纸卷收进袖里，她看着，没拦，只说了一句「陛下收着罢」。' }
      ]
    },
    {
      id: 'blood_tide_string', name: '弦上潮', kind: 'side', maxOwners: 1,
      intro: '她收尾时，总多出一点没教过的余音',
      nodes: [
        { id: 'n1', claim: true, when: { blood:['hu','jiao'], veil:true },
          reason: '藏够了章数，那一点余音才不再躲',
          text: '她弹完一段照例收指，弦上却还拖着一道尾音，像水面被什么划过。你问她这首改过没有，她想了想，说没有，是自己听岔了。案上那幅画的水痕一夜未干，她拿帕子按了按，反而更湿了一小块，索性把画纸翻过去，耳根有点红。' },
        { id: 'n2', ownerOnly: true, when: { favorMin:30, skillMin:2 },
          reason: '练得更熟，那道尾音反倒更清楚了',
          text: '第二回听，你特意等最后一个音落尽。它果然又多绕了一圈，像潮水退回时带走了什么。她自己也听见了，手指按在弦上不动，半晌才说：「臣妾小时候在水边住过。」这话她从前没提过，说完就把琴推开，去替你添茶，壶盖却扣歪了。' },
        { id: 'n3', ownerOnly: true, when: { favorMin:55 },
          reason: '她不再把那点潮声藏起来',
          reward: { address: '潮卿', phrase: '您听见了，是不是？',
                    pose: '把琴弦轻拨一下，等余音散尽才抬眼看你' },
          text: '这一夜她弹完没有急着收手，等那道余音自己散了。殿里静得能听见更漏。「您听见了，是不是？」她问得很轻，眼睛却没躲。你点头，她才笑了，把琴谱翻到空白那页，写下两个水字，又在旁边画了一道歪歪的潮线。窗纱外月色落进来，像水。' }
      ]
    },
    {
      id: 'blood_four_seasons', name: '四时绣', kind: 'side', maxOwners: 1,
      intro: '她绣的花，总比节气早一步',
      nodes: [
        { id: 'n1', claim: true, when: { blood:['cao','shan'], veil:true },
          reason: '藏够了章数，那点不合时令才被认出来',
          text: '她绷架上绣的是秋菊，可你分明记得前日还是春桃。问她何时换的稿，她低头看了看，自己也怔住：「臣妾……许是记错了节令。」窗外风过檐角，像从山里来的，带着一点松针气。她把针别回鬓边，说是宫里太静，手指自己就换了花样。' },
        { id: 'n2', ownerOnly: true, when: { favorMin:30, purseMin:40 },
          reason: '她自己掏钱添了新线，颜色却更怪了',
          text: '她拿私房钱买了几缕新线，回来却绣出一段不属于这个月的颜色。你看了一眼，说这像是深山里的绿。她手一顿，笑说陛下连山里都知道。说完把线团收进盒里，盒盖上还沾着一片不知从哪儿带来的小叶，她没注意，你替她拈掉了。' },
        { id: 'n3', ownerOnly: true, when: { favorMin:55 },
          reason: '她说这花样原是随你走的',
          reward: { address: '绣卿', phrase: '您走到哪儿，我便绣到哪儿。',
                    pose: '把绷架转向你，指尖在那片新叶上停一停' },
          text: '她把绷架转过来，上面已是四样花并在一处，春桃、夏荷、秋菊、冬梅，针脚各不相同。「臣妾原先只会一样，后来想，您走到哪儿，我便绣到哪儿。」她说完低头继续走针，耳尖却慢慢红了。窗外的风又过一次，绷架上的线轻轻晃，像真有四季在里面。' }
      ]
    },
    {
      id: 'blood_mirror_divination', name: '镜中卦', kind: 'side', maxOwners: 1,
      intro: '她摆的残局，原来另有用意',
      nodes: [
        { id: 'n1', claim: true, when: { blood:['wu','jing'], veil:true },
          reason: '藏够了章数，镜里那重影才被你看见',
          text: '案上摆着一盘残局，她自己同自己下。你走过时，镜里竟比人多出一重影，低头看棋盘，又只剩她一个。她把一枚子推回原处，说这局不算，方才那步走错了。灯花落在棋枰边，她用指尖拂掉，动作慢得像在等你看清。' },
        { id: 'n2', ownerOnly: true, when: { favorMin:30, doteMin:30 },
          reason: '她肯让你替她落一子',
          text: '第二回她把棋子递到你手里，说陛下落罢，臣妾这回不改。你随手放了一子，她盯着看了很久，忽然笑：「原来是这样。」你问哪样，她不说，只把棋盘上的子全收进盒里，连镜里的影子也像跟着收了回去。她替你斟茶，袖口扫过镜面，镜里只剩一个她。' },
        { id: 'n3', ownerOnly: true, when: { favorMin:55 },
          reason: '她说镜里那一个，早先就认得你',
          reward: { address: '卦卿', phrase: '臣妾早算着您会来。',
                    pose: '把棋盒推到你面前，抬眼时先看了镜一眼' },
          text: '她把棋盒合上，推到你手边。「臣妾早算着您会来。」说完自己先笑了，像是说了一句玩笑。可她抬眼时先看了镜子，镜里那重影也在笑，慢了半拍。殿里灯很稳，没有风。你没有追问，她也没有再解释，只把茶盏往你手边挪了挪。' }
      ]
    },
    {
      id: 'blood_sleeve_wind', name: '袖底风', kind: 'side', maxOwners: 1,
      intro: '她的广袖垂着，却总有风',
      nodes: [
        { id: 'n1', claim: true, when: { blood:['yizu','yu','long'], veil:true },
          reason: '藏够了章数，那阵不合殿内的风才被认出',
          text: '殿里窗扇都关着，她一抬腕，檐外的雨却忽然密了一阵。广袖垂着不动，袖底却像有风。她跳的那段你没见过，不是宫里教的路数，落脚轻得几乎没声。收势后她行礼，说这是家乡的小调，随手把袖口抚平，像把那阵风也按了回去。' },
        { id: 'n2', ownerOnly: true, when: { favorMin:30, hour:'night' },
          reason: '夜里她又跳了一次，这一回没有收',
          text: '夜里她独自在廊下比划，见你来了也不停，只把一个转身做完。广袖带起一片落叶，绕着灯转了一圈才落地。她说从前族里人都在火边跳，如今只剩她一个。你说这里也算一处火，她站住，过了会儿才把袖子放下：「那臣妾就在这里跳罢。」' },
        { id: 'n3', ownerOnly: true, when: { favorMin:55 },
          reason: '她把那阵风留给你',
          reward: { address: '袖卿', phrase: '这阵风，臣妾只给您看。',
                    pose: '抬腕让广袖垂下，等风过后再抬眼' },
          text: '她在你面前站定，没有乐，也没有旁人。只一抬腕，袖底那阵风就起来了，檐外的雨跟着密了又疏。收势时她没有行礼，只把广袖垂下，看着你：「这阵风，臣妾只给您看。」灯影在袖口晃了一下，廊下很静，雨声却像很远。' }
      ]
    },
    /* 其它空白：出身与国势也是故事，不只才艺与血脉。 */
    {
      id: 'origin_humble_gate', name: '旧门第', kind: 'side', maxOwners: 1,
      intro: '她进宫后，仍改不了从前的习惯',
      nodes: [
        { id: 'n1', claim: true, when: { origin:['商贾之家','民间采选','乐坊出身'] },
          reason: '不是书香门第，却另有一身本事',
          text: '她入宫后仍习惯把银钱按枚数清楚，算盘拨得比内侍还快。你瞧见她把赏赐的小锭分成几堆，一堆留着，一串串起来，说是给娘家捎信用。问她怎么不置办首饰，她笑说首饰戴给旁人看，铜钱能救命。说完自己也有点不好意思，把算盘往袖里藏。' },
        { id: 'n2', ownerOnly: true, when: { favorMin:30, purseMin:60 },
          reason: '她攒下钱，却先替宫人补了亏空',
          text: '她攒够了钱，第一件事不是添衣裳，而是替一个犯了错的小宫人补上亏空。你问她图什么，她说从前她也这样被人帮过。「那时臣妾什么都没有，有人替我垫了一回，才熬到今日。」灯下她把账册翻给你看，最后一页画了个歪歪的圈，说这样就算清了。' },
        { id: 'n3', ownerOnly: true, when: { favorMin:55 },
          reason: '她终于肯让你看那封没寄出的信',
          reward: { address: '算卿', phrase: '臣妾不是不懂规矩，是懂得太早。',
                    pose: '把那封信折好收进袖里，先把算盘推到你面前' },
          text: '她从匣底取出一封没寄出的信，纸都磨毛了。「臣妾不是不懂规矩，是懂得太早。」她念给你听，无非是家里平安、钱够用、别惦记。念完把信折好，先推过来那把旧算盘：「这个给您拨着玩罢。」烛火照着算珠，一颗一颗都亮。' }
      ]
    },
    {
      id: 'crisis_lamp_keep', name: '乱世灯', kind: 'side', maxOwners: 1,
      intro: '外头不太平，她反倒比从前安静',
      nodes: [
        { id: 'n1', claim: true, when: { stabilityMax:45, dynastyLevel:['omen','border','mourn','refuge'] },
          reason: '国势一坏，她先把灯挑亮了些',
          text: '边报送到案头那几日，她没问一句战事，只每晚把你的灯挑亮半分，又把茶换得更温。你问她怎么不问，她说问了也替不上忙，倒不如让你少费些眼。窗外风紧，檐铃响得乱，她坐在灯影里缝一件旧袍，针脚比平日更密。' },
        { id: 'n2', ownerOnly: true, when: { focusDone:true, stabilityMax:45 },
          reason: '你熬夜料理国事，她把旧袍改成了披风',
          text: '你批完折子抬头，她正把那件旧袍改出个披风来。「夜里冷，您出去看舆图时用得上。」她说得很轻，像怕惊动什么。你把披风披上，肩头还带着她手心的温度。案上边报压着镇纸，她看了一眼，没翻，只把灯又挑亮了一点。' },
        { id: 'n3', ownerOnly: true, when: { favorMin:55, stabilityMin:60 },
          reason: '风波过去，她才说那几夜自己也没睡',
          reward: { address: '灯卿', phrase: '灯亮着，我就知道您还在。',
                    pose: '把灯芯剪短一截，再替你拢好披风' },
          text: '局势回稳那夜，她终于肯说那几日自己也没怎么睡。「灯亮着，我就知道您还在。」她拿剪刀把灯芯剪短一截，火光反而稳了。你替她拢好披风，她没有躲，只把额头在你肩上靠了一瞬，很快就抬起来，像什么都没发生过。窗外风已经小了。' }
      ]
    }
  ],

  /* ---------- 御极纪：帝王自己的事件剧情 ----------
     与妃子线分开：登录 / 奏折办结 / 帝阶晋升 / 7 天传代时强推。
     每条线【每一代只演一次】，传代后重新可演；条件直接读帝王四维与本周勤政。
     when 支持：dayIndexMin/Max、generationMin、streakMin、rankMin、memorialsMin、
     attrMin:{ningShen|yuLue|mingDe|renXin}、dynastyLevel。
     reward.resources 是「属性被用上」的落点，都是每代一次的小额正反馈，不碰 66h 主经济。 */
  EMPEROR_STORY: {
    ENABLED: true,
    LINES: [
      {
        id: 'emp_login_open', event: 'login', name: '新元第一日',
        when: { dayIndexMax: 2 },
        reason: '改元之后，第一道晨光落在御案上',
        text: '新代的头一日，殿里比往常安静。你把昨夜留下的折子摞齐，纸角还压着上一代的旧印。内侍进来添炭，见你已坐直了，没敢多问。窗纱一点一点白起来，像这一朝才刚摊开。' },
      {
        id: 'emp_login_streak', event: 'login', name: '连朝不倦',
        when: { dayIndexMin: 3, streakMin: 3, attrMin: { ningShen: 1 } },
        reason: '凝神已入门，连日早起不再靠硬撑',
        reward: { resources: { qinZheng: 5 }, log: '凝神有得，早起反而省了几分心力。' },
        text: '你比内侍更早到案前。过去要按着太阳穴缓一会儿才能看字，如今一口气读完三本折子，眼底仍是清的。你提笔在页脚点了一朱，忽然明白那点沉住气的东西，原是可以练出来的。殿外天光正好。' },
      {
        id: 'emp_login_ren', event: 'login', name: '先问仓储',
        when: { dayIndexMin: 5, attrMin: { renXin: 2 } },
        reason: '仁心见诸日常，先问的是人不是账',
        reward: { resources: { jinQian: 30 }, log: '仁心及物，内库按旧例拨下抚恤。' },
        text: '签到之后你没有先翻奏章，倒问了一句各处炭米够不够。户部回得迟了些，你就着窗光把那本旧账又看了一遍，末了批了三十金，说先给最冷的那几处。内侍记下这笔时，笔尖顿了顿——这样的吩咐，这一代还是头回。' },
      {
        id: 'emp_memorial_yulue', event: 'memorial', name: '一笔定边',
        when: { memorialsMin: 1, attrMin: { yuLue: 1 } },
        reason: '御略在胸，边策落笔比从前果断',
        reward: { resources: { guoJin: 3 }, log: '边策一笔而定，国力稍振。' },
        text: '那份边策在案上压了两日，你今夜终于落了朱。不是狠，是知道哪一处该守、哪一处可让。写完把笔搁回架上，你对着舆图看了片刻，烛火在关隘上晃，像那里真有人替你守着。' },
      {
        id: 'emp_memorial_mingde', event: 'memorial', name: '留中不发',
        when: { memorialsMin: 3, attrMin: { mingDe: 2 } },
        reason: '明德渐厚，懂得有些折子不必立刻批复',
        reward: { resources: { shengWang: 3 }, log: '处事留余地，朝议称稳。' },
        text: '弹劾的折子写得刺耳，你读完却没有动怒，只把它留中不发。第二日那位被参的官员照旧办事，反倒比从前谨慎。你想起明德二字原不是宽纵，是让人知道自己被看见——殿外鸦雀无声，朱笔却在砚边搁得很稳。' },
      {
        id: 'emp_memorial_ning', event: 'memorial', name: '夜批不倦',
        when: { memorialsMin: 5, attrMin: { ningShen: 3 } },
        reason: '凝神三境，夜深仍能一字不漏',
        reward: { resources: { qinZheng: 8 }, log: '夜批不倦，次日临朝精神反足。' },
        text: '更漏过了三刻，案上的折子还剩最后一本。你本可以搁到明日，却把灯芯挑亮，一字一字看完。收笔时窗外已经发白，你竟不觉得困，只觉得这一夜的力气用得其所。内侍端进热水，你接过来，指尖还是稳的。' },
      {
        id: 'emp_focus_week', event: 'focus', name: '一周六十时',
        when: { focusWeekMinMin: 3600, attrMin: { ningShen: 2 } },
        reason: '周内专注近六十小时，凝神二境方撑得住',
        reward: { resources: { guoJin: 5 }, log: '周课将满，国库因久治稍盈。' },
        text: '这一周的时辰堆在一起，竟将近六十个钟头。换作从前，人早该散了；如今你只是把砚台里的水添满，继续写。窗外的天亮了又暗，案头的册页越摞越薄——不是事少了，是你更知道从哪一本先下手。' },
      {
        id: 'emp_focus_first', event: 'focus', name: '四百分钟',
        when: { focusMinMin: 400 },
        reason: '本代专注满四百分钟，恰是亲政之阶',
        reward: { resources: { qinZheng: 5 }, log: '专注初成，勤政值稍有余裕。' },
        text: '你抬头时，案上的计时已经过了四百分钟。这个数字和帝阶册上的门槛一样，像一道无声的界：从此不再只是嗣位，而是真的亲政。你活动了一下手腕，把下一本折子翻开，纸页声比先前稳些。' },
      {
        id: 'emp_stability_fall', event: 'stability', name: '风雨入殿',
        when: { stabilityMax: 45, dynastyLevel: ['omen','border','mourn','refuge'] },
        reason: '安定跌破灾异线，殿外的风声终于进来了',
        text: '奏报一封接一封，字迹都写着同一种急。你把舆图摊开，发现原先标着太平的几处，如今都换了颜色。殿里炭火烧得旺，却有人悄悄把窗掩紧了些——不是怕冷，是怕听见外头的动静。' },
      {
        id: 'emp_stability_restore', event: 'restore', name: '复国一纸',
        when: { attrMin: { mingDe: 1 } },
        reason: '拨乱反正，明德之君懂得留人余地',
        reward: { resources: { shengWang: 4 }, log: '拨乱反正，朝野归心。' },
        text: '风波过去，你没有追究那些摇摆过的人，只把旧诏重写了一遍，字里留了退路。第二日朝会，平日最会观望的几位也站得比先前直。你明白安定不是压出来的，是让人相信回来仍有位置。' },
      {
        id: 'emp_rank_up', event: 'rank', name: '阶前回头',
        when: { rankMin: 3 },
        reason: '帝阶再进，回头才看见来路',
        text: '新阶的册文送入内库，你却先翻了本代头一天的起居注。那时字写得急，账也算得粗，连一句像样的评语都没有。如今再看，倒觉得那点笨拙比什么庙号都真。你把册文合上，吩咐照旧办事，不必铺张。' },
      {
        id: 'emp_stuck_night', event: 'stuck', events: ['stuck','abandoned'], name: '卡住的一夜',
        when: {},
        reason: '收工三问里写下「{卡点}」',
        reward: { log: '把卡点记下，也是一种收束。' },
        text: '你把那句「{卡点}」写在三问最后，笔尖停了很久。从前会把这一晚当成败笔，如今却在旁边添了「{下一步}」。灯芯短了一截，殿外风仍紧；你却已经知道明日从哪一笔重新落。' },
      {
        id: 'emp_edict_nong', event: 'edict', name: '遗诏·重农',
        when: { edictId: 'nong' },
        reason: '上一代把农桑写进了遗诏',
        text: '新元第一日，户部先送来仓册。你翻开第一页，看见上一代留下的那句「劝课农桑」已变成各仓的实数——不是庙堂上的空话，是仓门底下多出来的一层粮。你把册子合上，先批了提调仓官的折子。' },
      {
        id: 'emp_edict_xi', event: 'edict', name: '遗诏·息兵',
        when: { edictId: 'xi' },
        reason: '上一代选择与民休息',
        text: '新元第一日，边报比往常薄。上一代那句「与民休息」还压在案头，驿骑送来的多是垦田与修堤的详文。你读完松了口气，却没敢松笔——安稳日子也要一笔一笔批出来，才留得住。' },
      {
        id: 'emp_edict_xue', event: 'edict', name: '遗诏·兴学',
        when: { edictId: 'xue' },
        reason: '上一代开馆讲学',
        text: '新元第一日，案头先摆了一摞新抄的书。上一代遗诏里写「开馆讲学」，如今馆已开在宫墙外，第一卷讲义今早刚送到。你随手翻到末页，纸上还带着墨味——这一代要读的书，已经替你备好了。' },
      {
        id: 'emp_generation', event: 'generation', name: '付诸史册',
        when: {},
        reason: '七日一代，旧事归档，新元又起',
        text: '年表添了新的一行，上一代的功过都被收进去，连最狼狈那几日也写得端端正正。你站在殿前看天，风从旧的一年吹过来，又吹向新的一周。这一代能攒下什么，此刻还不知道，但纸已经铺好了。' }
    ]
  },

  /* ---------- 治国格：帝王独一无二的成长四章 ----------
     与事件线不同：第 1/3/5/7 日各推一章，正文里的数字与落点全从本代真实行为取，
     「格」由专注 / 奏折 / 知止 / 回澜四项得分最高者决定，不是统一发同一句庙号。
     每代只走一轮，传代时账本归档、计数归零。 */
  GROWTH_STORY: {
    ENABLED: true,
    CHAPTERS: [
      {
        id: 'ge_ch1', day: 1, name: '起笔',
        reason: '新代第一日，御案上第一件事落了笔',
        text: '新代第一日，殿里旧印未干，御案上第一摞折子已经码齐。{firstLine}你取过最上面那一本，翻开——新朝的第一笔，就该落在实处，不是落在宏图上。墨迹未干，这一日已经有了分量。'
      },
      {
        id: 'ge_ch2', day: 3, name: '理政',
        reason: '第三日，御案前的政事已有章法',
        reward: { resources: { qinZheng: 3 }, log: '理政有章，勤政稍有余裕。' },
        /* BY_STATE 按本代至此的真实专注状态分支：stall少办 / short零碎 / met到位 / over超额 */
        BY_STATE: {
          stall: '第三日，御案上那摞折子还码在原处，边角被风掀起。{focusLine}这两日政事办得少，纸不会自己批完。你抽过最上面一本，翻开——该办的事，从哪一刻起手都不算晚。',
          short: '第三日，天光刚上窗纱。{focusLine}事是办了，只是零零散散，中间常被别的打断。你把搁下的朱笔又取起来——治国不在一朝办尽，在断了还能接上。',
          met: '第三日，御案上的折子按轻重排开。{focusLine}你一本本批过去，朱笔落得稳。治国这件事，没有"本可以不办"——摆到案上的，就该今日了结。看得清纸背后的事，才谈得上用人。',
          over: '第三日，你办的比章程要求的还多。{focusLine}没人催你，是这一摞折子还等着回话。收笔时你才发现，前两日攒下的手感已经不用刻意稳着——它自己往下走了。'
        },
        text: '第三日，御案上的折子按轻重排开。{focusLine}你一本本批过去，朱笔落得稳。治国这件事，没有"本可以不办"——摆到案上的，就该今日了结。'
      },
      {
        id: 'ge_ch3', day: 5, name: '收束',
        reason: '第五日，你这几天攒下的东西到了收口的时候',
        reward: { resources: { guoJin: 3 }, log: '收束有法，国势稍稳。' },
        BY_STATE: {
          stall: '第五日，御案上的折子仍是那几本，薄厚没怎么变。{memorialLine}你把三问的纸压在镇纸下——前几日欠下的，得靠往后逐日补齐。今日先把一本折子办到底，收了尾。',
          short: '第五日，折子有薄有厚，只是中间断过几处。{memorialLine}你把三问的纸压在镇纸下，开始在意怎样收尾——哪怕前几日办得零散，收口这一下仍可以做得利落。',
          met: '第五日，案上的折子有薄有厚。{memorialLine}你把三问的纸压在镇纸下，忽然发现自己不只是把事做完，还开始在意怎样收尾、怎样歇一口气再接着做。',
          over: '第五日，折子摞得比预想的厚，你却一本本收得干净。{memorialLine}你把三问的纸压在镇纸下——这些天的稳，已经不在"做不做得完"上，而在"怎样做得从容"。'
        },
        text: '第五日，案上的折子有薄有厚。{memorialLine}你把三问的纸压在镇纸下，忽然发现自己不只是把事做完，还开始在意怎样收尾、怎样歇一口气再接着做。'
      },
      {
        id: 'ge_ch4', day: 7, name: '成格',
        reason: '第七日，起居注翻到底，这一代的成色由这几日的真实分量定',
        BY_STATE: {
          stall: '第七日，你把这一代的起居注从头翻到尾，纸页大半空着。{styleLine}你合上册子，不拿"忙"字搪塞——这几日政事办得少，是事实。册子还剩最后一页空白：成格不是已经成了，是知道下一日仍可从第一本折子办起。',
          short: '第七日，起居注翻到底，办事的日子断断续续。{styleLine}你合上册子，明白这一代的分量不在满，在断过之后又接上的那几回——哪怕接得短，也是你自己的笔痕。',
          met: '第七日，你把这一代的起居注从头翻到尾。翻到第一日，新朝的第一笔落在实处；再往后，是第三日那些按轻重批过的折子。{styleLine}你合上册子，所谓成格，不是天生有把握，是事摆到案上就办了——这四个字不是谁赐的庙号，是你一笔一笔写出来的。',
          over: '第七日，起居注翻到底，页页都压得实。{styleLine}你合上册子——这一代，没有一件事被你推给明日。所谓成格，不是把事做完就够，是在旁人歇手的地方你又办了一程；这一程，史册会替你记着。'
        },
        text: '第七日，你把这一代的起居注从头翻到尾。翻到第一日，新朝的第一笔落在实处；再往后，是第三日那些按轻重批过的折子。{styleLine}你合上册子，所谓成格，不是天生有把握，是事摆到案上就办了。'
      }
    ],
    STYLES: [
      { id: 'focus', name: '静案之格', line: '先定心，再落笔；案头越静，手中越稳。',
        reward: { resources: { qinZheng: 8 }, log: '静案有功，勤政渐长。' } },
      { id: 'memorial', name: '明断之格', line: '事到手上便分轻重，不把今日的折子拖到明日。',
        reward: { resources: { guoJin: 8 }, log: '明断及物，国力稍盈。' } },
      { id: 'rest', name: '知止之格', line: '懂得收工，也懂得回身；不把人熬散，才留得住长劲。',
        reward: { resources: { shengWang: 8 }, log: '知止有度，声望渐稳。' } },
      { id: 'restore', name: '回澜之格', line: '风波来时不慌，收束时留人余地；安定不是压出来的。',
        reward: { resources: { jinQian: 80 }, log: '回澜有术，内库稍裕。' } }
    ]
  },

  /* ---------- 本周三事弧：把目标系统写回起居注 ----------
     三章不靠随机：第一件勾完 / 三件全清 / 换周仍有未竟，各推一次。
     只用 plan 已有数据，不给资源、不新增入口。 */
  GOAL_STORY: {
    ENABLED: true,
    CHAPTERS: [
      { id: 'goal_first', name: '第一愿',
        reason: '本周三事里，你先勾掉了「{goal}」',
        text: '周簿上「{goal}」那一栏先勾了。勾完你没有立刻翻下一页，倒把笔搁了一会儿——原来一整周的头一件事，真能从纸上走到手里。窗外的光还早，案上另两行空着，却不再像催逼。' },
      { id: 'goal_all', name: '三事成',
        reason: '三件事都落了笔',
        reward: { log: '三事既成，心里也少了一层压着的东西。' },
        text: '三件事都勾完时，天还没黑。你把周簿合上，指腹在封皮上停了停，像确认它不是空的。没有谁来嘉奖，纸页自己就是回执——这一周没有白过，你知道自己把力气用在了哪三处。' },
      { id: 'goal_undone', name: '未竟之事',
        reason: '换周了，旧簿上还有「{undone}」没写完',
        text: '新一周的簿子换上来，旧的「{undone}」仍空着。你没有把它抹掉，只在旁边添了一笔小字，写明卡在哪儿。纸角折了一道痕，像替那件事留着位置——没做完也是真事，下一周从它旁边继续。' }
    ]
  },

  /* ---------- 遗诏传承弧：上一代留给新元的一句话 ----------
     传代时由已生效遗诏强推，与「付诸史册」错开，讲的是遗诏怎么落地。 */
  EDICT_STORY: {
    ENABLED: true,
    LINES: {
      nong: { id: 'emp_edict_nong', name: '遗诏·重农',
        reason: '上一代把农桑写进了遗诏',
        text: '新元第一日，户部先送来仓册。你翻开第一页，看见上一代留下的那句「劝课农桑」已变成各仓的实数——不是庙堂上的空话，是仓门底下多出来的一层粮。你把册子合上，先批了提调仓官的折子。' },
      xi: { id: 'emp_edict_xi', name: '遗诏·息兵',
        reason: '上一代选择与民休息',
        text: '新元第一日，边报比往常薄。上一代那句「与民休息」还压在案头，驿骑送来的多是垦田与修堤的详文。你读完松了口气，却没敢松笔——安稳日子也要一笔一笔批出来，才留得住。' },
      xue: { id: 'emp_edict_xue', name: '遗诏·兴学',
        reason: '上一代开馆讲学',
        text: '新元第一日，案头先摆了一摞新抄的书。上一代遗诏里写「开馆讲学」，如今馆已开在宫墙外，第一卷讲义今早刚送到。你随手翻到末页，纸上还带着墨味——这一代要读的书，已经替你备好了。' },
      shoucheng: { id: 'emp_edict_shoucheng', name: '遗诏·守成',
        reason: '上一代没有留下遗诏',
        text: '新元第一日，案上没有遗诏，只有旧章。你把上一代批过的最后一折放回原处，照着它的格式写下新代第一笔。没有额外的恩典，也没有多余的话——守成的意思，就是把该续的续上。' }
    }
  },

  /* ---------- S2 情感浓度四档 ----------
     合成公式在 formulas.intimacyOf()：喜爱 / 宠爱 / 里程碑 / 重逢。
     浓度只影响「怎么写、哪些相处方式可用」，不改变任何产出，也不是惩罚。 */
  INTIMACY: {
    W_FAVOR: 0.40, W_DOTE: 0.30, W_MILESTONE: 0.20, W_REUNION: 0.10,
    TIERS: [
      { key: 'sheng', name: '生疏', min: 0,  label: '礼数尚周，话不多' },
      { key: 'shu',   name: '相熟', min: 25, label: '已能闲话，器物间见照料' },
      { key: 'qin',   name: '亲近', min: 50, label: '声气渐软，肯留你到夜深' },
      { key: 'zhi',   name: '相知', min: 75, label: '不必多言，也知道彼此心意' }
    ]
  },

  /* ---------- S2 相处方式（召幸扩展） ----------
     summon(id, modeId)：不传 modeId 时仍是原来的「侍寝」，
     受孕 / 有孕禁召 / 勤政消耗 / 喜爱宠爱增量一条不改。
     其余方式各自绑定才艺与浓度档、给不同增量，且都是剧情触发入口。
     minTier: 0 生疏 / 1 相熟 / 2 亲近 / 3 相知；trait 为 '-' 表示不限才艺。
     sleep 一行的 favor/dote 不生效：侍寝仍用 FAVOR.PER_SUMMON × 性格系数
     与 DOTE.PER_SUMMON，保证受孕链路与既定平衡完全不变。 */
  SUMMON_MODES: [
    { id: 'tea',      name: '奉茶', trait: '-',            minTier: 0, costMult: 0.6, favor: 3, dote: 2, scene: 'daily', desc: '一盏茶，说些闲话',       line: '她把茶推近半寸：「焙得有些烫。」' },
    { id: 'read',     name: '共读', trait: ['能诗','善书'], minTier: 0, costMult: 1,   favor: 4, dote: 2, scene: 'study', desc: '同摊一卷，各看各的',     line: '她把书往你那侧让了让，没说话。' },
    { id: 'chess',    name: '对弈', trait: '善棋',          minTier: 1, costMult: 1,   favor: 5, dote: 3, scene: 'study', desc: '一局未终，灯已添两回',   line: '她捏着棋子迟迟不落，眼波一转。' },
    { id: 'painting', name: '赏画', trait: '善画',          minTier: 1, costMult: 1,   favor: 5, dote: 3, scene: 'study', desc: '摊开旧卷，指给你看一处', line: '「这一笔，臣妾改了三回。」' },
    { id: 'zither',   name: '听琴', trait: '善琴',          minTier: 1, costMult: 1,   favor: 5, dote: 3, scene: 'night', desc: '夜深，只弹半支',         line: '轻拢慢捻地试了两声，又停住。' },
    { id: 'dance',    name: '观舞', trait: '善舞',          minTier: 2, costMult: 1.2, favor: 6, dote: 4, scene: 'night', desc: '广袖旋开，只跳给一人看', line: '折腰回身，裙裾收住时眼波偏不肯落过来。' },
    { id: 'poem',     name: '和诗', trait: '能诗',          minTier: 1, costMult: 1,   favor: 5, dote: 3, scene: 'night', desc: '她起半阕，等你续下句',   line: '「后半句被雨冲散了，陛下续罢。」' },
    { id: 'medical',  name: '问诊', trait: '通医',          minTier: 0, costMult: 0.6, favor: 4, dote: 3, scene: 'daily', desc: '请一请脉，问你近日眠否', line: '指尖搭在腕上微凉：「陛下熬得太久。」' },
    { id: 'incense',  name: '添香', trait: '-',            minTier: 0, costMult: 0.6, favor: 3, dote: 2, scene: 'daily', desc: '炉里添一撮，殿中静下来', line: '她把香灰拨平，广袖拂过案角。' },
    { id: 'sew',      name: '缝衣', trait: '精绣',          minTier: 1, costMult: 0.8, favor: 4, dote: 3, scene: 'daily', desc: '袖口松了线，她替你缝',   line: '咬断线头时抬眼瞧你一下，又垂下去。' },
    /* 夜话最贴近榻前：允许沿 night → bed → side 逐级取段，
       夜间条件满足时也能读到 bed 池里适合夜里的段（用户 2026-11-17 要求）。 */
    { id: 'nightTalk',name: '夜话', trait: '-',            minTier: 2, costMult: 1.2, favor: 7, dote: 4, scene: 'night', desc: '不谈朝局，只说到更漏',   line: '「今夜风好，就让它这样罢。」', pools: ['night','bed','side'] },
    { id: 'sleep',    name: '侍寝', trait: '-',            minTier: 0, costMult: 2,   favor: 0, dote: 0, scene: 'bed',   desc: '屏退左右，罗帐落下',           line: '', sleep: true }
  ],

  /* 12-02 一起练（改自原「才艺」入口）：她不只陪着，还一同练同一件事。
     主语是玩家（我的成长性爱好），她的才艺同步增长——两人一起成长。
     - 选一个项目 → 我记成果（次数/时长/作品），她走 life.addPoints 加 skill 点、能升级涨属性；
     - 她的 skill 若未学过会自动入门（LEARN_START_POINTS），不必先花钱学；
     - 不给金钱/国力（成绩是「心的进度」）；少量喜爱宠爱，因为相处本身耗勤政；
     - 台词守文风手册：景起—人承—物收，写两人一同练的姿态，不点破、不写过程。 */
  JOINT_PRACTICE: {
    ENABLED: true,
    COST_MULT: 0.8,              /* 与日常才艺同档，比侍寝便宜 */
    FAVOR: 4, DOTE: 2,           /* 一同练一次的小幅亲近 */
    HER_POINTS: 2,               /* 她那边加的才艺点（每10点升1级） */
    MY_MINUTES: 15,              /* 我的进度按「一次≈15分」记（无计时器，轻量） */
    WORK_MAX: 80,                /* 一句成果最多字数 */
    /* 12-02 按「爱好的类型」分组，妃子用类型对应特长：
       每类型绑定一组她同练的才艺（sheSkills），优先挑她已习得的，成长才连贯；
       没学过则取 sheSkills 首项自动入门。四类恰好覆盖玩家现实里的成长性爱好。 */
    TYPES: [
      { id:'work', name:'作品型', desc:'留下看得见的东西',
        sheSkills:['善书','善画','能诗','精绣'], color:'#3E9E5B' },
      { id:'compound', name:'复利型', desc:'越练越省脑子',
        sheSkills:['善棋','通医'], color:'#3F7FBF' },
      { id:'switch', name:'换脑型', desc:'用另一块脑，真休息',
        sheSkills:['善琴','善扮'], color:'#8F6BB8' },
      { id:'body', name:'身体型', desc:'落在身体上，强制停下',
        sheSkills:['善舞','善扮'], color:'#D9A62E' }
    ],
    HOBBIES: [
      /* 作品型：她同练笔墨类才艺 */
      { id:'game',   name:'做游戏', type:'work', work:'版', prompt:'今天做了什么',
        desc:'伏案造你的小世界，她在你身侧做自己的活计',
        line:'夜色压着窗，案上摊着写满的纸。她坐在下首，替你把散乱的稿纸理齐，自己低头缝一小方绢帕。你停笔思索时她不出声，只把灯芯挑亮些。许久，你写下一行，她抬眼看了看，又垂下去。' },
      { id:'diary',  name:'写日记', type:'work', work:'则', prompt:'今日记了什么',
        desc:'一同伏案，各写各的，写完互看一眼',
        line:'窗纸透进薄暮，她在你身侧铺开一张纸，笔尖落得很慢。你写一行，她也写一行，写到某处停住，像在斟酌字句。搁笔时她把纸推过来半寸，自己先笑了：「臣妾写得少。」' },
      { id:'sketch', name:'速写',   type:'work', work:'幅', prompt:'画了什么',
        desc:'随手落笔，不求工整，她在一旁也描她的稿',
        line:'檐外日影斜了几分，她替你把纸铺平，指腹压住卷角。你落笔快，她看得仔细，自己却只慢慢描一枝半叶。收笔时纸上留白处，她添了一笔远山，「臣妾只会这个。」' },
      { id:'notes',  name:'技术笔记', type:'work', work:'篇', prompt:'记下了什么',
        desc:'把想明白的写下来，她抄她的帖',
        line:'案上摊着两样纸，一样是你的，一样是她的。她先把镇纸挪正，压住卷角，见你写得急，便把茶盏推近些。你写一行，她临一行，窗下风翻过一页，纸角又平了。' },
      /* 复利型：她同练棋/医这类越练越精的才艺 */
      { id:'ai',      name:'探索AI', type:'compound', work:'得', prompt:'试出了什么',
        desc:'你与书册问答不休，她在一旁推她的残局',
        line:'案头书册翻了数回，你低声念着什么，她听不懂，也不打断，只把面前的棋摆成一局。你偶尔蹙眉，她便把棋子往你手边推半寸，「下一局，换个走法也好。」灯花爆了一声。' },
      { id:'feynman', name:'费曼写作', type:'compound', work:'段', prompt:'讲清了什么',
        desc:'把复杂的讲成大白话，她说她的脉案',
        line:'你把话一句句写出来，说到难处便停。她搁下手中的册子，听你念了两遍，才道「臣妾听着，像是这个意思」，把她的本子推来，上面写满工整的小字。炉火无声，茶还温着。' },
      { id:'english', name:'英语精读', type:'compound', work:'页', prompt:'读到哪里',
        desc:'同摊一卷，各看各的，遇到难处互看一眼',
        line:'灯芯结了小花，她把书往你那侧让了让。你指着一处问，她低头看了半晌，摇头，「这个字臣妾也不识。」两人相视一笑，翻过一页。更漏响了一声，她的指尖还按在页脚。' },
      /* 换脑型：她同练琴/扮这类声色才艺 */
      { id:'ukulele', name:'尤克里里', type:'switch', work:'曲', prompt:'弹了哪支',
        desc:'你拨弦，她同抚一张琴',
        line:'夜色压着窗纱，她与你隔一张琴坐下，你试两声，她接了半句。指法错处她不点破，只把自己的手腕放慢，等你跟上。弦上尾音散得慢，她低头把谱子翻过一页。' },
      { id:'doodle',  name:'随手涂鸦', type:'switch', work:'张', prompt:'涂了什么',
        desc:'不必成画，她在你旁边描她的样子',
        line:'你随手在纸上画着，她凑近看了看，也不评，只取过另一张，照着自己的影子描起来。笔尖顿了顿，她把鬓边一缕发别到耳后，「这样画，可像？」纸角卷着，灯影稳稳的。' },
      { id:'listen',  name:'听曲',   type:'switch', work:'支', prompt:'听了哪支',
        desc:'什么都不做，只听一支曲子',
        line:'她把案上的笔搁正，与你并坐听那支曲子。听到深处，她指尖在膝上轻轻点着拍子，眼睫垂着。曲子完了，屋里静了片刻，她才说「再来一遍罢」，手却没有去点。' },
      /* 身体型：她同练舞这类身段才艺 */
      { id:'run',     name:'跑步',   type:'body', work:'程', prompt:'跑了多远',
        desc:'动起来，她在你跟前活动筋骨',
        line:'晨光刚过檐角，她随你起身，把袖口束了束。你在廊下往来，她只立在一旁，跟着展了展肩、转了转腕。你停下时她递过帕子，额上并无汗，却陪着你喘了一口气。' },
      { id:'stretch', name:'拉伸',   type:'body', work:'回', prompt:'拉开哪里',
        desc:'舒展筋骨，她随你一同起身',
        line:'她随你起身，双臂上举拉长背脊，衣袖滑落一截露出腕骨。转肩时她学你的样子，动作却轻得多。归位时两人一同站定，她把散落的发拢到耳后，窗外的日头正好。' }
    ]
  },

  /* 11-29 沉浸呈现：时辰光影 + 镜头推近（纯 CSS/JS，不新增美术或音频文件）。
     HOUR_BANDS 决定环境光基调；TIER_SCALE 决定立绘"镜头距离"——越亲近推得越近。
     只作用呈现层，不改判定、不改存档、不碰文风边界。 */
  IMMERSION: {
    ENABLED: true,
    HOUR_BANDS: [
      { key:'dawn',  from:5,  to:9,  tint:'暖' },
      { key:'day',   from:9,  to:17, tint:'明' },
      { key:'dusk',  from:17, to:19, tint:'暮' },
      { key:'night', from:19, to:29, tint:'夜' }   /* 29 = 次日 5 点 */
    ],
    TIER_SCALE: [1.0, 1.02, 1.045, 1.07],         /* 按浓度档 index 推近 */
    BREATH_MS: 5200                                /* 呼吸微动周期，慢到不抢文字 */
  },

  /* 相处方式的「可用片段池」：按 scene 依次尝试，前面的池有新鲜段就停，
     枯竭后再用后面的补（最后一个池允许冷却回退）。
     目的：night/daily/study 三个小池枯竭时不再整段空白。 */
  SUMMON_TAG_POOLS: {
    bed:   ['bed'],
    night: ['night','side'],
    daily: ['daily','side'],
    study: ['study','daily','side']
  },

  /* 相处入口是否收拢为两项：侍寝 + 才艺（随机一样）。
     设 false 恢复原来的 12 项列表。数据与文案一套，只是入口展示方式。 */
  SUMMON_UI: { COMPACT: true },

  /* ---------- S2 景物词表（按情境取，不写死「雨打芭蕉」） ---------- */
  SCENE_BANK: {
    rain:   ['屋外大雨延绵，一记一记打在阶前海棠上',
             '雨脚密得连成一片，把廊下芭蕉打得直不起身',
             '檐溜成串，把阶前积水敲出一圈一圈的纹',
             '窗外雨声缓下来，一滴一滴落在积水里'],
    bloom:  ['雨打海棠，花枝压低了又抬起来',
             '梨花落了一地，影叠着影',
             '檐下芭蕉新绿，叶上的水滚进积水里',
             '花枝上的水珠还在往下滴，一滴，又一滴'],
    light:  ['月透窗纱，把两个人的影叠在纸上',
             '风掀帘，案上烛泪堆了一小截',
             '更漏过了三刻，谁也没提回宫的话',
             '灯芯积了长长一截，也没人去剪',
             '窗纱透进将明未明的光'],
    snow:   ['雪压着竹，一折便是一声',
             '窗纱透进雪光，把睫影拉得细长',
             '檐下新蕊落了一地'],
    indoor: ['榻里侧，罗帐半垂',
             '帐钩被袖风带得轻晃了两声',
             '衾角拉到胸口，枕上鬓发散着',
             '簪子搁在案头没收，晨风掀起帐角']
  },

  /* ---------- S2 情景片段库 ----------
     按 情境 tag × 才艺 × 性格 × 浓度档 索引；条件先筛后抽；
     recentFragments 冷却 7 天不重复；claim 的片段首触认领归专属。
     统一「景起（屋外）— 人承（外貌神态姿态）— 物收」。
     硬边界：正面亲密过程用文字淡出，不写露骨内容。 */
  STORY_FRAGMENTS: [
    { id: 'n_huo_emb', tag:'night', personality:'huo', minTier:0, text:
    '更漏过了三刻，她还赤着足在阶前来回，裙角提在手里，脚背上沾了点夜露。听见你唤，她才回头，眼先弯起来，唇角才跟上：「陛下怎么还不睡？」说着踅回来，广袖一甩带起一阵细风，灯焰晃了晃。她自顾自坐到案边，膝头并着，脚趾在裙下悄悄蜷了蜷，又忍不住拿指尖去拨那盏灯的芯。' },
    { id: 'n_mei_tea', tag:'night', personality:'mei', minTier:1, text:
    '她把茶盏吹了又吹，才双手捧到你面前，指尖贴着盏壁，像是不舍得松开。抬眼时笑意先到眼尾，再到唇边，慢得恰到好处：「臣妾试过温，不烫了。」灯下她颈侧一条细线被发丝压着，随低头微微弯了弯。窗外竹影摇过窗纱，她却不看，只盯着你喝那一口，广袖搭在案沿，指尖轻轻叩着。' },
    { id: 'n_jue_chess', tag:'night', personality:'jue', minTier:1, text:
    '棋盘摆到半夜，她输了三局，嘴上不肯认，把棋子捏在指间翻来覆去。你伸手去收，她先把手按住了：「臣妾这一局还悔。」睫毛垂着，眉心微微拧起，随即又松开，唇角很轻地动了一下。灯芯积了长长一截，她起身去剪，剪完却站在案后不动，拿指腹摩挲那枚没落下的子。' },
    { id: 'n_duan_robe', tag:'night', personality:'duan', minTier:0, text:
    '她替你把外袍挂好，动作一丝不乱，领口抚平，袖口对齐，退后半步才合规矩。可退到灯影边上时，脚步顿了一顿，回头看你一眼，又立刻把眼垂下去：「陛下早些歇。」声音端得像在朝会，指尖却在新挂的袍角上多停了一瞬。更漏声从廊下传来，她站得笔直，肩线一丝不倚。' },
    { id: 'n_chou_letter', tag:'night', personality:'chou', minTier:1, text:
    '她把写了一半的信压在砚下，听见脚步才抬头，眼圈像是一直红着，却笑着说没事：「臣妾在抄经。」纸角露出来的一行墨被水洇开了，她慌忙拿袖去按，反倒把袖口沾湿了一片。灯下她侧脸埋在发里，只露出一线颌弧；更漏滴答，她把信又往砚下压了压，指尖按得发白。' },
    { id: 'n_qing_zither', tag:'night', personality:'qing', minTier:1, text:
    '弦断了一声，她没接话，只把那根弦慢慢绕上指腹，又松开。你坐到她对面，她抬眼看你一瞬，神色淡淡，随即又低下去调弦：「音不准了。」可指法却比方才更慢，像是故意留着让人听。月色斜进窗棂，把她腕上一截照得很白；她调完弦，指尖悬着，迟迟没有落下第一声。' },
    { id: 'n_min_riddle', tag:'night', personality:'min', minTier:0, text:
    '她拿茶盖敲着盏沿，出个谜面让你猜，眼波先转了两转，笑意才慢慢浮上来。你答错了，她也不点破，只把盖儿揭开又合上：「陛下再想想。」灯影里她支着颐，肘弯搁在案上，指尖抵着鬓角，腕骨细细地顶起一小段。更漏过了，她忽然收了笑，把盏往你手边推了推：「茶凉了，臣妾去换。」' },
    { id: 'n_wen_needle', tag:'night', personality:'wen', minTier:1, text:
    '她坐在灯下缝一件小物，针脚细得几乎看不出。见你来了，她把活计往袖里一藏，指腹却被针尖扎了一下，微微缩了缩：「不碍的。」你握住她那只手，她没有抽回，只把指尖蜷起来藏在掌心，笑先到眼睛里，再到唇角。灯芯爆了一声，她低头去吹，睫毛落下一小片影，肩头被灯光烘得暖。' },
    { id: 'd_huo_swing', tag:'daily', personality:'huo', minTier:0, text:
    '她蹲在阶前逗檐下那只雀，见你过来，忽地起身，裙角带翻了一盆兰。她慌忙去扶，膝盖磕在盆沿上，却先笑出声：「没摔着花！」鬓边一缕发被风黏在颊上，她抬手去拨，指尖沾了点泥。日光斜过廊柱，把她影子拉得长长的；她站直了，脚背在裙下轻轻蹭了蹭，眼睛弯得像月牙。' },
    { id: 'd_mei_fan', tag:'daily', personality:'mei', minTier:1, text:
    '她执一把团扇替你扇风，扇面是她自己画的半枝梅。扇了几下，她忽然停下，拿扇骨轻轻点在自己唇上，笑意从眼角漫开：「陛下看画，还是看人？」风把扇沿掀起一角，她腕子一转又压回去，指在扇柄上摩挲了两下。廊外蝉声正闹，她却把扇凑近了些，发丝随扇风拂过你手背。' },
    { id: 'd_jue_ink', tag:'daily', personality:'jue', minTier:1, text:
    '她磨墨磨得很重，墨汁溅到指背上也不擦。你递帕子，她偏不接，只把袖口往里卷了卷：「臣妾惯了。」可卷袖时手腕一软，帕子到底还是被她抽了去，胡乱按了两下，又别过脸去。案上宣纸被风掀起一角，她拿肘压住，肘弯的线条绷得直，耳根却悄悄红了一片。' },
    { id: 'd_duan_tea', tag:'daily', personality:'duan', minTier:0, text:
    '茶席摆得极正，盏与盏之间隔得一般宽。她提壶斟水，手腕稳得不起一丝波，斟到你面前时却略停了半息，水线细了一分。她把盏推近，指尖离开盏沿时慢了慢：「陛下请。」日光透过窗纱，照在她挺直的肩线上；她坐回原位，脊背一丝不倚，只在抬眼时，睫羽轻轻颤了一下。' },
    { id: 'd_chou_petal', tag:'daily', personality:'chou', minTier:1, text:
    '她拾了一片落下来的海棠，夹进书页里，指腹在花瓣上按了按，像怕它碎。见你来了，她把书合上，笑得很轻：「臣妾在收花。」可书页露出半角，那片花压得整整齐齐。风过檐铃响了一声，她抬眼看你，目光停了一停又移开，唇角动了动，到底没说什么，只把书往你手边推了半寸。' },
    { id: 'd_qing_bamboo', tag:'daily', personality:'qing', minTier:1, text:
    '她倚着廊柱看竹，见你来了也不动，只把目光从竹梢收回，落在你袖口上：「陛下今日来得早。」风过竹叶沙沙，她抬手拂去肩上落的一小片叶，指节细长，动作很慢。你走近，她才侧过身让了让，侧脸的线被日光描得极淡；她垂着眼，睫毛的影落在颊上，声音轻得像竹叶落地。' },
    { id: 'd_min_abacus_extra', tag:'daily', personality:'min', minTier:0, text:
    '她把一本册子摊在日光下，指头在算珠上飞快地拨，嘴里念着一串数，见你来了也不停：「臣妾替陛下算笔账。」算到最后一颗，她忽然停手，把册子翻过来给你看——那页写的分明是今日的天气与你的起居。她笑得狡黠，眼波一转：「账目无错吧？」檐外一只雀扑棱飞过，她拿扇柄轻轻敲了下册子。' },
    { id: 'd_wen_mending', tag:'daily', personality:'wen', minTier:1, text:
    '她坐在窗下补一件旧袍，线头在指间绕了两圈才穿进针。日光落在她低垂的侧脸上，眉睫的影细细的。见你站着看，她把袍子往膝上拢了拢，笑意先到眼里：「这件……臣妾补得好，陛下看不出来。」你俯身去看那处针脚，她伸手替你拢了拢袖口，指尖在你腕上停了一瞬才收回，耳尖微红。' },
    { id: 's_huo_copy', tag:'study', personality:'huo', minTier:0, text:
    '她抄书抄得东倒西歪，自己先笑起来，把写坏的那张揉成团藏在袖里。见你来了，她慌忙摊平纸，可墨迹早糊成一团：「臣妾……重抄。」她坐得笔直，笔尖却抖，写两行就停下来拿指腹去按纸角。窗纸透进白日的光，照在她攥笔的指节上；她抬眼瞄你一下，又飞快垂下去，唇角压不住地翘。' },
    { id: 's_mei_inkstone', tag:'study', personality:'mei', minTier:1, text:
    '她替你研墨，墨条在砚里打转，手腕转得又慢又匀。研着研着，她忽然停手，拿指腹蘸了一点墨，在自己腕内点了一小点：「陛下看，像不像痣？」你还未答，她先笑了，笑意从眼角一路漫到唇边，随即拿袖去擦，可那点墨早洇开了。案头镇纸压着一页诗笺，她用它遮住腕子，指尖却还露在外头。' },
    { id: 's_jue_brush', tag:'study', personality:'jue', minTier:1, text:
    '她临帖临到入神，你把笔架挪了半寸，她都不抬头，直到笔尖戳到纸上洇成一团，才抬起眼，眉心微微一蹙：「陛下别闹。」可语气软得很。她把那张纸揭下来，折了两折压在砚下，又重新铺一张，指腹把纸角抹平。日光照着她绷直的肩线，她落笔时腕子一顿，耳根却慢慢红了。' },
    { id: 's_duan_ledger', tag:'study', personality:'duan', minTier:0, text:
    '她替你整理案牍，一页页对齐，边角抚平，动作端方得像在行礼。整理到最底一页，她停住了，指腹在某一行上顿了顿，才抬头看你：「这封……批过了？」声音很稳，可指尖按在纸上的力道重了些。你点头，她才把那一页归进去，合上匣子时，脊背依旧挺得笔直，只在抬眼那一瞬，眼尾轻轻动了一下。' },
    { id: 's_chou_poem', tag:'study', personality:'chou', minTier:1, text:
    '她读到一首旧诗，读到一半便停了，指尖压在那一句上，眼眶微微发红。听见你翻书，她忙把书页翻过去，笑了一下：「臣妾走神了。」可声音有点哑。她把书合上，两只手叠在书脊上，指节收得很紧；日光照着她垂下的睫毛，影落在颊边，薄薄一层。她低声说「这诗不好」，却把书往怀里收了收。' },
    { id: 's_qing_seal', tag:'study', personality:'qing', minTier:1, text:
    '她替你钤印，一方小印拿得极稳，落下去分毫不偏。钤完最后一枚，她把印放回匣里，指尖在印钮上摩了一下才松开。你赞她手稳，她抬眼看你一瞬，神色淡淡的，只说「惯了」。可指尖还搭在匣沿没收回去。日光照进窗棂，把她侧影描得极淡，她垂着眼，睫毛的影落在颊上，久久没有移开。' },
    { id: 's_min_index', tag:'study', personality:'min', minTier:0, text:
    '她把你案上散着的书册一一归位，边归边报书名，报得又快又准，末了拍拍手：「陛下再乱，臣妾就编个目。」她笑得机灵，眼波先转了一圈。你故意又把一本抽出来，她也不恼，弯腰去捡，起身时发丝拂过你手背，她飞快缩回手，指尖在裙上擦了擦：「……臣妾不是故意的。」耳根却红了。' },
    { id: 's_wen_sleeve', tag:'study', personality:'wen', minTier:1, text:
    '你伏案久了，她悄悄把一盏温茶搁在手边，又替你把滑下来的外袍拉上肩。手收回时，她的指腹不经意擦过你后颈，微微一凉，随即缩了回去。她退回案侧坐下，垂着眼翻自己的书，笑意却先浮到眼角。日光照着她低垂的侧脸，眉睫细细的；她翻过一页，指腹在纸角停了停，终究没抬头看你。' },
    /* 榻前 / 次晨是「侍寝固定场景」，不是随机剧情：任何浓度都该有描写，
       浓度只决定笔法浓淡，不决定有没有。故基础变体 minTier:0，
       更浓的变体按 1/2 逐级解锁；claim 的专属段仍留给首触认领。 */
    { id: 'bed_a', tag: 'bed', minTier: 0, text:
      '榻上衾被早铺得齐整。她还在灯下站着，指尖绞着袖口，没留意身后；陛下从后把人抱了起来，她轻轻一颤，先拿手抵了一下，随即整个人软下来，脸埋进肩窝里，只露出一点发红的耳尖。帐钩被袖风带得晃了晃，罗帐落下来，把灯影隔成一层暖色。屋外雨还密，一记一记打在窗外的海棠上。「臣妾自己会走……」声气低得几乎听不见，手却攥住了衣襟没松。' },
    { id: 'bed_b', tag: 'bed', minTier: 0, text:
      '掀帘进去时，她已经靠在榻里侧，衾角拉到胸口，鬓发散在枕上，一支簪子搁在案头没收。听见脚步，她没起身，只把眼抬了抬，又垂下去，颊上先红了。帐子半垂着，灯从外头透进来，把她的侧影描得很软。「臣妾……等了半刻。」说完又嫌说得太明白，侧过身去，肩头微微一缩，衾被便滑下一点，她忙伸手按住。窗外大雨延绵，把檐下那丛芭蕉打得直不起身。' },
    { id: 'bed_e', tag: 'bed', minTier: 0, text:
      '帘子一落，她便在榻沿坐得端端正正，两手叠在膝上，只把眼往灯上瞟了一下。陛下走近，她起身要行礼，被扶住了，耳根先红了一片。「臣妾……已把衾被铺好。」声气轻得几乎被更漏盖过。帐钩被袖风带得晃了晃，罗帐半垂，把灯影隔成一层暖色。窗外雨脚细密，一记一记落在阶前积水里。' },
    { id: 'bed_g', tag: 'bed', minTier: 0, text:
      '她正拿簪子挑灯芯，听见脚步，手停在半空，没回身，只把肩微微侧了侧。「再亮些，臣妾怕陛下看不清。」灯花爆了一声，光便软下来，把她的影推到罗帐上。她这才转过来，睫影垂着，指尖还沾着一点灯灰，往袖上蹭了蹭，没蹭干净。窗纱外月色淡淡，帐里侧的衾角已被她掖得齐整。' },
    { id: 'bed_h', tag: 'bed', minTier: 0, text:
      '雪压着竹，一折便是一声。她把汤婆子塞进衾里，又伸手试了试温，才回身替陛下解外袍，动作慢而稳。指尖擦过领口时顿了顿，抬眼一瞬便垂下去。「今夜冷，」她低声说，「臣妾多添了一层。」帐钩轻晃，罗帐落下，把炭盆里那点红隔在外头。案上簪子搁得端正，灯芯积了一小截。' },
    { id: 'bed_c', tag: 'bed', personality: 'wen', minTier: 1, claim: true, text:
      '她先替陛下解了外袍，动作慢而稳，轮到自己时却迟迟没动，指尖搭在领扣上，抬眼看了灯一眼又垂下去。「臣妾……这支簪子松了。」其实簪子好好的。陛下伸手替她拔了，长发便一路散到肩上，她身姿微微一颤，忙拿广袖去掩，耳根却先红了。帐外雨脚密，檐溜成串，把阶前积水敲出一圈一圈的纹。' },
    { id: 'bed_d', tag: 'bed', personality: 'huo', minTier: 1, claim: true, text:
      '人都被抱到榻里侧了，她还攥着袖子不肯松，一骨碌坐起来要跑，被陛下按着肩又带回去，自己先笑得喘不过气：「别、别闹……」腰肢轻扭着躲，衾被蹬得皱成一团，鬓边那缕发全散了，贴在颊上。帐钩被晃得叮当响了两声，外头大雨正延绵，把窗前海棠打得一颤一颤。她闹够了才安静下来，声气软着补一句：「……臣妾不跑了。」' },
    { id: 'bed_f', tag: 'bed', scene: 'return', minTier: 1, text:
      '七日未见，掀帘时她正坐在榻沿，两手规规矩矩搁在膝上，像是等了很久又不敢显出来。陛下刚走近，她抬眼，眼角先蒙了一层水汽，身姿轻轻一颤，却只低声唤了句「陛下」，别的话都说不出。屋外雨延绵不绝，一记一记打在廊下的芭蕉上。后来还是她先伸手，把陛下袖口攥住了，指尖凉得厉害。' },
    { id: 'morning_g', tag: 'morning', minTier: 0, text:
      '天欲明时雨停了。灯芯积了长长一截，也没人去剪；罗帐还垂着，只被晨风掀起一角。她仍在榻里侧，侧身支着颐，鬓发散在枕上，见陛下醒了，先把眼垂下去，隔了半晌才低声说：「臣妾昨夜，是不是失仪了。」袖口滑到肘边，她也不急着拢。' },
    { id: 'morning_i', tag: 'morning', minTier: 0, text:
      '天欲明，帐子还垂着。她已经醒了，却没动，只侧身支着颐，看窗纱上一点点亮起来的光。听见陛下翻身，她先把眼垂下去，鬓发散在枕上，也没去拢。案上那盏灯芯子积了长长一截，昨夜谁都没顾上剪。晨风掀起帐角，透进一点凉，她伸手把衾角往你肩头拉了拉，动作轻得像是怕惊醒什么。' },
    { id: 'morning_e', tag: 'morning', personality: 'qing', minTier: 1, claim: true, text:
      '天还没亮透，她已经披衣站在窗前了。罗帐只掀起一角，榻上衾被还留着一夜的褶。听见身后动静，她没回头，只把散着的发往肩后拢了拢，随即又被衣领掩了。「雨停了。」她说了这一句便不再说。窗纱透进将明未明的光，把侧影描得很淡；案上那盏灯，芯子积了长长一截。' },
    { id: 'night_wen', tag: 'night', personality: 'wen', minTier: 1, text:
      '灯芯爆了一下，她正低头替陛下拢袖，睫毛在颊上落了一小片影。领口的盘扣松了一颗，肩头半露着，被灯色烘得暖；察觉到目光，她没躲，只把身子略偏了偏，广袖顺势掩上，声气却软了：「夜深了，别看了。」窗外雨声缓下来，一滴一滴，敲在阶前积水上。' },
    { id: 'study_shu', tag: 'study', trait: '善书', minTier: 0, text:
      '临到第三行，笔忽然被人从身后握住了。她身姿一僵，肩线绷了半瞬才松下来，没回头，只把背挺得笔直：「陛下这样，臣妾写不好了。」声气却软了。墨在纸上洇开一小团，她拿指腹去按，指腹便沾了青黑，抬手时腕上一截被袖口滑开。窗外月色透进窗纱，把两个人的影叠在纸上。' },
    { id: 'daily_hua', tag: 'daily', trait: '善画', minTier: 0, text:
      '雨刚歇，她就提着裙角往园子里跑，回身时腰肢一扭，脚下打滑，整个人往后一仰，被陛下伸手捞了回来。身姿一颤，先愣了愣，随即拿手背掩着嘴笑得弯了眼：「这回不算，地太滑！」鬓边一缕发被雨气黏在颊上，广袖沾了几点海棠的水。花枝上的水珠还在往下滴，落在阶前积水里。' },
    { id: 'snow_chou', tag: 'daily', personality: 'chou', minTier: 1, text:
      '雪压着竹，一折便是一声。她抱膝靠在榻边，绒领滑了半寸，脸埋在袖里，念到旧诗半句便停了：「……不敢往下念了。」气息落在纸页上，把墨痕洇得软了一点。窗纱透进雪光，把睫毛的影拉得细长；案上那盏灯，芯子又积了一截。' },
    { id: 'night_poem_qing', tag: 'night', trait: '能诗', personality: 'qing', minTier: 1, text:
      '月色满庭，她倚窗写了半阕，笔尖悬着不肯落下一句。听见脚步，她把笺纸覆在书上，神色淡淡，指尖却按着纸角没松。「陛下若不嫌，」她终于开口，声气很轻，「这半阕，缺一个人续。」风掀帘，烛火晃了晃，她抬眼看你一瞬又垂下去，睫影在颊边落了一小片。案上镇纸压着的那张，墨迹还未干透。' },
    { id: 'study_medical_wen', tag: 'study', trait: '通医', personality: 'wen', minTier: 1, text:
      '殿角药炉白气袅袅，她拿竹勺慢慢搅着，见你来了也不起身，只抬眼笑了一下：「陛下的脉，臣妾记着呢。」指尖搭上你腕间，微凉，随即又小心地收了半分力。雪光透窗，把她的侧影描得柔和。她把药盏推近，广袖拂过炉沿，带起细灰；「苦是苦些，」她低声道，「臣妾守着您喝完。」' },
    { id: 'daily_abacus_min', tag: 'daily', personality: 'min', minTier: 0, text:
      '她拨算珠的手极快，见你来看，故意把册子翻得哗哗响：「臣妾理理宫里的例银。」眼波却往你这边一转，笑意藏不住。你瞥见那页末行写的不是数目，是日期，她立刻把册子合上，广袖一掩，整个人靠过来挡着：「这个……陛下别看。」尾音拖得软，指尖在封皮上点了点，耳根却红了。檐外芭蕉新绿，叶上的水滚进积水里。' },
    { id: 'night_portrait_duan', tag: 'night', trait: '善画', personality: 'duan', minTier: 1, text:
      '灯下她正对着一卷画发怔，见你来，端方地把画掩了半幅，神色如常，只有指尖沾着没干的墨泄了底。「陛下勿怪，臣妾闲笔画着玩的。」话虽如此，那卷画却压在镇纸下，不肯收起。你欲看，她轻轻按住你手背：「等画完，臣妾自会呈上。」语气温和却不容挪动，颊上却浮起一层极淡的红。窗纱上月色淡淡，砚里的墨将凝未凝。' },
    { id: 'night_chess_min', tag: 'night', trait: '善棋', personality: 'min', minTier: 2, text:
      '残局摆到第七夜，她捏着一枚子迟迟不落，忽而抬眼：「陛下猜，臣妾这一子落在何处？」没等你答，她自己先笑了，把棋子在你掌心一放，指尖顺势蹭过你的掌心。「原是想落在您心上的。」说完眼波一转，先把脸别去看灯。灯花爆了一声，她拿剪子剪了，手却仍搁在你手里没收回。更漏过了三刻。' },
    { id: 'snow_jue', tag: 'daily', personality: 'jue', minTier: 1, text:
      '雪压竹枝，一折一声。她站在廊下偏不肯进屋，脸别着说「不冷」，指尖却攥着袖口发白。你把氅衣披上去，她嘴上嘟囔「谁要」，身子却往你这边挪了半步，肩头挨着你的臂。你握住她凉透的手，她挣了一下没挣开，索性由着，只是把脸埋得更低，耳尖红透。「……下回，」她闷声说，「陛下记得早些来。」' },
    { id: 'bed_wen_c', tag: 'bed', personality: 'wen', minTier: 2, claim: true, text:
      '罗帐还挂着，她踮了脚去够帐钩，指尖差着半寸，试了两回都没够着。陛下从身后替她放下来，帐子便缓缓垂了，把两个人的影一并收进去。她没回身，只低声说「多谢陛下」，声气却比平日软，肩线微微松下来，广袖擦过你的手背。案头那支簪子搁得端正，灯芯爆了一下，窗外檐溜成串，把阶前积水敲出一圈一圈的纹。' },
    { id: 'bed_jue', tag: 'bed', personality: 'jue', minTier: 2, text:
      '她先一步把灯挪远了些，背对着站在榻前，说「臣妾不困」，语气硬邦邦的，指尖却攥着袖口发白。陛下走近，她往旁边让了半步，又被自己的裙裾绊了一下，身姿一颤，耳尖红透，偏还嘴硬：「是地不平。」到底没再退，只把脸别向帐子那边，广袖下意识掩了掩领口。外头雪压着竹，一折便是一声；帐钩轻轻晃着，谁也没去碰。' },
    { id: 'morning_huo', tag: 'morning', personality: 'huo', minTier: 1, text:
      '天欲明，她比你还先醒，赤足踩在榻边去够掉在地上的绣鞋，脚尖一缩又缩回来。你唤她，她回头做了个噤声的手势，笑意压不住：「臣妾想趁您没醒，把帐子叠好。」可帐子被她叠得歪歪扭扭。晨风掀起帐角，窗纱透进将明未明的光，照见她鬓上散着一缕发，衾被留了一夜的褶。她见你盯着看，把脸往被里埋了埋，只露出一双还在笑的眼。' },
    { id: 'daily_duan_embroidery', tag: 'daily', personality: 'duan', minTier: 1, text:
      '她端坐在案前刺绣，脊背挺得笔直，见你来只微微颔首，手上针脚一丝不乱。「陛下政务要紧，臣妾自己便好。」话说得端方，那绣的却分明是一枚天子常用的纹样。你伸手要去拿，她终于抬眼，目光沉沉地按住了你的手：「还未绣完。」指尖却在绷架边缘轻轻颤了一下。檐下新蕊落了一地，风掀帘，案上的簪子搁得端正。' },

    /* ---------- 榻前补写：低浓度也有「靠近」的亲密张力 ----------
       生疏 / 相熟不是不能亲近，而是亲近时她会别扭：僵住、退半步、
       礼数忽然乱了、话说到一半咽回去、掩饰反倒出错。
       笔法「靠近 → 僵住 → 掩饰出错 → 沉默 → 器物收」，
       按八性格各给一种别扭法，通用段写不点破的相依。
       硬边界不变：不写具体亲密行为，不写身体直白特写，不用现代白话。 */
    { id: 'bed_near_a', tag: 'bed', minTier: 0, text:
      '并肩在榻沿坐了，她往旁边挪了半寸，像是要把礼数留够；过了一息，又悄悄挪了回来，广袖便压住了陛下的袖角。她察觉了，指尖动了动，终究没去抽，只把眼垂着看自己的裙裾。「臣妾……坐得惯。」话说得没头没尾，声气却轻。窗外雨脚细密，案上那盏灯芯爆了一下，把两个影子在帐上叠成一片，又慢慢分开。' },
    { id: 'bed_near_b', tag: 'bed', minTier: 0, text:
      '她捧了盏温茶来，递到一半，指尖在杯壁上碰着了，盏便轻轻一倾，茶洇出一小片。她忙拿帕子去按，按了许久，其实早干了。「是臣妾手笨。」她低声说，眼睛却没敢抬。帕子叠了又叠，叠得方方正正搁在案角。檐外雨声缓下来，一滴，又一滴，落进阶前积水里；帐钩被谁袖风带得晃了一晃。' },
    { id: 'bed_near_c', tag: 'bed', minTier: 1, text:
      '陛下抬手替她把鬓边那缕发拢到耳后，她整个人便僵住了，连礼都忘了还，隔了半晌才低低应一声「谢陛下」，尾音却抖了一下。广袖掩得太急，反把案头那支簪子带倒了，骨碌碌滚到砚边才停。她起身要去拾，又坐回去，耳根红得藏不住。窗纱上月色淡淡，帐子还半垂着，谁也没先说话。' },
    { id: 'bed_shy_wen', tag: 'bed', personality: 'wen', minTier: 0, text:
      '她替陛下解外袍，解到第三颗盘扣手便停了，改口说去添香，香却插歪了半寸，扶了两回才立稳。「今夜……风大。」她找了这么一句，声气低得几乎听不见，指尖在袖里蜷着。回身时广袖擦过你的手背，她像被烫了一下，忙收回去，却没走开。窗外雨打海棠，花枝压低又抬起；案上灯芯积了一小截。' },
    { id: 'bed_shy_qing', tag: 'bed', personality: 'qing', minTier: 0, text:
      '她背身站在窗前，说「陛下自便」，语气淡得像在说旁人的事，指尖却按着窗棂没挪。听见脚步近了，肩线绷了一瞬；问她冷不冷，她答的是「雨还未歇」——答非所问，自己也没察觉。月色把她的侧影描得很薄，广袖垂着，袖口那点起伏却藏不住。窗纱外一痕新竹影，斜斜压过半幅帐面；帐钩轻晃，她终究没回身。' },
    { id: 'bed_shy_duan', tag: 'bed', personality: 'duan', minTier: 0, text:
      '她端端正正请了安，礼数周全得挑不出错，偏偏请到一半忘了下一句，停在那里，耳根慢慢红上来。忙把茶盏奉上，盏却搁偏了半寸，她伸手去正，正了两回才妥。「臣妾失仪。」说完又觉得说重了，垂下眼不吭声。脊背仍挺得笔直，只有搭在膝上的指尖微微颤着。窗外雪压着竹，一折便是一声；案上簪子搁得端正，灯影不动。' },
    { id: 'bed_shy_jue', tag: 'bed', personality: 'jue', minTier: 0, text:
      '她把灯挪远了些，说「臣妾不留」，人却一步没动。过了一息又去把灯挪回原处，被你瞧见了，便别过脸：「挪着玩罢了。」指尖攥着袖口攥得发白，裙裾却朝你这边偏了半寸。你不点破，她也不再嘴硬，只把下巴抬得更高些，睫毛却垂下去。外头雨脚密成一片，帐钩轻轻晃了两声，谁都没去碰。' },
    { id: 'bed_shy_chou', tag: 'bed', personality: 'chou', minTier: 0, text:
      '她先说「臣妾没事」，眼角却已经蒙了一层水汽，说完自己先愣了愣，像是不明白这话从何说起。陛下走近，她没退，只把脸往袖里埋了埋，肩头缩着，指尖凉得厉害。半晌才闷闷补一句：「……风有些凉。」其实窗关得严。檐外雨延绵不绝，一记一记打在廊下芭蕉上；案头那盏灯，芯子又积了一截。' },
    { id: 'bed_shy_min', tag: 'bed', personality: 'min', minTier: 0, text:
      '她一进门便讲起宫里的琐事，从新进的茶叶讲到廊下那窝燕子，讲得又快又碎，分明是故意岔开话头。你握住她的手，她整篇话便断了，眼波一转，最后只憋出一句「……臣妾说到哪了」。指尖在你掌心里轻轻颤了一下，没抽。窗外月透窗纱，把两个人的影叠在帐上；案上算盘珠被袖风拨得响了一声。' },
    { id: 'bed_shy_huo', tag: 'bed', personality: 'huo', minTier: 0, text:
      '一路上她话就没停过，进了帐反倒安静下来，只拿手指绞着帐带，绞了一圈又一圈。你逗她说话，她「嗯」了一声，声气细得不像她，抬眼看你一瞬又飞快垂下去，颊上飞红未退。「臣妾……不是不说话。」她小声辩解，自己也觉得没道理，索性把脸埋进衾角。帐带被绞得皱成一缕，案头灯花忽地爆了一下，倒把两个人都静住了。' },
    { id: 'bed_shy_mei', tag: 'bed', personality: 'mei', minTier: 0, text:
      '平日最会说话的人，今夜偏把话尾咽了回去。她替陛下斟了半盏，眼波才递到一半便先躲开，指尖在盏沿上慢慢画了一圈，画完又停住。「臣妾今夜……」说了四个字就没了下文，只把袖口往肘边拢了拢，拢得太急，反露出一截腕。窗外雨脚转密，檐溜成串；灯花爆了一声，把她的影推到帐上，晃了晃。' },

    /* ---------- 榻前隐藏剧情（hidden:true）----------
       只写反常现象与侧面痕迹，绝不点破身份、不写正面过程、不作身体特写。
       血脉段 blood 限定，凡俗抽不到；越亲近越容易被撞见（由 minTier 控节奏）。 */
    { id: 'bed_hid_hu', tag: 'bed', blood: 'hu', hidden: true, minTier: 0, text:
      '灯影晃了一下，她腰后似掠过一团茸茸的影，快得像是灯花欺骗了眼。她自己也僵了半息，手悄悄按在那一处，指节按得发白，才慢慢松开。「陛下……看什么。」声音比平日低。窗外风卷着雪扑上窗棂，帐钩轻轻一响，那道影便没了踪迹，只剩她鬓边一缕发，被热气蒸得微微发潮。' },
    { id: 'bed_hid_shen', tag: 'bed', blood: 'shen', hidden: true, minTier: 1, text:
      '她肩头有一道旧痕，被灯火一照，淡得像要随光化掉。你抬手欲触，她先拦住，掌心贴在你腕上，凉得不像活人的温度。「别看。」只说了两个字，眼睫却垂着不肯抬。案上那炉香不知何时灭了，一缕直上的烟停在半空；庭中月色白得过分，把她映得近乎透明。' },
    { id: 'bed_hid_jiao', tag: 'bed', blood: 'jiao', hidden: true, minTier: 0, text:
      '她颈侧在灯下泛着一层极淡的鳞光，湿意未干，像刚从水里捞出来。见你瞧得久了，她偏过头去，拿发遮住那处，指尖在颈边停了停。「……臣妾方才浴过。」声音闷在衾里。窗外似有潮声，可这里明明是深宫；帐影被风掀起一角，带进一股说不清的、海一样凉的气息。' },
    { id: 'bed_hid_jing', tag: 'bed', blood: 'jing', hidden: true, minTier: 1, text:
      '铜镜里映着两个人，你抬眼时，却发现镜中的她比你先转过头来。你一怔，再看时她背对着你，正慢慢拢发，与镜里那一下无半分干系。她没回头，只低声道：「陛下，镜里的影子，有时是不听话的。」灯芯结了个圆圆的灯花，把镜面照得更亮，也更不对劲。' },
    { id: 'bed_hid_cao', tag: 'bed', blood: 'cao', hidden: true, minTier: 0, text:
      '她袖口那枝将谢的花，此刻竟又挺直了些，叶尖上凝出一点不属于这个节令的露。你正要说什么，她已把袖子收进衾下，指腹蹭了蹭那点湿痕，神色如常。「天暖了，花也精神。」她笑着圆场，眼底却有一瞬不像人间的静。帐外风过，庭中那株真海棠，一枝一枚地落了。' },
    { id: 'bed_hid_yizu', tag: 'bed', blood: 'yizu', hidden: true, minTier: 0, text:
      '她无意识地哼起半支调子，婉转里带着不属于教坊的颤音，像旷野上的风。你问了句什么，她猛地收声，尾音被她生生咽回去，喉间还留着一点起伏。「……记错了。」她把脸侧向灯影里，耳根红得厉害。帐钩被风晃了一下，那半支没唱完的调子，还在帐子里打着转。' },
    { id: 'bed_hid_slip1', tag: 'bed', hidden: true, minTier: 1, text:
      '她替你宽外袍的手停在半空，忽然改用了一个你不认得的礼——五指并拢，贴了贴眉心，才又放下。做完她自己先愣住，忙拿广袖遮过去。「臣妾……忘了规矩。」声气低下去。可那一礼端的是异域的旧仪，她分明行得熟极。灯影在她脸上停了一停，像也在辨认。' },
    { id: 'bed_hid_slip2', tag: 'bed', hidden: true, minTier: 2, text:
      '更漏深处，她忽然用一句你听不懂的话答了你——不是宫里的口音，也不是书香门第该有的咬字。见你不动，她眨了眨眼，改口用官话重说一遍，字字端正，像什么都没发生。「臣妾方才走了神。」她把盏递近，指尖却在盏沿上顿了顿。帐外风声紧，那句陌生的话还留在耳里，挥不去。' },
    { id: 'bed_hid_slip3', tag: 'bed', hidden: true, minTier: 2, text:
      '她低低笑了一声，笑到一半忽然收住，像是自己也不认得这笑声。你问她笑什么，她怔了怔，随即换上惯常的温婉：「想起一桩旧事。」可方才那半声，分明是另一个人的。灯花爆了，她垂下眼，把散到颊边的发别回耳后，动作慢得像是给自己留时间去把那半声忘掉。' },
    { id: 'bed_hid_tense1', tag: 'bed', personality: 'qing', hidden: true, minTier: 1, text:
      '她把「陛下自便」说了三遍，人却坐在原处，一寸也没挪。第三遍说完，她自己也觉出不对，指尖绞住帐带，绞得指节泛白，偏还端着那副清冷样子。你伸手去解那绞紧的带子，她才轻轻一颤，声音低得几乎听不见：「……臣妾不是要赶您走。」帐外雪落无声，她眼尾却慢慢洇开一点湿。' },
    { id: 'bed_hid_tense2', tag: 'bed', personality: 'duan', hidden: true, minTier: 1, text:
      '她把请安的话说得端端正正，一个字都不错，只是那盏茶搁偏了半寸，她竟没察觉。你指了指，她低头一看，耳根慢慢红了，手却仍端着那副架子。「陛下，臣妾失仪了。」声音稳得很，气息却乱了半拍。灯影里她脊背挺得笔直，只有袖口那点细微的起伏，出卖了这份端庄底下的慌。' },
    { id: 'bed_hid_tense3', tag: 'bed', personality: 'mei', hidden: true, minTier: 0, text:
      '她素来最会把话说得软，今夜却把每一句都拖得极慢，像在等自己把心跳压下去。递盏时指尖在你手背上多留了一瞬，收回去时却故意慢了半拍，仿佛那点温度是她舍不得的。「陛下……今夜怎么这样静。」她问得妩媚，眼波却在触到你目光时先碎了。帐影摇晃，把这点拉锯照得分明。' },

    /* ---------- 侧面映照（tag: side）----------
       正面过程淡出之后的一屏：只写帐外能感知的——更漏、灯影、帐钩、
       帘影、气息、尾音、器物位移、时间挪动。不写行为本身，
       以「不写之写」让这一夜有戏份，却不越硬边界。 */
    { id: 'side_a', tag: 'side', minTier: 0, text:
      '更漏过了三刻。帐钩不再晃，灯影却矮下去一截，像是被谁挪过灯罩。案上那支簪子不知何时滑到了砚边，静静搁着，没人去拾。窗外雨脚密成一片，把阶前积水敲出一圈一圈的纹；帐子里只余一点极轻的声息，被雨声盖住了，又浮起来。' },
    { id: 'side_b', tag: 'side', minTier: 0, text:
      '帐里传出很轻的一句，尾音低下去，没说完便没了。过了一会儿，是广袖蹭过帐子的窸窣，随即又静了。檐下芭蕉承不住雨，一倾，哗地落了一片；灯芯爆了一声，光便软了半分。更漏又过一刻，那句没说完的话，谁也没再提。' },
    { id: 'side_c', tag: 'side', minTier: 0, text:
      '风把帘影推得贴了一下窗纱，又缓缓离开。帐里侧的呼吸乱了半拍，很快被一声更漏盖过去。汤婆子搁在衾脚，到这会儿已经凉了；案头茶盏被谁的手带得偏了半寸，没倒。月色从榻前挪到帐脚，一寸一寸，谁也没去管。' },
    { id: 'side_d', tag: 'side', minTier: 0, text:
      '月色移过窗纱，慢慢从榻前挪到帐脚。帐子垂着不动，只有帐钩上那缕穗子还在轻轻转，转得越来越慢。檐滴缓下来，一滴，隔许久又一滴。案上那盏灯没人剪，芯子便积了长长一截，把两个人的影映在帐上，叠着，也不分开。' },
    { id: 'side_e', tag: 'side', minTier: 0, text:
      '不知谁把灯罩挪了半寸，光便只剩一线，斜斜地落在帐沿。案头茶盏被袖风带得偏了偏，没倒；镇纸压着的那张纸，角被风掀起又落下。更漏过了两刻，窗外雨声细了，只剩檐溜一滴一滴。帐子里有人极轻地吸了口气，又缓缓放下来。' },
    { id: 'side_f', tag: 'side', minTier: 1, text:
      '她低声唤了一句，唤到一半自己咽回去了，只剩一个尾音散在帐影里。帐上那两个影子叠了一瞬，又分开一点点；帐钩轻轻晃了两下便停住。外头雪压着竹，一折便是一声。案上的簪子滑到枕边，凉了，也没人去收。' },

    /* ---------- 次日余韵（tag: after）----------
       次晨之后不该「没戏份」：她回到日常里留下的痕迹——
       盏搁偏了、簪子收进匣子又打开、起居注那一笔、宫人察觉、
       一上午没翻页的书。都是她因昨夜而变，但不直说因由。 */
    { id: 'after_a', tag: 'after', minTier: 0, text:
      '次日她照旧来奉茶，盏却搁偏了半寸。伸手去正，正了两回才妥；抬眼正碰上陛下的目光，先把眼垂下去，耳根红了一片。「茶叶新换的。」她没头没尾地说了这句，声气比平日软。窗外雨停了，阶前积水映着窗纱，亮得晃眼；案上那盏灯，昨夜的灯芯还没剪。' },
    { id: 'after_b', tag: 'after', minTier: 0, text:
      '昨夜搁在案头的那支簪子，被她收进匣子里了，收得齐齐整整，却又打开看了一回，才合上。宫人问起，只说「怕落灰」。说完自己先走开去理帘子，理了许久也没理平。檐下新蕊落了一地，风掀帘，匣角那点银光一闪便被掩住。' },
    { id: 'after_c', tag: 'after', minTier: 0, text:
      '起居注上，那一夜只记了六个字。她后来翻到这一页，指尖在纸上停了很久，终究没翻过去，倒把书轻轻合上了。「记得太简了。」她低声说，也不知是说给谁听。窗纱透进将明未明的光，案上砚里的墨将凝未凝，笔搁得端正。' },
    { id: 'after_d', tag: 'after', minTier: 0, text:
      '请安时礼数一丝不错，偏偏把昨日说过的话原样又说了一遍，说完自己先愣住，颊上霞色未退，忙借口去理那幅帘子。「臣妾……昨夜没睡好。」她背对着补了一句，声气低下去。帘子被她捋了又捋，褶子反倒更多了。窗外雪压着竹，一折便是一声。' },
    { id: 'after_e', tag: 'after', minTier: 0, text:
      '剪灯芯时剪得极慢，剪下来那一截没扔，拿纸包了，搁在匣角。宫人瞧见了也没敢问。她自己倒先笑了笑，把匣子合上，又按了按，像是怕它自己会开。窗外雨歇了，阶前积水映着窗纱；案上那卷书，一上午都停在同一页。' },
    { id: 'after_f', tag: 'after', personality: 'min', minTier: 1, text:
      '宫人察觉她今日哼着不成调的半支曲，问她，她说「随口」，尾音却拖得软，说完自己也觉察了，便拿别的话岔开。手里那枚棋子捏了半晌，迟迟没落。窗纱上光影淡淡——明明还是白日，她却像仍想着昨夜那盏灯。案头簪子搁得端正，比往日更端正些。' },

    /* 次晨也补两段：装睡、先起身取衣，都写「不肯说破」的余味 */
    { id: 'morning_j', tag: 'morning', minTier: 0, text:
      '天将明，她其实早醒了，却装作还睡着，睫毛动了动又不动。晨风掀起帐角，透进一点凉，她伸手去按，指尖微微颤着，按住了却没松开。帐子还垂着，昨夜的灯芯积了长长一截；檐溜慢下来，一滴，隔许久又一滴，落进阶前积水里。' },
    { id: 'morning_k', tag: 'morning', minTier: 1, text:
      '罗帐还垂着，她先起身，替陛下把外袍取来，披上时手指在领口停了一停，终究只是抻平了褶子。「昨夜雨大。」她低声说了这一句，便去开窗，背影端得笔直，耳根却还红着。窗纱透进将明未明的光，把她的侧影描得很淡；案上灯芯积了长长一截，谁也没剪。' },

    /* ---------- 意识流补笔（2026-11-16）----------
       在同一条硬线内把「她如何动情」写得更深：感官互相浸染、一瞬被拉长、
       理智与身子的拉扯借器物外化。仍是景起—人承—物收，绝不涉及正面过程、
       身体挑逗特写或现代白话。高浓度段 minTier:1/2，不进生疏池。
       原文案一条未改，这些只作新增，与旧段同池按浓度/性格抽取。 */
    { id: 'bed_flow_wen', tag: 'bed', personality: 'wen', minTier: 1, hourWindow: 'night', text:
      '雨声原在屋外，不知何时竟落进了帐里，一滴一滴，敲在她心口最软的那一处。她想从容些，指尖却先替她乱了——去解那颗盘扣，解了两回都错开了扣眼。她索性停了手，任那点慌在胸里涨着，像春水漫过堤，面上还得端着。「陛下莫笑臣妾。」声气软成一线。灯影把她的睫毛压在颊上，颤得比雨还细；帐外海棠承不住水，一枝一枝地垂下去。' },
    { id: 'bed_flow_huo', tag: 'bed', personality: 'huo', minTier: 1, hourWindow: 'night', text:
      '她一路笑着闹着进帘，笑声却在落帐的一瞬断了，像被谁轻轻掐住。方才还灵动的身子忽然不听使唤，手攥着帐带，攥得指节发白，偏要嘴硬：「臣妾才不怕。」心跳擂得帐子都似在响，她怕陛下听见，索性把脸埋进衾角，连呼吸都放轻了。可那点藏不住的欢喜，还是从耳尖一路红到颈侧。灯花爆了一声，把这一室的静照得雪亮。' },
    { id: 'bed_flow_qing', tag: 'bed', personality: 'qing', minTier: 2, hourWindow: 'night', text:
      '她说「陛下自便」时，语气淡得像隔着一层冰。可冰底下有火——她自己也不知道那火是什么时候起的，只觉得窗棂被她按得发烫。你走近一步，她睫上的影便颤一下，像水面被风掠过；再近一步，那层淡便裂了，露出底下慌张的呼吸。她仍不肯回身，只把「当真不冷」说了第三遍，尾音却轻得几乎被更漏吞掉。月色薄得像一层纱，盖不住帐里那点要说未说的热。' },
    { id: 'bed_flow_duan', tag: 'bed', personality: 'duan', minTier: 2, hourWindow: 'night', text:
      '她把礼数守得滴水不漏，跪坐的姿势端正如尺量过的。可你替她拢鬓时，那把尺忽然弯了——她喉间极轻地咽了一下，连自己都诧异这一声竟这样响。她拿「臣妾失仪」去补，补得又快又稳，像拿针脚去缝一道早已裂开的口子。脊背仍挺着，袖下的指尖却绞成了结。案上簪子搁得齐齐整整，灯影一动不动，倒衬得她心里那点乱越发分明。' },
    { id: 'bed_flow_jue', tag: 'bed', personality: 'jue', minTier: 1, hourWindow: 'night', text:
      '她把灯挪远，说「不困」，那三个字却像赌气的孩子扔出来的石子，落进水里，漾开一圈又一圈。你不动，她便也僵着，可裙裾一寸一寸往你这边挪了半寸——仿佛是它自己决定的，与她那张嘴无干。她察觉了，气得把脸别向帐子，耳尖却红得透光。外头雪压竹枝，一折一声，替她把没说出口的都说了。帐钩晃了两晃，谁也没去碰。' },
    { id: 'bed_flow_chou', tag: 'bed', personality: 'chou', minTier: 1, hourWindow: 'night', text:
      '她先说「没事」，眼角却先红了，像一句辩解还没出口就自己泄了底。雨落在廊下，也与她心里一般，绵密得没有尽头。你握住她的手，那点凉一路凉到你心口，她却忽然攥紧了，攥得轻，又攥得不肯放。「……风凉。」她闷声补了这一句，窗明明关得严。更漏滴答，把这一室的沉默数得清清楚楚，只她那句没说完的话，散在帐影里，没人去捡。' },
    { id: 'bed_flow_min', tag: 'bed', personality: 'min', minTier: 1, hourWindow: 'night', text:
      '她本有一肚子话，从新茶讲到燕子，絮絮地掩着心口那点跳。可你一握她的手，整篇话便像被齐根剪断的线，前半句还悬在半空，后半句已经忘了。她眼波转了转，转出一圈慌，最后只落下「臣妾说到哪了」这一句软得没骨头的话。算盘珠被袖风拨响了一声，替她把那截没说完的接了过去；窗外月色很亮，照见她指尖在你掌心里，轻轻发了颤。' },
    { id: 'bed_flow_mei', tag: 'bed', personality: 'mei', minTier: 2, hourWindow: 'night', text:
      '她最会把眼波递得恰到好处，这一夜却递到一半就先碎了。指腹在盏沿上画的那圈，原是练熟了的勾人法子，画到一半忽然忘了要勾谁，只停在那里。「陛下今夜……」四个字拖得很长，长到自己都觉出不对，便拿袖口去拢腕，拢得急了，反倒露出一截。灯花爆开，光影在她脸上晃了一晃，那副游刃有余的妆，终于裂出一道真心的缝。' },
    { id: 'bed_flow_slow', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '这一瞬长得不像话。她抬眼看你，又垂下，不过一息的工夫，却像过了一整个季节——案上的灯芯悄悄积了一截，窗外的雨换了三回急缓，她还停在那个没做完的动作里。呼吸成了唯一在走的东西，一起一伏，把帐影推得微微晃。她想说句什么稳一稳，喉间却只滚出一个无声的音。器物都静着等，连更漏都似放轻了步子，不忍惊动这一室的、快要溢出来的静。' },
    { id: 'side_flow_a', tag: 'side', minTier: 1, hourWindow: 'night', text:
      '更漏走得很慢，慢得像在水里趟。帐里的气息起落渐渐合了拍，末了几乎听不出彼此的分界。案上簪子滑到砚边，安静地躺着；灯影矮下去，把帐上那两道影叠成一重，又缓缓分开，仿佛连影子都在迟疑。窗外雨声远了，只剩檐滴把时间一滴一滴数着。这一夜没什么可记的，可连更漏都不忍催。' },
    { id: 'side_flow_b', tag: 'side', minTier: 2, hourWindow: 'night', text:
      '不知过了多久，帘影从榻前挪到了帐脚，月光淡得像被谁淘洗过。帐子里那点声息早已没了形状，混进更漏里，分不清哪是雨、哪是她。灯芯结了个圆圆的花，忽地爆开，光一亮，照见枕边那只手还虚虚攥着袖口，指尖松了又紧。随后光又软下去，一切复归朦胧。夜还长，长到足够把白日里的规矩，一寸一寸忘干净。' },
    { id: 'after_flow_wen', tag: 'after', personality: 'wen', minTier: 1, hourWindow: 'night', text:
      '一上午她都在出神。临帖临到「静」字，笔尖悬着久久不落，墨却自己洇开一团，像昨夜那点没说出口的心事，终究藏不住。她拿指腹去按，按出一个更深的痕，索性搁了笔。「昨夜的雨，」她忽然低声说，也没说给谁听，「倒像是下在心里了。」窗纱上光影移过半案，案角那盏灯，芯子还留着昨夜没剪的一截。' },
    { id: 'after_flow_jue', tag: 'after', personality: 'jue', minTier: 2, hourWindow: 'night', text:
      '她照旧嘴硬，说「不过如此」，手里那卷书却拿倒了，一上午没翻一页。宫人偷眼看她，她把书合上，又觉得这举动太欲盖弥彰，便重新翻开，仍旧是倒的。耳根那点红迟迟不退，她索性拿团扇遮了，扇面却也在轻轻颤。「昨夜没睡好。」她终于闷声认了这一句，声音低得像认输。檐下新蕊落了一地，风掀帘，把案上那支簪子吹得滚了半寸。' },
    { id: 'morning_flow_a', tag: 'morning', minTier: 1, hourWindow: 'dawn', text:
      '醒来的那一刻，她先是分不清今夕何夕。帐影、簪子、半盏冷茶，都还停在昨夜的位置，只有窗纱的光换了一副颜色。她悄悄看向你，又飞快垂下眼，那点目光像受惊的鸟，落了一下就逃。想装作无事，指尖却把衾角攥出了褶。「……天亮了。」她轻声说，像在提醒自己，昨夜那一室的心动，该收起来了。晨风掀帐，把那点没藏住的暖，散进满室清光里。' },
    { id: 'morning_flow_b', tag: 'morning', minTier: 2, hourWindow: 'dawn', text:
      '晨光一寸一寸漫过帐沿，昨夜的一切都被它照得无处可藏。她背对着拢发，动作慢得反常，仿佛每拢一下，就能把心里那点乱抚平一分。你唤她，她「嗯」了一声，没回头——那声里含着一整夜没说尽的话，此刻却被晨光晒得只剩轻轻一点。案上灯芯积得长长一截，是昨夜忘了剪的；她终于伸手去剪，剪下来那一截，攥在掌心，没舍得丢。' },

    /* ---------- 白日意识流（dawn 清晨 5–11 / noon 日中 11–17）----------
       与夜段同源的笔法，但意象换成日帘、晨光、日影、蝉声——白日私会不该
       冒出雨雪月色与更漏。同样守：景起—人承—物收、不写正面过程、不点破、
       不用现代白话。高浓度段靠 minTier 解锁。 */
    { id: 'bed_dawn_wen', tag: 'bed', personality: 'wen', minTier: 1, hourWindow: 'dawn', text:
      '日帘初上，帘影在纸上微微地晃，把一室的静都搅软了。她本想端着茶进来，做个寻常的清晨模样，可你一抬眼，她手里的盏便倾了一点，茶洇在托盘上，像她没稳住的心。她低声说「臣妾手笨」，声音却比晨风还轻。日头渐高，光从帘缝里一寸寸挪到案脚，照见她垂着的睫毛在颊边落影，颤得比帘子还细。檐下的雀儿叫了一声，她整个人便轻轻一颤。' },
    { id: 'bed_dawn_huo', tag: 'bed', personality: 'huo', minTier: 1, hourWindow: 'dawn', text:
      '她清早就被雀儿唤了起来，一路笑着进来，裙角带起帘外的光斑。可帘子一落，那串笑忽然断了，像被日头晒化在半空。方才还灵动的指尖这会儿攥着袖口，攥得发白，偏要扬着脸说「臣妾才不害臊」。耳根却红得透光，连颈边都染了霞色。日影过帘，把她那点强撑的得意照得无处躲；她索性把脸别向窗口，肩头却悄悄往你这边偏了半寸。' },
    { id: 'bed_dawn_qing', tag: 'bed', personality: 'qing', minTier: 2, hourWindow: 'dawn', text:
      '清早她倚窗理鬓，说「陛下自便」，语气淡得如同隔夜的凉茶。你从镜里看她，她手里那把梳子却停在发间，久久没落下一寸。你走近，她把梳子搁下，绕到案前去整那盏冷茶，指尖在盏沿停着，像在借这点小事躲开什么。「水凉了，臣妾去换。」她低声说，人却没动。帘缝里的晨光斜斜照进来，把她端着的侧影描得极薄，唯有耳后那一小片，红得藏不住。' },
    { id: 'bed_dawn_slow', tag: 'bed', minTier: 2, hourWindow: 'dawn', text:
      '晨光里她替你抻平袖口的褶，手停在那儿，像是忘了要收回去。你自己也忘了动。案上的雀儿啄了两下窗台，又扑棱飞走；帘影在纸上慢慢移了一指宽，两个人都没去管。她终于抬眼，唇动了动，什么也没说出来，倒先别开了脸。那点没说出口的，比说出来的更沉，压得这一室的晨光都似停住了。直到更远处传来宫人扫阶的声响，她才像梦醒一般，把手抽回去，低低道了句「臣妾失神了」。' },
    { id: 'bed_noon_duan', tag: 'bed', personality: 'duan', minTier: 2, hourWindow: 'noon', text:
      '日影过帘，屋里静得只剩蝉声。她奉茶时端严得像在朝堂上奏事，一俯一仰，分寸丝毫不差。可你接过盏，指腹擦过她的指节，她那套练熟的礼数忽然乱了半拍——茶盏稳稳的，人却往后错了小半步，随即又站回原处，仿佛什么都没发生。「陛下请用。」她声音四平八稳，只有喉间那一下轻轻的吞咽，泄了底。案上的书卷摊着，一上午没翻页；日影挪过她的鞋尖，她却浑然不觉。' },
    { id: 'bed_noon_mei', tag: 'bed', personality: 'mei', minTier: 2, hourWindow: 'noon', text:
      '她原是拿了一局棋来解闷的，见你进帘，便笑盈盈地要与你手谈。棋子捏在指间，她一面说笑，一面把子往你手边一递，指腹却在你腕上蹭了一下——像是无意。可这一子落下去，她自己也怔了，迟迟不来第二枚。「陛下这一着，」她眼波一转，声音软下去，「倒叫臣妾不知怎么接了。」蝉声聒噪，她却觉得屋里静得只剩自己的心跳；那枚没落的棋子，被她攥得温热。' },
    { id: 'bed_noon_chou', tag: 'bed', personality: 'chou', minTier: 1, hourWindow: 'noon', text:
      '她抱着一摞刚晾过的衣进来，说是怕潮，其实那点日头晒得衣裳都暖了。蝉声吵得人心里发烦，她把衣一件件叠着，叠得极慢。你替她接过最上面那件，指尖碰到她的手背，她整个人顿了顿，眼圈没来由地红了一圈。「……晒过头了。」她闷闷地说，把脸别向那堆衣裳。你握她手腕，那点暖一路暖到你心口，她挣了挣，没挣脱，索性由着，只是把头埋得更低。阶前的日影白晃晃的，晃得人睁不开眼。' },
    { id: 'bed_noon_slow', tag: 'bed', minTier: 2, hourWindow: 'noon', text:
      '白日里偷得的这一刻，静得像是把整座宫苑都按住了。外头蝉声一层叠一层，反倒衬得屋里更静。她本在替你拂去肩上一点落蕊，手停在半空，忘了落下，也忘了收。日影从榻前悄悄挪到帘脚，把两个人的影拉得细长；案上那盏茶，热汽一丝丝散尽，也没人去端。蝉鸣忽然歇了一瞬，又起——这一瞬的静里，她听见了自己心跳，慌忙拿扇子扇了两下，像是能把那点声音扇散。' },

    /* ---------- 世界书技法加浓段（bed_ws_*，2026-11-16）----------
       参考《隐晦欲望与意识流文风世界书》：具体动作起笔 → 感官冲突 → 环境随意识变形
       → 意识被拖入单一自然意象。冷热并置（凉器物衬热呼吸）、时间感用器物位移替代、
       七情六欲只闪最尖锐一两点（想要靠近/怕被看穿）。每段只用一套主意象，不混用。
       尺度仍是文艺作品：写她如何动情，不写正面过程；呼吸、衣料、指尖、颈侧、光影
       可写，但不成器官清单、不作挑逗特写、不用现代白话，不以「之后的事」切断镜头。 */
    { id: 'bed_ws_tide', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '她伸手去拢鬓边散发，指尖却在你手背上停了一停——像是被什么黏住了。你没动，她也没抽回。檐外的雨起初只滴了两三点，渐渐地密了，像有谁把一整条江慢慢提上来，一层一层往岸上铺。她的呼吸也跟着那水线涨，涨到某一处又轻轻退回去，退得比来时更缓。案上茶盏里的水早凉了，杯沿的光挪过半寸；她还维持着那个抬手的姿势，眼里却已不在这屋里，被那潮声一路拖到很远的地方去了。忽然她像惊觉，指尖一缩，低低唤了声「陛下」，声音湿得像是也沾了水汽。' },
    { id: 'bed_ws_vine', tag: 'bed', personality: 'mei', minTier: 2, hourWindow: 'night', text:
      '她原是端着盏要从你身侧过去的，走到一半，袖口却被你袖角勾住了。她没停，那截袖子却自己缠了上去，绕了半圈，越扯越紧。她心里那点算计原本清楚——进退、分寸、该笑到几分，样样有数；可这会儿枝节却不听她使唤，一寸一寸往你这边攀。她索性由它去，把盏搁下，腾出的手轻轻按在你腕上，像是怕那藤再缠下去，又像是怕它松开。窗外风过，庭中那株老藤影爬满半扇窗，随灯影晃着，紧一阵，松一阵。她终于开口，声气软得没有骨头：「陛下……臣妾这袖子，怕是解不开了。」' },
    { id: 'bed_ws_flower', tag: 'bed', personality: 'wen', minTier: 1, hourWindow: 'night', text:
      '她替你斟茶，壶嘴对准盏口，水却斟得歪了些——那点偏差连她自己都没察觉。你握住她持壶的手，她整个人便静下来，像被风按住的枝。庭里那株海棠今夜开得极盛，花影投在窗纱上，被灯风一吹，一瓣一瓣地颤；她的睫毛也跟着那影子颤，颤得比花还细。她想说什么，唇动了动，只溢出一点气声，倒把那句话咽回了肚里。水面在盏里微微打转，映着她的脸，一圈一圈地散。她忽然怕你看那盏茶，便把盏往你手边推了推，耳根却先红了。' },
    { id: 'bed_ws_frost', tag: 'bed', personality: 'qing', minTier: 2, hourWindow: 'night', text:
      '她说「陛下自便」，自己却站在原处，一寸没挪。窗玻璃凉得像一层薄冰，她指尖抵在上头，按出一点白。你从她身后看去，那点白慢慢化开，又被新的凉盖上——像冰层底下的水，明明在动，面上却端着不动声色。她心里压着一句话，压得很稳：怕你走，又怕先开了口就输了那点体面。你唤她名字，她肩头极轻地一颤，那一整片冰便裂了道缝。「……臣妾不是要赶您。」声音低得几乎碎在窗上。庭中月色白得发冷，映得她侧影透明；你握住的指尖，凉得厉害，却在微微发抖。' },
    { id: 'bed_ws_rain', tag: 'bed', personality: 'chou', minTier: 1, hourWindow: 'night', text:
      '她把脸埋进袖里，说「没事」，声音却闷得发潮。窗外的雨起初还讲道理，一滴一滴；后来便不管了，成片地泼下来，把整座宫苑浇得没有边界。她眼尾那点湿，分不清是雨映的还是别的。你伸手去碰，她没躲，肩头反倒往你掌心靠了靠——像是溺水里抓一根浮木。她想说「别走」，话到嘴边化成了一声几不可闻的鼻音。灯罩被风掀得歪了，光在帐上淌成一片水；更漏、雨声、她的呼吸，三样混在一处，再也分不清哪样是哪样。她终于攥住你的袖口，攥得指节发白，闷闷丢出一句：「……雨太大了。」' },
    { id: 'bed_ws_lamp', tag: 'bed', minTier: 1, hourWindow: 'night', text:
      '她拿剪子去剪灯芯，剪到一半，手却悬住了。灯花结得饱满，光暖得发黏，把她垂着的睫毛在颊边烙出一小片影。你从后头看那片影，它随着她的呼吸轻轻起伏，像活物。剪子终于落下，灯花爆开，屋里忽地一亮——亮得她躲了一下，脸偏进阴影里，只露出一线耳根的红。她心里那点慌，原是想借剪灯这事压下去的，可火光一晃，反倒照得无处可藏。案上那盏茶凉透了，灯影却还暖着；冷热隔着一张案，谁也没去动。她低声说「臣妾眼睛迷了」，声音却稳得不像迷了。' },
    { id: 'bed_ws_mist', tag: 'bed', minTier: 2, hourWindow: 'dawn', text:
      '晨雾还没散，隔着窗纱把一切都洇得软。她替你拢好领口，指腹在领沿停了一停，像是舍不得那点布料的凉。庭里的雾一团团往屋里漫，漫过案角、漫过她的裙裾，把她的轮廓也泡得模糊。她想趁你没醒把神色收拾妥当，可雾里那双眼睛偏又清亮得很，藏不住。雀儿在檐下叫了两声，雾便薄了一层；她的脸也从那层薄里渐渐显出来，颊上一点未褪的霞。她终于收回手，退开半步，低声道：「陛下，雾要散了。」——像是说雾，又像是别的什么。案上茶还温着，她却没去端。' },
    { id: 'bed_ws_leaf', tag: 'bed', personality: 'jue', minTier: 2, hourWindow: 'noon', text:
      '她别过脸说「不热」，手却把团扇摇得飞快。你夺下那扇，她整个人便僵住，像被定在原地的蝶。庭中槐影筛下满地碎光，风一过，叶子翻出银白的背，又翻回去——翻来覆去，和她心里那点不肯认的念头一个样。她嘴上仍是那一套「不必」「不热」「臣妾自便」，可握着扇柄的指节却泛了白。你把扇子还她，她接过去，摇了两下便停了，因为手在抖。蝉声拉得极长，长到像要把这一晌午缝住。她忽然把扇子往你手边一搁，头低得极快：「……你拿着。」说完自己先红了耳根，偏还梗着脖子。' },
    { id: 'side_ws_tide', tag: 'side', minTier: 2, hourWindow: 'night', text:
      '雨不知何时住了。帐子里只剩一点极匀的声息，一起，一落，像退潮后沙滩上最后那层水，浅浅地漫上来，又浅浅地收回去。案上那盏茶彻底凉透，杯沿的光挪到了桌脚；枕边那只手还虚虚搭着，指尖偶尔蜷一下，又松开。灯芯结了个花，没人剪，光便一寸寸矮下去，把帐上那两道影泡得发软、发糊，末了叠成一重，分不出彼此。更漏远了，隔着雨后的庭院传来，一声比一声轻。这一夜没有一句完整的话，可连空气都是潮的、暖的，像被谁捂了很久。' },
    { id: 'side_ws_light', tag: 'side', minTier: 1, hourWindow: 'night', text:
      '窗纸上的光早换了颜色，从窗棂挪到了帐脚。帐子静着，只有穗子上还挂着一点没干的水气，凉凉地垂着。案头茶盏被袖风带偏了半分，没倒；那支簪子从枕边滑到衾角，静静躺着，谁也没去拾。里头的声息渐渐缓了，缓到和更漏同一个节拍，一起一落，竟像是这屋子自己在呼吸。灯影矮成一线，把两个人的轮廓描在帐上，淡得几乎要化开。许久，传来极轻的一声，像叹，又像笑，尾音散进帐影里，没落地。' },

    /* ---------- 浓墨亲密段（bed_heat_* / side_heat_*，2026-11-16）----------
       用户放宽边界至「文艺作品基础」。在上一批技法之上再进一步：绵长的吻、
       气息交叠、衣料下肌肤的温度、更直白的欲望（想要与怕失去）。
       仍守文艺底线：不写器官清单、不做性行为流水账、不用现代白话或外文；
       以自然意象与器物位移承载亲密的起伏，写「她如何动情」而非「发生了什么」。 */
    { id: 'bed_heat_kiss', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '她抬眼时，眸上浮着一层水光，像是在等什么。你低头吻下去，起初只是唇瓣轻轻相贴，她睫毛颤得厉害，手却攥住了你的衣襟。那吻便不肯停了，从唇角一路落到鬓边，又停在耳下那一小片薄皮上；她喉间溢出一点极轻的声息，像是想推，手反把你衣襟攥得更紧。灯影晃了晃，把两道影子揉作一处，再也分不出哪一道是谁的。她终于偏过脸换一口气，眼底那层水光已经漫出来了，低低唤「陛下」，后半句却叫下一个吻堵了回去。' },
    { id: 'bed_heat_breath', tag: 'bed', personality: 'wen', minTier: 2, hourWindow: 'night', text:
      '她素来端庄，此刻连呼吸都乱了章法。你贴近时，她先屏住气，像是要把那点慌藏严实；可气息到底藏不住，一缕一缕落在你颈间，是热的。她终于放弃似的松开牙关，散乱的呼吸便与你交叠到一处，再也分不清谁是谁的。广袖早滑到肘边，露出一截腕子微微发颤，她想去掩，指尖却软得没有力气，只搭在你臂上，任由那点温热一记一记地撞过来。「陛下……」她唤得气若游丝，眼睛却阖上了，像是索性把整个人都交出去。' },
    { id: 'bed_heat_skin', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '外袍早松了，里衣的领也歪到一边。你的掌心隔着一层薄料贴上去，那点热便透过来，烫得她轻轻一颤——她说不清是布料的热还是皮肉的热，只觉那一处像是着了火，一路烧到耳根。她想往后缩，脊背却抵上了冰凉的墙面，冷与热前后夹着她，叫她无处可去，只能攥着你的袖子，把脸埋进你肩窝里，闷闷地喘。窗玻璃凉得结了水气，映着她潮红的侧脸，模糊成一团暖色。' },
    { id: 'bed_heat_want', tag: 'bed', personality: 'huo', minTier: 2, hourWindow: 'night', text:
      '她今夜格外黏人，缠上来时几乎整个人挂在你身上，像是要把你箍实了才肯信。可闹到一半，她忽然静下来，把脸贴在你胸口，闷声道：「陛下哪日若不要臣妾了，臣妾可怎么办。」——原来这满身的缠绵底下，藏的是怕。你抚着她的背，她才把那点不安一寸寸松开，重又笑了，笑里却还带着一丝没散的慌，反手把你抱得更紧，像是要把这句话也一并揉碎在怀里。更漏滴过三刻，她仍不肯松手。' },
    { id: 'bed_heat_tide', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '起初你只是吻她指尖，一枚一枚，慢得像在数什么。她的呼吸便跟着那节奏乱了，潮水似的，一层漫过一层。等到唇终于寻上唇，那潮便再也收不住，一浪高过一浪，把她整个人都卷了进去。她觉得自己像立在岸边，脚下的沙一寸寸被抽走，想抓住什么，末了只攥住你的衣襟。灯芯早忘了剪，光在帐上静静地淌；不知过了多久，潮声才慢慢退下去，她软在你臂弯里，连抬一抬手指的力气都没有，只余眼角一点湿，映着灯，亮了一下。' },

    /* ---------- 位分专属床帏段（minRank：达到该位分才解锁）----------
       婕妤(2) / 嫔(3) / 妃(4) / 贵妃(5)。位分越高，越近「与他并肩」的分寸：
       婕妤的笨拙、嫔的端持、妃的旧情、贵妃的独一份。仍守文风硬线：
       景起—人承—物收，写她如何动情，不写正面过程、不写身体部位特写。 */
    { id: 'bed_rank2_jieyu', tag: 'bed', minTier: 2, minRank: 2, hourWindow: 'night', text:
      '烛火捻得只剩豆大一点，她端着的那点从容也只剩下薄薄一层。到底是升了位分的人，白日里受了众人叩拜，夜里到了你跟前，腰却还是软的。她替你解带，手指在结上绕了两绕，没能解开，脸先红了，索性把额头抵在你肩上，低声道「臣妾笨手笨脚」。你替她把散落的鬓发撩到耳后，她便不说话了，只把身子往你这边又靠了半寸，像是那点依靠来得名正言顺了，才敢要。案上的印匣静静搁着，新刻的名号还没沾过朱；窗外竹影摇了半夜，摇落一地碎凉。' },
    { id: 'bed_rank3_pin', tag: 'bed', minTier: 2, minRank: 3, hourWindow: 'night', text:
      '一宫的灯都熄了，只剩她廊下这一盏。她如今是要掌事的人，白日在众人面前把话说得又稳又平，此刻卸了钗环，反倒不知把手往哪儿放。你拉她坐下，她挨着你，肩背还端着那副当家主母的架子，直到你替她揉开眉间那道褶，她才轻轻「嗯」了一声，慢慢软下来，把脸埋进你颈窝。她说「臣妾白日里威严惯了，怕陛下嫌臣妾凶」，说完自己也觉出好笑，气息便乱了；笑意还没落下，人已经被你揽进怀里。更漏在帘外一记一记地走，走得很慢，像是也舍不得催这一夜。' },
    { id: 'bed_rank4_fei', tag: 'bed', minTier: 2, minRank: 4, hourWindow: 'night', text:
      '她在妃位上坐了这些年，早学会把心事折得整整齐齐收起来。可你今夜多看了她两眼，那折好的心便又露出一个角——她别过脸去理帐钩，理了半晌，钩子没动，手倒先抖了。你从后头环住她，她整个人一僵，随即又慢慢靠实了，像终于肯把撑了许久的那口气卸下来。「陛下可还记得臣妾初入宫那年」，她声音闷闷的，「那时连看您一眼都要掂量。」话没说完，已被你转过来吻住；她闭着眼，眼尾那点湿意浸进鬓角，凉凉的。帐外的灯影晃了一下，帐子便垂得更低了些。' },
    { id: 'bed_rank5_guifei', tag: 'bed', minTier: 2, minRank: 5, hourWindow: 'night', text:
      '位至贵妃，这宫里除了你，已无人能与她平坐。可她到了你面前，仍肯把最软的那一面拿出来——不是讨好，是只给你看。她今夜没让人掌灯，只留了一炉香，烟气袅袅地绕着帐子。她替你斟了半盏酒，自己也饮了，颊上便浮起两团淡红，眼睛亮得不像平日那个端庄的贵妃。她说「臣妾这一辈子，争到这个位分，原以为就图个安稳」，顿了顿，把杯子搁下，「后来才晓得，是图夜里还能这样看着陛下」。话音落时，她已靠过来，气息落在你肩侧，是温的，也是颤的。窗外的月色漫进来，把两个人的影叠在一处，再没有第三道。' },
    { id: 'bed_rank5_dawn', tag: 'bed', minTier: 2, minRank: 5, hourWindow: 'dawn', text:
      '天光刚透进帘缝，她已经醒了，却没起，侧着身看你的睡颜，看了不知多久。这些年她极少有这样不必端着的时刻——不必是贵妃，不必是六宫之首，只是她。她伸指去描你的眉，描到一半，你睁眼，她的手便停在半空，像是被捉住了把柄，耳朵先红了。她索性不躲了，低低地笑，说「臣妾偷看陛下，被逮住了」。晨鸦在檐外叫，露水从檐角滴下去，一记一记，敲得清亮。她终于起身去拢发，动作慢，背影却比哪一日都松快。' },

    /* ---------- 位分区间段（2026-11-17 扩充）----------
       minRank/maxRank 圈定位分档：低位(≤美人)/中位(婕妤~嫔)/高位(妃以上)。
       这批多为「不绑性格」的通用段——任何性格都能抽到，天然放大组合；
       仍守文风硬线：景起—人承—物收，只写她如何动情，不写正面过程、不做身体特写。 */
    /* 低位：才人 ~ 美人 */
    { id: 'bed_low_dawn_a', tag: 'bed', minTier: 1, maxRank: 1, hourWindow: 'dawn', text:
      '天光才爬到帘子下半截，她已经坐起来了，衣裳穿得整整齐齐，发却还没挽。听见你翻身，她慌得把梳子攥进手心，背过身去，半天也没梳下第一下。铜镜里映出她半边脸，红了，又白了，末了只低声说了句「陛下再睡一会」。镜台上一只小小的螺钿匣半开着，露出里头没来得及戴的耳珰，颤微微地亮。' },
    { id: 'bed_low_dawn_b', tag: 'bed', minTier: 1, maxRank: 1, hourWindow: 'dawn', text:
      '晨风把帘子吹起一角，露出外头湿漉漉的台阶。她替你把外袍捧着，站也不是，坐也不是，末了还是你伸手接了，她才松了口气，退到窗边去看那几株新抽芽的海棠。她其实没什么好看的，只是不敢看你。半晌她轻轻开口：「臣妾昨夜……是不是太笨了。」说完耳根就红透了，忙拿袖子掩住半张脸。窗台上落了一层薄灰，她的指尖在上头划了道痕，又悄悄抹平。' },
    { id: 'bed_low_noon_a', tag: 'bed', minTier: 1, maxRank: 1, hourWindow: 'noon', text:
      '午后的日头正毒，蝉在后园叫得没完没了。她坐在榻沿，把裙裾一点点抚平，抚了又抚，像是这样就能把心里的乱抚顺。你伸手碰她的腕，她整个人一缩，随即又慢慢放松，眼睛却望着别处，望着那架停在窗棂上的螂子。过了好一会，她才把脸转回来，声音轻得像怕惊了谁：「臣妾……还没学会。」日影从她膝头挪到脚边，一寸一寸，屋里静得能听见她的呼吸。' },
    { id: 'bed_low_noon_b', tag: 'bed', minTier: 1, maxRank: 1, hourWindow: 'noon', text:
      '她装作睡着，睫毛却颤得不老实。你俯身看她，她的呼吸一下子浅了，胸口一起一伏都乱。明知装不下去，她仍闭着眼，只把脸往枕头里埋了埋，露出一截烧红的脖子。窗外有人走过，脚步声由远及近又远去，她这才敢睁眼，四目一对，慌得先笑出来，又急忙捂住嘴。「臣妾方才真睡着了。」她自己都不信，说完便垂下眼，手指绞着被角。' },
    { id: 'bed_low_night_a', tag: 'bed', minTier: 1, maxRank: 1, hourWindow: 'night', text:
      '她把帐子上的缠枝花纹数到了第三遍，还是没数清。烛火矮下去一截，屋里便暗一层，她的呼吸也跟着紧了紧。你问她数什么，她说没什么，就是睡不着。手却悄悄往你这边挪了半寸，挪到一半又停住，像怕被瞧见。烛芯爆了一声，她吓得肩一抖，随即自己也觉得好笑，把脸埋进枕头里。帐角垂着的香囊一晃一晃，散出极淡的梅子味。' },
    { id: 'bed_low_night_b', tag: 'bed', minTier: 1, maxRank: 1, hourWindow: 'night', text:
      '夜深了，她还睁着眼。你问她怕不怕，她摇头，隔了一会又轻轻点头，说怕明日一早，众人看她的眼神便不一样了。这话说得又直又傻，说完她自己也怔住，忙补一句「臣妾胡说的」。你替她掖被角，她顺势把脸贴在你手背上，不说话了。外头更鼓敲过两响，廊下的灯笼被风推得轻轻撞着柱子，一下，又一下。' },
    /* 中位：婕妤 ~ 嫔 */
    { id: 'bed_mid_dawn_a', tag: 'bed', minTier: 2, minRank: 2, maxRank: 3, hourWindow: 'dawn', text:
      '如今她晨起不再慌张了，先替你理好帐钩，再去吩咐人备水。转身回来时，正撞上你的目光，她也不躲，只笑了笑，眼尾还带着未醒的倦。「今日不必上朝？」她问得随意，手里却已经把你要穿的袍子递到跟前。日光从窗缝里斜进来，落在她替人系带的手背上，那手稳当得很，不像几年前那样抖了。案上摆着一碟新剥的枇杷，她说是早起让人去摘的。' },
    { id: 'bed_mid_noon_a', tag: 'bed', minTier: 2, minRank: 2, maxRank: 3, hourWindow: 'noon', text:
      '午后无事，她敢在你对面坐下了，捧着一盏茶，说起宫里那些琐碎事——谁家的丫头伶俐，哪处的芍药开了。说着说着声音低下去，原来是你握住了她的手。她没抽回去，只把话停了，垂眼看茶面上的浮沫，浮沫散了又聚。庭外的葡萄架筛下满地的绿影，风一过，满架叶子沙沙地响。她抬起眼来，轻声道：「陛下这样瞧着臣妾，臣妾就把要说的都忘了。」' },
    { id: 'bed_mid_night_a', tag: 'bed', minTier: 2, minRank: 2, maxRank: 3, hourWindow: 'night', text:
      '烛花爆了一下，她正说到半句，忽然停住，问你有没有听见外头的雁声。夜里其实听不真切，她却认真侧耳听了半晌，才笑自己多心。她说起从前在家时，秋天一到，祖母就让人把窗子关严，怕夜里进风。说到祖母，声音便软了，眼睛也有点湿。你没接话，只把她揽过来，她便把后头的话咽了回去，额头抵着你的肩，慢慢阖上眼。案上的烛烧得只剩一小截。' },
    { id: 'bed_mid_night_b', tag: 'bed', minTier: 2, minRank: 2, maxRank: 3, hourWindow: 'night', text:
      '她替你按着肩，手劲拿捏得刚刚好，问一句「这样可重了」，等你说不重，才又接着按。按着按着，她的动作慢下来，最后干脆停了，从背后环住你，把脸贴在你背上，闷闷地说：「臣妾今日有点贪心。」你没问贪什么，她也就不再解释。帐外的烛影在墙上轻轻晃，晃得那两道影子几乎要合在一处。院里的老槐落了一地叶，风一吹，簌簌地响。' },
    /* 高位：妃以上 */
    { id: 'bed_high_dawn_a', tag: 'bed', minTier: 2, minRank: 4, hourWindow: 'dawn', text:
      '她比你先醒，也不唤人，自己把帐子挂起来，让天光慢慢漫进屋里。做完这些，她就坐在榻边看你，看得很坦然，也不再像早年那样一被撞见就红脸。你睁眼时，她只说：「天亮了，再睡一刻也无妨。」说着替你把散开的被角拢好。晨光落在她鬓边几根新白上，她也不去遮掩。窗外的雀儿在檐下闹，她听着，回头一笑，那笑里有许多年。' },
    { id: 'bed_high_noon_a', tag: 'bed', minTier: 2, minRank: 4, hourWindow: 'noon', text:
      '她与你说起朝里的事，条理清楚，说到要紧处还会停下来问你的意思。说着说着，日头偏了，她的话也软了，末了靠在引枕上，声音变得又轻又缓。「臣妾是不是说多了」，她自己也觉出来，抬手揉了揉眉心。你替她把发间的簪子抽了，青丝散下来，她愣了愣，随即笑了，也不去理。庭中蝉声阵阵，把这一晌午衬得格外长。' },
    { id: 'bed_high_night_a', tag: 'bed', minTier: 2, minRank: 4, hourWindow: 'night', text:
      '夜里她把钗环一件一件卸下来，摆在妆台上，摆得整整齐齐。做到一半，她的手停住了，从镜里看你，看了很久才说：「臣妾如今什么都有了，倒常想起刚进宫那几年的灯。」话说到这儿，她就不往下说了，回身靠过来，把额头抵在你心口。烛火把妆台上那些金玉照得温温的，都不如她此刻的眼神亮。外头下起了细雨，雨脚落在瓦上，密密的，听久了像催眠。' },
    /* 午间性格向（补齐 noon 短板） */
    { id: 'bed_dayx_wen', tag: 'bed', personality: 'wen', minTier: 1, hourWindow: 'noon', text:
      '她替你把午膳的碗碟收了，动作轻，连瓷碰瓷的声都没有。擦到一半，忽然想起什么，回头道：「陛下昨夜说想吃的梅子，臣妾让人寻来了。」说着从袖里取出一只小瓷罐，捧到你面前，眼巴巴看你尝。你尝了一颗，她才放心地笑，笑意在脸上停了好一会，才慢慢收回去，低头接着擦她的桌子。庭外的石榴花开得正红，把窗纸映了一片暖。' },
    { id: 'bed_dayx_qing', tag: 'bed', personality: 'qing', minTier: 1, hourWindow: 'noon', text:
      '她捧着一卷书坐在窗下，半日没翻一页。你走近，她也不抬头，只说：「日头太烈，看不进去。」书页却压得平平的，分明是看了许久的。你在她身旁坐下，她的肩绷了一下，又慢慢松了。过了半晌，她把书合上，淡淡道：「陛下若无事，便陪臣妾坐坐。」说完侧过脸去看庭中的石榴花，耳根却比花还红。' },
    { id: 'bed_dayx_huo', tag: 'bed', personality: 'huo', minTier: 1, hourWindow: 'noon', text:
      '她缠着你要下棋，输了就耍赖，把棋子藏进袖子里，说「方才那步不算」。闹到后来棋子撒了一地，她索性趴到案上笑，笑得鬓边的花都歪了。你替她把花扶正，她忽然不笑了，眼睛亮亮地看你，说：「陛下这样，臣妾心跳得厉害。」说完自己也吓了一跳，忙把脸埋进臂弯里。午后的风把窗纱吹得鼓起来，又落下去。' },
    { id: 'bed_dayx_mei', tag: 'bed', personality: 'mei', minTier: 1, hourWindow: 'noon', text:
      '她拿团扇遮着半张脸，只露出一双眼睛，眼波从扇沿上溜过来，溜到你脸上，又溜走。扇面上画着一枝海棠，随着她的手轻轻摇，摇得那花也像活了。「陛下热不热」，她问，声音拖得长长的。你说不热，她就把扇子搁下，凑近了些，说：「那臣妾就再近些。」话音未落，自己倒先笑了，笑得那点刻意全散了，露出底下真正的羞。' },
    { id: 'bed_dayx_duan', tag: 'bed', personality: 'duan', minTier: 1, hourWindow: 'noon', text:
      '她跪坐着，衣襟理得一丝不苟，连袖口的褶子都压得平平整整。你替她散下一缕被风吹乱的发，她的手抬到一半又放下，到底没有去理。她说：「臣妾失仪了。」可那缕发就那样垂着，她也不再管。庭外日影移过阶石，一寸一寸，她数着那光影，数到后来，连数也忘了，只记得膝头被谁的指尖轻轻点了一下，整个人便僵在那里。' },
    { id: 'bed_dayx_jue', tag: 'bed', personality: 'jue', minTier: 1, hourWindow: 'noon', text:
      '她背对着你坐在廊下，说日头太晒，不肯回头。你走过去，她便往旁边挪，挪了半尺，还是不肯看你。蝉声一阵高过一阵，盖过了她的呼吸。你伸手扳她的肩，她先是挣了一下，没挣开，就索性不挣了，只把下巴抬得高高的，说：「臣妾没有生气。」眼睛却红了。廊柱的影子横在地上，被风吹得晃来晃去，像她也晃着的那点心。' },
    /* 侧幕 / 余韵（午间补齐） */
    { id: 'side_noon_a', tag: 'side', minTier: 1, hourWindow: 'noon', text:
      '日头偏西，屋里慢慢凉下来。案上的茶续了第二回，浮着几片没沉的叶；枕边的团扇滑到地上，扇面朝上，那枝海棠安安静静开着。帐子垂了一半，另一半被风挑着，一掀一落。里头的声息很轻，轻得像怕惊动了什么。庭外的蝉不知何时停了，只剩下远处一声两声的鸟叫，把这一晌午慢慢收干净。' },
    { id: 'after_dawn_a', tag: 'after', minTier: 1, hourWindow: 'dawn', text:
      '天已经大亮，她才起身，动作里带着几分迟钝。铜镜前梳头，梳到一半，从镜里瞥见你还在看她，手就慢了。她没说话，只把垂在肩上的发往身后拢了拢，露出颈侧一缕还没褪的痕，又慌慌地掩住，用领子压平。晨风把窗纸吹得鼓了一下，屋里飘进外头新翻泥土的气味。她终于开口，声音有点哑：「陛下今日……要早些用膳。」' },
    { id: 'after_noon_a', tag: 'after', minTier: 1, hourWindow: 'noon', text:
      '日头移到帘脚，她才肯起来，鬓发还散着，脸上那点倦意没散尽。她替两人各倒了一盏温水，自己捧着一口一口抿，眼睛却不时往你这边瞟。被褥乱着，她也不急着去理，仿佛这样便能多留一刻。院里的石榴树下落了满地的红，风一起，几瓣飘上台阶。她搁下杯子，轻声道：「再坐一会罢。」' },

    /* ---------- 肌肤张力段（2026-11-17 边界调整）----------
       品味标准（用户明确）：**不接受粗鄙**；正常张力可以，更欢迎以「线条/轮廓」作文艺描写。
       边界：可写肌肤与身体线条（肩线、脊线、颈颌的弧、锁骨浅弧、腕骨细线、侧脸轮廓、腰线、眉睫），
       用来承载「将触未触」的紧绷；**只写到肌肤与线条为止**——不写隐私部位、不写正面过程、
       不写器官清单、不用直白秽语与现代口语。仍是景起—人承—物收。 */
    { id: 'bed_skin_shoulder', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '帐子里只剩一盏残烛。她侧过身，衣料松松落下，顺着肩线淌开一道浅弧，白得像浸过月。你的掌心覆上去，她肩胛轻轻一缩，又慢慢松开，像认了命似的把脸埋进枕里。指腹在那片温热上停了停，她才闷声道：「陛下……手凉。」说着却把肩往你掌心里送了送。帐外的烛花爆了一下，光影从她的肩淌到背，又沉下去。' },
    { id: 'bed_skin_nape', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '你从背后拢住她，唇落在她颈侧。那处皮薄，一触便泛红。她整个人一颤，仰起头来，喉间滑出一点极轻的声；手却抬起来，攥住了你的袖口，攥得指节都白了。「别……」她只说了半个字，尾音便散在帐里。窗缝里漏进一线风，把帐子吹得鼓了鼓。她把后颈全然露给你，像把最软的地方也一并交了出去。' },
    { id: 'bed_skin_wrist', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '你握住她的手腕，指腹压在那处薄薄的皮上，底下的脉搏跳得又急又乱。她想抽，力气却软得不成样子，末了只是把手指张开，任你扣进指缝里。「臣妾的心跳……是不是很吵。」她低声说，脸已经红了。烛影在墙上晃，晃得两个人的手影也叠在一处。案上那支没点的香，静静躺着，谁也没去取。' },
    { id: 'bed_skin_back', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '她背对着你，脊线在昏光里拉成一道浅浅的弧。你的指尖顺着那道弧往下描，她忽然绷紧了，又在你掌心下一点点软下去，像春雪化在瓦上。「痒。」她小声抗议，声音却打着颤。你没有停，她便把脸埋进臂弯，肩头轻轻起伏。帐钩上垂着的穗子被夜风吹得一荡，蹭过帐面，沙沙地响。' },
    { id: 'bed_skin_collar', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '你的唇落在她锁骨那道浅弧上，她在你肩头猛地一颤，呼吸乱了拍子，抬手想推，掌心却落得极轻，反倒像按住了什么不肯放。「那里……」她话没说完，先自己咬住了唇。烛光顺着那道弧描出一小片影，随呼吸一起一落。窗外的风停了，屋里静得只剩两个人的气息，缠在一处，分不开。' },
    { id: 'bed_skin_palm', tag: 'bed', minTier: 2, hourWindow: 'dawn', text:
      '天光爬上枕席，她还没起，把手伸过来与你掌心相贴，十指扣住。她的手心微微出了汗，却不肯松。「这样暖。」她说，眼睛还闭着，睫毛在眼下投出一小片影。晨风从帘缝里钻进来，吹得帐子轻轻晃。她忽然把脸也凑过来，贴在你手背上蹭了蹭，才慢慢睁开眼。' },
    { id: 'bed_skin_ear', tag: 'bed', minTier: 2, hourWindow: 'dawn', text:
      '晨起替你理鬓，她的指腹擦过耳后那一小片皮，见你侧头，便慌慌地收回，又忍不住笑。「陛下的头发，比臣妾的还乱。」说着又伸手去抚，这回慢了许多，指背从耳后一路拂到颈根。日光斜斜落在她手腕上，细得能看见青色的脉。她察觉你在看她，耳根先红了，手却没收回去。' },
    { id: 'bed_skin_noon_wrist', tag: 'bed', minTier: 2, hourWindow: 'noon', text:
      '午后的光很暖，她替你挽袖，指尖一路擦过小臂内侧，擦到腕子时停了一停。「这里也凉。」她轻声说，抬眼看你，眼睛里映着窗外的日影。你反手扣住她的腕，她没挣，只把另一只手也递了过来，掌心朝上，像献上什么。庭外蝉声一阵紧一阵松，把这一晌午拉得很长。' },
    { id: 'bed_skin_noon_nape', tag: 'bed', minTier: 2, hourWindow: 'noon', text:
      '她伏在案上描一幅花样，描得久了，颈后沁出薄薄一层汗。你替她拂开贴在颈上的碎发，指背不经意擦过那片温热的皮肤，她笔尖一顿，在纸上洇开一个墨点。「画坏了。」她嘟囔，却也不重描，只把脸侧过来，靠在摊开的纸上，眼睛半阖着看你。窗纱被风鼓起，日光在她背上晃了一晃。' },
    { id: 'side_skin_warm', tag: 'side', minTier: 2, hourWindow: 'night', text:
      '帐子里还留着一点余温。衾被松松搭着，一段肩背的轮廓在昏光里泛着薄薄暖色；一只手虚虚搁着，指尖偶尔动一下，像还记着方才的触感。案上的烛烧到了底，光只剩一线，把两个人的影子描得极淡。更漏声从远处传来，一记，又一记，比方才慢了许多。' },
    { id: 'after_skin_dawn', tag: 'after', minTier: 1, hourWindow: 'dawn', text:
      '她起身时，颈侧还留着一小片淡淡的红，自己浑然不觉，直到对镜梳头才看见，手一顿，忙把领子往上提了提。铜镜映出她耳后的那点热，她低头抿了抿唇，把笑压下去。晨光很软，落在她拢起的长发上，也落在那一小片没退尽的颜色上。' },

    /* ---------- 线条/轮廓段（2026-11-17 用户品味：可文艺写线条）----------
       只借光、影、墨、笔、弦写身体的「线」，张力在「看与不看、碰与不碰」之间；
       不写隐私部位、不写过程、不写秽语。景起—人承—物收。 */
    { id: 'bed_line_shoulder', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '烛火只剩豆大，帐里便格外静。光从她肩头淌下去，沿着一道浅浅的肩线落到臂弯，像一笔未干的淡墨，边缘毛茸茸地化开。你没有去碰，只看；她察觉了，肩线便绷了一绷，随即又软下来。「陛下这样瞧……」她话没说完，把脸偏进帐影里。烛花轻轻一爆，光跳了跳，那道线也跟着晃了晃。' },
    { id: 'bed_line_spine', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '她背对着你伏在衾上，脊线在帐影里显出来，起笔在颈后，收在腰际，一笔细楷似的，干净得很。你的指腹悬在那条线旁边，迟迟没落下去。她等得肩都僵了，才低声说：「要落便落。」声音却轻得发虚。帐钩上的穗子被风一荡，蹭过帐面；她的呼吸也跟着那一下，乱了半拍。' },
    { id: 'bed_line_neck', tag: 'bed', minTier: 2, hourWindow: 'dawn', text:
      '天光从帘缝斜进来，正勾住她的颈与下颌。那一道弧极干净，从耳后落到颔下，光影在弧外停住，像有人拿细笔描过。她端着茶，不敢动，怕一动那线就散了。「臣妾脸上……可有什么不妥。」她问。你只说没有，她便低下头去，那一线便隐进了影里，只剩耳根还亮着。' },
    { id: 'bed_line_wrist', tag: 'bed', minTier: 2, hourWindow: 'dawn', text:
      '她替你别袖扣，手腕一转，骨节便凸起一道细线，灯下看得清皮下浅浅的脉。你的目光停得久了，她的手就慢下来，末了索性搁在你腕上不动。「陛下在看什么。」她问，声音低。你说看那道线，她愣了愣，眼睫垂下去，半晌才道：「……臣妾从没留意过。」案头的砚池积了薄灰，谁也没去添水。' },
    { id: 'bed_line_profile', tag: 'bed', minTier: 2, hourWindow: 'noon', text:
      '午后她侧坐在窗下，日影把她的侧脸描在帐上，额头、鼻梁、唇，一路下来，线条利落得很。你看着帐上那道影，又去看她本人，两处对不上，倒觉得影更静。她被你来回看得不自在，抬手去掩帐子，那影便碎在褶子里。「日头太晃眼了。」她说，耳根却红。庭外蝉声正密。' },
    { id: 'bed_line_waist', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '她背对着你系衣带，衣料贴着腰线，随着呼吸一收一放，那线便活了似的。你从后头看，没出声。她系到一半忽然停住，像是知道你在看，肩背绷了一下，又把带子慢慢系完，动作比方才轻。「系好了。」她转过身，眼睛却不敢抬。帐外的风把灯影推得歪了歪。' },
    { id: 'bed_line_brow', tag: 'bed', minTier: 2, hourWindow: 'dawn', text:
      '晨起她替你梳发，俯身时，眉骨的线、眼睫的线都落在你眼前。你抬手，指腹悬在她眉尾，到底没碰。她的呼吸便乱了，梳子停在半空。「陛下……」她低低唤了一声，往后稍退了半寸，又没有真的退开。窗外的雀儿叫着，把这一室的静叫得更清楚。' },
    { id: 'side_line_a', tag: 'side', minTier: 2, hourWindow: 'night', text:
      '帐子垂着，帐上两道影子的线条渐渐淡下去，先是肩，再是脊，末了只剩模糊一团暖。烛已灭了，屋里只余窗纸透进的一点青白。衾被还乱着，一只袖子垂在榻边，袖口的绣纹在暗里看不分明。更漏走到三更，声音拖得长长的，像也不愿惊动。' },
    { id: 'after_line_a', tag: 'after', minTier: 1, hourWindow: 'dawn', text:
      '她披衣起身，肩线在晨光里显出来，衣料垂下去，把那道线遮了一半，又留了一半。她回头看你一眼，什么也没说，只把衣襟拢了拢。窗台上昨夜的灯盏还搁着，灯芯焦了，晨风一过，散出一点冷香。院里传来扫阶的声，一下，一下。' },

    /* ---------- 腿部线条 / 拟物 / 多重感官（2026-11-17 第三次边界细化）----------
       用户追加三条：① 腿部可写（膝、小腿、踝、足背的线，仍止于线条）；
       ② 不便明写的处以「拟物」代指（弓、扇骨、温玉、瓷——只取形态，不点破、不指向）；
       ③ 多重感官（香/声/触/温/味交织）提升文艺性。
       仍守：不写隐私部位、不写正面过程、不用粗鄙语与现代口语。 */
    { id: 'bed_leg_knee', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '帐外的雨还没停，檐水一记一记滴在阶上。她屈膝坐着，膝头从衣料下露出来，圆圆的一小片，像被月色磨过的玉。你的掌心覆上去，膝弯微微一颤，她把腿收回半寸，又被你轻轻按回去。「凉。」她只说了一个字，声音却低下去。雨声忽然密了一阵，把后半句话盖了过去。' },
    { id: 'bed_leg_ankle', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '灯下她赤足搁在榻沿，足背绷成一道浅浅的弧，踝骨凸出一点，像瓷上的一处小凸起。你握住她的踝，指腹贴着那处骨，她整个人都僵了，脚趾蜷了蜷，又慢慢松开。「痒……」她咬着唇笑，笑得眼睛弯起来，倒把那点紧张化开了。窗纸上的光晃了一下，帐里浮着淡淡的皂角气。' },
    { id: 'bed_leg_calf', tag: 'bed', minTier: 2, hourWindow: 'dawn', text:
      '晨光斜进来，落在她小腿上，勾出一条细长的线，从膝后一直落到踝。她坐在榻边穿袜，动作慢，那线便随着光一寸寸挪。你看得久了，她把袜子往上一提，遮去了大半，只留一截还亮着。「陛下……」她低声唤，耳根先红，手却没再往上提。院里雀儿叫着，露水从檐角滴落，清清脆脆。' },
    { id: 'bed_obj_bow', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '她背对着你坐着，衣料下的轮廓像一弯收拢的弓，从肩到腰，再到膝，一笔比一笔缓。你的手停在半空，终究落在她肩上，那弯弓便轻轻一颤，没有张开，也没有更紧。「陛下……」她的声音低得几乎听不见。帐上的光影缓缓移，把那道轮廓描得愈发柔和。案头的香烧尽了，只剩一截冷灰。' },
    { id: 'bed_obj_jade', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '灯下她侧卧着，整个人像一段温润的玉，光是软的，落在上面也不刺眼。你的指背从她肩头滑到手肘，像抚过一件舍不得用力的小器。她没动，只是呼吸变了，一起一伏，把那点温度送到你手心里。「别停。」她忽然说，说完自己先怔住，把脸埋进枕间。烛火静静地烧，把帐子照成暖色。' },
    { id: 'bed_syn_smell', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '帐里燃着一炉沉香，烟极细，绕着帐钩打转。她靠近时，那香气里又添了一点皂角的清、发间的暖，混在一处，叫人分不清是香还是她。你低头去嗅，她的呼吸便浅了，脖颈也僵住。「臣妾身上……可有什么味道。」她小声问。你只说好闻，她愣了愣，把脸偏开，耳根却亮起来。炉里的香灰塌了一角，烟直了一瞬，又散。' },
    { id: 'bed_syn_sound', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '夜深得只剩声音。檐下的铁马被风一碰，叮的一声，很远；更漏一记一记，慢得叫人发慌；还有她衣料摩挲的窸窣，轻得像怕被谁听见。你抬手，那窸窣便停了，换成她屏住的一口气。过了半晌，她才把气缓缓吐出来，低声道：「这样静，臣妾连自己的心跳都听得见。」烛芯轻轻一爆，屋里又静回去。' },
    { id: 'bed_syn_touch', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '一面是粗粝的毡毯，一面是凉滑的绸，她的手搁在中间，指尖微微收着。你覆上去，那点凉便一点点被焐热，她的手指也慢慢松开了。「陛下的手好烫。」她轻声说，反手把掌心贴紧，像是要试那热度能到几分。帐外的风一阵紧一阵，把帐子吹得贴上来，又退开。她肩头缩了缩，往你这边靠了半寸。' },
    { id: 'bed_syn_taste', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '案上的酒还剩半盏，她捧起来抿了一口，眉尖轻轻一皱。「苦。」她说，把杯子递给你。你饮尽，低头时唇上还留着一点酒气，她尝到了，眼睛微微睁大，随即又慢慢阖上。苦味散开，底下竟有一点甜。烛影摇摇晃晃，把两个人的影子揉在一处。窗外的雨不知何时住了，只剩檐角偶尔一滴。' },
    { id: 'side_multi_sense', tag: 'side', minTier: 2, hourWindow: 'night', text:
      '帐子里还浮着一点沉香的尾气，甜里带苦；衾被上留着人的温度，摸上去还是温的；远处更漏一声一声，衬得这屋子格外空。帐钩上的穗子被风撩了一下，窸窣一声便没了。她没有说话，只把脸贴着枕，呼吸渐渐匀了。案上的烛只剩一线光，照见半盏残酒，酒面上浮着一层薄薄的光。' },
    { id: 'after_multi_sense', tag: 'after', minTier: 1, hourWindow: 'dawn', text:
      '晨起时，屋里还留着昨夜的味道——沉香的冷灰、酒的一点酸、发间的皂角气，混在晨风里，淡了很多。她披衣去开窗，衣料滑过肩头的声很轻。窗外湿泥的气息涌进来，凉丝丝的。她回头看了你一眼，没说话，眼下的倦还没褪尽，唇边却有一点笑。' },

    /* ---------- 拟物续篇（2026-11-17 用户：拟物很有文艺性，多写一些）----------
       原则：一段一物，只取「形态」与「受力时的反应」作喻（瓷/扇骨/弦/雪/宣纸/柳/
       静水/烛/蝶/藤/檐铃），不点破、不指向部位、不写过程；张力仍在「将触未触」。 */
    { id: 'bed_obj_porcelain', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '灯下她的肩背像一件薄胎的瓷，釉光柔润，连影子落在上面都显得轻。你的指背贴上去，那层光便微微一动，像瓷里透出的一点暖。她不敢动，怕碰碎了什么似的，只低声道：「臣妾又不是瓷器。」话虽如此，声音却轻得很。案上的灯芯结了花，光晃了晃，那层釉光也跟着漾开。' },
    { id: 'bed_obj_fan', tag: 'bed', minTier: 2, hourWindow: 'noon', text:
      '午后她斜倚着，衣料下的轮廓像一柄收拢的折扇，从肩到腰，一节一节收得利落。你伸手去触那扇骨似的起伏，她便轻轻一颤，像扇子被人按住，既没有展开，也没有合得更紧。「陛下……」她声音发软，眼睫垂下去。庭外的蝉声忽高忽低，把这一晌午衬得极长。' },
    { id: 'bed_obj_string', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '夜深了，她绷着的那口气像一根琴弦，越绷越紧，却始终没断。你的指尖不过轻轻一触，那弦便颤起来，颤出一声极低的、连她自己都未察觉的响。她慌忙咬住唇，想把余音咽回去；余音却绕在帐里，久久不散。烛火矮了一截，把两个人的影子照得发软。' },
    { id: 'bed_obj_pearl', tag: 'bed', minTier: 2, hourWindow: 'dawn', text:
      '晨光斜斜地照进来，她露在外头的那一截肩像一颗初出水的珠，白而温润，被光一照，边缘便软软地润开一点。你伸手去拂，她肩头一缩，那点温润便往衣料里躲了躲。「凉。」她说着，反倒把肩送回来半寸。窗外的雀儿叫着，檐角滴下昨夜的残露。' },
    { id: 'bed_obj_paper', tag: 'bed', minTier: 2, hourWindow: 'noon', text:
      '日头把窗纸照得透亮，她的手腕搁在案上，薄得像一层宣纸，底下的脉是纸上淡淡的墨痕。你的指腹按上去，那纸似的薄便微微一凹，又弹回来，洇出一点浅红。「陛下轻些。」她小声说，却没有把手抽走。案头摊着的花样还湿着墨，风一过，纸角轻轻掀了掀。' },
    { id: 'bed_obj_willow', tag: 'bed', minTier: 2, hourWindow: 'dawn', text:
      '窗外的柳条被风压下去，又慢慢弹回来，柔得像没有骨头，却始终没折。她伏在你膝上，整个人也是那样一副柔而不断的姿态，风一紧便紧，风一缓便缓。你扶住她的肩，她才略略直起身，发丝还垂着，像柳梢上未干的水。「臣妾困。」她含糊道，眼睛却没阖上。' },
    { id: 'bed_obj_water', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '屋里静得像一潭不起波的水。她一靠近，那水面便荡开一圈极细的涟漪，越荡越远，末了又慢慢平下去。「陛下听。」她忽然低声说——原来她指的是两个人的气息，一深一浅，正把这一潭静水吹皱。窗外的雨住了，檐角偶尔一滴，落进阶下的积水，嗒的一声。' },
    { id: 'bed_obj_candle', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '烛焰被她带起的风一撩，斜了一斜，又直起来。她看着那点火，忽然轻声道：「臣妾就像这烛，风一来就晃。」你没接话，只抬手替她拢住鬓边的发，她便也不说了，把脸偏向烛光那边。火光在她眼底跳了一下，随即稳住。案上的蜡泪积了一小堆，谁也不去剪芯。' },
    { id: 'bed_obj_butterfly', tag: 'bed', minTier: 2, hourWindow: 'noon', text:
      '她伏在窗台上看花，肩背的线条安静得像一只栖住的蝶，翅收着，一动不动。你走近，她的呼吸便细了，那翅也跟着微微一颤，却没有飞走。「别出声。」她小声说，「要惊了它。」——也不知说的是花上的蝶，还是她自己。日影慢慢挪过窗棂。' },
    { id: 'bed_obj_vine', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '她缠上来的样子像一株新藤，起初只是松松搭着，慢慢地、一寸一寸地绕紧，绕到后来，倒叫人分不清哪是藤、哪是枝。你由着她绕，只觉得那点力道轻得很，却怎么也挣不开。「臣妾今日……」她话到一半，自己先笑了，把脸埋下去。帐外的虫声断断续续。' },
    { id: 'bed_obj_chime', tag: 'bed', minTier: 2, hourWindow: 'dawn', text:
      '她素来安静，像檐下那串铃，风不来便一声不响。可你不过唤了她一声，那铃便轻轻响了一下，响完自己先红了脸，忙低下头去。「臣妾没有。」她小声辩解，声音却还带着那点颤。晨光落在檐角，铃穗子上挂着露，一动就亮。' },
    { id: 'side_obj_a', tag: 'side', minTier: 2, hourWindow: 'night', text:
      '弓已收，弦已松。帐子里只剩一点将散未散的暖；衾被上留着浅浅的褶，像被人坐过又走开的痕。案上的香烧到了头，最后一缕烟直直地上去，到了帐顶便散了。更漏走到四更，声音慢下去，慢得像也困了。' },
    { id: 'after_obj_a', tag: 'after', minTier: 1, hourWindow: 'dawn', text:
      '她披衣起身，肩头还留着昨夜的一点暖，像出窑不久的瓷，摸上去温温的。她自己浑然不觉，只顾着拢发；发梢扫过肩，那点瓷光便被遮去了。窗纸透进青白的天光，案上的残酒在光里泛着薄薄一层亮。' },

    /* ---------- 面部/五官段（2026-11-17 用户：适当描述五官）----------
       原则：**以动写静**——一段只写一处（眼/唇/鼻/眉/颊/耳/颌/笑的次序），
       靠「她的习惯与次序」认人，而不是静态零件清单；禁用模板词
       （明眸/皓齿/樱唇/肤若凝脂/面若桃花）。仍是景起—人承—物收。 */
    { id: 'bed_face_eyes', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '帐里的灯只余一点。她抬眼看你，那点光便落进眼里，亮了一下，随即又低下去——低得太快，反倒露了底细。她想再看，又不敢，眼睫便一下一下地扫，扫得人心里发痒。「陛下别这样看。」她小声说，声音却软。案上的烛结了花，光晃了晃，她眼里那点亮也跟着晃。' },
    { id: 'bed_face_lips', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '她刚饮过茶，唇上还留着一层水光；说话时唇角先动，话音才跟上来。「臣妾……」只两个字，后半句咬在齿间没放出来。你看得久了，她便把那半句咽回去，低头去转手里的茶盏，转了两圈，盏底磕在案上，轻轻一响。窗外的风停了，帐子里只剩她的呼吸。' },
    { id: 'bed_face_nose', tag: 'bed', minTier: 2, hourWindow: 'dawn', text:
      '晨光落在她鼻尖上，那一小片被晒得发暖，她皱了皱鼻，像是被光扰了睡意。睁眼时先看见你，愣了一下，才想起昨夜的事，颊上便慢慢热起来。「什么时辰了。」她问，声音还哑，抬手要遮，被你按住。帘外的鸟叫得很急，露水从檐角坠下去，滴在阶上。' },
    { id: 'bed_face_brow', tag: 'bed', minTier: 2, hourWindow: 'noon', text:
      '她听你说完，眉尖先往上一挑，那意思分明是不信；过了片刻，眉又慢慢平下去，倒像自己想通了。「陛下的话，臣妾总是要信的。」她说着，眼底却还留着一点没散的笑意。庭外的蝉一阵紧一阵，日影从她眉骨移到眼睫，又落到唇边。' },
    { id: 'bed_face_cheek', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '她的颊上还带着一点热，不知是酒还是别的。你伸手贴上去，她便把脸微微一侧，像要把那点热藏进你掌心里。「烫不烫。」她问。你说烫。她应了一声，没有躲，反而把手覆在你手背上按住。案上的灯芯爆了一下，帐影晃了晃，她颊上那点红也跟着深了一层。' },
    { id: 'bed_face_ear', tag: 'bed', minTier: 2, hourWindow: 'dawn', text:
      '她起身理鬓，耳垂上那两个小孔空着，昨日戴的坠子搁在镜台边。你看了两眼，她便察觉，侧过头去把发挽起来，耳后那一小片便露在光里，薄得能看见细青的脉。「陛下在看什么。」她问，声音低。窗纸透进青白的光，镜台上那对坠子静静躺着，没人去动。' },
    { id: 'bed_face_jaw', tag: 'bed', minTier: 2, hourWindow: 'noon', text:
      '她仰起脸听你说话，下颌到颈的那条线便显出来，干净利落，随吞咽轻轻一动。你忽然不出声，她便停住，问怎么了。你说没什么。她将信将疑，抬手摸了摸下巴，摸了两下自己先笑起来：「臣妾脸上沾了东西？」日影在案上移了半寸，蝉声正密。' },
    { id: 'bed_face_smile', tag: 'bed', minTier: 2, hourWindow: 'night', text:
      '她的笑总是先到眼睛，再到唇角——眼睛先弯，弯过之后，唇才慢慢跟着。今夜你看着这个次序，看得比平日久，她便被看得不自在，笑着笑着收了，问有什么好瞧的。你没答，只把她鬓边那缕发别到耳后。灯花落下一点，帐子里暗了一瞬，又亮起来。' }
  ],

  /* ============================================================
     STORY_PARTS · 组合叙事零件库（最小试点：景 scene + 神态 mien）
     思路：把描写拆成频道，每个零件带一个「主意象 motif」。
     组合时先定一个主意象，各频道都只从同一意象取零件，拼成一段——
     这样既低成本放大内容丰富度（频道零件数相乘），又不会意象打架。
     零件是「可拼接的半句/一句」，不是完整段落；不写动作因果、不写过程。
     字段：id / channel(scene|mien) / motif / text，可选 personality/minTier/hourWindow。
     试点阶段不接入正式抽取，仅供 composeScene() 验证接缝效果。
     ============================================================ */
  STORY_PARTS: [
    /* ---- 景物频道 · 雨 rain ---- */
    { id:'p_sc_rain_a', channel:'scene', motif:'rain', text:'窗外雨脚细密，一记一记敲在阶前积水里，漾开一圈又一圈。' },
    { id:'p_sc_rain_b', channel:'scene', motif:'rain', text:'檐溜成串，把屋里的静衬得更深，雨声隔了一层帘，闷闷的。' },
    { id:'p_sc_rain_c', channel:'scene', motif:'rain', text:'雨势缓下来，只剩一滴，隔许久又一滴，落在廊下的芭蕉上。' },
    /* ---- 景物频道 · 潮 tide ---- */
    { id:'p_sc_tide_a', channel:'scene', motif:'tide', text:'远处似有潮声，一层漫过一层，把夜色推得忽远忽近。' },
    { id:'p_sc_tide_b', channel:'scene', motif:'tide', text:'案头那盏茶凉了，水汽一丝丝散尽，像退潮后留下的湿痕。' },
    /* ---- 景物频道 · 花影 flower ---- */
    { id:'p_sc_flower_a', channel:'scene', motif:'flower', text:'庭中花影投在窗纱上，被风一吹，一瓣一瓣地颤。' },
    { id:'p_sc_flower_b', channel:'scene', motif:'flower', text:'檐下一枝将开未开，露水压着花蒂，迟迟不肯落。' },
    /* ---- 景物频道 · 月 moon ---- */
    { id:'p_sc_moon_a', channel:'scene', motif:'moon', text:'月色薄得像一层纱，斜斜压过半幅帘面，凉得很静。' },
    { id:'p_sc_moon_b', channel:'scene', motif:'moon', text:'窗纸上的光挪了半寸，月色从榻前慢慢移到帘脚。' },
    /* ---- 景物频道 · 叶 leaf ---- */
    { id:'p_sc_leaf_a', channel:'scene', motif:'leaf', text:'槐影筛下满地碎光，风一过，叶子翻出银白的背。' },
    { id:'p_sc_leaf_b', channel:'scene', motif:'leaf', text:'竹枝压着雪，一折便是一声，碎影落在窗棂上。' },
    /* ---- 景物频道 · 雾 mist ---- */
    { id:'p_sc_mist_a', channel:'scene', motif:'mist', text:'晨雾还没散，隔着窗纱把一切都洇得软。' },
    { id:'p_sc_mist_b', channel:'scene', motif:'mist', text:'雾一团团往屋里漫，漫过案角，把人的轮廓也泡得模糊。' },

    /* ---- 神态频道 · 雨 rain ---- */
    { id:'p_mi_rain_a', channel:'mien', motif:'rain', text:'她眼尾那点湿，像是被这雨气洇出来的，分不清是不是。' },
    { id:'p_mi_rain_b', channel:'mien', motif:'rain', text:'她睫毛垂着，颤了一下，像檐下承不住雨的花枝。' },
    { id:'p_mi_rain_c', channel:'mien', motif:'rain', text:'她把脸往袖里埋了埋，肩头微微缩着，声气闷得发潮。' },
    /* ---- 神态频道 · 潮 tide ---- */
    { id:'p_mi_tide_a', channel:'mien', motif:'tide', text:'她的呼吸跟着那水势起落，涨到某处又轻轻退回去。' },
    { id:'p_mi_tide_b', channel:'mien', motif:'tide', text:'她眼里的水光慢慢涨上来，又怕人瞧见似的压回去。' },
    /* ---- 神态频道 · 花影 flower ---- */
    { id:'p_mi_flower_a', channel:'mien', motif:'flower', text:'她睫毛跟着那花影颤，颤得比花还细。' },
    { id:'p_mi_flower_b', channel:'mien', motif:'flower', text:'她颊上那点霞，像被花影染的，迟迟不肯褪。' },
    /* ---- 神态频道 · 月 moon ---- */
    { id:'p_mi_moon_a', channel:'mien', motif:'moon', text:'她侧影被那月光描得极薄，像隔了一层凉。' },
    { id:'p_mi_moon_b', channel:'mien', motif:'moon', text:'她抬眼一瞬又垂下去，睫影落在颊边，小小的。' },
    /* ---- 神态频道 · 叶 leaf ---- */
    { id:'p_mi_leaf_a', channel:'mien', motif:'leaf', text:'她指尖攥着袖口，攥得发白，像风里不肯松的叶。' },
    { id:'p_mi_leaf_b', channel:'mien', motif:'leaf', text:'她肩膀绷了一瞬，随即松开，像被雪压弯的枝又直起来。' },
    /* ---- 神态频道 · 雾 mist ---- */
    { id:'p_mi_mist_a', channel:'mien', motif:'mist', text:'她的脸在雾里泡得模糊，只余耳根一点红藏不住。' },
    { id:'p_mi_mist_b', channel:'mien', motif:'mist', text:'她眼波像隔了一层雾，看不真切，也不肯让人看真切。' },

    /* ---- 动作频道 act：只写「将触未触」的文艺动作，不写亲密过程 ---- */
    { id:'p_ac_rain', channel:'act', motif:'rain', text:'她抬手替你拂去肩头一点雨气，指尖停在半空，忘了落下。' },
    { id:'p_ac_tide', channel:'act', motif:'tide', text:'她伸手去拢鬓边散发，指尖却在你手背上顿了一顿，没收回去。' },
    { id:'p_ac_flower', channel:'act', motif:'flower', text:'她拿指腹去按盏沿洇开的一小片水，按了许久，其实早干了。' },
    { id:'p_ac_moon', channel:'act', motif:'moon', text:'她别过脸去拢发，动作慢得反常，像是要借这一下把神色收齐。' },
    { id:'p_ac_leaf', channel:'act', motif:'leaf', text:'她把团扇往你手边一搁，指尖沾了扇柄的凉，自己先缩了一下。' },
    { id:'p_ac_mist', channel:'act', motif:'mist', text:'她替你拢好领口，指腹在领沿停了一停，像是舍不得那点布料的凉。' },

    /* ---- 侧面频道 side：器物与环境的反应，不写人本身 ---- */
    { id:'p_si_rain', channel:'side', motif:'rain', text:'案上那盏茶被袖风带偏了半寸，没倒；檐滴缓下来，一滴，隔许久又一滴。' },
    { id:'p_si_tide', channel:'side', motif:'tide', text:'灯芯结了个花，没人去剪，光在帐上静静地淌，像退潮后摊开的湿。' },
    { id:'p_si_flower', channel:'side', motif:'flower', text:'那支簪子从枕边滑到衾角，静静躺着；花枝上的水还在往下滴。' },
    { id:'p_si_moon', channel:'side', motif:'moon', text:'窗纸上的光从榻前挪到帘脚，一寸一寸，谁也没去管。' },
    { id:'p_si_leaf', channel:'side', motif:'leaf', text:'庭中叶子翻出银白的背又翻回去，风过一回，帘影跟着晃一回。' },
    { id:'p_si_mist', channel:'side', motif:'mist', text:'雾漫过案角，把杯沿的光泡得发软；茶饮了一口，还温着。' },

    /* ---- 意识频道 mind：心跳、呼吸、想要与怕，只闪一两点 ---- */
    { id:'p_mi2_rain', channel:'mind', motif:'rain', text:'她心里那句「别走」没出口，化成了一声几不可闻的鼻音。' },
    { id:'p_mi2_tide', channel:'mind', motif:'tide', text:'她怕先开了口就输了那点体面，于是把话压回去，压得窗玻璃都似结了霜。' },
    { id:'p_mi2_flower', channel:'mind', motif:'flower', text:'她想问一句什么，唇动了动，只溢出一点气声，又把话咽了回去。' },
    { id:'p_mi2_moon', channel:'mind', motif:'moon', text:'她心里明明灭灭的，像那月光——想被看见，又怕真被看透了。' },
    { id:'p_mi2_leaf', channel:'mind', motif:'leaf', text:'她嘴上说着「不热」，心里却盼这风再大些，好把那点慌吹散。' },
    { id:'p_mi2_mist', channel:'mind', motif:'mist', text:'她想趁你没醒把神色收拾妥当，可雾里那双眼睛偏又清亮得很。' },

    /* ---- 对白频道 speech：气声唤、半句咽回，不写现代白话 ---- */
    { id:'p_sp_rain', channel:'speech', motif:'rain', text:'「陛下……」她唤得极轻，尾音潮潮的，散进雨声里。' },
    { id:'p_sp_tide', channel:'speech', motif:'tide', text:'「臣妾不是要赶您。」她说完这一句，便再也接不上下一句了。' },
    { id:'p_sp_flower', channel:'speech', motif:'flower', text:'「今夜……花开了。」她没头没尾地说了这一句，自己也怔住。' },
    { id:'p_sp_moon', channel:'speech', motif:'moon', text:'「月色正好。」她低声说，像是在说月，又像不是。' },
    { id:'p_sp_leaf', channel:'speech', motif:'leaf', text:'「……你拿着。」她把扇子递过来，说完先把脸别开了。' },
    { id:'p_sp_mist', channel:'speech', motif:'mist', text:'「陛下，雾要散了。」像是说雾，又像是别的什么。' }
  ],

  /* ---------- 妃嫔立绘素材池 ----------
     立绘池已改为【自动生成】：scripts/gen_manifest.js 扫描 assets/images/ 下所有
     顶层单图（001.jpg、028.jpg、037.jpg… 共数十张）写入 js/assets-manifest.js 的
     QZD.ASSETS.pool，运行时优先使用，无需在此手抄清单。
     选秀 / 纳妃时系统会从池中随机分配，且尽量不与「当前在屏的妃嫔 + 本批待选秀女」撞图；
     池耗尽后允许复用（保证永远有图）。
     此处的手写清单仅作为「未生成清单时」的兜底；新增图片后跑一次
     `node scripts/gen_manifest.js`（或 `npm run gen:assets`）即可生效。
     留空 [] 且未生成清单时，妃嫔将显示程序化兜底脸。 */
  /* ---------- F1/F2/F3 温和版国势危机 ----------
     世界对「缺席」的因果感，但不删档、不清资源、不动妃子与皇子。
     安定度 0–100：缺席每日缓降（有下限），专注/打卡/办结奏折回补。
     分级事件按阈值下降逐级触发，回归到安定给「拨乱反正」奖励（出口比惩罚更爽）。
     绝不做不可逆惩罚；所有变化可挽回。 */
  /* 11-19 国运升级：刻度回 80 系、惩罚叠加、资源罚每12h、按每日表现分档扣减。
     代价照给但路永远留着：保底+可复国，不删档。 */
  DYNASTY: {
    INITIAL: 65,              /* 12-06 偏安之君开局：朝臣议论档（60–80）。注意 levelOf 用 v>=below 判档，
                                  omen 实际覆盖 40–60、掳妃阈值 MIN_LEVEL=omen 即安定<60 会掳妃——
                                  故取 65 留安全余量。旧档不动；专注回补 +0.25/分，一场即可拉回。 */
    /* 取消上下限：clamp 只做数值合法性，安定可为负、可 >80（见 dynasty.js） */
    DECAY_GRACE_DAYS: 1,      /* 保留字段兼容旧档；新逻辑按"每日表现分档"见 DAILY_TIERS */

    /* 11-21 校准：让「每天工作很少」也能在一代(7天)内走完亡国→复国。
       旧值(-12/-6/-4/+2/+10 + 回补0.4封顶12)太温和：每天专注10分钟回补就盖过扣减，
       安定锁死80永不亡国。新口径：日目标8h(480分，见 STUDY.DAILY_TARGET_MIN)，
       分5档+回补削弱，昨天荒废今天补，正好第3天亡国、第7天复国。 */
    DAILY_TIERS: [
      /* 11-24 B档加强：缺席/摸鱼痛感更明显。回补档(partial/full/exceptional)不动，
         只惩罚不干活的天——干活仍能复国，守住「路永远留着」。 */
      { key:'absent',    delta: -50, need:'noLogin' },              /* 完全没登录 */
      { key:'idle',      delta: -40, need:'loginNoFocus' },          /* 登录但零专注 */
      { key:'verylow',   delta: -35, need:'focusUnder2h' },          /* 专注<2h：工作很少 */
      { key:'low2',      delta: -28, need:'focus2to4h' },            /* 2–4h：略有起色但远不够 */
      { key:'low4',      delta: -20, need:'focus4to6h' },            /* 4–6h：接近了 */
      { key:'low',       delta: -16, need:'focus6toTarget' },        /* 6h~日目标：差一口气 */
      { key:'partial',   delta: +6,  need:'focusMetCheckinNotAll' }, /* 专注达标但打卡没全 */
      { key:'full',      delta: +20, need:'focusMetCheckinAll' },    /* 专注达标+打卡全 */
      { key:'exceptional', delta: +35, need:'focusOver15xCheckinAll' } /* 11-21 超额档：≥1.5倍日目标+打卡全 */
    ],
    VERYLOW_LINE_MIN: 120,    /* verylow 与 low2 的分界：低于 2h 算「工作很少」 */
    /* 11-24 扣减档细分：固定时长切 2h/4h/6h，与日目标(8h/10h)解耦——两档目标都 >6h。 */
    LOW2_LINE_MIN: 240,       /* 4h：low2 → low4 */
    LOW4_LINE_MIN: 360,       /* 6h：low4 → low（low 收窄为 6h~日目标） */
    EXCEPTIONAL_MULT: 1.5,    /* 超额档门槛：当日目标×1.5（工作日10h→15h / 周末8h→12h） */
    FOCUS_GAIN_PER_MIN: 0.1,  /* 即时回补（专注收工），按分钟线性；11-21 从0.4降到0.1 */
    FOCUS_GAIN_CAP: 4,        /* 即时回补封顶；11-29 改为每 6h 窗口重置（原每日） */
    GAIN_WINDOW_HOURS: 6,     /* 11-29：即时回补封顶的窗口长度，一天 4 次机会（用户定） */
    MEMORIAL_GAIN: 2,         /* 办结奏折即时回补 /封（每日封顶 +6） */
    MEMORIAL_GAIN_CAP: 6,

    /* ---------- 11-26 作息：夜勤折价 + 早睡奖励 ----------
       问题：机制在奖励熬夜。OUTPUT_TIERS 越久越赚（240 分以上 ×1.5），
       而夜里干活没有任何折价 —— 通宵的"边际收益"反而最高。
       处置：不砍产出（那会动到"按勤政反推分钟"的不变量），只让夜里的工
       在【日档位】里折价，早收工另有奖励。惩罚与出路同时给。 */
    NIGHT: {
      START_HOUR: 22.5,       /* 夜勤窗口起点：22:30 起算夜勤 */
      END_HOUR: 4,            /* 夜勤窗口终点：次日 04:00 收 */
      DISCOUNT: 0.5,          /* 夜勤分钟在档位判定时只按 50% 计（熬夜事倍功半） */
      EARLY_SLEEP_HOUR: 23,   /* 当日最后一次收工早于此时刻 → 早睡奖励 */
      EARLY_SLEEP_BONUS: 2    /* 龙体康健：安定度 +2（一次性） */
    },

    /* ---------- 11-26 休息回执：让"真休息"有回报 ----------
       旧设计里休息 0 产出、0 加成，而"越久越赚"明确奖励连续工作 ——
       理性玩家会跳过休息。现在每歇满一次记一次回执，攒够回补安定度：
       休息从"纯支出"变成"有回执的正反馈"。 */
    REST_GAIN: {
      MIN_MINUTES: 3,         /* 歇满这么多分钟才算一次有效休息 */
      GAIN: 1,                /* 每次有效休息：安定度 +1 */
      DAILY_CAP: 4            /* 每日回神封顶 +4 */
    },

    /* 11-19 各级实体惩罚（叠加）：持续型比例 + 周期型(每12h)资源罚 */
    PENALTY: {
      TALK:  { warPct: 0.08, tributePct: 0.08 },                 /* 朝议：战力/贡赋 −8%（持续） */
      OMEN:  { jinPctPer12h: 0.08 },                              /* 灾异：每12h 国库 −8% */
      BORDER:{ guoPctPer12h: 0.10, loseTerritoryOnce: 1 },        /* 边患：每12h 国力 −10% + 首失地1座 */
      MOURN: { gainPct: 0.25 },                                    /* 忧色：回补效率 −25%（持续） */
      REFUGE:{ raidPctPer12h: 0.08, hostageEveryNoDeedDays: 2 }    /* 潜邸：每12h掠−8% + 每2无勤政日掳1妃 */
    },
    PENALTY_INTERVAL_HOURS: 12,  /* 周期罚间隔；lastPenaltyAt 时间戳去重 */
    /* 质子妃：安定跨级跌入灾异(<40)即掳一位，不再依赖「连续无勤政日 + 12h 周期罚」。
       每跨一级掳一次，回升后再跌可再掳；保底留 1 位由 regime 负责。 */
    HOSTAGE_ON_FALL: { ENABLED:true, MIN_LEVEL:'omen' },
    FLOOR: { jinQian: 100, guoJin: 30, minConsorts: 1 },  /* 保底，不真归零 */

    /* 分级事件：按 stability 从高到低逐级触发；fired 记录已触发的最高级 */
    LEVELS: [
      { id: 'calm',   below: 80, name: '海晏河清' },
      { id: 'talk',   below: 60, name: '朝臣议论', type: 'warning' },
      { id: 'omen',   below: 40, name: '灾异奏报', type: 'danger' },
      { id: 'border', below: 20, name: '边患告急', type: 'danger' },
      { id: 'mourn',  below: 10, name: '六宫忧色', type: 'danger' },
      { id: 'refuge', below: -Infinity, name: '潜邸国破', type: 'danger' }
    ],
    /* 各级别触发时写进起居注的文案（中性叙事，不指责玩家） */
    EVENTS: {
      talk: {
        log: '朝堂略有议论，言近日御案稍闲，百官各有揣测。',
        toast: '朝臣窃议 · 宜勤政以安众心'
      },
      omen: {
        log: '钦天监奏：天象微异，民间多有流言。有司上《修省弭灾疏》，请陛下省察。',
        toast: '灾异奏报 · 御案新增一道待批奏折',
        memorial: { title: '修省弭灾疏', tag: 'hanlin', priority: 'jizou' }
      },
      border: {
        log: '边关飞报：境外部落稍有骚动，守将请增兵备。所幸城郭无恙，仓廪尚实。',
        toast: '边患告急 · 江山无恙，回朝坐镇即可平复'
      },
      mourn: {
        log: '宫中渐静，妃嫔与名臣屡问圣躬安否，言语间多是牵挂，并无半分怨色。',
        toast: '六宫忧色 · 她们在等你回来'
      },
      refuge: {
        log: '城破那夜没有月。陛下被人引着从侧门出去，回头时只看见宫墙的轮廓压在火光里。',
        toast: '潜邸国破 · 帝号废黜，勤政可再起'
      }
    },
    /* F3 拨乱反正：从危机回到 CALM_LINE 时给一次性奖励
       防刷门槛：只有本次危机到过 REWARD_MIN_LEVEL（默认 omen，即安定度曾跌破 60）
       才发资源奖励；仅到 talk（浅危机）回归只写叙事、不给钱，堵住「缺席1天+1场专注」刷奖励。 */
    CALM_LINE: 80,            /* 回到此线视为「拨乱反正」成功 */
    REWARD_MIN_LEVEL: 'omen', /* 本次危机最深须到过此级（含更深）才发资源奖励 */
    RESTORE_REWARD: { jinQian: 300, guoJin: 80, shengWang: 10 },  /* 11-19 复国库银：+300/+80 */
    RESTORE_LOG: '龙颜再临，朝纲重整。百官称颂，六宫相庆——拨乱反正，四海复安。',
    RESTORE_TOAST: '拨乱反正 · 国库 +300 · 国力 +80 · 声望 +10',
    /* 浅危机（只到 talk）回归：只写一句温和叙事，不发任何资源 */
    SHALLOW_RESTORE_LOG: '御案渐勤，朝议稍息。人心回稳，宫中复宁。',
    SHALLOW_RESTORE_TOAST: '心绪稍宁 · 朝议渐息'
  },

  /* 12-01 身份称号：七雄背景下的诸侯王 → 称帝。
     默认国号「勤」，称帝节点＝帝阶最高阶「霸主」(id=bazhu)。
     王阶段自称「寡人」、称帝后「朕」；总览显示「勤王 / 勤皇」。 */
  TITLES: {
    ENABLED: true,
    DEFAULT_REALM: '勤',
    EMPEROR_RANK_ID: 'bazhu',   /* 到这一阶才称帝（与 REGIME.RANKS 末阶一致） */
    WANG_LABEL: '王',
    HUANG_LABEL: '皇',
    WANG_SELF: '寡人',
    HUANG_SELF: '朕',
    PROCLAIM_LOG: '既定霸业，乃称皇改元，四海同贺。',
    PROCLAIM_TOAST: '称帝 · 霸业既成 · 从此称皇'
  },

  /* 11-19 帝阶升级流：唯一条件＝本代累计专注分钟；亡国/传代归零重爬 */
  REGIME: {
    RANKS: [
      { id:'sizhi',   name:'嗣位之君', min:0,    slots:0 },
      { id:'qinzheng',name:'亲政之君', min:400,  slots:3 },
      { id:'zhongxing',name:'中兴之主', min:1000, slots:6 },
      { id:'tuqiang', name:'拓疆之君', min:2000, slots:9 },
      { id:'bazhu',   name:'霸主',     min:3800, slots:12 }
    ],
    SLOT_PER_RANK: 3,         /* 每升一阶新增迎回名额 */
    CYCLE_DAYS: 7,           /* 传代周期：每 7 天一代（P4 用） */
    /* 晋阶/废黜/改元叙事（守文风手册：不点破、不写屈辱） */
    RANK_UP_LOG: '御案前的日晷又移一寸。{name}之位既定，朝野称贺。',
    RANK_UP_TOAST: '帝阶晋升 · {name} · 可迎回 {slots} 位',
    FALL_LOG: '城破的那夜，宫灯尽灭。帝号废黜，一切从头收拾。',
    FALL_TOAST: '国破 · 帝号废黜 · 累计专注归零',
    /* 迎回成本：按位分 0-5 递增（jinQian/guoJin），低位先接、高位攒力 */
    RESCUE_COST: [
      { jinQian:150, guoJin:25 }, { jinQian:220, guoJin:40 },
      { jinQian:350, guoJin:60 }, { jinQian:500, guoJin:90 },
      { jinQian:750, guoJin:130 }, { jinQian:1000, guoJin:190 }
    ],
    HOSTAGE_RANK_BY_FALL: [1, 3, 5],  /* 第1/2/3+次亡国可掳的最高位分(索引) */
    HOSTAGE_KEEP_MIN: 1,              /* 保底留 1 位妃子不被掳 */
    RESCUE_FAVOR: 10,                 /* 迎回后好感 +10 */
    HOSTAGE_LOG: '边患请和亲，{name}自请赴藩以纾国难。留下信物，约为内应。',
    HOSTAGE_TOAST: '{name}自请为质 · 待兴兵迎归',
    RESCUE_LOG: '迎{name}归宫。别来无恙，音容如故。',
    RESCUE_TOAST: '{name}迎归 · 好感 +10',
    /* 传代·历代年表：庙号按本代成就自动评定（守文风：只记功过、不点破血脉） */
    EPITAPHS: [
      { when:'bazhu_many_restore', title:'太祖', text:'拓土开疆，数度拨乱，民赖以安。' },
      { when:'bazhu', title:'世宗', text:'奋迹图强，四夷宾服，一代之雄。' },
      { when:'tuqiang', title:'太宗', text:'守成有余，开边有度，史称治世。' },
      { when:'many_fall', title:'哀帝', text:'国步多艰，屡仆屡起，其志可悯。' },
      { when:'zhongxing', title:'宣宗', text:'励精图治，中兴有望，惜未竟功。' }
    ],
    PERIODIC_HOSTAGE_LOG: '边患请和亲，{name}自请赴藩，约为内应。新帝当兴兵迎归。',
    PERIODIC_HOSTAGE_TOAST: '和亲质子 · {name}赴藩 · 待新帝迎归'
  },

  /* 课题统一配色：全视图（日程网格 / 时间轴 / 饼图 / 课题列表 / 进度条）共用。
     按课题 id 稳定哈希取色，增删课题不会让已有课题串色；'none' 未分类用中性灰。
     颜色数≥课题上限(12)，避免不同课题撞色。 */
  SUBJECT_COLORS: [
    '#355C7D', '#6C5B7B', '#C06C84', '#F67280', '#8FAF9A', '#E2B857',
    '#7CA1A8', '#B57E5A', '#5B8C5A', '#A86B4C', '#4A7BA7', '#9B6A9C'
  ],
  /* 12-01 珍宝阁货架图：豆包生成的 1080×1080 木质货架（4行×3列）。
     图上文字/价格有误差且价格会随倍率变，故用动态标签覆盖在图的价格签上。
     格子按 ITEMS 顺序逐行排列，坐标=价格签中心。 */
  TREASURE_VIEW: {
    ENABLED: true,
    BASE: 'assets/works/treasure.jpg',   /* 豆包无字货架图：只有物品，无文字 */
    VIEW: '0 0 1080 1080',
    /* 标签放在每件物品下方的隔板上（不遮物品）。列 x=250/540/830，行 y=250/465/680/895 */
    CELLS: [
      { x:250, y:250 }, { x:540, y:250 }, { x:830, y:250 },
      { x:250, y:465 }, { x:540, y:465 }, { x:830, y:465 },
      { x:250, y:680 }, { x:540, y:680 }, { x:830, y:680 },
      { x:250, y:895 }, { x:540, y:895 }, { x:830, y:895 }
    ]
  },

  SUBJECT_COLOR_NONE: '#9a9790',   /* 未分类 / 无课题：中性灰 */
  /* 12-02 一起练是工作之外的爱好培养，不是课题：给它专属 id/名/色，
     让所有用 subjectColor/subjectName 的图（网格/甘特/时间轴/饼图）自动用唯一色，
     不再落进「未分类」的灰。色值刻意避开课题调色板，亮青蓝一眼可辨。 */
  SUBJECT_SPECIAL: {
    JOINT_ID: '__joint__',
    JOINT_NAME: '一起练',
    JOINT_COLOR: '#00A6A6'
  },

  PORTRAIT_POOL: [
    'assets/images/001.jpg', 'assets/images/002.jpg', 'assets/images/003.jpg',
    'assets/images/004.jpg', 'assets/images/005.jpg', 'assets/images/006.jpg',
    'assets/images/007.jpg', 'assets/images/008.jpg', 'assets/images/009.jpg',
    'assets/images/010.jpg', 'assets/images/011.jpg', 'assets/images/012.jpg',
    'assets/images/013.jpg', 'assets/images/014.jpg', 'assets/images/015.jpg',
    'assets/images/016.jpg', 'assets/images/017.jpg', 'assets/images/018.jpg',
    'assets/images/019.jpg'
  ]
};
