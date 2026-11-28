/* =========================================================
 * 小游戏模块：
 *   1. vending          —— 自动贩卖机挑饮品
 *   2. umbrella_hold    —— 夏夜一阵风，把伞倾向她
 *   3. fireworks_listen —— 烟花轰鸣间隙听清她的心里话
 * ========================================================= */
(function () {
  'use strict';

  var A = window.ASSETS;
  var FX = window.FX;

  /* ---------------- 1. 自动贩卖机 ---------------- */
  function vending(box, opts, done) {
    box.innerHTML =
      '<div class="vm-panel">' +
      '<div class="vm-bg" style="background-image:url(\'' + A.bg.vending + '\')"></div>' +
      '<div class="vm-head"><h3>自动贩卖机</h3><span>选一罐带给她</span></div>' +
      '<div class="vm-grid">' +
      '  <button class="vm-btn" data-pick="hottea">' +
      '    <img src="' + A.items.hottea + '" alt="">' +
      '    <div class="vm-info"><b>热醇奶蛙茶</b><i>刚加热好，握在手里暖呼呼的。</i><span class="vm-tag warm">热饮 · 暖手</span></div>' +
      '  </button>' +
      '  <button class="vm-btn sold" data-pick="sold">' +
      '    <img src="' + A.items.hottea + '" alt="" style="filter:grayscale(0.8) brightness(0.6)">' +
      '    <div class="vm-info"><b>热玉米浓汤</b><i>红灯暗着，今天刚好卖完了。</i><span class="vm-tag off">售罄</span></div>' +
      '  </button>' +
      '  <button class="vm-btn" data-pick="coldtea">' +
      '    <img src="' + A.items.coldtea + '" alt="">' +
      '    <div class="vm-info"><b>冰镇苏打汽水</b><i>冒着冷气，适合大夏天解暑。</i><span class="vm-tag cold">冷饮 · 冰镇</span></div>' +
      '  </button>' +
      '  <button class="vm-btn sold" data-pick="sold2">' +
      '    <img src="' + A.items.coldtea + '" alt="" style="filter:grayscale(0.75) brightness(0.7)">' +
      '    <div class="vm-info"><b>常温白开水</b><i>备货中……大概没人下雨天专门买这个。</i><span class="vm-tag off">暂缺</span></div>' +
      '  </button>' +
      '</div>' +
      '<div class="vm-foot"><button class="vm-cancel">先不买了</button></div>' +
      '</div>';

    box.querySelector('.vm-cancel').onclick = function () {
      FX.sfx('click');
      done(null);
    };
    [].forEach.call(box.querySelectorAll('.vm-btn'), function (b) {
      b.onclick = function () {
        var p = b.getAttribute('data-pick');
        if (p === 'sold' || p === 'sold2') {
          FX.sfx('fail');
          return;
        }
        FX.sfx('can');
        b.style.borderColor = '#ffd98e';
        setTimeout(function () { done(p); }, 340);
      };
    });
  }

  /* ---------------- 2. 共撑一把伞 ---------------- */
  function umbrellaHold(box, opts, done) {
    box.innerHTML =
      '<div class="umb-panel">' +
      '<canvas width="1320" height="780"></canvas>' +
      '<div class="umb-hud">' +
      '  <div class="umb-stat"><div>小粉的干爽度 <b id="u-dry">100%</b></div><div class="umb-bar"><i id="u-bar" style="width:100%"></i></div></div>' +
      '  <div class="umb-stat"><div>剩余阵雨 <b id="u-time">10.0s</b></div></div>' +
      '</div>' +
      '<div class="umb-tip">左右移动鼠标或手指，把雨伞倾到能护住她的位置</div>' +
      '</div>';

    var cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
    var dryEl = box.querySelector('#u-dry'), barEl = box.querySelector('#u-bar'), timeEl = box.querySelector('#u-time');
    var W = 1320, H = 780;

    var imgMe = new Image(); imgMe.src = A.chara.me_idle;
    var imgHer = new Image(); imgHer.src = A.chara.her_yukata;

    var umbX = 560, targetX = 560;
    var herX = 815, meX = 510;
    var dry = 100, wetMe = 0, timeLeft = 10.0;
    var rain = [];
    for (var i = 0; i < 160; i++) {
      rain.push({ x: Math.random() * W, y: Math.random() * H, l: 24 + Math.random() * 28, v: 980 + Math.random() * 450 });
    }

    function movePtr(clientX) {
      var r = cv.getBoundingClientRect();
      targetX = Math.max(260, Math.min(1060, (clientX - r.left) / r.width * W));
    }
    cv.addEventListener('pointermove', function (e) { movePtr(e.clientX); });
    cv.addEventListener('pointerdown', function (e) { movePtr(e.clientX); });

    var last = performance.now(), raf = 0, finished = false;
    function tick(now) {
      if (finished) return;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      timeLeft = Math.max(0, timeLeft - dt);

      // 阵风左右缓缓变化
      var t = 10.0 - timeLeft;
      var wind = Math.sin(t * 1.15) * 0.34 + Math.cos(t * 0.52) * 0.14;
      umbX += (targetX - umbX) * Math.min(1, dt * 14);

      // 计算雨水落到小粉头顶(y=380)时的有效遮蔽中心
      var shieldCenter = umbX + wind * 155;
      var herDist = Math.abs(shieldCenter - herX);
      var meDist = Math.abs(shieldCenter - meX);

      if (herDist < 128) dry = Math.min(100, dry + 5 * dt);
      else dry = Math.max(0, dry - (herDist - 120) * 0.16 * dt);

      if (meDist > 130) wetMe = Math.min(100, wetMe + 16 * dt);

      // 绘制背景
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0f162a'); g.addColorStop(1, '#1a2038');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      // 地面反光
      ctx.fillStyle = 'rgba(255, 200, 140, 0.08)';
      ctx.fillRect(0, 680, W, 100);

      // 两位奶蛙立绘
      if (imgMe.complete) ctx.drawImage(imgMe, meX - 180, 355, 360, 360);
      if (imgHer.complete) ctx.drawImage(imgHer, herX - 175, 365, 350, 350);

      // 透明雨伞（由奶蛙手向 umbX 倾斜）
      var tilt = Math.max(-0.26, Math.min(0.26, (umbX - meX) / 620));
      ctx.save();
      ctx.translate(umbX, 270);
      ctx.rotate(tilt);
      // 伞柄
      ctx.strokeStyle = 'rgba(225, 236, 250, 0.88)';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo((meX + 60 - umbX) * 0.65, 240); ctx.stroke();
      // 半透明伞面
      ctx.fillStyle = 'rgba(215, 238, 255, 0.34)';
      ctx.strokeStyle = 'rgba(240, 248, 255, 0.88)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-185, 42);
      ctx.quadraticCurveTo(0, -105, 185, 42);
      ctx.quadraticCurveTo(0, 22, -185, 42);
      ctx.fill(); ctx.stroke();
      ctx.restore();

      // 雨丝
      ctx.strokeStyle = 'rgba(205, 225, 255, 0.45)';
      ctx.lineWidth = 1.6;
      for (var i = 0; i < rain.length; i++) {
        var p = rain[i];
        p.y += p.v * dt;
        p.x += wind * p.v * 0.42 * dt;
        if (p.y > H) { p.y = -20; p.x = Math.random() * W; }
        if (p.x < -40) p.x += W + 40;
        if (p.x > W + 40) p.x -= W + 40;
        // 被伞面挡住就不往下画
        if (p.y > 265 && p.y < 710 && Math.abs(p.x - shieldCenter) < 155) continue;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - wind * p.l * 0.42, p.y - p.l);
        ctx.stroke();
      }

      // 小提示：保护她时你右肩会淋湿
      if (herDist < 120 && wetMe > 25) {
        ctx.fillStyle = 'rgba(255, 225, 180, 0.88)';
        ctx.font = '20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('伞偏向了她那侧，你的左肩渐渐湿透了……', W / 2, 118);
      }

      dryEl.textContent = Math.round(dry) + '%';
      barEl.style.width = Math.round(dry) + '%';
      timeEl.textContent = timeLeft.toFixed(1) + 's';

      if (timeLeft <= 0) {
        finished = true;
        cancelAnimationFrame(raf);
        FX.sfx(dry >= 70 ? 'win' : 'tap');
        done({ dry: Math.round(dry), tilted: wetMe > 20 });
        return;
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }

  /* ---------------- 3. 花火间隙倾听 ---------------- */
  function fireworksListen(box, opts, done) {
    var rounds = [
      '「……其实去年夏祭，我也自己来过这里一次。」',
      '「人好多，但我一直记得……某只黄蛙把热饮递过来的样子。」',
      '「下一次再下雨……你还会在这里等我吗？」'
    ];
    box.innerHTML =
      '<div class="fw-panel">' +
      '<div class="fw-round">第 <b id="fw-n">1</b> / 3 声</div>' +
      '<div class="fw-sub">趁烟花停歇的安静瞬间，轻点圆环听她说话</div>' +
      '<div class="fw-ring loud" id="fw-ring">烟花好吵…</div>' +
      '<div class="fw-line noisy" id="fw-line">' + rounds[0] + '</div>' +
      '</div>';

    var ring = box.querySelector('#fw-ring'), line = box.querySelector('#fw-line'), num = box.querySelector('#fw-n');
    var idx = 0, heard = 0, gagged = 0, state = 'loud', timer = null, alive = true;

    function runRound() {
      if (!alive) return;
      if (idx >= rounds.length) {
        FX.fireworks(false);
        done({ heard: heard, gagged: gagged });
        return;
      }
      num.textContent = idx + 1;
      line.textContent = rounds[idx];
      state = 'loud';
      ring.className = 'fw-ring loud';
      ring.textContent = '烟花轰鸣中…';
      line.classList.add('noisy');
      FX.firework({ size: 1.15 });
      setTimeout(function () { if (alive) FX.firework({ size: 0.95 }); }, 450);

      timer = setTimeout(function () {
        if (!alive) return;
        state = 'quiet';
        ring.className = 'fw-ring quiet';
        ring.textContent = '安静了・轻点倾听';
        line.classList.remove('noisy');
        FX.sfx('heartbeat');

        timer = setTimeout(function () {
          if (!alive) return;
          // 错过了这轮安静窗口
          idx++;
          runRound();
        }, 2500);
      }, 2100);
    }

    ring.onclick = function () {
      if (!alive) return;
      clearTimeout(timer);
      if (state === 'quiet') {
        heard++;
        FX.sfx('heart');
        idx++;
        runRound();
      } else {
        gagged++;
        FX.sfx('laugh');
        ring.textContent = '啊？你说啥？';
        setTimeout(function () {
          if (!alive) return;
          idx++;
          runRound();
        }, 700);
      }
    };

    FX.fireworks(true);
    runRound();
  }

  GAME.register({
    minis: {
      vending: vending,
      umbrella_hold: umbrellaHold,
      fireworks_listen: fireworksListen
    }
  });
})();
