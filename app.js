/* Salah Meaning: a web app for Meta Ray-Ban Display glasses.
 * Shows the English meaning of each part of salah.
 * Head motion moves it between standing, ruku, sujood and sitting.
 * Pauses in your voice move it from one line to the next.
 * Nothing is recorded, saved or sent: audio is only measured for loudness.
 */
(function () {
  'use strict';

  var P = window.PRAYER;
  var params = new URLSearchParams(location.search);
  var DEBUG = params.get('debug') === '1';

  // ---------- Settings ----------
  var OPTIONS = {
    prayer: P.prayers.map(function (p) { return { v: p.id, label: p.name }; }),
    live: [{ v: 'on', label: 'On' }, { v: 'off', label: 'Off' }],
    bismillah: [{ v: 'quiet', label: 'Quietly' }, { v: 'aloud', label: 'Out loud' }],
    pace: [{ v: 'normal', label: 'Normal' }, { v: 'slow', label: 'Slow' }, { v: 'fast', label: 'Fast' }, { v: 'off', label: 'Off' }],
    mic: [{ v: 'normal', label: 'Normal' }, { v: 'high', label: 'High' }, { v: 'low', label: 'Low' }, { v: 'off', label: 'Off' }],
  };
  var DEFAULTS = { prayer: 'fajr', live: 'on', bismillah: 'quiet', pace: 'normal', mic: 'normal' };
  var settings = loadSettings();

  function loadSettings() {
    var s = Object.assign({}, DEFAULTS);
    try {
      var saved = JSON.parse(localStorage.getItem('salah-settings') || '{}');
      Object.keys(DEFAULTS).forEach(function (k) {
        if (saved[k] && OPTIONS[k].some(function (o) { return o.v === saved[k]; })) s[k] = saved[k];
      });
    } catch (e) { /* storage not available */ }
    return s;
  }
  function saveSettings() {
    try { localStorage.setItem('salah-settings', JSON.stringify(settings)); } catch (e) { /* ignore */ }
  }

  // ---------- Elements ----------
  var $ = function (id) { return document.getElementById(id); };
  var screens = { setup: $('setup'), calibrate: $('calibrate'), pray: $('pray'), done: $('done') };
  var currentScreen = 'setup';

  function show(name) {
    Object.keys(screens).forEach(function (k) { screens[k].classList.toggle('hidden', k !== name); });
    currentScreen = name;
  }

  // ---------- Setup screen ----------
  var rows = Array.prototype.slice.call(document.querySelectorAll('.row'));

  function renderSetup() {
    rows.forEach(function (row) {
      var key = row.dataset.key;
      var opt = OPTIONS[key].find(function (o) { return o.v === settings[key]; });
      row.querySelector('.row-value').textContent = opt ? opt.label : '';
    });
  }

  function cycle(key, dir) {
    var list = OPTIONS[key];
    var i = list.findIndex(function (o) { return o.v === settings[key]; });
    i = (i + dir + list.length) % list.length;
    settings[key] = list[i].v;
    saveSettings();
    renderSetup();
  }

  rows.forEach(function (row) {
    row.addEventListener('click', function () { cycle(row.dataset.key, 1); });
  });

  function focusables() {
    var scr = screens[currentScreen];
    return Array.prototype.slice.call(scr.querySelectorAll('.focusable')).filter(function (el) {
      return el.offsetParent !== null;
    });
  }
  function moveFocus(dir) {
    var list = focusables();
    if (!list.length) return;
    var i = list.indexOf(document.activeElement);
    i = i < 0 ? 0 : Math.max(0, Math.min(list.length - 1, i + dir));
    list[i].focus();
  }

  // ---------- Prayer model ----------
  function getPrayer() { return P.prayers.find(function (p) { return p.id === settings.prayer; }); }

  var STAGE_LABEL = {
    stand: 'Standing', ruku: 'Ruku', itidal: 'Rising from ruku', sujood1: 'Sujood 1',
    jalsa: 'Sitting', sujood2: 'Sujood 2', sitmid: 'Tashahhud', sitfinal: 'Final sitting',
  };

  function adhkarPage(block, key) {
    return {
      title: block.title, key: key,
      lines: block.lines.map(function (l) { return { say: l.say, en: l.en, spoken: !l.extra, extra: !!l.extra }; }),
    };
  }

  function pagesFor(stage, rakah) {
    var aloud = settings.bismillah === 'aloud';
    if (stage === 'stand') {
      var list = [];
      if (rakah === 1) {
        list.push({
          title: P.opening.title, opening: true,
          lines: P.opening.lines.map(function (l) { return { say: l.say, en: l.en, spoken: false }; }),
        });
      }
      var fatiha = [{ n: 1, en: P.bismillah.en, spoken: aloud }];
      P.fatiha.lines.forEach(function (l) { fatiha.push({ n: l.n, en: l.en, spoken: true }); });
      fatiha.push({ say: P.ameen.say, en: P.ameen.en, spoken: true });
      list.push({ title: P.fatiha.title, lines: fatiha });
      return list;
    }
    if (stage === 'ruku') return [adhkarPage(P.ruku, 'ruku')];
    if (stage === 'itidal') return [adhkarPage(P.itidal, 'itidal')];
    if (stage === 'sujood1' || stage === 'sujood2') return [adhkarPage(P.sujood, 'sujood')];
    if (stage === 'jalsa') return [adhkarPage(P.jalsa, 'jalsa')];
    if (stage === 'sitmid') return [adhkarPage(P.tashahhud, 'tashahhud')];
    if (stage === 'sitfinal') return [adhkarPage(P.tashahhud, 'tashahhud'), adhkarPage(P.salawat, 'salawat'), adhkarPage(P.ending, 'ending')];
    return [];
  }

  // Where the highlight starts: the Allahu Akbar line is already said when the movement is detected.
  var START_LINE = { ruku: 1, sujood1: 1, sujood2: 1, jalsa: 1 };

  var st = {
    rakat: 2, rakah: 1, stage: 'stand', pages: [], pageIdx: 0, cursor: 0,
    pageShownAt: 0, lineStartedAt: 0, lastVoiceAt: 0, sawDownWhileSitting: false, stageAt: 0,
    stageSeq: 0, lastQ: null,
  };

  function page() { return st.pages[st.pageIdx]; }
  function firstSpoken(pg) {
    for (var i = 0; i < pg.lines.length; i++) if (pg.lines[i].spoken) return i;
    return 0;
  }

  function setStage(stage) {
    var now = Date.now();
    st.stage = stage;
    st.stageAt = now;
    st.stageSeq++;
    if (stage === 'stand') st.lastQ = null;
    st.pages = pagesFor(stage, st.rakah);
    st.pageIdx = 0;
    var pg = page();
    st.cursor = START_LINE[stage] != null ? START_LINE[stage] : (pg.opening ? 0 : firstSpoken(pg));
    st.pageShownAt = now;
    st.lineStartedAt = now;
    st.sawDownWhileSitting = false;
    renderPage();
  }

  function goPage(idx) {
    if (idx < 0 || idx >= st.pages.length) return false;
    st.pageIdx = idx;
    var pg = page();
    st.cursor = pg.opening ? 0 : firstSpoken(pg);
    st.pageShownAt = st.lineStartedAt = Date.now();
    renderPage();
    return true;
  }

  function nextLine() {
    var pg = page();
    if (pg.opening) return goPage(st.pageIdx + 1);
    for (var i = st.cursor + 1; i < pg.lines.length; i++) {
      if (pg.lines[i].spoken) {
        st.cursor = i;
        st.lineStartedAt = Date.now();
        renderPage();
        return true;
      }
    }
    return goPage(st.pageIdx + 1);
  }

  function prevLine() {
    var pg = page();
    for (var i = st.cursor - 1; i >= 0; i--) {
      if (pg.lines[i].spoken) {
        st.cursor = i;
        st.lineStartedAt = Date.now();
        renderPage();
        return;
      }
    }
    if (st.pageIdx > 0) {
      st.pageIdx--;
      var prev = page();
      st.cursor = prev.lines.length - 1;
      st.lineStartedAt = Date.now();
      renderPage();
    }
  }

  function hasMoreAhead() {
    var pg = page();
    if (pg.opening) return true;
    for (var i = st.cursor + 1; i < pg.lines.length; i++) if (pg.lines[i].spoken) return true;
    return st.pageIdx < st.pages.length - 1;
  }

  // The next step of the prayer, from a detected movement or a pinch.
  function nextStage(reason) {
    var s = st.stage;
    if (s === 'stand') return setStage('ruku');
    if (s === 'ruku') return setStage('itidal');
    if (s === 'itidal') return setStage('sujood1');
    if (s === 'sujood1') return setStage('jalsa');
    if (s === 'jalsa') return setStage('sujood2');
    if (s === 'sujood2') {
      if (st.rakah >= st.rakat) return setStage('sitfinal');
      if (st.rakah === 2) return setStage('sitmid');
      st.rakah++;
      return setStage('stand');
    }
    if (s === 'sitmid') {
      st.rakah++;
      return setStage('stand');
    }
    if (s === 'sitfinal') {
      if (reason === 'manual') {
        if (!goPage(st.pageIdx + 1)) finishPrayer();
      }
    }
  }

  function onPosture(dir) {
    if (currentScreen !== 'pray') return;
    var s = st.stage;
    // Ignore quick bounces right after a change.
    if (Date.now() - st.stageAt < 800) return;
    var expectDown = s === 'stand' || s === 'itidal' || s === 'jalsa';
    var expectUp = s === 'ruku' || s === 'sujood1' || s === 'sujood2';
    if (dir === 'down' && expectDown) return nextStage('motion');
    if (dir === 'up' && expectUp) return nextStage('motion');
    if (s === 'sitmid') {
      // Getting up from the middle tashahhud: a lean forward then upright, or a burst of movement.
      if (Date.now() - st.stageAt < 5000) return;
      if (dir === 'down') st.sawDownWhileSitting = true;
      if ((dir === 'up' && st.sawDownWhileSitting) || dir === 'burst') nextStage('motion');
    }
  }

  // ---------- Rendering ----------
  var pageEl = $('page');

  function renderPage() {
    $('stage-label').textContent = STAGE_LABEL[st.stage];
    $('rakah-label').textContent = 'Rakah ' + st.rakah + ' of ' + st.rakat;
    var pg = page();
    pageEl.innerHTML = '';
    // Skip the title when the header already says the same thing.
    if (pg.title !== STAGE_LABEL[st.stage] || st.pages.length > 1) {
      var title = document.createElement('div');
      title.className = 'page-title';
      title.textContent = pg.title + (st.pages.length > 1 ? '  (' + (st.pageIdx + 1) + '/' + st.pages.length + ')' : '');
      pageEl.appendChild(title);
    }
    var currentEl = null;
    pg.lines.forEach(function (l, i) {
      if (l.extra && i !== st.cursor) return;
      var d = document.createElement('div');
      d.className = 'line';
      if (pg.opening) d.classList.add('current');
      else if (i === st.cursor) { d.classList.add('current'); currentEl = d; }
      else if (i < st.cursor) d.classList.add('done');
      if (l.say) {
        var say = document.createElement('span');
        say.className = 'say';
        say.textContent = l.say;
        d.appendChild(say);
      }
      if (l.n) {
        var num = document.createElement('span');
        num.className = 'num';
        num.textContent = l.n;
        d.appendChild(num);
      }
      d.appendChild(document.createTextNode(l.en));
      pageEl.appendChild(d);
    });
    fitText();
    if (currentEl) currentEl.scrollIntoView({ block: 'nearest' });
  }

  function fitText() {
    var size = 28;
    pageEl.style.fontSize = size + 'px';
    while (pageEl.scrollHeight > pageEl.clientHeight + 1 && size > 16) {
      size -= 1;
      pageEl.style.fontSize = size + 'px';
    }
  }

  // ---------- Head motion ----------
  var motion = {
    available: false, listening: false, g: null, base: null, samples: [],
    state: 'up', candidate: null, candidateAt: 0, angle: 0, lastEventAt: 0,
    burstHits: [], lastBurstAt: 0, source: null, listenStart: 0,
  };
  // Tilt (degrees away from how you held your head at the start) that counts as bowing down or coming up.
  // Can be tuned with ?down=48&up=32 in the address.
  var DOWN_DEG = Number(params.get('down')) || 48;
  var UP_DEG = Number(params.get('up')) || 32;
  var DWELL_MS = 600;

  function vlen(v) { return Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); }
  function angleBetween(a, b) {
    var d = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (vlen(a) * vlen(b) || 1);
    return Math.acos(Math.max(-1, Math.min(1, d))) * 180 / Math.PI;
  }

  function onGravity(g, linear) {
    var now = Date.now();
    motion.lastEventAt = now;
    motion.available = true;
    if (!motion.g) motion.g = g.slice();
    else for (var i = 0; i < 3; i++) motion.g[i] += 0.15 * (g[i] - motion.g[i]);
    if (currentScreen === 'calibrate') motion.samples.push(motion.g.slice());
    if (!motion.base) return;

    var a = angleBetween(motion.g, motion.base);
    motion.angle = a;
    var want = a > DOWN_DEG ? 'down' : a < UP_DEG ? 'up' : null;
    if (want && want !== motion.state) {
      if (motion.candidate !== want) { motion.candidate = want; motion.candidateAt = now; }
      else if (now - motion.candidateAt >= DWELL_MS) {
        motion.state = want;
        motion.candidate = null;
        onPosture(want);
      }
    } else if (!want || want === motion.state) {
      motion.candidate = null;
    }

    if (linear != null) {
      if (linear > 2.2) motion.burstHits.push(now);
      while (motion.burstHits.length && now - motion.burstHits[0] > 1500) motion.burstHits.shift();
      if (motion.burstHits.length >= 12 && now - motion.lastBurstAt > 3000) {
        motion.lastBurstAt = now;
        motion.burstHits = [];
        onPosture('burst');
      }
    }
    if (DEBUG) updateDebug();
  }

  function onDeviceMotion(e) {
    var ag = e.accelerationIncludingGravity;
    if (!ag || ag.x == null) return;
    if (motion.source === 'orientation') return;
    motion.source = 'motion';
    var g = [ag.x, ag.y, ag.z];
    var lin = null;
    if (e.acceleration && e.acceleration.x != null) {
      lin = vlen([e.acceleration.x, e.acceleration.y, e.acceleration.z]);
    } else if (motion.g) {
      lin = Math.abs(vlen(g) - vlen(motion.g));
    }
    onGravity(g, lin);
  }

  // Fallback when only orientation angles are reported: rebuild the up direction in device terms.
  function onDeviceOrientation(e) {
    if (e.beta == null || e.gamma == null) return;
    if (motion.source === 'motion') return;
    // Give real motion data a moment to show up before falling back.
    if (!motion.source && Date.now() - motion.listenStart < 1000) return;
    motion.source = 'orientation';
    var b = e.beta * Math.PI / 180, c = e.gamma * Math.PI / 180;
    // Up vector in device frame for R = Rz(alpha) Rx(beta) Ry(gamma); alpha drops out.
    var g = [-Math.cos(b) * Math.sin(c), Math.sin(b), Math.cos(b) * Math.cos(c)];
    onGravity([g[0] * 9.81, g[1] * 9.81, g[2] * 9.81], null);
  }

  function startMotion() {
    if (motion.listening) return;
    motion.listening = true;
    motion.listenStart = Date.now();
    window.addEventListener('devicemotion', onDeviceMotion);
    window.addEventListener('deviceorientation', onDeviceOrientation);
  }
  function stopMotion() {
    if (!motion.listening) return;
    motion.listening = false;
    window.removeEventListener('devicemotion', onDeviceMotion);
    window.removeEventListener('deviceorientation', onDeviceOrientation);
  }

  function requestMotionPermission() {
    var tasks = [];
    if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') {
      tasks.push(DeviceMotionEvent.requestPermission().catch(function () { return 'denied'; }));
    }
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
      tasks.push(DeviceOrientationEvent.requestPermission().catch(function () { return 'denied'; }));
    }
    return Promise.all(tasks);
  }

  // ---------- Microphone (loudness only) ----------
  var mic = {
    status: 'idle', stream: null, ctx: null, analyser: null, buf: null, timer: null, request: 0, capture: null,
    floor: 0.004, rms: 0, voicedMs: 0, silentMs: 0, inUtt: false, uttStart: 0,
  };
  var MIC_LEVELS = { normal: { mult: 3.0, min: 0.010 }, high: { mult: 2.2, min: 0.005 }, low: { mult: 4.5, min: 0.018 } };
  var PAUSE_MS = 650, MIN_UTT_MS = 450;

  function setMicStatus(s) {
    mic.status = s;
    var el = $('mic-state');
    var text = {
      idle: '', requesting: 'Starting mic', live: 'Mic on', off: 'Mic off',
      unavailable: 'Mic not available here', denied: 'Mic not allowed', busy: 'Mic busy', failed: 'Mic error',
      paused: 'Mic paused: pinch to resume',
    }[s] || '';
    el.textContent = text;
    el.className = 'pill' + (s === 'live' ? ' on' : '');
  }

  function startMic() {
    if (settings.mic === 'off') { setMicStatus('off'); return Promise.resolve(); }
    var gum = navigator.mediaDevices && navigator.mediaDevices.getUserMedia && navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    if (!gum) { setMicStatus('unavailable'); return Promise.resolve(); }
    if (mic.stream || mic.status === 'requesting' || document.hidden) return Promise.resolve();
    var id = ++mic.request;
    setMicStatus('requesting');
    return gum({ audio: true }).then(function (stream) {
      if (id !== mic.request || document.hidden) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        return;
      }
      mic.stream = stream;
      stream.getTracks().forEach(function (t) {
        t.addEventListener('ended', function () { if (mic.stream === stream) stopMic('idle'); });
      });
      var Ctx = window.AudioContext || window.webkitAudioContext;
      mic.ctx = new Ctx();
      if (mic.ctx.state === 'suspended') mic.ctx.resume();
      var src = mic.ctx.createMediaStreamSource(stream);
      mic.analyser = mic.ctx.createAnalyser();
      mic.analyser.fftSize = 1024;
      mic.buf = new Float32Array(mic.analyser.fftSize);
      src.connect(mic.analyser);
      if (window.SalahLive && SalahLive.enabled() && settings.live === 'on') {
        try {
          mic.capture = new SalahLive.Capture(mic.ctx, src);
          // Very long breath: send what we have so far and keep recording.
          mic.capture.onTooLong = function () { onUtteranceEnd(mic.capture.take(true), true); };
        } catch (e) { mic.capture = null; }
      }
      mic.voicedMs = mic.silentMs = 0;
      mic.inUtt = false;
      mic.timer = setInterval(vadTick, 50);
      setMicStatus('live');
    }).catch(function (err) {
      if (id !== mic.request) return;
      var map = { NotFoundError: 'unavailable', NotAllowedError: 'denied', NotReadableError: 'busy' };
      stopMic(map[err && err.name] || 'failed');
    });
  }

  function stopMic(status) {
    mic.request++;
    if (mic.timer) clearInterval(mic.timer);
    mic.timer = null;
    if (mic.stream) mic.stream.getTracks().forEach(function (t) { t.stop(); });
    mic.stream = null;
    if (mic.capture) { mic.capture.close(); mic.capture = null; }
    if (mic.ctx) { try { mic.ctx.close(); } catch (e) { /* ignore */ } }
    mic.ctx = mic.analyser = null;
    mic.inUtt = false;
    setMicStatus(status || 'idle');
  }

  function vadTick() {
    if (!mic.analyser) return;
    mic.analyser.getFloatTimeDomainData(mic.buf);
    var sum = 0;
    for (var i = 0; i < mic.buf.length; i++) sum += mic.buf[i] * mic.buf[i];
    var rms = Math.sqrt(sum / mic.buf.length);
    mic.rms = rms;
    var lvl = MIC_LEVELS[settings.mic] || MIC_LEVELS.normal;
    var threshold = Math.max(mic.floor * lvl.mult, lvl.min);
    var now = Date.now();
    if (rms > threshold) {
      mic.voicedMs += 50;
      mic.silentMs = 0;
      st.lastVoiceAt = now;
      if (!mic.inUtt && mic.voicedMs >= 150) {
        mic.inUtt = true;
        mic.uttStart = now - mic.voicedMs;
        if (mic.capture) mic.capture.start();
        onSpeechStart();
      }
    } else {
      mic.floor = Math.max(0.0015, mic.floor * 0.97 + rms * 0.03);
      mic.silentMs += 50;
      if (mic.silentMs >= 200) mic.voicedMs = 0;
      if (mic.inUtt && mic.silentMs >= PAUSE_MS) {
        mic.inUtt = false;
        if (now - mic.uttStart - mic.silentMs >= MIN_UTT_MS) onUtteranceEnd(mic.capture ? mic.capture.take(false) : null);
        else if (mic.capture) mic.capture.cancel();
      }
    }
    if (DEBUG) updateDebug();
  }

  function onSpeechStart() {
    if (currentScreen !== 'pray') return;
    var pg = page();
    // Opening: the first Allahu Akbar comes right away; recitation that starts later is Al Fatiha.
    if (pg.opening && Date.now() - st.pageShownAt >= 3000) goPage(st.pageIdx + 1);
    // Following along: guess you are starting the next ayah until the words come back.
    if (pg.live === 'quran' && st.cursor < pg.lines.length - 1 && pg.lines[st.cursor + 1].upcoming) {
      st.cursor++;
      st.lineStartedAt = Date.now();
      renderPage();
    }
  }

  function onUtteranceEnd(chunks, partial) {
    if (currentScreen !== 'pray') return;
    var useLive = chunks && chunks.length && live.ok !== false && settings.live === 'on' && window.SalahLive && SalahLive.enabled();
    if (useLive) return sendClip(chunks, partial);
    if (page().opening || partial) return;
    nextLine();
  }

  // ---------- Live follow along ----------
  var live = { ok: null, seq: 0, applied: 0, failures: 0 };
  var STAGE_BLOCKS = {
    stand: ['opening'], ruku: ['ruku'], itidal: ['itidal'], sujood1: ['sujood'], sujood2: ['sujood'],
    jalsa: ['jalsa'], sitmid: ['tashahhud'], sitfinal: ['tashahhud', 'salawat', 'ending'],
  };

  function setLivePill(text, on) {
    var el = $('live-state');
    el.textContent = text;
    el.className = 'pill' + (on ? ' ok' : '');
  }

  function sendClip(chunks, partial) {
    var seq = ++live.seq;
    var stageSeq = st.stageSeq;
    var wav = SalahLive.toWav(chunks, mic.ctx ? mic.ctx.sampleRate : 48000);
    var prompt = st.lastQ != null && SalahLive.Q.ready ? SalahLive.Q.ar[st.lastQ] : '';
    SalahLive.transcribe(wav, prompt).then(function (text) {
      live.failures = 0;
      setLivePill('Live on', true);
      if (DEBUG) $('debug').textContent = text.slice(0, 40);
      var standing = st.stage === 'stand' || !motion.base;
      var expect = null;
      if (st.lastQ != null && SalahLive.Q.ready && st.lastQ + 1 < SalahLive.Q.ar.length &&
          SalahLive.Q.surahOf[st.lastQ + 1] === SalahLive.Q.surahOf[st.lastQ]) expect = st.lastQ + 1;
      var m = SalahLive.match(text, { standing: standing, expect: expect, last: st.lastQ, blocks: STAGE_BLOCKS[st.stage] || [] });
      if (seq < live.applied || currentScreen !== 'pray') return;
      // Quran only counts while standing; anything else said in other positions is translated instead.
      if (m.kind === 'quran' && !standing) m = { kind: 'other', words: SalahLive.norm(text).split(' ').length };
      if (m.kind === 'quran') {
        if (st.stageSeq !== stageSeq) return;
        live.applied = seq;
        showQuran(m);
      } else if (m.kind === 'dhikr') {
        live.applied = seq;
        showDhikr(m);
      } else if (m.kind === 'other' && m.words >= 2 && !partial) {
        SalahLive.translate(wav).then(function (en) {
          if (seq < live.applied || currentScreen !== 'pray' || !en.trim()) return;
          live.applied = seq;
          showOwnWords(en.trim());
        }).catch(function () { /* keep what is shown */ });
      }
    }).catch(function () {
      live.failures++;
      setLivePill(live.failures >= 2 ? 'Live offline: following pauses' : 'Live: retrying', false);
      if (!page().opening && !partial) nextLine();
    });
  }

  function ayahLine(i, cls) {
    var Q = SalahLive.Q;
    return { n: i - Q.starts[Q.surahOf[i]] + 1, en: Q.en[i], spoken: true, upcoming: cls === 'next' };
  }

  function showQuran(m) {
    var Q = SalahLive.Q;
    var s = Q.surahOf[m.start];
    // Bismillah before a surah: show it on its own, without jumping back to Al Fatiha.
    if (m.start === 0 && m.end === 0 && st.lastQ != null && st.lastQ !== 0) {
      st.pages = [{ title: 'Before the surah', live: 'dhikr', lines: [{ say: P.bismillah.say, en: P.bismillah.en, spoken: true }] }];
      st.pageIdx = 0; st.cursor = 0; st.lineStartedAt = Date.now();
      renderPage();
      return;
    }
    var lines = [];
    var first = Math.max(Q.starts[s], m.start - 1);
    for (var i = first; i <= m.end; i++) lines.push(ayahLine(i));
    var cursor = lines.length - 1;
    var after = m.end + 1;
    if (after < Q.ar.length && Q.surahOf[after] === s) lines.push(ayahLine(after, 'next'));
    if (s === 0 && m.end === Q.starts[1] - 1) lines.push({ say: P.ameen.say, en: P.ameen.en, spoken: true, upcoming: true });
    st.lastQ = m.end;
    st.pages = [{ title: P.surahNames[s] + ' (' + (s + 1) + ')', live: 'quran', lines: lines }];
    st.pageIdx = 0;
    st.cursor = cursor;
    st.lineStartedAt = Date.now();
    renderPage();
  }

  function showDhikr(m) {
    if (m.block === 'ameen') {
      st.pages = [{ title: 'Ameen', live: 'dhikr', lines: [{ say: P.ameen.say, en: P.ameen.en, spoken: true }] }];
      st.pageIdx = 0; st.cursor = 0;
    } else {
      var idx = -1;
      st.pages.forEach(function (pg, i) { if (pg.key === m.block) idx = i; });
      if (idx < 0) {
        var pg = adhkarPage(P[m.block], m.block);
        pg.live = 'dhikr';
        st.pages = [pg];
        idx = 0;
      }
      st.pageIdx = idx;
      st.cursor = m.end;
    }
    st.lineStartedAt = Date.now();
    renderPage();
  }

  function showOwnWords(en) {
    st.pages = [{ title: 'What you said', live: 'other', lines: [{ en: en, spoken: true }] }];
    st.pageIdx = 0; st.cursor = 0; st.lineStartedAt = Date.now();
    renderPage();
  }

  // ---------- Quiet pace ----------
  var PACE_K = { normal: 0.06, slow: 0.085, fast: 0.045 };
  var paceTimer = null;

  function paceTick() {
    if (currentScreen !== 'pray' || settings.pace === 'off') return;
    if (mic.inUtt) return;
    if (page().live) return;
    if (!hasMoreAhead()) return;
    var pg = page();
    var since = Date.now() - Math.max(st.lineStartedAt, st.lastVoiceAt);
    var secs;
    if (pg.opening) secs = { normal: 12, slow: 16, fast: 9 }[settings.pace];
    else {
      var len = pg.lines[st.cursor] ? pg.lines[st.cursor].en.length : 40;
      secs = Math.max(2.5, Math.min(9, 1.5 + len * PACE_K[settings.pace]));
    }
    if (since >= secs * 1000) nextLine();
  }

  // ---------- Screen wake ----------
  var wakeLock = null;
  function keepAwake() {
    if (!('wakeLock' in navigator) || document.hidden) return;
    navigator.wakeLock.request('screen').then(function (l) { wakeLock = l; }).catch(function () { /* not supported */ });
  }
  function releaseAwake() {
    if (wakeLock) { try { wakeLock.release(); } catch (e) { /* ignore */ } }
    wakeLock = null;
  }

  // ---------- Flow ----------
  var calTimer = null;

  function startPrayer() {
    var prayer = getPrayer();
    st.rakat = prayer.rakat;
    st.rakah = 1;
    history.pushState({ screen: 'pray' }, '');
    // Ask for motion and mic from this pinch, then calibrate while standing.
    requestMotionPermission().then(startMotion);
    startMic();
    keepAwake();
    calibrate();
  }

  function calibrate() {
    show('calibrate');
    motion.base = null;
    motion.samples = [];
    motion.state = 'up';
    motion.candidate = null;
    var n = 3;
    $('cal-title').textContent = 'Stand still';
    $('cal-text').textContent = 'Look at the spot where you will do sujood.';
    $('cal-count').textContent = n;
    clearInterval(calTimer);
    calTimer = setInterval(function () {
      n--;
      if (n > 0) { $('cal-count').textContent = n; return; }
      clearInterval(calTimer);
      calTimer = null;
      var s = motion.samples.slice(-30);
      if (s.length >= 3) {
        var avg = [0, 0, 0];
        s.forEach(function (v) { avg[0] += v[0]; avg[1] += v[1]; avg[2] += v[2]; });
        motion.base = avg.map(function (x) { return x / s.length; });
        setMotionPill(true);
      } else {
        setMotionPill(false);
      }
      beginPraying();
    }, 1000);
  }

  function setMotionPill(ok) {
    var el = $('motion-state');
    el.textContent = ok ? 'Motion on' : 'No motion: pinch for each step';
    el.className = 'pill' + (ok ? ' ok' : '');
  }

  function beginPraying() {
    show('pray');
    live.ok = null; live.failures = 0;
    if (settings.live === 'on' && window.SalahLive && SalahLive.enabled()) {
      setLivePill(SalahLive.Q.ready ? 'Live on' : 'Loading Quran', SalahLive.Q.ready);
      SalahLive.load().then(function () { if (live.failures === 0) setLivePill('Live on', true); })
        .catch(function () { setLivePill('Quran data did not load', false); });
    } else {
      setLivePill('', false);
    }
    st.lastVoiceAt = 0;
    setStage('stand');
    clearInterval(paceTimer);
    paceTimer = setInterval(paceTick, 250);
    $('debug').classList.toggle('hidden', !DEBUG);
  }

  function finishPrayer() {
    stopEverything();
    show('done');
    $('again').focus();
  }

  function stopEverything() {
    clearInterval(calTimer);
    calTimer = null;
    clearInterval(paceTimer);
    paceTimer = null;
    stopMotion();
    stopMic('idle');
    releaseAwake();
  }

  function backToSetup() {
    stopEverything();
    show('setup');
    renderSetup();
    $('start').focus();
  }

  function updateDebug() {
    $('debug').textContent = 'tilt ' + motion.angle.toFixed(0) + '  ' + motion.state + '  vol ' + mic.rms.toFixed(3) + (mic.inUtt ? ' talk' : '');
  }

  // ---------- Input ----------
  $('start').addEventListener('click', startPrayer);
  $('again').addEventListener('click', function () { history.back(); });

  document.addEventListener('keydown', function (e) {
    var k = e.key;
    if (currentScreen === 'setup' || currentScreen === 'done') {
      if (k === 'ArrowDown') { moveFocus(1); e.preventDefault(); }
      else if (k === 'ArrowUp') { moveFocus(-1); e.preventDefault(); }
      else if ((k === 'ArrowRight' || k === 'ArrowLeft') && document.activeElement && document.activeElement.dataset.key) {
        cycle(document.activeElement.dataset.key, k === 'ArrowRight' ? 1 : -1);
        e.preventDefault();
      }
      return;
    }
    if (currentScreen !== 'pray') return;
    if (k === 'ArrowRight' || k === 'ArrowDown') { nextLine(); e.preventDefault(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp') { prevLine(); e.preventDefault(); }
    else if (k === 'Enter' || k === ' ') {
      e.preventDefault();
      if (mic.status === 'paused') { startMic(); return; }
      nextStage('manual');
    }
  });

  window.addEventListener('popstate', function () {
    if (currentScreen !== 'setup') backToSetup();
  });

  document.addEventListener('visibilitychange', function () {
    if (currentScreen !== 'pray' && currentScreen !== 'calibrate') return;
    if (document.hidden) {
      stopMotion();
      if (mic.stream || mic.status === 'requesting') stopMic('paused');
      releaseAwake();
    } else {
      startMotion();
      keepAwake();
    }
  });
  window.addEventListener('pagehide', function () {
    stopMotion();
    if (mic.stream) stopMic('paused');
  });

  // Hooks for automated tests on a computer.
  window.__salah = { st: st, motion: motion, mic: mic, onPosture: onPosture, onGravity: onGravity, onUtteranceEnd: onUtteranceEnd, onSpeechStart: onSpeechStart };

  renderSetup();
  show('setup');
  $('start').focus();
})();
