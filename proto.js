/* 彩晤 CAI WU —— 可交互原型（13 屏，全可点）
   两套模式：共感（模拟色觉障碍者所见） / 辅助（纹理·标签·高对比）
   导出截图：?shot=1&s=<screen> */
(function () {
  const S = {
    mode: 'assist',      // assist | empathy
    sub: 'deutan',       // deutan | protan | tritan | achroma
    screen: 'splash',
    guideStep: 0,
    quizStep: 0,
    quizAns: [],
    picked: null,
    checked: false,
    loading: false,       // 取色「识别中」状态（900ms）
    scanErr: false,       // 识别失败状态
    journal: [
      { n: '砖红 · 偏暖', c: '#C4553A', d: '外套那块，10月12日' },
      { n: '苔绿 · 偏灰', c: '#5C6B4A', d: '朋友的围巾，10月9日' },
      { n: '赭金 · 明亮', c: '#E69F00', d: '店招的灯，10月6日' },
      { n: '靛蓝 · 沉稳', c: '#2B5C82', d: '笔记本封面，10月2日' }
    ],
    badges: { 第一眼: 1, 纹理阅读者: 1, 取色百次: 1, 七日练习: 0, 求证达人: 0 },
    msgs: [
      { av: '#2F5D4E', t: '小满', d: '下午 4:22', x: '你发来的那块外套是砖红色，配米色没问题。', unread: 1 },
      { av: '#B9832B', t: '彩晤小助手 · 系统', d: '上午 9:15', x: '本周你已完成 3 次辨色练习，勋章「纹理阅读者」已点亮。', unread: 1 },
      { av: '#6B4A6E', t: '活动 · 世界色彩日', d: '10月20日', x: '本周限时主题上线——「我眼中的世界」。', unread: 0 }
    ]
  };
  const JOURNAL0 = S.journal.slice();
  const SERIES = ['#E69F00', '#56B4E9', '#009E73', '#0072B2', '#D55E00', '#CC79A7'];
  const CVD = { deutan: 'url(#f-deutan)', protan: 'url(#f-protan)', tritan: 'url(#f-tritan)', achroma: 'url(#f-achroma)' };
  const MODE_NAME = { assist: '辅助视角', empathy: '共感视角' };

  const fill = (hex) => `style="background:${hex}"`;
  const enc = (k) => (S.mode === 'assist' ? `data-enc="${k}"` : '');

  /* ---------- 小部件 ---------- */
  const nav = (cur) => {
    const items = [['home', '首页', 'M4 11l8-7 8 7v9H4z'], ['scan', '识色', ''], ['journal', '手账', ''], ['msg', '消息', ''], ['me', '我的', '']];
    return `<nav class="nav">${items.map(([k, label]) => `<a href="#" data-go="${k}" ${k === cur ? 'data-on="1"' : ''}>
      <span class="ni">${icons[k]}</span><span>${label}</span></a>`).join('')}</nav>`;
  };
  /* ---------- 图标系统 ----------
     24×24 网格 · 1.6 描边 · 圆头圆角 · 关键角点落在 4/8/12/16/20 上，
     这样在 22px 与 40px 两档下都不会发虚。新增图标只往 I 里加路径。 */
  const S_ATTR = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  const I = {
    home: '<path d="M3.6 10.6 12 3.8l8.4 6.8V20a.8.8 0 0 1-.8.8h-5.1v-6.3H9.5v6.3H4.4a.8.8 0 0 1-.8-.8z"/>',
    lens: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/>',
    journal: '<rect x="3.8" y="4.2" width="16.4" height="15.6" rx="3"/><path d="M8 9.2h8M8 13.2h5.2"/>',
    msg: '<path d="M3.8 6.4a1.6 1.6 0 0 1 1.6-1.6h13.2a1.6 1.6 0 0 1 1.6 1.6v8.4a1.6 1.6 0 0 1-1.6 1.6H9.4L4.9 20z"/>',
    me: '<circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20c1.5-4.1 4.1-5.8 7.2-5.8s5.7 1.7 7.2 5.8"/>',
    chart: '<rect x="3.8" y="4.6" width="16.4" height="4.2" rx="1.9"/><rect x="3.8" y="11" width="10.4" height="4.2" rx="1.9"/><rect x="3.8" y="17.4" width="13.4" height="3.2" rx="1.6"/>',
    book: '<path d="M4 6.4h16M4 12h16M4 17.6h10"/><path d="M9 3.8v16.4" stroke-opacity=".45"/>',
    star: '<path d="M12 3.4l2.5 5.3 5.9.8-4.3 4.1 1.1 5.8-5.2-2.9-5.2 2.9 1.1-5.8L3.6 9.5l5.9-.8z"/>',
    arrow: '<path d="M4.6 12h14.2M13.2 6.4 19 12l-5.8 5.6"/>',
    chevron: '<path d="M9.6 5.6 16 12l-6.4 6.4"/>',
    check: '<path d="M4.8 12.6l4.6 4.4L19.2 6.8"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5.2v13.6M5.2 12h13.6"/>',
    copy: '<rect x="8.4" y="3.8" width="11.8" height="11.8" rx="2.6"/><path d="M15.6 15.6v3.2a1.4 1.4 0 0 1-1.4 1.4H5.2a1.4 1.4 0 0 1-1.4-1.4V9.8a1.4 1.4 0 0 1 1.4-1.4h3"/>',
    share: '<path d="M12 3.6v10.2"/><path d="M8 7.2 12 3.4l4 3.8"/><path d="M5 12.6v6a1.4 1.4 0 0 0 1.4 1.4h11.2a1.4 1.4 0 0 0 1.4-1.4v-6"/>',
    voice: '<path d="M4.6 9.4h3.2L13 5v14l-5.2-4.4H4.6z"/><path d="M16.4 9.2a4 4 0 0 1 0 5.6"/>',
    contrast: '<circle cx="12" cy="12" r="8.2"/><path d="M12 3.8a8.2 8.2 0 0 1 0 16.4z" fill="currentColor" stroke="none"/>',
    zoom: '<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20.4 20.4M8.4 11h5.2M11 8.4v5.2"/>',
    palette: '<path d="M12 3.6a8.4 8.4 0 0 0 0 16.8c1.4 0 2-.9 2-1.8 0-1.1-.8-1.6-.8-2.4 0-.8.6-1.4 1.6-1.4h1.4a3.8 3.8 0 0 0 3.8-3.8c0-3.9-3.6-7.4-8-7.4z"/><circle cx="8.4" cy="9" r="1.15" fill="currentColor" stroke="none"/><circle cx="12.4" cy="7.4" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.6" cy="13.2" r="1.15" fill="currentColor" stroke="none"/>',
    eye: '<path d="M2.8 12S6.4 6.2 12 6.2 21.2 12 21.2 12 17.6 17.8 12 17.8 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>',
    mic: '<rect x="9.2" y="3.4" width="5.6" height="10.4" rx="2.8"/><path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0M12 17.8V21"/>',
    lock: '<rect x="4.8" y="10.4" width="14.4" height="9.4" rx="2.6"/><path d="M8.2 10.4V8a3.8 3.8 0 0 1 7.6 0v2.4"/>',
    spark: '<path d="M12 3.6l1.8 4.6 4.6 1.8-4.6 1.8L12 16.4l-1.8-4.6L5.6 10l4.6-1.8z"/>'
  };
  const ico = (k) => `<svg viewBox="0 0 24 24" ${S_ATTR} aria-hidden="true">${I[k] || I.spark}</svg>`;
  const icons = {
    home: ico('home'), scan: ico('lens'), journal: ico('journal'), msg: ico('msg'), me: ico('me'),
    lens: ico('lens'), chart: ico('chart'), book: ico('book'), star: ico('star'), msg2: ico('msg')
  };
  const top = (title, right) => `<div class="modebar"><div class="tt">${title}</div>${right || ''}</div>`;
  const brandBar = () => `<div class="modebar"><div class="brand"><b>彩晤</b><span>CAI WU</span></div>
    <div class="sets">
      <button data-mode="empathy" ${S.mode === 'empathy' ? 'data-on="1"' : ''}>共感视角</button>
      <button data-mode="assist" ${S.mode === 'assist' ? 'data-on="1"' : ''}>辅助视角</button>
    </div></div>`;
  const status = `<div class="statusbar"><span>9:41</span><span>5G · 100%</span></div>`;

  /* ---------- 屏 ---------- */
  const V = {
    splash: () => `
      <section class="screen sp" data-go="guide">
        <div class="sp-in">
          <div class="mascot-lg">${mascot(132, '#1B1E24', '#C08A22', 'wow')}</div>
          <div class="logo">彩 晤</div>
          <div class="logo-en">CAI WU · COLOR ENCOUNTER</div>
          <div class="slogan">看见颜色，也看见彼此<br>为色觉障碍者而生的色彩辅助同伴</div>
        </div>
      </section>`,

    guide: () => {
      const step = S.guideStep;
      const body = [
        `<h1>同一块颜色，<br>我们看到的并不一样</h1>
         <p class="lead">全球每 12 个人里，就有 1 个红绿色弱。他们不是「不认真」，是色彩这条路对他们是窄的。左右是同一张图——左边你看，右边是他看。</p>
         <div class="demo">
           <div class="half"><div class="art"></div><span class="tag">你看到的</span></div>
           <div class="half cvd"><div class="art"></div><span class="tag">红绿色弱看到</span></div>
         </div>
         <p class="lead sm">右边的红和绿，几乎塌成了同一种褐。所以「这番茄熟了吗」这种问题，对他来说真的很难。</p>`,
        `<h1>所以给它<br>留第二条通道</h1>
         <p class="lead">颜色不是唯一的语言。同一张图，加上纹理、文字、形状，色觉障碍者也能一次读对——这就是「双重编码」。</p>
         <div class="demo2">
           <div class="d2"><div class="swatch" style="background:#C4553A"></div><span>系列 A</span></div>
           <div class="d2"><div class="swatch" style="background:#C4553A" data-tex="s"></div><span>系列 A + 斜纹</span></div>
         </div>
         <p class="lead sm">这块颜色叫什么、是哪一个系列，不靠眼睛分辨色相，也能读出来。</p>`,
        `<h1>两套视角，<br>随时切换</h1>
         <p class="lead">给身边的人用「共感视角」：整屏变成色弱者看到的样子，他们才会真的理解。<br>给色障者用「辅助视角」：纹理、标签、高对比全开。</p>
         <div class="pick2">
           <button data-mode="empathy" class="pick ${S.mode === 'empathy' ? 'on' : ''}"><b>共感视角</b><i>让正常人看懂你的世界</i></button>
           <button data-mode="assist" class="pick ${S.mode === 'assist' ? 'on' : ''}"><b>辅助视角</b><i>色彩照旧，信息不丢</i></button>
         </div>`
      ][step];
      return `<section class="screen">
        <div class="bar40"><span class="step">0${step + 1} / 03</span><button class="pill" data-go="quiz">跳过</button></div>
        <div class="body guide">${body}</div>
        <div class="foot">
          <div class="dots">${[0, 1, 2].map(i => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>
          <button class="btn" data-next="guide">${step === 2 ? '开始色觉快测' : '下一步'}</button>
        </div>
      </section>`;
    },

    quiz: () => {
      const qs = [
        { q: '下面两块，哪一块更深？', a: ['左边', '右边'], colors: ['#C4553A', '#2F5D4E'] },
        { q: '这两块里，哪一块偏黄？', a: ['上面', '下面'], colors: ['#E69F00', '#8E6B2A'], rows: 1 },
        { q: '日常里最常让你为难的是？', a: ['认熟没熟', '挑衣服配色', '看图表', '都对'] }
      ];
      if (S.quizStep >= qs.length) {
        const r = ['轻度红绿偏差', '对黄蓝区分正常', '已生成你的初始档案'][0];
        return `<section class="screen">
          <div class="bar40"><span class="step">结果</span></div>
          <div class="body center">
            <div class="result-card">
              <div class="rc-tag">你的色觉档案</div>
              <div class="rc-big">红绿色弱 · 轻度</div>
              <p>对红与绿的区分偏弱，明度感知正常。建议开启「辅助视角」，数据图会自动叠加纹理与标签。</p>
              <div class="rc-row"><span>补偿强度</span><b>60%</b></div>
            </div>
            <button class="btn" data-go="auth">保存档案，进入彩晤</button>
          </div></section>`;
      }
      const q = qs[S.quizStep];
      return `<section class="screen">
        <div class="bar40"><span class="step">色觉快测 · ${S.quizStep + 1}/${qs.length}</span><span class="pill">1 / 5</span></div>
        <div class="body">
          <h1 class="h1">${q.q}</h1>
          <p class="lead sm">没有标准答案，凭直觉选就好。我们只看你与大部分人的差异。</p>
          ${q.rows ? `<div class="two-col"><div class="opt ${fill(q.colors[0])}">上面</div><div class="opt ${fill(q.colors[1])}">下面</div></div>`
            : `<div class="pair">${q.a.map((t, i) => `<button class="opt ${fill(q.colors[i])}" data-ans="${i}">${t}</button>`).join('')}</div>`}
          ${q.rows ? `<div class="pair">${q.a.map((t, i) => `<button class="opt2" data-ans="${i}">${t}</button>`).join('')}</div>` : ''}
        </div>
        <div class="foot"><div class="dots">${qs.map((_, i) => `<i class="${i <= S.quizStep ? 'on' : ''}"></i>`).join('')}</div><button class="btn" data-next="quiz">下一题</button></div>
      </section>`;
    },

    auth: () => `<section class="screen">
      ${status}
      <div class="bar40"><span class="tt">登录 / 注册</span><button class="pill" data-go="home">稍后</button></div>
      <div class="body">
        <h1 class="h1">欢迎回来</h1>
        <p class="lead sm">你的视觉档案只存在本机，不上传。</p>
        <label class="field"><span>手机号</span><input inputmode="numeric" placeholder="请输入手机号" value="138 0000 0000"></label>
        <label class="field"><span>验证码</span><input inputmode="numeric" placeholder="6 位数字"><button class="ghost-btn" data-toast="验证码已发送">获取</button></label>
        <button class="btn" data-go="home">进入彩晤</button>
        <p class="tiny center-t">未注册的手机号将自动创建账号</p>
      </div></section>`,

    home: () => `<section class="screen">
      ${status}
      ${brandBar()}
      <div class="body">
        <div class="hero">
          <h1>今天想看清什么？</h1>
          <p>扫一扫、贴一贴，把「说不清的颜色」变成说得清的话。</p>
          <div class="mascot-sm">${mascot(96, '#2A2E36', '#C08A22', 'focus')}</div>
        </div>
        <div class="grid">
          ${[['scan', '镜头识色', '对准实物，实时转译成生活化色名', icons.lens, '#F6EDDD', '#B9832B'],
            ['assist', '屏幕助手', '图表与界面的双重编码转译', icons.chart, '#E7F0EC', '#2F5D4E'],
            ['journal', '色彩手账', '把认得的颜色存成自己的色卡', icons.book, '#F1ECE3', '#4A463D'],
            ['badge', '勋章墙', '辨色练习与坚持记录', icons.star, '#F0E9F1', '#6B4A6E']]
            .map(([go, t, d, ic, bg, fg]) => `<div class="card" data-go="${go}">
              <div class="ic" style="background:${bg};color:${fg}">${ic}</div>
              <h3>${t}</h3><p>${d}</p></div>`).join('')}
        </div>
        <div class="card row" data-go="checkin">
          <div><h3>今日签到</h3><p>已连续 4 天 · 今天可点亮一枚纹理徽章</p></div>
          <span class="pill ${S.checked ? '' : 'dark'}">${S.checked ? '已签到' : '去签到'}</span>
        </div>
        <div class="card row" data-go="share">
          <div><h3>生成一张「求证卡」</h3><p>把颜色标上文字与指针，发给朋友确认</p></div>
          <span class="pill">试试</span>
        </div>
      </div>
      ${nav('home')}</section>`,

    scan: () => {
      if (S.scanErr) return `<section class="screen">
        ${status}
        ${top('镜头识色 · 没认出来', '<button class="pill" data-go="home">收起</button>')}
        <div class="body">
          <div class="card" style="border:1px solid #D9B8A8;background:#FBF1EC">
            <h3 style="color:#8A3B22">这块没能识别</h3>
            <p>可能太暗、太糊，或者有反光。<br>换个角度重拍，或手动选一个接近的色名。</p>
          </div>
          <div class="card">
            <h3>试试这样做</h3>
            <p>让取色圈落在纯色区域 · 避开阴影与高光 · 离近一点再拍</p>
          </div>
          <button class="btn" style="flex:none" data-pick="1">重新拍一张</button>
          <button class="btn ghost" style="flex:none;margin-top:10px" data-toast="手动选色名 · 演示版未开放">手动选色名</button>
          <p class="tiny center-t" style="margin-top:8px">错误码 · 取色区对比度不足</p>
        </div>
        ${nav('scan')}</section>`;
      if (S.loading) return `<section class="screen">
        ${status}
        ${top('镜头识色 · 正在识别', '<button class="pill" data-go="home">取消</button>')}
        <div class="body">
          <div class="cam">
            <span class="tip">正在读这块颜色…</span>
            <div class="ring"></div>
            <div class="cross"></div>
          </div>
          <div class="card"><h3>正在分辨色相与明度</h3><p>通常 1 秒内出结果 · 这张图不会上传</p></div>
          <div class="card"><h3>准备：生活化色名</h3><p>赭金 · 明亮 · 介于橙与黄之间</p></div>
          <div class="card"><h3>准备：搭配与建议</h3><p>窗边暖光下会再偏黄一档</p></div>
          <p class="tiny">已识别 0% · 请保持手机平稳</p>
          <p class="tiny center-t"><button class="pill" data-fail="1">模拟识别失败</button></p>
        </div>
        ${nav('scan')}</section>`;
      const c = S.picked || { n: '赭金 · 明亮', c1: '#B9832B', c2: '#E69F00', c3: '#8A5E12', d: '介于橙与黄之间，饱和度中等，比「正黄」更沉一点。窗边暖光下会再偏黄一档。' };
      return `<section class="screen">
        ${status}
        ${top('镜头识色 · 日常模式', '<button class="pill" data-go="home">收起</button>')}
        <div class="body">
          <div class="cam" data-pick="1">
            <span class="tip">轻触取色 · 当前光照：室内暖光</span>
            <div class="ring"></div>
            <div class="cross"></div>
          </div>
          <div class="swatches">
            <i style="background:${c.c3}"></i>
            <i style="background:${c.c1}" data-tex="s"></i>
            <i style="background:${c.c2}" data-tex="d"></i>
          </div>
          <div>
            <h2 class="h2">${c.n}</h2>
            <p class="lead sm">${c.d}</p>
          </div>
          <div class="chips">
            <button class="pill" data-toast="已朗读：${c.n}">语音播报</button>
            <button class="pill" data-toast="已复制色值 ${c.c1}">复制色值</button>
            <button class="pill" data-go="journal">存进手账</button>
          </div>
          <div class="card"><h3>场景模式</h3><p>生鲜熟度 · 穿搭搭配 · 导视信号</p></div>
        </div>
        ${nav('scan')}</section>`;
    },

    assist: () => {
      const data = [[42, 20, 33, 12], [55, 32, 18, 26], [30, 44, 25, 15], [62, 18, 28, 34], [38, 26, 40, 20], [48, 34, 22, 30], [35, 22, 30, 24]];
      return `<section class="screen">
        ${status}
        ${top('屏幕助手 · 图表转译', '<button class="pill" data-go="home">收起</button>')}
        <div class="body">
          <p class="lead sm">已识别：柱状图 · 4 个系列 · 7 组数据</p>
          <div class="chart">
            ${data.map(g => `<div class="grp">${g.map((v, k) => `<div class="bar" style="height:${v * 2.3}px;background:${SERIES[k]}" ${S.mode === 'assist' ? `data-tex="${k === 1 ? 's' : k === 3 ? 'd' : ''}"` : ''}></div>`).join('')}</div>`).join('')}
          </div>
          <div class="axis"></div>
          <div class="legend">${['工作进度', '学习时长', '休闲活动', '工作外'].map((t, i) => `<span><i style="background:${SERIES[i]}"></i>${t}</span>`).join('')}</div>
          <div class="card" style="padding:6px 16px">
            ${[['双重编码（纹理 + 标签）', S.mode === 'assist'], ['高对比度重映射', false], ['局部放大镜', false]].map(([t, on], i) => `
              <div class="row ${i ? 'divider' : ''}" style="padding:13px 0">
                <div class="ttl">${t}</div><button class="sw" data-sw ${on ? 'data-on="1"' : ''}><i></i></button></div>`).join('')}
          </div>
        </div>
        ${nav('assist')}</section>`;
    },

    journal: () => {
      if (!S.journal.length) return `<section class="screen">
        ${status}
        ${top('色彩手账', '<button class="pill" data-restorej="1">＋ 新取色</button>')}
        <div class="body center">
          <div style="width:132px;height:132px;margin:18px auto 0">${mascot(132, '#1B1E24', '#C08A22', 'wow')}</div>
          <h1 class="h1" style="text-align:center;margin-top:14px">还没有第一张色卡</h1>
          <p class="lead sm" style="text-align:center">拍到喜欢的颜色，点「存进手账」，<br>它就会留在这里。</p>
          <button class="btn" style="margin-top:18px;flex:none" data-restorej="1">去拍第一张</button>
          <p class="tiny center-t" style="margin-top:10px">已存 0 张 · 目标 20 张</p>
        </div>
      </section>`;
      return `<section class="screen">
      ${status}
      ${top('色彩手账', '<button class="pill" data-toast="已保存">保存</button>')}
      <div class="body">
        <p class="lead sm">你认得的颜色，一共 ${S.journal.length} 枚。点一枚看它在大图里的样子。</p>
        <div class="jgrid">
          ${S.journal.map((j, i) => `<button class="jcard" data-jcard="${i}">
            <i style="background:${j.c}" data-tex="${i % 2 ? 's' : 'd'}"></i>
            <b>${j.n}</b><span>${j.d}</span></button>`).join('')}
        </div>
        <p class="tiny center-t" style="margin-top:14px"><button class="pill" data-clearj="1">清空手账（演示空状态）</button></p>
      </div>
      ${nav('journal')}</section>`;
    },

    msg: () => `<section class="screen">
      ${status}
      ${top('消息', '<button class="pill" data-readall>全部已读</button>')}
      <div class="body">
        ${S.msgs.map((m, i) => `<div class="mmsg" data-msg="${i}">
          <div class="av" style="background:${m.av}"></div>
          <div class="mc"><div class="mh"><b>${m.t}</b><span>${m.d}</span></div><p>${m.x}</p></div>
          ${m.unread ? '<i class="dot"></i>' : ''}
        </div>`).join('')}
      </div>
      ${nav('msg')}</section>`,

    checkin: () => {
      const days = ['一', '二', '三', '四', '五', '六', '日'];
      return `<section class="screen">
        ${status}
        ${top('签到', '<button class="pill" data-go="home">返回</button>')}
        <div class="body">
          <h1 class="h1">连续 ${S.checked ? 5 : 4} 天</h1>
          <p class="lead sm">每天一笔，把「分辨」练成习惯。${S.checked ? '今天已签，纹理由此点亮。' : '今日签到可点亮第 5 格。'}</p>
          <div class="week">${days.map((d, i) => `<div class="day ${i < (S.checked ? 5 : 4) ? 'done' : ''}">${i < (S.checked ? 5 : 4) ? '✓' : d}</div>`).join('')}</div>
          <div class="card"><h3>今日可点亮</h3><p>第 5 个徽章「似色非色」 · 完成 1 次辨色练习即可点亮</p></div>
        </div>
        <div class="foot"><button class="btn" data-checkin ${S.checked ? 'disabled' : ''}>${S.checked ? '今天已签到' : '签到'}</button></div>
      </section>`;
    },

    badge: () => `<section class="screen">
      ${status}
      ${top('勋章墙', '<button class="pill" data-go="home">返回</button>')}
      <div class="body">
        <h1 class="h1">已点亮 ${Object.values(S.badges).filter(Boolean).length} / 5</h1>
        <div class="bg">
          ${[['第一眼', '完成首次识色'], ['纹理阅读者', '开启双重编码 7 天'], ['取色百次', '累计取色 100 次'], ['七日练习', '连续 7 天辨色练习'], ['求证达人', '累计发出 20 张求证卡']]
            .map(([n, d]) => { const got = S.badges[n]; return `<div class="bgcard ${got ? 'got' : ''}" data-badge="${n}">
              <div class="bmedal">${got ? '✓' : '锁'}</div><b>${n}</b><span>${d}</span><em>${got ? '已点亮' : '未点亮'}</em></div>`; }).join('')}
        </div>
      </div>
      ${nav('me')}</section>`,

    share: () => `<section class="screen">
      ${status}
      ${top('求证卡', '<button class="pill" data-go="home">关闭</button>')}
      <div class="body">
        <div class="scard" style="background:${S.picked ? S.picked.c1 : '#B9832B'}">
          <span class="pin" style="left:86px;top:74px">1</span>
          <span class="pin" style="left:206px;top:168px">2</span>
          <span class="pin" style="left:52px;top:206px">3</span>
        </div>
        <h2 class="h2">这件外套是什么颜色？</h2>
        <div class="sc-opts">
          <div>① 砖红 / 咖啡 / 深橙 / 枣红 —— 我看到偏砖红</div>
          <div>② 亮度接近，偏暗一点 —— 与 ① 差别很小</div>
          <div>③ 色相和明度都不同 —— 与 ①② 差异明显</div>
        </div>
        <p class="lead sm">把这张卡发给朋友，他勾一个答案，你的色觉档案就多一条证据。</p>
      </div>
      <div class="foot2">
        <button class="btn ghost" data-toast="描述已复制">复制描述</button>
        <button class="btn" data-toast="已分享给朋友">发送给朋友</button>
      </div></section>`,

    me: () => `<section class="screen">
      ${status}
      ${top('我的', '<button class="pill">切换账号</button>')}
      <div class="body">
        <div class="prof">
          <div class="av-lg">ZG</div>
          <div><div class="pn">张子坤</div><div class="pd">视觉档案：红绿色弱 · 补偿强度 60%</div></div>
        </div>
        <div class="k">两套视觉方案 · 随时切换</div>
        <div class="sets-list">
          <button class="setcard ${S.mode === 'empathy' ? 'on' : ''}" data-mode="empathy">
            <div class="mini" style="background:linear-gradient(140deg,#C4553A,#8E2317)"></div>
            <div class="setx"><h4>共感视角（给身边的人）</h4><p>整屏按红绿色弱模型重新算色，让正常人亲自看懂「他看到的世界」。</p></div>
          </button>
          <button class="setcard ${S.mode === 'assist' ? 'on' : ''}" data-mode="assist">
            <div class="mini" style="background:linear-gradient(140deg,#E69F00,#8A5E12)"></div>
            <div class="setx"><h4>辅助视角（给色觉障碍者）</h4><p>不靠颜色传信息：纹理、文字标签、高对比与语音同时上。</p></div>
          </button>
        </div>
        <div class="card" style="padding:4px 16px">
          ${[['双重编码默认开启', '所有界面自动附纹理与文字标签', S.mode === 'assist'],
            ['关键结果语音播报', '识别完成时朗读色名与建议', true],
            ['触觉反馈', '取色成功、对比完成时轻震', false]].map(([t, d, on], i) => `
            <div class="row ${i ? 'divider' : ''}" style="padding:13px 0">
              <div class="ttw"><div class="ttl">${t}</div><div class="tts">${d}</div></div>
              <button class="sw" data-sw ${on ? 'data-on="1"' : ''}><i></i></button></div>`).join('')}
        </div>
        <div class="card" style="padding:4px 16px">
          <div class="row" style="padding:13px 0"><div class="ttl">色觉类型</div><div class="segs sm">${['deutan', 'protan', 'tritan', 'achroma'].map(k => `<button data-sub="${k}" ${S.sub === k ? 'data-on="1"' : ''}>${{ deutan: '红绿', protan: '红弱', tritan: '蓝黄', achroma: '全色盲' }[k]}</button>`).join('')}</div></div>
        </div>
      </div>
      ${nav('me')}</section>`
  };

  /* ---------- 吉祥物「晤」----------
     三种表情：focus 专注 / wow 惊喜 / wink 眨眼。
     同一个 120 网格、同一套耳朵与轮廓，只有眼睛区不同，所以放大缩小都对得上。 */
  function mascot(size, tone, eye, expr) {
    const id = 'mg' + size + (expr || 'focus');
    const head = `
      <path d="M42 30l-9-13 17 6" fill="${tone}"/><path d="M78 30l9-13-17 6" fill="${tone}"/>
      <path d="M60 22c20 0 34 15 34 34 0 22-15 34-34 34S26 78 26 56c0-19 14-34 34-34z" fill="${tone}"/>`;
    if (expr === 'wink') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">${head}
        <path d="M40 56c4-6 12-6 16 0" stroke="#F6E3B8" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <circle cx="64" cy="58" r="21" fill="${eye}"/><circle cx="64" cy="58" r="9" fill="#14161A"/>
        <circle cx="68.5" cy="53" r="3.2" fill="#FFFDF7" opacity=".92"/>
        <path d="M52 84c5 4 11 4 16 0" stroke="#F6E3B8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/></svg>`;
    }
    if (expr === 'wow') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
        <defs><radialGradient id="${id}" cx=".38" cy=".34" r=".82"><stop offset="0" stop-color="#FFEECB"/><stop offset="1" stop-color="${eye}"/></radialGradient></defs>${head}
        <circle cx="60" cy="57" r="25" fill="url(#${id})"/><circle cx="60" cy="57" r="12.5" fill="#14161A"/>
        <circle cx="66" cy="50" r="4.2" fill="#FFFDF7" opacity=".95"/><circle cx="54" cy="63" r="2.2" fill="#FFFDF7" opacity=".6"/>
        <path d="M55 88c3.4 3 6.6 3 10 0" stroke="#14161A" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".7"/>
        <path d="M22 26l2.6 6.4L31 35l-6.4 2.6L22 44l-2.6-6.4L13 35l6.4-2.6z" fill="#E69F00" opacity=".95"/>
        <path d="M98 44l1.8 4.4 4.4 1.8-4.4 1.8L98 56.4l-1.8-4.4-4.4-1.8 4.4-1.8z" fill="#E69F00" opacity=".75"/></svg>`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
      <defs><radialGradient id="${id}" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#F6E3B8"/><stop offset="1" stop-color="${eye}"/></radialGradient></defs>${head}
      <circle cx="60" cy="58" r="21" fill="url(#${id})"/><circle cx="60" cy="58" r="9" fill="#14161A"/>
      <circle cx="64.5" cy="53" r="3.2" fill="#FFFDF7" opacity=".92"/></svg>`;
  }

  /* ---------- 渲染 ---------- */
  const root = document.getElementById('app');
  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    document.querySelector('.phone').appendChild(t);
    setTimeout(() => t.classList.add('in'), 10);
    setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 260); }, 1500);
  }
  function render() {
    root.innerHTML = V[S.screen] ? V[S.screen]() : V.home();
    document.body.dataset.mode = S.mode;
    document.body.dataset.sub = S.sub;
    document.documentElement.style.setProperty('--cvd', CVD[S.sub]);
    document.body.classList.toggle('enc', S.mode === 'assist');
    location.hash = S.screen;
  }
  function go(s) { S.screen = s; render(); }
  const handlers = {
    'go': (el) => go(el.dataset.go),
    'next': () => {
      if (S.screen === 'guide') { S.guideStep++; if (S.guideStep > 2) go('quiz'); else render(); }
      else if (S.screen === 'quiz') { S.quizStep++; render(); }
    },
    'mode': (el) => { S.mode = el.dataset.mode; render(); },
    'sub': (el) => { S.sub = el.dataset.sub; render(); },
    'ans': () => { S.quizStep++; render(); },
    'pick': () => {
      if (S.loading) return;
      const pool = [
        { n: '砖红 · 偏暖', c1: '#C4553A', c2: '#E0805E', c3: '#8E2F1B', d: '介于红与橙之间，饱和度中等，比「正红」更沉一点。' },
        { n: '苔绿 · 偏灰', c1: '#5C6B4A', c2: '#8AA070', c3: '#3B4530', d: '带灰调的绿，接近雨后石阶上的苔痕。' },
        { n: '赭金 · 明亮', c1: '#E69F00', c2: '#F5C64D', c3: '#8A5E12', d: '介于橙与黄之间，饱和度中等，比「正黄」更沉一点。' }
      ];
      S.scanErr = false; S.loading = true; render();
      setTimeout(() => {
        S.loading = false;
        S.picked = pool[Math.floor(Math.random() * pool.length)];
        render();
        // 取色成功的三段反馈：闪白 → 相机框脉冲 → 三个色块依次弹一下
        requestAnimationFrame(() => {
          const host = document.querySelector('.phone');
          if (host) {
            let f = host.querySelector('.flash');
            if (!f) { f = document.createElement('div'); f.className = 'flash'; host.appendChild(f); }
            f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
            setTimeout(() => f.classList.remove('on'), 720);
          }
          const cam = document.querySelector('.cam');
          if (cam) { cam.classList.remove('pulse'); void cam.offsetWidth; cam.classList.add('pulse'); setTimeout(() => cam.classList.remove('pulse'), 700); }
          document.querySelectorAll('.swatches i').forEach((n, i) => {
            setTimeout(() => { n.classList.add('pop'); setTimeout(() => n.classList.remove('pop'), 560); }, 90 + i * 80);
          });
        });
        toast('已取色 · ' + S.picked.n.replace(' · ', '·'));
      }, 900);
    },
    'fail': () => { S.loading = false; S.scanErr = true; render(); },
    'clearj': () => { S.journal = []; render(); },
    'restorej': () => { if (!S.journal.length) S.journal = JOURNAL0.slice(); go('scan'); },
    'toast': (el) => toast(el.dataset.toast),
    'sw': (el) => { el.toggleAttribute('data-on'); el.dataset.on = el.hasAttribute('data-on') ? '1' : '0'; },
    'checkin': () => { if (S.checked) return; S.checked = true; S.badges['第一眼'] = 1; render(); toast('签到成功 · 第 5 格点亮'); },
    'readall': () => { S.msgs.forEach(m => m.unread = 0); render(); },
    'msg': (el) => { S.msgs[+el.dataset.msg].unread = 0; render(); },
    'jcard': (el) => { const j = S.journal[+el.dataset.jcard]; S.picked = { n: j.n, c1: j.c, c2: j.c, c3: j.c, d: j.d }; go('scan'); },
    'badge': (el) => toast(S.badges[el.dataset.badge] ? '已点亮：' + el.dataset.badge : '还差一点 · 继续练习'),
    'auto': () => {}
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-go],[data-next],[data-mode],[data-sub],[data-ans],[data-pick],[data-toast],[data-sw],[data-checkin],[data-readall],[data-msg],[data-jcard],[data-badge],[data-fail],[data-clearj],[data-restorej]');
    if (!el) return;
    e.preventDefault();
    for (const k of Object.keys(handlers)) {
      if (el.dataset[k] === undefined) continue;
      try { handlers[k](el); } catch (err) { console.warn('[彩晤] 交互未处理：', k, err && err.message); }
      break;
    }
  });

  const params = new URLSearchParams(location.search);
  if (params.get('shot') === '1') document.body.classList.add('shot');
  if (params.get('gs')) S.guideStep = Math.max(0, Math.min(2, +params.get('gs') || 0));
  if (params.get('qs')) S.quizStep = Math.max(0, +params.get('qs') || 0);
  if (params.get('mode') === 'empathy' || params.get('mode') === 'assist') S.mode = params.get('mode');
  if (params.get('sub')) S.sub = params.get('sub');
  if (params.get('st') === 'loading') S.loading = true;
  if (params.get('st') === 'error') S.scanErr = true;
  if (params.get('empty') === '1') S.journal = [];
  const init = params.get('s') || (location.hash || '').replace('#', '');
  if (V[init]) S.screen = init;
  const autoStart = !params.get('s') && (!location.hash || location.hash === '#splash');
  render();
  if (autoStart) setTimeout(() => { if (S.screen === 'splash') go('guide'); }, 1500);
})();
