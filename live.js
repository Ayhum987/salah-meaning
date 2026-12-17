/* Live follow along: records each thing you say, sends it to the app's helper for speech
 * recognition, and works out which ayah or dhikr it was.
 */
(function () {
  'use strict';

  var P = window.PRAYER;
  var CONFIG = window.SALAH_CONFIG || {};

  // ---------- Arabic text matching ----------
  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function norm(s) {
    return String(s || '')
      .replace(DIAC, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[^\u0621-\u064A ]/g, ' ')
      .replace(/ +/g, ' ').trim();
  }
  // Letter pairs in the text, counted once each, so repeating a phrase three times still matches it.
  function bigrams(s) {
    var t = s.replace(/ /g, '');
    var m = new Set();
    for (var i = 0; i < t.length - 1; i++) m.add(t.substr(i, 2));
    m.total = Math.max(1, m.size);
    return m;
  }
  function overlap(a, b) {
    var small = a.size < b.size ? a : b, big = small === a ? b : a, n = 0;
    small.forEach(function (k) { if (big.has(k)) n++; });
    return n;
  }
  function variants(w) {
    var out = [w];
    if (w.length > 3 && (w[0] === 'و' || w[0] === 'ف')) out.push(w.slice(1));
    return out;
  }

  // Words Whisper sometimes invents on silence or noise.
  var JUNK = ['ترجمه', 'اشتركوا', 'نانسي', 'المشاهده', 'موسيقي', 'القناه'];

  // Quran text and the Pickthall translation, from the public domain fawazahmed0/quran-api collection.
  var DATA_URL = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/';

  var Q = { ready: false, loading: null, ar: null, en: null, counts: null, starts: null, surahOf: null, index: null, cache: new Map() };

  function load() {
    if (Q.loading) return Q.loading;
    Q.loading = Promise.all([
      fetch(DATA_URL + 'ara-quransimple.min.json').then(function (r) { return r.json(); }),
      fetch(DATA_URL + 'eng-mohammedmarmadu.min.json').then(function (r) { return r.json(); }),
    ]).then(function (res) {
      var arRows = res[0].quran, enRows = res[1].quran;
      var BISM = 'بسم الله الرحمن الرحيم ';
      Q.ar = [];
      Q.en = [];
      Q.counts = [];
      arRows.forEach(function (row, i) {
        var t = norm(row.text);
        // Other surahs carry the Bismillah inside their first ayah in this text; it is matched on its own.
        if (row.chapter > 1 && row.verse === 1 && t.indexOf(BISM) === 0) t = t.slice(BISM.length);
        Q.ar.push(t);
        Q.en.push(enRows[i] ? String(enRows[i].text).trim() : '');
        Q.counts[row.chapter - 1] = (Q.counts[row.chapter - 1] || 0) + 1;
      });
      Q.starts = [];
      Q.surahOf = new Uint8Array(Q.ar.length);
      var g = 0;
      Q.counts.forEach(function (c, s) {
        Q.starts.push(g);
        for (var i = 0; i < c; i++) Q.surahOf[g + i] = s;
        g += c;
      });
      applyOverrides();
      var index = new Map();
      Q.ar.forEach(function (text, i) {
        var seen = new Set();
        text.split(' ').forEach(function (w) {
          variants(w).forEach(function (v) {
            if (seen.has(v)) return;
            seen.add(v);
            var list = index.get(v);
            if (!list) index.set(v, (list = []));
            list.push(i);
          });
        });
      });
      Q.index = index;
      Q.ready = true;
    }).catch(function (e) {
      Q.loading = null;
      throw e;
    });
    return Q.loading;
  }

  // Plain English for Al Fatiha and the common short surahs.
  function applyOverrides() {
    Q.en[0] = P.bismillah.en;
    P.fatiha.lines.forEach(function (l) { Q.en[l.n - 1] = l.en; });
    P.surahs.forEach(function (s) {
      var base = Q.starts[s.num - 1];
      s.lines.forEach(function (en, i) { Q.en[base + i] = en; });
    });
  }

  function ayahBigrams(i) {
    var m = Q.cache.get(i);
    if (!m) {
      m = bigrams(Q.ar[i]);
      if (Q.cache.size > 3000) Q.cache.clear();
      Q.cache.set(i, m);
    }
    return m;
  }

  function scoreWindow(Tb, parts) {
    var W = new Set();
    parts.forEach(function (m) { m.forEach(function (k) { W.add(k); }); });
    var ov = overlap(Tb, W);
    var rec = Math.min(1, ov / Tb.total), prec = Math.min(1, ov / Math.max(1, W.size));
    return { rec: rec, prec: prec, score: rec * (0.6 + 0.4 * prec) };
  }

  function searchQuran(T, Tb, ctx) {
    if (!Q.ready) return null;
    var N = Q.ar.length;
    var scores = new Map();
    var words = new Set();
    T.split(' ').forEach(function (w) { variants(w).forEach(function (v) { words.add(v); }); });
    words.forEach(function (w) {
      var list = Q.index.get(w);
      if (!list || list.length > 1500) return;
      var idf = Math.log(N / list.length);
      for (var i = 0; i < list.length; i++) scores.set(list[i], (scores.get(list[i]) || 0) + idf);
    });
    var top = Array.from(scores.entries()).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 30).map(function (e) { return e[0]; });
    var starts = new Set();
    top.forEach(function (i) { starts.add(i); if (i > 0 && Q.surahOf[i - 1] === Q.surahOf[i]) starts.add(i - 1); });
    if (ctx.expect != null) starts.add(ctx.expect);
    if (ctx.last != null) starts.add(ctx.last);

    var best = null;
    starts.forEach(function (s) {
      var parts = [];
      for (var len = 1; len <= 3; len++) {
        var e = s + len - 1;
        if (e >= N || Q.surahOf[e] !== Q.surahOf[s]) break;
        parts.push(ayahBigrams(e));
        var r = scoreWindow(Tb, parts);
        var bonus = 0;
        if (ctx.expect != null && s === ctx.expect) bonus += 0.15;
        else if (ctx.last != null && s === ctx.last) bonus += 0.1;
        else if (ctx.last != null && Q.surahOf[s] === Q.surahOf[ctx.last]) bonus += 0.05;
        var total = r.score + bonus;
        if (!best || total > best.total) best = { kind: 'quran', start: s, end: e, rec: r.rec, prec: r.prec, total: total };
      }
    });
    return best;
  }

  var DHIKR_BLOCKS = ['opening', 'ruku', 'itidal', 'sujood', 'jalsa', 'tashahhud', 'salawat', 'ending', 'misc'];
  var dhikrCache = null;
  function dhikrData() {
    if (dhikrCache) return dhikrCache;
    dhikrCache = DHIKR_BLOCKS.map(function (key) {
      return { key: key, grams: P[key].lines.map(function (l) { return bigrams(norm(l.ar || '')); }) };
    });
    dhikrCache.push({ key: 'ameen', grams: [bigrams(norm(P.ameen.ar))] });
    return dhikrCache;
  }

  function searchDhikr(Tb, ctx) {
    var best = null;
    dhikrData().forEach(function (block) {
      for (var s = 0; s < block.grams.length; s++) {
        var parts = [];
        for (var len = 1; len <= 3 && s + len - 1 < block.grams.length; len++) {
          parts.push(block.grams[s + len - 1]);
          var r = scoreWindow(Tb, parts);
          var bonus = ctx.blocks && ctx.blocks.indexOf(block.key) >= 0 ? 0.1 : 0;
          var total = r.score + bonus;
          if (!best || total > best.total) best = { kind: 'dhikr', block: block.key, start: s, end: s + len - 1, rec: r.rec, prec: r.prec, total: total };
        }
      }
    });
    return best;
  }

  function good(m, letters) {
    if (!m) return false;
    if (letters < 10) return m.rec >= 0.8 && m.prec >= 0.5;
    // Dhikr must be close to word for word, so a personal dua is not mistaken for one.
    if (m.kind === 'dhikr') return m.rec >= 0.8 && m.prec >= 0.35;
    // A few words inside a long stretch of ayat is too loose unless nearly every word fits.
    if (m.prec < 0.2 && m.rec < 0.9) return false;
    return m.rec >= 0.55 && m.total >= 0.5;
  }

  // ctx: { standing, expect, last, blocks }
  function match(text, ctx) {
    var T = norm(text);
    var letters = T.replace(/ /g, '').length;
    if (letters < 2) return { kind: 'none' };
    if (JUNK.some(function (j) { return T.indexOf(j) >= 0; })) return { kind: 'none' };
    var Tb = bigrams(T);
    var q = searchQuran(T, Tb, ctx);
    var d = searchDhikr(Tb, ctx);
    if (q) q.total += ctx.standing ? 0.08 : 0;
    if (d) d.total += ctx.standing ? 0 : 0.08;
    var qOk = good(q, letters), dOk = good(d, letters);
    if (qOk && (!dOk || q.total >= d.total)) return q;
    if (dOk) return d;
    return { kind: 'other', words: T.split(' ').length };
  }

  // ---------- Recording ----------
  function Capture(ctx, source) {
    var self = this;
    this.sr = ctx.sampleRate;
    this.active = false;
    this.pre = [];
    this.chunks = [];
    this.preMax = Math.ceil(0.5 * this.sr / 4096) + 1;
    this.onTooLong = null;
    this.proc = ctx.createScriptProcessor(4096, 1, 1);
    this.proc.onaudioprocess = function (e) {
      var d = new Float32Array(e.inputBuffer.getChannelData(0));
      if (self.active) {
        self.chunks.push(d);
        if (self.chunks.length * 4096 / self.sr > 15 && self.onTooLong) self.onTooLong();
      } else {
        self.pre.push(d);
        if (self.pre.length > self.preMax) self.pre.shift();
      }
    };
    source.connect(this.proc);
    this.proc.connect(ctx.destination);
  }
  Capture.prototype.start = function () { this.active = true; this.chunks = this.pre.slice(); this.pre = []; };
  Capture.prototype.take = function (keepGoing) {
    var c = this.chunks;
    this.chunks = [];
    this.active = !!keepGoing;
    return c;
  };
  Capture.prototype.cancel = function () { this.active = false; this.chunks = []; };
  Capture.prototype.close = function () { try { this.proc.disconnect(); } catch (e) { /* ignore */ } this.proc.onaudioprocess = null; };

  function toWav(chunks, sr) {
    var len = 0;
    chunks.forEach(function (c) { len += c.length; });
    var ratio = sr / 16000;
    var outLen = Math.floor(len / ratio);
    var data = new Float32Array(len), off = 0;
    chunks.forEach(function (c) { data.set(c, off); off += c.length; });
    var buf = new ArrayBuffer(44 + outLen * 2);
    var v = new DataView(buf);
    function str(o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
    str(0, 'RIFF'); v.setUint32(4, 36 + outLen * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    str(36, 'data'); v.setUint32(40, outLen * 2, true);
    for (var i = 0; i < outLen; i++) {
      var a = Math.floor(i * ratio), b = Math.min(len, Math.floor((i + 1) * ratio)), sum = 0;
      for (var j = a; j < b; j++) sum += data[j];
      var x = Math.max(-1, Math.min(1, sum / Math.max(1, b - a)));
      v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true);
    }
    return new Blob([buf], { type: 'audio/wav' });
  }

  // ---------- Helper calls ----------
  function call(path, blob, query) {
    if (!CONFIG.apiUrl) return Promise.reject(new Error('no helper'));
    var ctrl = new AbortController();
    var t = setTimeout(function () { ctrl.abort(); }, 15000);
    var url = CONFIG.apiUrl.replace(/\/$/, '') + path + (query ? '?' + query : '');
    return fetch(url, { method: 'POST', body: blob, headers: { 'Content-Type': 'audio/wav' }, signal: ctrl.signal })
      .then(function (r) {
        clearTimeout(t);
        return r.json().then(function (j) {
          if (!r.ok) throw new Error(j.error || ('helper ' + r.status));
          return j.text || '';
        });
      }, function (e) { clearTimeout(t); throw e; });
  }
  function transcribe(blob, prompt) {
    return call('/transcribe', blob, prompt ? 'prompt=' + encodeURIComponent(prompt.slice(0, 200)) : '');
  }
  function translate(blob) { return call('/translate', blob, ''); }

  window.SalahLive = {
    norm: norm, match: match, load: load, Q: Q, Capture: Capture, toWav: toWav,
    transcribe: transcribe, translate: translate,
    enabled: function () { return !!CONFIG.apiUrl; },
  };
})();
