/* 页面交互：1.导航与选项卡  2.焦点图轮播  3.嘉宾观点  4.影像纪实  5.合作成果
             6.媒体聚焦  7.滚动浮现  8.占位链接处理 */

/* ---------- 1. 导航高亮、选项卡、返回顶部 ---------- */
(function () {
  var nav = document.querySelector('.nav .wrap');
  var links = [].slice.call(nav.querySelectorAll('a'));
  var tabs = [].slice.call(document.querySelectorAll('.tabs button'));
  var info = document.getElementById('info');
  var toTop = document.querySelector('.to-top');
  var activeTab = 'jianjie';  // 当前选项
  var current = null;         // 当前高亮的导航
  var clicked = false;        // 点击导航后，滚动途中保持点击项高亮

  function highlight(id) {
    if (id === current) return;
    current = id;
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('active', on);
      // 手机上让当前项滑到导航中间
      if (on) nav.scrollLeft += a.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - a.offsetWidth) / 2;
    });
  }

  function openTab(id) {
    activeTab = id;
    tabs.forEach(function (button) {
      var on = button.getAttribute('data-tab') === id;
      button.classList.toggle('active', on);
      button.setAttribute('aria-selected', on);
      document.getElementById(button.getAttribute('data-tab')).classList.toggle('active', on);
    });
  }

  function isTab(id) {
    return tabs.some(function (button) { return button.getAttribute('data-tab') === id; });
  }

  // 根据滚动位置判断当前栏目
  function onScroll() {
    toTop.classList.toggle('show', window.pageYOffset > 500);
    if (clicked) return;
    var id = 'top';
    links.forEach(function (a) {
      var name = a.getAttribute('href').slice(1);
      var section = isTab(name) ? info : document.getElementById(name);
      if (name !== 'top' && section.getBoundingClientRect().top <= 160) id = isTab(name) ? activeTab : name;
    });
    // 滚到页面底部时，高亮最后一个栏目
    if (window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 2) {
      id = links[links.length - 1].getAttribute('href').slice(1);
    }
    highlight(id);
  }

  // 点击选项卡
  tabs.forEach(function (button) {
    button.addEventListener('click', function () {
      openTab(button.getAttribute('data-tab'));
      highlight(activeTab);
    });
  });

  // 点击导航
  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      clicked = true;
      if (isTab(id)) {  // 选项类导航：切换选项，并滚动到选项卡区块
        e.preventDefault();
        openTab(id);
        info.scrollIntoView();
      }
      highlight(id);
    });
  });

  // 网址带 #richeng 等时，打开对应选项
  var start = location.hash.slice(1);
  if (isTab(start)) {
    openTab(start);
    // 等浏览器自带的锚点定位完成后，再对齐到选项卡区块
    window.addEventListener('load', function () {
      setTimeout(function () { info.scrollIntoView(); }, 100);
    });
  }

  // 用户自己滚动时，恢复按位置高亮
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (type) {
    window.addEventListener(type, function () { clicked = false; }, { passive: true });
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------- 2. 焦点图轮播 ---------- */
(function () {
  var slider = document.querySelector('.slider');
  var slides = slider.querySelectorAll('.slide');
  var dotBox = slider.querySelector('.dots');
  var index = 0;
  var paused = false;  // 鼠标停留时暂停
  var timer;

  function show(n) {
    slides[index].classList.remove('active');
    dotBox.children[index].classList.remove('active');
    index = (n + slides.length) % slides.length;  // 第一张往左 = 最后一张
    slides[index].classList.add('active');
    dotBox.children[index].classList.add('active');
  }

  // 重新计时：手动切换后，停满 4 秒才自动切换
  function restart() {
    clearInterval(timer);
    timer = setInterval(function () { if (!paused) show(index + 1); }, 4000);  // 4 秒切换
  }

  // 按图片数量生成切换按钮
  [].forEach.call(slides, function (_, i) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', '第' + (i + 1) + '张');
    dot.onclick = function () { show(i); restart(); };
    dotBox.appendChild(dot);
  });
  show(0);

  // 左右箭头
  slider.querySelector('.arrow.prev').onclick = function () { show(index - 1); restart(); };
  slider.querySelector('.arrow.next').onclick = function () { show(index + 1); restart(); };

  slider.onmouseenter = function () { paused = true; };
  slider.onmouseleave = function () { paused = false; };
  restart();
})();

