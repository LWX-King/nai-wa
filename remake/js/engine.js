/* =========================================================
 * 雨停之前 · 奶蛙恋物语 —— 引擎
 * 舞台坐标固定 1920x1080，整体等比缩放。
 * 玩法核心（拣爱式）：说什么不重要，你做了什么才重要。
 * ========================================================= */
(function () {
  'use strict';

  var W = 1920, H = 1080;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };

  var A = window.ASSETS;
  var FX = window.FX;

  /* ---------------- 错误收集层 ---------------- */
  window.__ERR = [];
  function reportErr(msg) {
    window.__ERR.push(msg);
    var box = document.getElementById('err-box');
    if (box) {
      box.textContent = window.__ERR.slice(-3).join('\n');
      box.classList.add('on');
    }
  }
  window.addEventListener('error', function (e) {
    reportErr((e.message || 'Script error') + (e.filename ? ' (' + e.filename.split('/').pop() + ':' + e.lineno + ')' : ''));
  });
  window.addEventListener('unhandledrejection', function (e) {
    reportErr('异步错误：' + (e.reason && e.reason.message ? e.reason.message : e.reason));
  });

  /* ---------------- 状态 ---------------- */
  var S = {
    scene: null,
    scenePoses: {},
    flags: {},
    items: [],
    dumb: 0,
    dumbLog: [],
    heart: 0,
    heartLog: [],
    chapter: null,
    busy: false,
    lockUntil: 0
  };

  var SAVE_KEY = 'naiwa-rain-save-v1';
  var save = loadSave();
  function loadSave() {
    try {
      var d = JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
      return {
        endings: d.endings || {},
        unlocked: d.unlocked || { ch1: true },
        cg: d.cg || {}
      };
    } catch (e) {
      return { endings: {}, unlocked: { ch1: true }, cg: {} };
    }
  }
  function writeSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

  /* ---------------- DOM ---------------- */
  var stage, sceneLayer, bgImg, propLayer, charLayer, hotLayer, fxCanvas, fxFront,
    dlg, dlgName, dlgText, dlgNext, choiceBox, hud, bag, hintBox, toastBox, cgLayer,
    tip, curtain, chapterCard, overlay, cgModal;

  function build() {
    stage = $('#stage');
    stage.innerHTML = '';
    sceneLayer = el('div', 'scene');
    bgImg = el('div', 'bg');
    fxCanvas = el('canvas', 'fx fx-back'); fxCanvas.width = W; fxCanvas.height = H;
    propLayer = el('div', 'props');
    charLayer = el('div', 'chars');
    fxFront = el('canvas', 'fx fx-front'); fxFront.width = W; fxFront.height = H;
    hotLayer = el('div', 'hots');
    sceneLayer.append(bgImg, fxCanvas, propLayer, charLayer, fxFront, hotLayer);

    cgLayer = el('div', 'cg');
    tip = el('div', 'hot-tip');

    dlg = el('div', 'dlg hidden');
    dlgName = el('div', 'dlg-name');
    dlgText = el('div', 'dlg-text');
    dlgNext = el('div', 'dlg-next', '▸');
    dlg.append(dlgName, dlgText, dlgNext);

    choiceBox = el('div', 'choices hidden');

    hud = el('div', 'hud');
    hud.innerHTML =
      '<div class="hud-left">' +
      '<span class="hud-chapter"></span>' +
      '<span class="hud-scene"></span>' +
      '<span class="hud-time"></span>' +
      '</div>' +
      '<div class="hud-right">' +
      '<span class="hud-dumb" title="钝感值：没注意到的心意">钝感 <b>0</b></span>' +
      '<button class="hud-btn" data-act="hint">提示</button>' +
      '<button class="hud-btn" data-act="sound">' + (FX.isSoundOn() ? '声音 开' : '声音 关') + '</button>' +
      '<button class="hud-btn" data-act="menu">目录</button>' +
      '</div>';

    bag = el('div', 'bag empty');
    bag.innerHTML = '<div class="bag-title">随身</div><div class="bag-slots"></div>';

    hintBox = el('div', 'hint hidden');
    toastBox = el('div', 'toast');
    curtain = el('div', 'curtain');
    chapterCard = el('div', 'chapter-card hidden');
    overlay = el('div', 'overlay hidden');
    cgModal = el('div', 'cg-modal hidden');
    cgModal.innerHTML = '<div class="cg-modal-img"></div><div class="cg-modal-cap">点击任意处关闭</div>';

    stage.append(sceneLayer, cgLayer, tip, hud, bag, hintBox, dlg, choiceBox, toastBox, chapterCard, overlay, cgModal, curtain);

    FX.attach(fxCanvas, fxFront);

    hud.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      FX.sfx('click');
      var act = b.getAttribute('data-act');
      if (act === 'menu') openMenu();
      if (act === 'hint') showHint();
      if (act === 'sound') {
        var on = FX.toggleSound();
        b.textContent = on ? '声音 开' : '声音 关';
      }
    });

    cgModal.addEventListener('click', function () {
      FX.sfx('click');
      cgModal.classList.add('hidden');
    });

    dlg.addEventListener('click', function (e) { e.stopPropagation(); advance(); });
    cgLayer.addEventListener('click', function () { if (dlgActive) advance(); });
    document.addEventListener('keydown', function (e) {
      if ((e.key === ' ' || e.key === 'Enter') && dlgActive && !choiceActive) { e.preventDefault(); advance(); }
      if (e.key === 'd' || e.key === 'D') stage.classList.toggle('debug');
    });

    window.addEventListener('resize', fit);
    fit();
  }

  function fit() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var k = Math.min(vw / W, vh / H);
    stage.style.transform = 'translate(-50%,-50%) scale(' + k + ')';
    stage._k = k;
  }

  function toStage(cx, cy) {
    var r = stage.getBoundingClientRect();
    return { x: (cx - r.left) / r.width * W, y: (cy - r.top) / r.height * H };
  }

  /* ---------------- 角色 ---------------- */
  var CHAR_NAMES = { me: '奶蛙', her: '小粉', nar: '', sys: '' };
  function charImg(id, pose) {
    var key = id + '_' + pose;
    return A.chara[key] || A.chara[id + '_idle'];
  }

  var charEls = {};
  function renderChars(list) {
    charLayer.innerHTML = '';
    charEls = {};
    (list || []).forEach(function (c) {
      if (c.if && !c.if(S.flags)) return;
      var pose = S.scenePoses[c.id] || (typeof c.pose === 'function' ? c.pose(S.flags) : (c.pose || 'idle'));
      var wrap = el('div', 'chara');
      wrap.dataset.id = c.id;
      var sh = el('div', 'chara-shadow');
      var img = el('img');
      img.src = charImg(c.id, pose);
      img.draggable = false;
      wrap.append(sh, img);
      var h = c.h || 560;
      wrap.style.height = h + 'px';
      wrap.style.width = h + 'px';
      wrap.style.left = c.x + 'px';
      wrap.style.top = (c.y - h) + 'px';
      if (c.flip) wrap.classList.add('flip');
      if (c.cls) wrap.classList.add(c.cls);
      wrap._def = { id: c.id, x: c.x, y: c.y, h: h, pose: pose, flip: c.flip };
      charLayer.appendChild(wrap);
      charEls[c.id] = wrap;
    });
  }

  function face(id, pose) {
    S.scenePoses[id] = pose;
    var w = charEls[id];
    if (!w) return;
    var img = w.querySelector('img');
    var src = charImg(id, pose);
    if (img.getAttribute('src') === src) return;
    w.classList.remove('bounce'); void w.offsetWidth; w.classList.add('bounce');
    img.src = src;
    w._def.pose = pose;
  }

  /* ---------------- 道具图层 ---------------- */
  function renderProps(list) {
    propLayer.innerHTML = '';
    (list || []).forEach(function (p) {
      if (p.if && !p.if(S.flags)) return;
      var img = el('img', 'prop' + (p.cls ? ' ' + p.cls : ''));
      img.src = A.items[p.img] || p.img;
      img.draggable = false;
      img.style.left = p.x + 'px';
      img.style.top = p.y + 'px';
      img.style.width = p.w + 'px';
      if (p.rot) img.style.transform = 'rotate(' + p.rot + 'deg)';
      propLayer.appendChild(img);
    });
  }

  /* ---------------- 热点 ---------------- */
  function renderHots() {
    hotLayer.innerHTML = '';
    var sc = S.scene;
    (sc.hotspots || []).forEach(function (h) {
      if (h.if && !h.if(S.flags)) return;
      if (h.once && S.flags['_done_' + sc.id + '_' + h.id]) return;
      var d = el('div', 'hot');
      d.dataset.id = h.id;
      var r = hotRect(h);
      d.style.left = r.x + 'px'; d.style.top = r.y + 'px';
      d.style.width = r.w + 'px'; d.style.height = r.h + 'px';
      if (h.circle) d.classList.add('round');
      d._def = h;
      d.addEventListener('mouseenter', function () { showTip(h, r); FX.sfx('hover'); });
      d.addEventListener('mouseleave', hideTip);
      d.addEventListener('click', function (e) {
        e.stopPropagation();
        if (S.busy || Date.now() < S.lockUntil) return;
        clickHot(h, r);
      });
      hotLayer.appendChild(d);
    });
  }

  function hotRect(h) {
    if (h.circle) return { x: h.circle[0] - h.circle[2], y: h.circle[1] - h.circle[2], w: h.circle[2] * 2, h: h.circle[2] * 2 };
    if (h.rect) return { x: h.rect[0], y: h.rect[1], w: h.rect[2], h: h.rect[3] };
    if (h.char) {
      var c = charEls[h.char];
      if (c) {
        var def = c._def, hh = def.h || 560, ww = hh * 0.56;
        return { x: def.x - ww / 2, y: def.y - hh * 0.94, w: ww, h: hh * 0.90 };
      }
    }
    return { x: 0, y: 0, w: 0, h: 0 };
  }

  function showTip(h, r) {
    if (S.busy) return;
    tip.textContent = typeof h.label === 'function' ? h.label(S.flags) : (h.label || '');
    if (!tip.textContent) return;
    tip.style.left = Math.max(120, Math.min(W - 120, r.x + r.w / 2)) + 'px';
    tip.style.top = Math.max(105, r.y - 16) + 'px';
    tip.classList.add('on');
  }
  function hideTip() { tip.classList.remove('on'); }

  function clickHot(h, r) {
    hideTip();
    var sc = S.scene;
    FX.ripple(r.x + r.w / 2, r.y + r.h / 2);
    FX.sfx('tap');
    if (h.once) S.flags['_done_' + sc.id + '_' + h.id] = true;
    var res = typeof h.on === 'function' ? h.on(api, S.flags) : h.on;
    if (Array.isArray(res)) say(res);
    else if (!dlgActive) refresh();
  }

  function hitTest(x, y) {
    var hs = S.scene.hotspots || [];
    for (var i = hs.length - 1; i >= 0; i--) {
      var h = hs[i];
      if (h.if && !h.if(S.flags)) continue;
      if (h.once && S.flags['_done_' + S.scene.id + '_' + h.id]) continue;
      var r = hotRect(h);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
    }
    return null;
  }

  function useItemOn(itemId, h) {
    var handler = h && h.use && (h.use[itemId] || h.use['*']);
    if (!h) return false;
    if (!handler) {
      var it = ITEMS[itemId];
      var lbl = typeof h.label === 'function' ? h.label(S.flags) : (h.label || '这里');
      say([{ who: 'me', text: pick(['这个……好像用不上。', '（' + it.name + '跟' + lbl + '没什么关系。）', '不是这个。']) }]);
      return true;
    }
    FX.sfx('use');
    var res = typeof handler === 'function' ? handler(api, S.flags, itemId) : handler;
    if (Array.isArray(res)) say(res); else refresh();
    return true;
  }

  /* ---------------- 道具栏 ---------------- */
  var ITEMS = {};
  function renderBag() {
    var slots = bag.querySelector('.bag-slots');
    slots.innerHTML = '';
    bag.classList.toggle('empty', !S.items.length);
    S.items.forEach(function (id) {
      var it = ITEMS[id];
      var s = el('div', 'slot');
      s.title = it.name + '：' + (it.desc || '');
      var img = el('img'); img.src = A.items[it.icon || id]; img.draggable = false;
      var lab = el('span', 'slot-name', it.name);
      s.append(img, lab);
      s.addEventListener('pointerdown', function (e) { startDrag(e, id, img.src); });
      slots.appendChild(s);
    });
  }

  var drag = null;
  function startDrag(e, id, src) {
    if (S.busy) return;
    e.preventDefault();
    var ghost = el('img', 'drag-ghost');
    ghost.src = src;
    stage.appendChild(ghost);
    drag = { id: id, ghost: ghost, sx: e.clientX, sy: e.clientY, moved: false };
    moveGhost(e);
    window.addEventListener('pointermove', onDragMove);
    window.addEventListener('pointerup', onDragEnd, { once: true });
  }
  function moveGhost(e) {
    var p = toStage(e.clientX, e.clientY);
    drag.ghost.style.left = p.x + 'px';
    drag.ghost.style.top = p.y + 'px';
    var h = hitTest(p.x, p.y);
    [].forEach.call(hotLayer.children, function (d) { d.classList.toggle('drop', !!h && d._def === h); });
  }
  function onDragMove(e) {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6) drag.moved = true;
    moveGhost(e);
  }
  function onDragEnd(e) {
    window.removeEventListener('pointermove', onDragMove);
    if (!drag) return;
    var d = drag; drag = null;
    d.ghost.remove();
    [].forEach.call(hotLayer.children, function (x) { x.classList.remove('drop'); });
    var it = ITEMS[d.id];
    if (!d.moved) {
      toast('「' + it.name + '」' + (it.desc || '') + '  —— 拖到人或东西上使用');
      return;
    }
    var p = toStage(e.clientX, e.clientY);
    var h = hitTest(p.x, p.y);
    if (h) useItemOn(d.id, h);
  }

  /* ---------------- 对白 ---------------- */
  var queue = [], dlgActive = false, choiceActive = false, typing = null, curBeat = null;

  function say(beats) {
    if (!beats || !beats.length) { refresh(); return; }
    queue = beats.concat(queue);
    if (!dlgActive) next();
  }

  function next() {
    if (choiceActive) return;
    if (!queue.length) { endDialog(); return; }
    var b = queue.shift();
    if (typeof b === 'function') {
      var r = b(api, S.flags);
      if (Array.isArray(r)) queue = r.concat(queue);
      return next();
    }
    curBeat = b;
    dlgActive = true;
    S.busy = true;
    hideTip();

    if (b.face) for (var k in b.face) face(k, b.face[k]);
    if (b.cg !== undefined) showCG(b.cg);
    if (b.sfx) FX.sfx(b.sfx);

    if (b.choice) { showChoice(b); return; }

    if (b.text == null) { fire(b); return next(); }

    var who = b.who || 'nar';
    var name = b.name != null ? b.name : (CHAR_NAMES[who] != null ? CHAR_NAMES[who] : who);
    dlg.classList.remove('hidden');
    dlg.dataset.who = who;
    dlgName.textContent = name;
    dlgName.style.display = name ? '' : 'none';
    dlg.classList.toggle('nar', who === 'nar' || who === 'sys');
    for (var id in charEls) charEls[id].classList.toggle('dim', (who === 'me' || who === 'her') && id !== who && dlgActive);
    typeText(b.text);
    fire(b);
  }

  function fire(b) {
    if (b._fired) return;
    b._fired = true;
    if (b.then) {
      var r = b.then(api, S.flags);
      if (Array.isArray(r)) queue = r.concat(queue);
    }
  }

  function typeText(t) {
    clearInterval(typing);
    dlgText.innerHTML = '';
    dlgNext.classList.remove('on');
    var i = 0;
    var chars = Array.from(t);
    typing = setInterval(function () {
      i++;
      dlgText.textContent = chars.slice(0, i).join('');
      if (i % 2 === 0 && curBeat && curBeat.who !== 'nar') FX.sfx('type');
      if (i >= chars.length) { clearInterval(typing); typing = null; dlgNext.classList.add('on'); }
    }, 30);
  }

  function advance() {
    if (choiceActive) return;
    if (typing) {
      clearInterval(typing); typing = null;
      dlgText.textContent = curBeat.text;
      dlgNext.classList.add('on');
      return;
    }
    if (!dlgActive) return;
    FX.sfx('page');
    next();
  }

  function endDialog() {
    dlgActive = false;
    S.busy = false;
    S.lockUntil = Date.now() + 150;
    dlg.classList.add('hidden');
    for (var id in charEls) charEls[id].classList.remove('dim');
    if (pendingAfter) { var f = pendingAfter; pendingAfter = null; f(); return; }
    refresh();
  }
  var pendingAfter = null;

  function showChoice(b) {
    choiceActive = true;
    choiceBox.innerHTML = '';
    choiceBox.classList.remove('hidden');
    if (b.prompt) {
      dlg.classList.remove('hidden');
      dlgName.style.display = 'none';
      dlg.classList.add('nar');
      dlgText.textContent = b.prompt;
    }
    b.choice.forEach(function (c) {
      if (c.if && !c.if(S.flags)) return;
      var btn = el('button', 'choice', c.text);
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        FX.sfx('choose');
        choiceActive = false;
        choiceBox.classList.add('hidden');
        var r = typeof c.then === 'function' ? c.then(api, S.flags) : c.beats;
        if (Array.isArray(r)) queue = r.concat(queue);
        next();
      });
      choiceBox.appendChild(btn);
    });
  }

  /* ---------------- CG ---------------- */
  function showCG(id) {
    if (!id) { cgLayer.classList.remove('on'); return; }
    cgLayer.style.backgroundImage = 'url("' + A.cg[id] + '")';
    cgLayer.classList.add('on');
    save.cg[id] = true; writeSave();
  }

  /* ---------------- 提示 / toast ---------------- */
  var toastTimer;
  function toast(t, ms) {
    toastBox.textContent = t;
    toastBox.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastBox.classList.remove('on'); }, ms || 2800);
  }
  function showHint() {
    var sc = S.scene;
    if (!sc) return;
    var h = typeof sc.hint === 'function' ? sc.hint(S.flags) : sc.hint;
    hintBox.innerHTML = '<b>提示</b>' + (h || '四处看看吧。');
    hintBox.classList.remove('hidden');
    clearTimeout(hintBox._t);
    hintBox._t = setTimeout(function () { hintBox.classList.add('hidden'); }, 5400);
    stage.classList.add('reveal');
    setTimeout(function () { stage.classList.remove('reveal'); }, 1800);
  }

  /* ---------------- 场景 ---------------- */
  var SCENES = {}, CHAPTERS = [], ENDINGS = [], CG_META = [];

  function setTime(str) {
    var elTime = $('.hud-time', hud);
    if (!elTime) return;
    elTime.textContent = str || '';
    elTime.style.display = str ? '' : 'none';
  }

  function go(id, opts) {
    var sc = SCENES[id];
    if (!sc) throw new Error('没有这个场景：' + id);
    opts = opts || {};
    S.busy = true;
    if (!opts.instant) curtain.classList.add('on');
    var delay = opts.instant ? 0 : (opts.fast ? 240 : 620);
    setTimeout(function () {
      S.scene = sc;
      S.scenePoses = {};
      if (sc.chapter && sc.chapter !== S.chapter) S.chapter = sc.chapter;
      var ch = CHAPTERS.filter(function (c) { return c.id === S.chapter; })[0];
      $('.hud-chapter', hud).textContent = ch ? ch.title : '';
      $('.hud-scene', hud).textContent = sc.name || '';
      setTime(sc.time || '');
      bgImg.style.backgroundImage = 'url("' + A.bg[sc.bg] + '")';
      bgImg.className = 'bg' + (sc.bgClass ? ' ' + sc.bgClass : '');
      sceneLayer.className = 'scene' + (sc.tone ? ' ' + sc.tone : '');
      showCG(null);
      renderChars(sc.chars);
      renderProps(sc.props);
      FX.setWeather(sc.weather || null);
      FX.ambience(sc.ambience || null);
      FX.bgm(sc.bgm || null);
      renderHots();
      renderBag();
      $('.hud-dumb b', hud).textContent = S.dumb;
      setTimeout(function () {
        curtain.classList.remove('on');
        S.busy = false;
        if (sc.enter && !S.flags['_enter_' + sc.id]) {
          S.flags['_enter_' + sc.id] = true;
          var r = sc.enter(api, S.flags);
          if (Array.isArray(r)) say(r);
        } else if (sc.reenter) {
          var r2 = sc.reenter(api, S.flags);
          if (Array.isArray(r2)) say(r2);
        }
      }, opts.instant ? 0 : 80);
    }, delay);
  }

  function refresh() {
    if (!S.scene) return;
    renderChars(S.scene.chars);
    renderProps(S.scene.props);
    renderHots();
    renderBag();
    $('.hud-dumb b', hud).textContent = S.dumb;
    if (S.scene.check) {
      var r = S.scene.check(api, S.flags);
      if (Array.isArray(r) && r.length) say(r);
    }
  }

  function chapterIntro(chId, cb) {
    var ch = CHAPTERS.filter(function (c) { return c.id === chId; })[0];
    S.chapter = chId;
    save.unlocked[chId] = true; writeSave();
    chapterCard.innerHTML = '<div class="cc-no">' + ch.no + '</div><div class="cc-title">' + ch.title + '</div><div class="cc-sub">' + ch.sub + '</div>';
    chapterCard.classList.remove('hidden');
    chapterCard.classList.remove('out');
    FX.sfx('chapter');
    setTimeout(function () {
      chapterCard.classList.add('out');
      setTimeout(function () { chapterCard.classList.add('hidden'); cb && cb(); }, 850);
    }, 2400);
  }

  /* ---------------- 小游戏 ---------------- */
  var MINIS = {};
  function mini(name, opts, done) {
    S.busy = true;
    hideTip();
    var box = el('div', 'mini mini-' + name);
    stage.insertBefore(box, toastBox);
    MINIS[name](box, opts || {}, function (result) {
      box.classList.add('out');
      setTimeout(function () {
        box.remove();
        S.busy = false;
        var r = done && done(result);
        if (Array.isArray(r)) say(r); else refresh();
      }, 380);
    }, api);
  }

  /* ---------------- 结局 ---------------- */
  function finish(endId) {
    var e = ENDINGS.filter(function (x) { return x.id === endId; })[0];
    save.endings[endId] = true;
    if (e.cg) save.cg[e.cg] = true;
    writeSave();
    FX.setWeather(e.weather || null);
    FX.bgm(e.bgm || 'end');
    overlay.className = 'overlay ending';
    var dumbList = S.dumbLog.length ? S.dumbLog.map(function (t) { return '<li>' + t + '</li>'; }).join('') : '<li class="none">一次也没有。</li>';
    var heartList = S.heartLog.length ? S.heartLog.map(function (t) { return '<li>' + t + '</li>'; }).join('') : '<li class="none">……</li>';
    overlay.innerHTML =
      '<div class="end-bg" style="background-image:url(\'' + A.cg[e.cg] + '\')"></div>' +
      '<div class="end-card">' +
      '<div class="end-rank rank-' + e.rank + '">' + e.rank + '</div>' +
      '<div class="end-name">' + e.name + '</div>' +
      '<div class="end-desc">' + e.desc + '</div>' +
      '<div class="end-cols"><div><h4>你做到的（' + S.heartLog.length + '）</h4><ul>' + heartList + '</ul></div>' +
      '<div><h4>你没注意到的（钝感 ' + S.dumb + '）</h4><ul>' + dumbList + '</ul></div></div>' +
      '<div class="end-btns"><button data-a="menu">回到目录</button><button data-a="again">从第一章重来</button></div>' +
      '</div>';
    overlay.classList.remove('hidden');
    overlay.querySelector('[data-a=menu]').onclick = function () { FX.sfx('click'); openMenu(); };
    overlay.querySelector('[data-a=again]').onclick = function () { FX.sfx('click'); startChapter('ch1'); };
  }

  /* ---------------- 目录 / 开始 ---------------- */
  function openTitle() {
    FX.bgm('title');
    FX.setWeather('rain-soft');
    FX.ambience('rain');
    save.cg.title = true; writeSave();
    overlay.className = 'overlay title';
    overlay.innerHTML =
      '<div class="title-bg" style="background-image:url(\'' + A.cg.title + '\')"></div>' +
      '<div class="title-shade"></div>' +
      '<div class="title-box">' +
      '<div class="title-sub">奶蛙恋物语 · 互动叙事</div>' +
      '<h1 class="title-main">雨停之前</h1>' +
      '<div class="title-en">BEFORE THE RAIN STOPS</div>' +
      '<div class="title-btns">' +
      '<button class="primary" data-a="start">开始</button>' +
      '<button data-a="menu">章节与结局</button>' +
      '</div>' +
      '<div class="title-tip">说什么不重要，你做了什么，她都看在眼里。</div>' +
      '</div>';
    overlay.classList.remove('hidden');
    overlay.querySelector('[data-a=start]').onclick = function () { FX.unlock(); FX.sfx('choose'); startChapter('ch1'); };
    overlay.querySelector('[data-a=menu]').onclick = function () { FX.unlock(); FX.sfx('click'); openMenu(); };
  }

  function openMenu() {
    overlay.className = 'overlay menu';
    var chs = CHAPTERS.map(function (c) {
      var ok = save.unlocked[c.id];
      return '<div class="m-ch ' + (ok ? '' : 'locked') + '" data-ch="' + c.id + '">' +
        '<div class="m-thumb" style="background-image:url(\'' + A.bg[c.thumb] + '\')"></div>' +
        '<div class="m-no">' + c.no + '</div><div class="m-title">' + c.title + '</div><div class="m-sub">' + (ok ? c.sub : '未解锁') + '</div></div>';
    }).join('');
    var ends = ENDINGS.map(function (e) {
      var ok = save.endings[e.id];
      return '<div class="m-end ' + (ok ? 'got' : '') + '"><span class="rank rank-' + e.rank + '">' + (ok ? e.rank : '?') + '</span>' +
        '<b>' + (ok ? e.name : '？？？') + '</b><i>' + (ok ? e.desc : e.hint) + '</i></div>';
    }).join('');
    var cgKeys = CG_META.length ? CG_META : Object.keys(A.cg).map(function (k) { return { id: k, name: k }; });
    var unlockedCg = cgKeys.filter(function (c) { return save.cg[c.id]; }).length;
    var cgs = cgKeys.map(function (c) {
      var ok = !!save.cg[c.id];
      return '<div class="m-cg ' + (ok ? 'got' : 'locked') + '" ' + (ok ? 'data-cg="' + c.id + '"' : '') + '>' +
        (ok ? '<div class="m-cg-thumb" style="background-image:url(\'' + A.cg[c.id] + '\')"></div><span>' + c.name + '</span>' : '<div class="m-cg-lock">?</div><span>未收集</span>') +
        '</div>';
    }).join('');
    overlay.innerHTML =
      '<div class="menu-bg"></div>' +
      '<div class="menu-box">' +
      '<div class="menu-head"><h2>章节与记忆册</h2><div class="menu-head-btns"><button data-a="title">标题</button>' + (S.scene ? '<button data-a="close">继续</button>' : '') + '</div></div>' +
      '<div class="menu-chs">' + chs + '</div>' +
      '<h3>结局 ' + Object.keys(save.endings).length + ' / ' + ENDINGS.length + '</h3>' +
      '<div class="menu-ends">' + ends + '</div>' +
      '<h3>CG 画廊 ' + unlockedCg + ' / ' + cgKeys.length + '</h3>' +
      '<div class="menu-cgs">' + cgs + '</div>' +
      '</div>';
    overlay.classList.remove('hidden');
    [].forEach.call(overlay.querySelectorAll('.m-ch:not(.locked)'), function (d) {
      d.onclick = function () { FX.sfx('choose'); startChapter(d.dataset.ch); };
    });
    [].forEach.call(overlay.querySelectorAll('.m-cg.got'), function (d) {
      d.onclick = function () {
        FX.sfx('click');
        var id = d.dataset.cg;
        cgModal.querySelector('.cg-modal-img').style.backgroundImage = 'url("' + A.cg[id] + '")';
        cgModal.classList.remove('hidden');
      };
    });
    var t = overlay.querySelector('[data-a=title]'); t.onclick = function () { FX.sfx('click'); openTitle(); };
    var c = overlay.querySelector('[data-a=close]'); if (c) c.onclick = function () { FX.sfx('click'); overlay.classList.add('hidden'); };
  }

  function startChapter(chId) {
    var ch = CHAPTERS.filter(function (c) { return c.id === chId; })[0];
    overlay.classList.add('hidden');
    queue = []; dlgActive = false; choiceActive = false;
    dlg.classList.add('hidden'); choiceBox.classList.add('hidden');
    if (chId === 'ch1') { S.flags = {}; S.items = []; S.dumb = 0; S.dumbLog = []; S.heart = 0; S.heartLog = []; }
    else if (ch.setup) ch.setup(api, S);
    S.busy = true;
    curtain.classList.add('on');
    setTimeout(function () {
      chapterIntro(chId, function () { go(ch.start, { fast: true }); });
    }, 450);
  }

  /* ---------------- 对外 API ---------------- */
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  var api = {
    S: S,
    say: say,
    go: function (id) { pendingAfter = function () { go(id); }; if (!dlgActive) { var f = pendingAfter; pendingAfter = null; f(); } },
    face: face,
    cg: showCG,
    setBg: function (bgId, tone) {
      bgImg.style.backgroundImage = 'url("' + A.bg[bgId] + '")';
      if (tone !== undefined) sceneLayer.className = 'scene' + (tone ? ' ' + tone : '');
    },
    time: setTime,
    toast: toast,
    flag: function (k, v) { if (v === undefined) return S.flags[k]; S.flags[k] = v; },
    give: function (id) {
      if (S.items.indexOf(id) < 0) { S.items.push(id); renderBag(); FX.sfx('get'); toast('获得「' + ITEMS[id].name + '」—— 拖到人或东西上使用'); }
    },
    take: function (id) { var i = S.items.indexOf(id); if (i >= 0) { S.items.splice(i, 1); renderBag(); } },
    has: function (id) { return S.items.indexOf(id) >= 0; },
    dumb: function (why) {
      if (S.dumbLog.indexOf(why) >= 0) return;
      S.dumb++; S.dumbLog.push(why);
      $('.hud-dumb b', hud).textContent = S.dumb;
      var d = $('.hud-dumb', hud); d.classList.remove('pulse'); void d.offsetWidth; d.classList.add('pulse');
      FX.sfx('dumb');
    },
    heart: function (why) {
      if (S.heartLog.indexOf(why) >= 0) return;
      S.heart++; S.heartLog.push(why);
      FX.hearts();
      FX.sfx('heart');
    },
    mini: function (name, opts, done) {
      pendingAfter = function () { mini(name, opts, done); };
      if (!dlgActive) { var f = pendingAfter; pendingAfter = null; f(); }
    },
    after: function (fn) { pendingAfter = fn; if (!dlgActive) { pendingAfter = null; fn(); } },
    chapter: function (chId) {
      pendingAfter = function () {
        save.unlocked[chId] = true; writeSave();
        var ch = CHAPTERS.filter(function (c) { return c.id === chId; })[0];
        S.busy = true; curtain.classList.add('on');
        setTimeout(function () { chapterIntro(chId, function () { go(ch.start, { fast: true }); }); }, 650);
      };
      if (!dlgActive) { var f = pendingAfter; pendingAfter = null; f(); }
    },
    finish: function (id) {
      pendingAfter = function () { finish(id); };
      if (!dlgActive) { var f = pendingAfter; pendingAfter = null; f(); }
    },
    fx: function (name, a, b) { FX[name](a, b); },
    refresh: refresh,
    pick: pick
  };

  /* ---------------- 启动 ---------------- */
  window.GAME = {
    W: W, H: H, S: S, api: api,
    register: function (def) {
      (def.chapters || []).forEach(function (c) { CHAPTERS.push(c); });
      (def.endings || []).forEach(function (e) { ENDINGS.push(e); });
      (def.cgs || []).forEach(function (c) { CG_META.push(c); });
      for (var k in def.scenes || {}) { def.scenes[k].id = k; SCENES[k] = def.scenes[k]; }
      for (var i in def.items || {}) ITEMS[i] = def.items[i];
      for (var m in def.minis || {}) MINIS[m] = def.minis[m];
    },
    boot: function () {
      build();
      var q = location.search;
      var jump = /scene=([\w-]+)/.exec(q);
      if (jump && SCENES[jump[1]]) {
        FX.unlock();
        var sc = SCENES[jump[1]];
        overlay.classList.add('hidden');
        var ch = CHAPTERS.filter(function (c) { return c.id === sc.chapter; })[0];
        if (ch && ch.setup && ch.id !== 'ch1') ch.setup(api, S);
        S.chapter = sc.chapter;
        go(jump[1], { instant: true });
      } else if (/menu/.test(q)) {
        openMenu();
      } else {
        openTitle();
      }
    },
    dev: { go: go, startChapter: startChapter, finish: finish, scenes: SCENES, save: save }
  };
})();
