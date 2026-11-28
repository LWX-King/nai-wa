/* =========================================================
 * FX：天气粒子 / 烟花 / 心形 / 点击涟漪 + 程序合成的声音
 *   - 全部在本地生成，不依赖任何音频文件
 *   - BGM 是实时演奏的「钢琴 + 八音盒」，按场景换调性与速度
 * ========================================================= */
(function () {
  'use strict';
  var W = 1920, H = 1080;
  var back, front, bctx, fctx;
  var weather = null, parts = [], fparts = [], fireworksOn = false;
  var last = 0;

  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------------- 粒子 ---------------- */
  function spawnWeather(n) {
    for (var i = 0; i < n; i++) {
      if (weather === 'rain' || weather === 'rain-soft') {
        parts.push({ t: 'rain', x: rnd(-200, W + 200), y: rnd(-H, H), v: rnd(1500, 2200) * (weather === 'rain' ? 1 : 0.8), l: rnd(26, 60), a: rnd(0.15, 0.45), z: Math.random() });
      } else if (weather === 'snow') {
        parts.push({ t: 'snow', x: rnd(0, W), y: rnd(-H, H), v: rnd(40, 110), r: rnd(1.5, 5), a: rnd(0.4, 0.95), p: rnd(0, 6.28), s: rnd(0.4, 1.4) });
      } else if (weather === 'fireflies') {
        parts.push({ t: 'fly', x: rnd(0, W), y: rnd(H * 0.5, H), vx: rnd(-20, 20), vy: rnd(-15, 15), p: rnd(0, 6.28), r: rnd(2, 4) });
      } else if (weather === 'dust') {
        parts.push({ t: 'dust', x: rnd(0, W), y: rnd(0, H), vx: rnd(-6, 6), vy: rnd(-8, 4), p: rnd(0, 6.28), r: rnd(1, 3) });
      } else if (weather === 'lanterns') {
        parts.push({ t: 'bokeh', x: rnd(0, W), y: rnd(0, H * 0.7), vx: rnd(-5, 5), vy: rnd(-10, -2), p: rnd(0, 6.28), r: rnd(8, 26), h: rnd(10, 40) });
      } else if (weather === 'sunbeams') {
        parts.push({ t: 'sun', x: rnd(0, W), y: rnd(0, H), vx: rnd(-8, 12), vy: rnd(-12, 4), p: rnd(0, 6.28), r: rnd(2.2, 6.5) });
      }
    }
  }
  var WEATHER_N = { rain: 420, 'rain-soft': 220, snow: 260, fireflies: 34, dust: 70, lanterns: 40, sunbeams: 65 };

  function setWeather(w) {
    weather = w;
    parts = [];
    if (w) spawnWeather(WEATHER_N[w] || 0);
  }

  function step(dt) {
    bctx.clearRect(0, 0, W, H);
    fctx.clearRect(0, 0, W, H);
    var i, p;
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      var ctx = (p.z !== undefined && p.z > 0.6) || p.t === 'snow' && p.r > 3.8 ? fctx : bctx;
      if (p.t === 'rain') {
        p.y += p.v * dt; p.x -= p.v * 0.18 * dt;
        if (p.y > H + 60) {
          if (Math.random() < 0.5) splash(p.x, rnd(H * 0.72, H));
          p.y = rnd(-200, -20); p.x = rnd(-100, W + 300);
        }
        ctx.strokeStyle = 'rgba(210,225,255,' + p.a + ')';
        ctx.lineWidth = p.z > 0.6 ? 2 : 1.2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.l * 0.18, p.y - p.l); ctx.stroke();
      } else if (p.t === 'snow') {
        p.p += dt * p.s; p.y += p.v * dt; p.x += Math.sin(p.p) * 30 * dt + 12 * dt;
        if (p.y > H + 10) { p.y = -10; p.x = rnd(0, W); }
        ctx.fillStyle = 'rgba(255,255,255,' + p.a + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
      } else if (p.t === 'fly' || p.t === 'dust' || p.t === 'bokeh' || p.t === 'sun') {
        p.p += dt; p.x += p.vx * dt + Math.sin(p.p * 0.7) * 10 * dt; p.y += p.vy * dt + Math.cos(p.p * 0.5) * 8 * dt;
        if (p.x < -40) p.x = W + 40; if (p.x > W + 40) p.x = -40;
        if (p.y < -40) p.y = H; if (p.y > H + 40) p.y = 0;
        var a = (Math.sin(p.p * 2) + 1) / 2;
        var g;
        if (p.t === 'fly') {
          g = bctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
          g.addColorStop(0, 'rgba(255,250,170,' + (0.9 * a) + ')'); g.addColorStop(1, 'rgba(200,255,120,0)');
          fctx.fillStyle = g; fctx.beginPath(); fctx.arc(p.x, p.y, p.r * 6, 0, 6.28); fctx.fill();
        } else if (p.t === 'sun') {
          g = fctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.5);
          g.addColorStop(0, 'rgba(255,248,205,' + (0.62 * a + 0.12) + ')'); g.addColorStop(1, 'rgba(255,220,150,0)');
          fctx.fillStyle = g; fctx.beginPath(); fctx.arc(p.x, p.y, p.r * 3.5, 0, 6.28); fctx.fill();
        } else if (p.t === 'dust') {
          bctx.fillStyle = 'rgba(255,240,200,' + (0.2 + 0.5 * a) + ')';
          bctx.beginPath(); bctx.arc(p.x, p.y, p.r, 0, 6.28); bctx.fill();
        } else {
          g = bctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          g.addColorStop(0, 'hsla(' + p.h + ',100%,70%,' + (0.18 + 0.15 * a) + ')'); g.addColorStop(1, 'hsla(' + p.h + ',100%,60%,0)');
          bctx.fillStyle = g; bctx.beginPath(); bctx.arc(p.x, p.y, p.r, 0, 6.28); bctx.fill();
        }
      }
    }
    // 前景瞬态粒子（涟漪 / 水花 / 心 / 烟花）
    for (i = fparts.length - 1; i >= 0; i--) {
      p = fparts[i];
      p.life -= dt;
      if (p.life <= 0) { fparts.splice(i, 1); continue; }
      var k = p.life / p.max;
      if (p.t === 'ring') {
        fctx.strokeStyle = 'rgba(255,240,220,' + (k * 0.8) + ')';
        fctx.lineWidth = 3 * k + 1;
        fctx.beginPath(); fctx.arc(p.x, p.y, p.r + (1 - k) * 60, 0, 6.28); fctx.stroke();
      } else if (p.t === 'splash') {
        fctx.strokeStyle = 'rgba(220,235,255,' + (k * 0.5) + ')';
        fctx.lineWidth = 1;
        fctx.beginPath(); fctx.ellipse(p.x, p.y, (1 - k) * 16 + 2, (1 - k) * 4 + 1, 0, 0, 6.28); fctx.stroke();
      } else if (p.t === 'heart') {
        p.y -= 90 * dt; p.x += Math.sin(p.life * 4 + p.s) * 40 * dt;
        drawHeart(fctx, p.x, p.y, p.r * (0.6 + 0.4 * k), 'rgba(255,' + (120 + p.s * 10 | 0) + ',160,' + k + ')');
      } else if (p.t === 'spark') {
        p.vy += 140 * dt; p.vx *= 0.985; p.vy *= 0.985;
        p.x += p.vx * dt; p.y += p.vy * dt;
        fctx.fillStyle = 'hsla(' + p.h + ',100%,' + (60 + 30 * k) + '%,' + Math.min(1, k * 1.5) + ')';
        fctx.beginPath(); fctx.arc(p.x, p.y, p.r * (0.4 + k), 0, 6.28); fctx.fill();
        if (p.trail && Math.random() < 0.3) fparts.push({ t: 'ember', x: p.x, y: p.y, h: p.h, life: 0.6, max: 0.6 });
      } else if (p.t === 'ember') {
        p.y += 30 * dt;
        fctx.fillStyle = 'hsla(' + p.h + ',100%,70%,' + (k * 0.5) + ')';
        fctx.fillRect(p.x, p.y, 2, 2);
      } else if (p.t === 'rocket') {
        p.y -= p.v * dt; p.v *= 0.985;
        fctx.fillStyle = 'rgba(255,230,180,' + k + ')';
        fctx.beginPath(); fctx.arc(p.x, p.y, 3, 0, 6.28); fctx.fill();
        fparts.push({ t: 'ember', x: p.x + rnd(-2, 2), y: p.y, h: 40, life: 0.4, max: 0.4 });
        if (p.y <= p.ty || p.life < 0.05) { p.life = 0; burst(p.x, p.y, p.h, p.size, p.kind); }
      } else if (p.t === 'flash') {
        fctx.fillStyle = 'hsla(' + p.h + ',100%,80%,' + (k * p.a) + ')';
        fctx.fillRect(0, 0, W, H);
      }
    }
  }

  function drawHeart(c, x, y, s, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x, y + s * 0.3);
    c.bezierCurveTo(x, y, x - s * 0.5, y - s * 0.1, x - s * 0.5, y + s * 0.3);
    c.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
    c.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
    c.bezierCurveTo(x + s * 0.5, y - s * 0.1, x, y, x, y + s * 0.3);
    c.fill();
  }

  function splash(x, y) { if (fparts.length < 400) fparts.push({ t: 'splash', x: x, y: y, life: 0.35, max: 0.35 }); }
  function ripple(x, y) { fparts.push({ t: 'ring', x: x, y: y, r: 10, life: 0.6, max: 0.6 }); }
  function hearts(x, y) {
    x = x || W / 2; y = y || H * 0.55;
    for (var i = 0; i < 14; i++) fparts.push({ t: 'heart', x: x + rnd(-260, 260), y: y + rnd(-60, 120), r: rnd(18, 38), s: rnd(0, 6), life: rnd(1.4, 2.4), max: 2.4 });
  }

  function burst(x, y, h, size, kind) {
    size = size || 1;
    var n = Math.round(90 * size);
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 6.283 + rnd(-0.05, 0.05);
      var sp = rnd(180, 340) * size * (kind === 'ring' ? 1 : rnd(0.6, 1));
      fparts.push({ t: 'spark', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, h: h + rnd(-12, 12), r: 2.6 * size, life: kind === 'willow' ? rnd(2.2, 3) : rnd(1.1, 1.7), max: kind === 'willow' ? 3 : 1.7, trail: kind === 'willow' });
    }
    fparts.push({ t: 'flash', h: h, a: 0.12 * size, life: 0.35, max: 0.35 });
    sfx('boom', size);
  }

  function firework(opts) {
    opts = opts || {};
    fparts.push({ t: 'rocket', x: opts.x || rnd(400, 1500), y: H * 0.62, v: 900, ty: opts.y || rnd(140, 360), h: opts.h != null ? opts.h : rnd(0, 360), size: opts.size || rnd(0.8, 1.2), kind: opts.kind || (Math.random() < 0.3 ? 'ring' : 'peony'), life: 2, max: 2 });
    sfx('whistle');
  }

  var fwTimer = null;
  function fireworks(on) {
    clearInterval(fwTimer);
    if (on) fwTimer = setInterval(function () { if (!document.hidden) firework(); }, 1400);
  }

  function loop(t) {
    var dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    if (bctx) step(dt);
    requestAnimationFrame(loop);
  }

  /* ---------------- 声音 ---------------- */
  var AC = null, master, sfxBus, musicBus, ambBus, reverb;
  var soundOn = true;
  try { soundOn = localStorage.getItem('naiwa-rain-sound') !== '0'; } catch (e) {}

  function unlock() {
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      AC = new C();
      master = AC.createGain(); master.gain.value = soundOn ? 1 : 0; master.connect(AC.destination);
      reverb = AC.createConvolver(); reverb.buffer = impulse(3.2, 2.6);
      var rvGain = AC.createGain(); rvGain.gain.value = 0.55; reverb.connect(rvGain); rvGain.connect(master);
      sfxBus = AC.createGain(); sfxBus.gain.value = 0.5; sfxBus.connect(master);
      musicBus = AC.createGain(); musicBus.gain.value = 0.32; musicBus.connect(master); musicBus.connect(reverb);
      ambBus = AC.createGain(); ambBus.gain.value = 0.5; ambBus.connect(master);
      if (pendingBgm) { var b = pendingBgm; pendingBgm = null; curBgm = null; bgm(b); }
      if (pendingAmb) { var a = pendingAmb; pendingAmb = null; curAmb = null; ambience(a); }
    }
    if (AC.state === 'suspended') AC.resume();
  }
  document.addEventListener('pointerdown', unlock, { capture: true });
  document.addEventListener('keydown', unlock, { capture: true });

  function impulse(sec, decay) {
    var len = AC.sampleRate * sec, buf = AC.createBuffer(2, len, AC.sampleRate);
    for (var c = 0; c < 2; c++) {
      var d = buf.getChannelData(c);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }
  var noiseBuf = null;
  function noise() {
    if (noiseBuf) return noiseBuf;
    var len = AC.sampleRate * 2; noiseBuf = AC.createBuffer(1, len, AC.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }

  function toggleSound() {
    soundOn = !soundOn;
    try { localStorage.setItem('naiwa-rain-sound', soundOn ? '1' : '0'); } catch (e) {}
    if (master) master.gain.setTargetAtTime(soundOn ? 1 : 0, AC.currentTime, 0.05);
    return soundOn;
  }

  function tone(freq, t0, dur, type, vol, bus, attack) {
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + (attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(bus || sfxBus);
    o.start(t0); o.stop(t0 + dur + 0.05);
    return o;
  }
  function noiseHit(t0, dur, freq, q, vol, bus, type) {
    var s = AC.createBufferSource(); s.buffer = noise();
    var f = AC.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
    var g = AC.createGain();
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(bus || sfxBus);
    s.start(t0, Math.random()); s.stop(t0 + dur + 0.05);
  }

  /* 钢琴音色：基频 + 泛音，快起慢落 */
  function piano(freq, t0, dur, vol) {
    var g = AC.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(vol * 0.35, t0 + 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    var f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.min(9000, freq * 6); f.Q.value = 0.3;
    f.connect(g); g.connect(musicBus);
    [[1, 1], [2, 0.42], [3, 0.16], [4, 0.08]].forEach(function (h) {
      var o = AC.createOscillator();
      o.type = 'sine'; o.frequency.value = freq * h[0] * (1 + (h[0] - 1) * 0.0008);
      var og = AC.createGain(); og.gain.value = h[1];
      o.connect(og); og.connect(f);
      o.start(t0); o.stop(t0 + dur + 0.1);
    });
  }
  /* 八音盒 */
  function musicbox(freq, t0, vol) {
    tone(freq, t0, 1.8, 'sine', vol, musicBus);
    tone(freq * 4.01, t0, 0.5, 'sine', vol * 0.25, musicBus);
  }
  /* 柔和的垫音 */
  function pad(freqs, t0, dur, vol) {
    freqs.forEach(function (fr) {
      var o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter();
      o.type = 'triangle'; o.frequency.value = fr; o.detune.value = rnd(-6, 6);
      f.type = 'lowpass'; f.frequency.value = 900;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + dur * 0.4); g.gain.linearRampToValueAtTime(0, t0 + dur);
      o.connect(f); f.connect(g); g.connect(musicBus);
      o.start(t0); o.stop(t0 + dur + 0.1);
    });
  }

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* 曲目：和弦进行（MIDI）、速度、音色 */
  var SONGS = {
    title: { bpm: 66, inst: 'piano', chords: [[53, 57, 60, 64], [50, 57, 60, 65], [46, 53, 57, 62], [48, 55, 60, 64]], mel: [72, 76, 74, 72, 69, 72, 74, 76, 77, 76, 74, 72, 74, 72, 69, 67] },
    rain: { bpm: 72, inst: 'piano', chords: [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]], mel: [76, 74, 72, 74, 76, 79, 76, 74, 72, 69, 72, 74, 72, 71, 72, 74] },
    shop: { bpm: 92, inst: 'piano', chords: [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]], mel: [74, 78, 81, 78, 76, 74, 76, 78, 79, 78, 76, 74, 73, 74, 76, 74] },
    festival: { bpm: 100, inst: 'box', chords: [[50, 57, 62, 66], [52, 59, 64, 67], [47, 54, 59, 62], [45, 52, 57, 62]], mel: [74, 76, 78, 81, 78, 76, 74, 71, 74, 76, 78, 76, 74, 71, 69, 71] },
    night: { bpm: 60, inst: 'piano', chords: [[44, 51, 56, 60], [46, 53, 58, 62], [48, 55, 60, 63], [43, 50, 55, 58]], mel: [72, 75, 77, 79, 77, 75, 72, 70, 72, 75, 79, 82, 80, 79, 77, 75] },
    winter: { bpm: 63, inst: 'box', chords: [[45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 59]], mel: [81, 79, 76, 79, 81, 84, 83, 79, 77, 76, 74, 76, 77, 79, 76, 72] },
    end: { bpm: 70, inst: 'piano', chords: [[53, 57, 60, 64], [52, 55, 59, 64], [50, 53, 57, 60], [46, 53, 58, 62], [48, 55, 60, 64]], mel: [77, 76, 72, 74, 76, 77, 79, 81, 79, 77, 76, 74, 72, 74, 76, 77, 76, 72, 69, 72] },
    sad: { bpm: 56, inst: 'piano', chords: [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 55]], mel: [76, 74, 72, 71, 69, 71, 72, 74, 72, 71, 69, 67, 69, 67, 64, 64] }
  };

  var curBgm = null, pendingBgm = null, bgmTimer = null, bgmStep = 0, bgmNext = 0;
  function bgm(name) {
    if (name === curBgm) return;
    curBgm = name;
    if (!AC) { pendingBgm = name; return; }
    clearInterval(bgmTimer);
    musicBus.gain.cancelScheduledValues(AC.currentTime);
    musicBus.gain.setTargetAtTime(0.0001, AC.currentTime, 0.4);
    if (!name || !SONGS[name]) return;
    var song = SONGS[name];
    setTimeout(function () {
      if (curBgm !== name) return;
      musicBus.gain.cancelScheduledValues(AC.currentTime);
      musicBus.gain.setTargetAtTime(0.32, AC.currentTime, 0.8);
      bgmStep = 0; bgmNext = AC.currentTime + 0.1;
      bgmTimer = setInterval(function () { schedule(song); }, 120);
    }, 900);
  }
  function schedule(song) {
    var beat = 60 / song.bpm / 2; // 八分音符
    while (bgmNext < AC.currentTime + 0.5) {
      var bar = Math.floor(bgmStep / 8) % song.chords.length;
      var pos = bgmStep % 8;
      var ch = song.chords[bar];
      var t = bgmNext;
      if (pos === 0) {
        if (song.inst === 'piano') piano(mtof(ch[0] - 12), t, beat * 8, 0.16);
        pad(ch.slice(1).map(mtof), t, beat * 8, 0.022);
      }
      // 分解和弦
      var arp = [ch[0], ch[1], ch[2], ch[3], ch[2] + 12, ch[3], ch[2], ch[1]];
      var vol = song.inst === 'piano' ? 0.07 : 0.05;
      if (song.inst === 'piano') piano(mtof(arp[pos] + 12), t, beat * 4, vol * (pos === 0 ? 1.3 : 1));
      else if (pos % 2 === 0) musicbox(mtof(arp[pos] + 12), t, vol);
      // 旋律：每两拍一个音，偶尔留白
      if (pos % 4 === 0) {
        var mi = Math.floor(bgmStep / 4) % song.mel.length;
        var phrase = Math.floor(bgmStep / 64) % 2;
        if (!(phrase === 1 && mi % 4 === 3)) {
          var m = song.mel[mi];
          if (song.inst === 'piano') piano(mtof(m), t + rnd(0, 0.02), beat * 6, 0.11);
          else musicbox(mtof(m + 12), t, 0.09);
        }
      }
      bgmStep++;
      bgmNext += beat * (pos % 2 === 0 ? 1.04 : 0.96); // 一点摇摆
    }
  }

  /* 环境声 */
  var curAmb = null, pendingAmb = null, ambNodes = [], ambTimer = null;
  function ambience(name) {
    if (name === curAmb) return;
    curAmb = name;
    if (!AC) { pendingAmb = name; return; }
    ambNodes.forEach(function (n) { try { n.g.gain.setTargetAtTime(0, AC.currentTime, 0.5); setTimeout(function () { n.s.stop(); }, 2000); } catch (e) {} });
    ambNodes = [];
    clearInterval(ambTimer);
    if (!name) return;
    function bed(freq, type, q, vol) {
      var s = AC.createBufferSource(); s.buffer = noise(); s.loop = true;
      var f = AC.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      var g = AC.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(vol, AC.currentTime, 1);
      s.connect(f); f.connect(g); g.connect(ambBus); s.start();
      ambNodes.push({ s: s, g: g });
    }
    if (name === 'rain' || name === 'rain-in') {
      var k = name === 'rain' ? 1 : 0.35;
      bed(1800, 'bandpass', 0.4, 0.22 * k);
      bed(500, 'lowpass', 0.5, 0.18 * k);
      ambTimer = setInterval(function () {
        var t = AC.currentTime;
        for (var i = 0; i < 4; i++) noiseHit(t + rnd(0, 0.3), 0.03, rnd(2500, 6000), 4, 0.05 * k, ambBus);
      }, 300);
    } else if (name === 'festival') {
      bed(700, 'bandpass', 0.6, 0.12);
      ambTimer = setInterval(function () {
        var t = AC.currentTime;
        if (Math.random() < 0.35) { tone(rnd(70, 90), t, 0.4, 'sine', 0.25, ambBus); noiseHit(t, 0.12, 200, 1, 0.12, ambBus); } // 太鼓
        if (Math.random() < 0.2) tone(rnd(1200, 1800), t, 0.25, 'triangle', 0.02, ambBus);  // 远处的风铃
      }, 420);
    } else if (name === 'night') {
      bed(300, 'lowpass', 0.4, 0.05);
      ambTimer = setInterval(function () {
        var t = AC.currentTime;
        if (Math.random() < 0.6) for (var i = 0; i < 3; i++) tone(rnd(4200, 4600), t + i * 0.06, 0.04, 'sine', 0.025, ambBus); // 虫鸣
      }, 500);
    } else if (name === 'winter') {
      bed(400, 'lowpass', 0.3, 0.1);
      bed(1200, 'bandpass', 2, 0.03);
    } else if (name === 'shop') {
      bed(250, 'lowpass', 0.3, 0.03);
      ambTimer = setInterval(function () {
        if (Math.random() < 0.15) { var t = AC.currentTime; tone(2093, t, 1.5, 'sine', 0.03, ambBus); tone(2637, t + 0.05, 1.2, 'sine', 0.02, ambBus); }
      }, 1500);
    }
  }

  /* 音效 */
  function sfx(name, arg) {
    if (!AC || !soundOn) return;
    var t = AC.currentTime;
    switch (name) {
      case 'hover': tone(1800, t, 0.06, 'sine', 0.025); break;
      case 'click': tone(900, t, 0.07, 'triangle', 0.1); break;
      case 'tap': tone(660, t, 0.1, 'sine', 0.12); tone(990, t + 0.03, 0.1, 'sine', 0.06); break;
      case 'type': tone(rnd(1400, 1600), t, 0.025, 'square', 0.008); break;
      case 'page': noiseHit(t, 0.08, 3000, 0.8, 0.05); break;
      case 'choose': tone(784, t, 0.2, 'sine', 0.12); tone(1175, t + 0.06, 0.25, 'sine', 0.09); break;
      case 'get': [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, t + i * 0.07, 0.4, 'sine', 0.1); }); break;
      case 'use': tone(523, t, 0.15, 'triangle', 0.1); tone(784, t + 0.08, 0.25, 'triangle', 0.08); break;
      case 'heart': [1047, 1319, 1568, 2093].forEach(function (f, i) { tone(f, t + i * 0.09, 0.8, 'sine', 0.07); }); break;
      case 'dumb': tone(330, t, 0.25, 'triangle', 0.12); tone(247, t + 0.15, 0.4, 'triangle', 0.12); break;
      case 'chapter': [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.18, 2.2, 'sine', 0.06); }); break;
      case 'boom': noiseHit(t, 1.4 * (arg || 1), 120, 0.7, 0.5 * (arg || 1), sfxBus, 'lowpass'); noiseHit(t + 0.05, 0.9, 3500, 0.5, 0.06); break;
      case 'whistle': var o = tone(900, t, 0.9, 'sine', 0.025); o.frequency.exponentialRampToValueAtTime(2200, t + 0.9); break;
      case 'splash': noiseHit(t, 0.35, 1400, 0.7, 0.3); break;
      case 'bell': [1568, 2349, 3136].forEach(function (f) { tone(f, t, 1.6, 'sine', 0.05); }); break;
      case 'meow': var m = tone(700, t, 0.5, 'sawtooth', 0.03, sfxBus, 0.05); m.frequency.linearRampToValueAtTime(1000, t + 0.15); m.frequency.linearRampToValueAtTime(600, t + 0.45); break;
      case 'can': noiseHit(t, 0.15, 900, 3, 0.25); tone(220, t + 0.12, 0.2, 'triangle', 0.1); break;
      case 'bus': noiseHit(t, 2.5, 150, 0.5, 0.35, sfxBus, 'lowpass'); break;
      case 'door': noiseHit(t, 0.4, 300, 1, 0.3); tone(110, t, 0.3, 'sine', 0.2); break;
      case 'phone': for (var i = 0; i < 4; i++) { tone(1320, t + i * 0.25, 0.1, 'square', 0.03); tone(1760, t + i * 0.25 + 0.1, 0.1, 'square', 0.03); } break;
      case 'sizzle': noiseHit(t, 1.2, 5000, 0.5, 0.08, sfxBus, 'highpass'); break;
      case 'win': [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, t + i * 0.08, 0.6, 'triangle', 0.09); }); break;
      case 'fail': [392, 330, 262].forEach(function (f, i) { tone(f, t + i * 0.12, 0.4, 'triangle', 0.1); }); break;
      case 'water': noiseHit(t, 0.25, 900, 2, 0.15); tone(rnd(500, 800), t, 0.12, 'sine', 0.05); break;
      case 'laugh': [523, 659, 784, 659, 880, 1047].forEach(function (f, i) { tone(f, t + i * 0.065, 0.12, 'triangle', 0.11); }); break;
      case 'heartbeat': tone(68, t, 0.14, 'sine', 0.26); tone(58, t + 0.18, 0.18, 'sine', 0.20); break;
      case 'splash_big': noiseHit(t, 0.55, 1100, 0.6, 0.36); noiseHit(t + 0.08, 0.45, 2400, 0.9, 0.18); break;
    }
  }

  window.FX = {
    attach: function (b, f) { back = b; front = f; bctx = b.getContext('2d'); fctx = f.getContext('2d'); },
    setWeather: setWeather,
    ripple: ripple, hearts: hearts, splash: splash,
    firework: firework, fireworks: fireworks, burst: burst,
    sfx: sfx, bgm: bgm, ambience: ambience,
    unlock: unlock, toggleSound: toggleSound,
    isSoundOn: function () { return soundOn; }
  };
  requestAnimationFrame(loop);
})();