/* ---------- 3. 嘉宾观点：发言效果（打字机 + 声波） ---------- */
(function () {
  var box = document.querySelector('.views');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  [].forEach.call(box.querySelectorAll('.view'), function (card) {
    var quote = card.querySelector('blockquote');
    var text = quote.textContent.trim();
    var timer;

    // 声波条由脚本生成，新增嘉宾时无需手写
    var wave = document.createElement('span');
    wave.className = 'wave';
    wave.setAttribute('aria-hidden', 'true');
    wave.innerHTML = new Array(8).join('<i></i>');
    card.appendChild(wave);

    function speak() {
      if (card.classList.contains('speaking')) return;
      card.classList.add('speaking');
      box.classList.add('has-speaker');
      if (reduce) return;
      var typed = document.createElement('span');
      var rest = document.createElement('span');
      var n = 0;
      var step = Math.max(1, Math.ceil(text.length / 60));  // 长观点自动加快
      rest.className = 'rest';
      rest.textContent = text;
      quote.textContent = '';
      quote.appendChild(typed);
      quote.appendChild(rest);
      timer = setInterval(function () {
        n += step;
        typed.textContent = text.slice(0, n);
        rest.textContent = text.slice(n);
        if (n >= text.length) clearInterval(timer);
      }, 60);
    }

    function stop() {
      clearInterval(timer);
      quote.textContent = text;
      card.classList.remove('speaking');
      if (!box.querySelector('.speaking')) box.classList.remove('has-speaker');
    }

    card.addEventListener('mouseenter', speak);
    card.addEventListener('mouseleave', stop);
    card.addEventListener('focus', speak);
    card.addEventListener('blur', stop);
  });
})();

/* ---------- 4. 影像纪实：弧形轮播 ---------- */
(function () {
  var flow = document.querySelector('.flow');
  var stage = flow.querySelector('.flow-stage');
  var items = [].slice.call(flow.querySelectorAll('.flow-item'));
  var dotBox = flow.querySelector('.dots');
  var total = items.length;
  var index = 0;
  var paused = false;
  var timer, startX = null;

  // 第 i 张相对主图的位置：0 为主图，负数在左，正数在右
  function offset(i) {
    var d = (i - index + total) % total;
    if (d > total / 2) d -= total;
    return Math.max(-3, Math.min(3, d));
  }

  function show(n) {
    index = (n + total) % total;
    items.forEach(function (item, i) {
      var old = item.getAttribute('data-pos');
      var pos = offset(i);
      // 从一端绕到另一端的图片：直接就位再淡入，避免从主图背后横穿
      var wrap = old !== null && Math.abs(pos - old) > 2;
      if (wrap) { item.style.transition = 'none'; item.style.opacity = '0'; }
      item.setAttribute('data-pos', pos);
      item.setAttribute('tabindex', pos === 0 ? '0' : '-1');
      if (wrap) { void item.offsetWidth; item.style.transition = ''; item.style.opacity = ''; }
      dotBox.children[i].classList.toggle('active', pos === 0);
    });
  }

  function restart() {
    clearInterval(timer);
    timer = setInterval(function () { if (!paused) show(index + 1); }, 5000);  // 5 秒翻一页
  }

  function go(n) { show(n); restart(); }

  items.forEach(function (item, i) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', '第' + (i + 1) + '张');
    dot.onclick = function () { go(i); };
    dotBox.appendChild(dot);
    // 点两侧图片：翻到中间；点主图：打开链接
    item.addEventListener('click', function (e) {
      if (i !== index) { e.preventDefault(); go(i); }
    });
  });

  flow.querySelector('.arrow.prev').onclick = function () { go(index - 1); };
  flow.querySelector('.arrow.next').onclick = function () { go(index + 1); };
  flow.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
  });
  // 手机左右滑动
  stage.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
  });

  flow.onmouseenter = function () { paused = true; };
  flow.onmouseleave = function () { paused = false; };
  show(0);
  restart();
})();


/* ---------- 6. 媒体聚焦：悬停的图片放大到六宫格正中 ---------- */
(function () {
  var lens = document.querySelector('.lens');
  var cells = [].slice.call(lens.querySelectorAll('.lens-cell'));
  var active = null;
  var touched = false;     // 本次点击是否来自触屏
  var wasActive = false;   // 手指按下时该图是否已经放大

  function focusCell(cell) {
    if (cell === active) return;
    if (active) {
      active.classList.remove('active');
      active.firstElementChild.style.transform = '';
    }
    active = cell;
    lens.classList.toggle('zooming', !!cell);
    if (!cell) return;
    // 放大倍数：电脑 1.5 倍，手机最多接近屏幕宽度
    var scale = Math.min(window.innerWidth > 800 ? 1.5 : 1.75, lens.clientWidth * 0.94 / cell.offsetWidth);
    var dx = lens.clientWidth / 2 - (cell.offsetLeft + cell.offsetWidth / 2);
    var dy = lens.clientHeight / 2 - (cell.offsetTop + cell.offsetHeight / 2);
    lens.style.setProperty('--s', scale);
    cell.classList.add('active');
    cell.firstElementChild.style.transform = 'translate(' + dx + 'px, ' + dy + 'px) scale(' + scale + ')';
  }

  cells.forEach(function (cell) {
    // 放大后的图片仍属于原链接，所以鼠标停在大图上会保持不变，点击进入对应报道
    cell.addEventListener('pointerover', function (e) { if (e.pointerType === 'mouse') focusCell(cell); });
    cell.addEventListener('focus', function () { focusCell(cell); });
    cell.addEventListener('touchstart', function () { touched = true; wasActive = cell === active; }, { passive: true });
    // 触屏：第一次点按放大，再点一次打开链接
    cell.addEventListener('click', function (e) {
      if (touched && !wasActive) { e.preventDefault(); focusCell(cell); }
      touched = false;
    });
  });
  lens.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') focusCell(null); });
  lens.addEventListener('focusout', function (e) { if (!lens.contains(e.relatedTarget)) focusCell(null); });
  document.addEventListener('touchstart', function (e) { if (!lens.contains(e.target)) focusCell(null); }, { passive: true });
  window.addEventListener('resize', function () { focusCell(null); });
})();


/* ---------- 查看更多：权威发布、合作成果 ---------- */
(function () {
  [
    { box: '.release', first: 4, rows: 2 },  // 权威发布：先显示 4 张，每次加载 2 行
    { box: '.results', first: 4, rows: 1 }   // 合作成果：先显示 4 张，每次加载 1 行
  ].forEach(function (set) {
    var box = document.querySelector(set.box);
    var cards = [].slice.call(box.children);

    // 所有卡片都参与滚动浮现（HTML 里漏写 data-reveal 也会自动补上）
    cards.forEach(function (card) { card.setAttribute('data-reveal', ''); });
    if (cards.length <= set.first) return;   // 没有更多内容，不生成按钮

    var shown = set.first;
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'more-btn';
    button.textContent = '查看更多';
    button.setAttribute('data-reveal', '');  // 按钮同样滚动浮现
    box.parentNode.insertBefore(button, box.nextSibling);

    // 当前屏幕下每行几张（电脑 4、平板 2、手机 1）
    function columns() { return window.getComputedStyle(box).gridTemplateColumns.split(' ').length; }
    // 应显示的张数（凑满整行）
    function count() { var n = columns(); return Math.ceil(shown / n) * n; }
    function render() {
      var total = count();
      cards.forEach(function (card, i) { card.classList.toggle('is-hidden', i >= total); });
      button.classList.toggle('is-hidden', total >= cards.length);  // 全部加载完，按钮消失
    }

    // 新加载的卡片出现在屏幕内时立即浮现，屏幕外的等滚动到时再浮现
    button.addEventListener('click', function () {
      shown = count() + set.rows * columns();
      render();
    });
    window.addEventListener('resize', render);
    render();
  });
})();


/* ---------- 7. 滚动浮现：带 data-reveal 的内容依次出现，只播放一次 ---------- */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.IntersectionObserver || !Element.prototype.animate) return;

  var waiting = [].slice.call(document.querySelectorAll('[data-reveal]'));
  var observer = new IntersectionObserver(function (entries) {
    var batch = entries.filter(function (en) { return en.isIntersecting && waiting.indexOf(en.target) > -1; })
      .map(function (en) { return en.target; });
    // 同时进入屏幕的内容，按页面顺序错开出现
    batch.sort(function (a, b) { return waiting.indexOf(a) - waiting.indexOf(b); });
    batch.forEach(function (el, i) { show(el, i * 110); });
  }, { rootMargin: '0px 0px -8% 0px' });

  // delay 省略时直接显示，不播放动画
  function show(el, delay) {
    if (el.classList.contains('is-hidden')) return;  // 还没加载出来的内容，不算看过
    var i = waiting.indexOf(el);
    if (i < 0) return;
    waiting.splice(i, 1);
    observer.unobserve(el);
    el.classList.remove('reveal-wait');
    if (delay === undefined) return;
    var from = el.getAttribute('data-reveal') === 'flip'
      ? 'perspective(900px) translateY(40px) rotateY(-75deg)'
      : 'translateY(40px)';
    el.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }],
      { duration: 750, delay: delay, easing: 'cubic-bezier(.2, .7, .2, 1)', fill: 'backwards' });
  }

  // 页内跳转：目标位置及其以上的内容直接显示（视为已经看过）
  function skipTo(hash) {
    var target = hash.length > 1 && document.getElementById(hash.slice(1));
    if (!target) return;
    var limit = target.getBoundingClientRect().top + window.innerHeight;
    waiting.slice().forEach(function (el) {
      if (el.getBoundingClientRect().top < limit) show(el);
    });
  }

  function start() { waiting.forEach(function (el) { observer.observe(el); }); }

  waiting.forEach(function (el) { el.classList.add('reveal-wait'); });

  // 用捕获阶段，保证在页面开始滚动之前处理
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (a) skipTo(a.getAttribute('href'));
  }, true);
  window.addEventListener('hashchange', function () { skipTo(location.hash); });
  // 快速拖动滚动条时被一掠而过的内容，也算看过
  window.addEventListener('scroll', function () {
    waiting.slice().forEach(function (el) {
      if (el.getBoundingClientRect().bottom <= 0) show(el);
    });
  }, { passive: true });

  if (location.hash.length > 1) {
    // 网址自带锚点：等图片加载、定位完成后再处理
    window.addEventListener('load', function () {
      setTimeout(function () { skipTo(location.hash); start(); }, 150);
    });
  } else {
    start();
  }
})();

/* ---------- 8. 占位链接：href="#" 时点击不跳转（换成真实链接后自动生效） ---------- */
document.addEventListener('click', function (e) {
  var a = e.target.closest ? e.target.closest('a[href="#"]') : null;
  if (a) e.preventDefault();
});

/* ---------- 导航透明度：停在页面顶部时纯色，离开顶部后一直半透明 ---------- */
(function () {
  var nav = document.querySelector('.nav');
  function update() { nav.classList.toggle('scrolling', nav.getBoundingClientRect().top <= 0); }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();