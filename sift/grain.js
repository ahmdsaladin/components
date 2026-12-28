/* Sift: film grain that stays one device pixel, in plain HTML and CSS.
   MIT. No dependencies, no build step.

   <div class="sift" data-sift
        style="--sift-seed:7; --sift-size:1; --sift-intensity:.4; --sift-blend:soft-light"></div>

   Put it inside a positioned parent, after the content, and give the parent
   `isolation: isolate` so the blend mode has something to blend against.
*/
(function (root) {
  'use strict';

  var DEFAULTS = {
    seed: 7,
    size: 1,
    tone: 'mono',
    tile: 256,
    spread: 1,
    intensity: 0.4,
    blend: 'soft-light',
    animate: true,
    fps: 12
  };

  /* One algorithm, one copy. A PRNG rather than Math.random, so the same seed
     gives the same tile byte for byte on every machine and in every export. */
  function mulberry32(a) {
    var s = a >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), 1 | t);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var cache = {};
  var cached = 0;

  function keyOf(o) {
    return [o.seed, o.size, o.tone, o.tile, o.spread].join(':');
  }

  /* Build the tile once per distinct set of options. Two grain layers with the
     same look share one data URL instead of rasterising it twice. */
  function tile(options) {
    var o = {};
    for (var k in DEFAULTS) o[k] = options && options[k] != null ? options[k] : DEFAULTS[k];
    if (typeof document === 'undefined') return null;

    var key = keyOf(o);
    if (cache[key]) return cache[key];

    var edge = Math.max(2, Math.round(o.tile));
    var canvas = document.createElement('canvas');
    canvas.width = edge;
    canvas.height = edge;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;

    var image = ctx.createImageData(edge, edge);
    var data = image.data;
    var rand = mulberry32(o.seed * 2654435761);
    var cell = Math.max(1, Math.round(o.size));
    var amp = 127.5 * o.spread;
    var colour = o.tone === 'color';

    for (var y = 0; y < edge; y += cell) {
      for (var x = 0; x < edge; x += cell) {
        var base = 128 + (rand() - 0.5) * 2 * amp;
        var r = colour ? base + (rand() - 0.5) * 24 : base;
        var g = colour ? base + (rand() - 0.5) * 24 : base;
        var b = colour ? base + (rand() - 0.5) * 24 : base;
        var rc = Math.max(0, Math.min(255, Math.round(r)));
        var gc = Math.max(0, Math.min(255, Math.round(g)));
        var bc = Math.max(0, Math.min(255, Math.round(b)));
        var yEnd = Math.min(edge, y + cell);
        var xEnd = Math.min(edge, x + cell);
        for (var py = y; py < yEnd; py++) {
          var i = (py * edge + x) * 4;
          for (var px = x; px < xEnd; px++) {
            data[i] = rc;
            data[i + 1] = gc;
            data[i + 2] = bc;
            data[i + 3] = 255;
            i += 4;
          }
        }
      }
    }

    ctx.putImageData(image, 0, 0);
    var url = canvas.toDataURL('image/png');

    if (cached > 8) { cache = {}; cached = 0; }
    cache[key] = url;
    cached++;
    return url;
  }

  /* The tile is a 138KB base64 string. Setting it as an inline background-image
     on every layer puts a copy of it in every element's style attribute: forty
     grain layers is five and a half megabytes of DOM. The picture is identical
     for every layer that shares a look, so it lives once, on the root, as a
     custom property, and each element points at it. */
  var imageVars = {};
  var imageCount = 0;

  function imageVar(url, key) {
    var entry = imageVars[key];
    if (entry) {
      entry.users++;
      return entry.name;
    }
    imageCount++;
    var name = '--sift-image-' + imageCount;
    document.documentElement.style.setProperty(name, 'url(' + url + ')');
    imageVars[key] = { name: name, users: 1 };
    return name;
  }

  function releaseImageVar(key) {
    var entry = imageVars[key];
    if (!entry) return;
    entry.users--;
    if (entry.users > 0) return;
    document.documentElement.style.removeProperty(entry.name);
    delete imageVars[key];
  }

  function setting(style, name, fallback) {
    var v = style.getPropertyValue(name).trim();
    return v ? v : fallback;
  }

  function optionsOf(el) {
    var style = getComputedStyle(el);
    var size = parseFloat(setting(style, '--sift-size', String(DEFAULTS.size)));
    var intensity = parseFloat(setting(style, '--sift-intensity', String(DEFAULTS.intensity)));
    var fps = parseFloat(setting(style, '--sift-fps', String(DEFAULTS.fps)));
    var tileEdge = parseFloat(setting(style, '--sift-tile', String(DEFAULTS.tile)));
    var spread = parseFloat(setting(style, '--sift-spread', String(DEFAULTS.spread)));
    return {
      seed: parseFloat(setting(style, '--sift-seed', String(DEFAULTS.seed))) || DEFAULTS.seed,
      size: isNaN(size) ? DEFAULTS.size : size,
      tone: setting(style, '--sift-tone', DEFAULTS.tone),
      tile: isNaN(tileEdge) ? DEFAULTS.tile : tileEdge,
      spread: isNaN(spread) ? DEFAULTS.spread : spread,
      intensity: isNaN(intensity) ? DEFAULTS.intensity : Math.max(0, Math.min(1, intensity)),
      blend: setting(style, '--sift-blend', DEFAULTS.blend),
      fps: isNaN(fps) || fps <= 0 ? DEFAULTS.fps : fps,
      animate: setting(style, '--sift-animate', 'true') !== 'false'
    };
  }

  function reduced() {
    return typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* The tile is drawn at device resolution and laid out at tile / dpr CSS
     pixels, so one cell is one device pixel at 1x, at 2x and at 3x. */
  function paint(el) {
    var o = optionsOf(el);
    el.setAttribute('data-sift-painted', '');
    if (o.intensity <= 0) {
      el.style.backgroundImage = 'none';
      return el;
    }
    var url = tile(o);
    if (!url) return el;
    var dpr = Math.min(root.devicePixelRatio || 1, 4);
    var css = o.tile / dpr;
    var key = keyOf(o);
    if (el.__siftKey && el.__siftKey !== key) releaseImageVar(el.__siftKey);
    el.__siftKey = key;
    el.style.backgroundImage = 'var(' + imageVar(url, key) + ')';
    el.style.backgroundSize = css + 'px ' + css + 'px';
    el.style.setProperty('--sift-tile', css + 'px');
    el.style.opacity = String(o.intensity);
    el.style.mixBlendMode = o.blend;
    el.style.animationDuration = (1000 / o.fps) * 8 + 'ms';
    var visible = el.__siftVisible !== false;
    el.style.animationPlayState = o.animate && !reduced() && visible ? 'running' : 'paused';
    return el;
  }

  /* One listener for the page, not one per layer. A grain layer is a decoration
     that a page can use a dozen times; a dozen resize listeners, a dozen
     media-query listeners and a dozen intersection observers is a cost that
     scales with how often the component is used, and nothing about the
     component needs that. */
  var registry = {
    elements: [],
    resize: null,
    motion: null,
    observer: null,
    mq: null
  };

  function paintAll() {
    for (var i = 0; i < registry.elements.length; i++) paint(registry.elements[i]);
  }

  function onMotionChange() {
    var still = reduced();
    for (var i = 0; i < registry.elements.length; i++) {
      var el = registry.elements[i];
      if (!el.__siftVisible && el.__siftVisible !== undefined) continue;
      el.style.animationPlayState = still ? 'paused' : 'running';
    }
  }

  function startObserving() {
    if (!registry.resize && typeof root.addEventListener === 'function') {
      registry.resize = function () { paintAll(); };
      root.addEventListener('resize', registry.resize);
    }
    if (!registry.motion && typeof root.matchMedia === 'function') {
      registry.mq = root.matchMedia('(prefers-reduced-motion: reduce)');
      registry.motion = function () { onMotionChange(); };
      if (registry.mq.addEventListener) registry.mq.addEventListener('change', registry.motion);
      else if (registry.mq.addListener) registry.mq.addListener(registry.motion);
    }
    if (!registry.observer && typeof IntersectionObserver === 'function') {
      registry.observer = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          var entry = entries[i];
          var el = entry.target;
          el.__siftVisible = entry.isIntersecting;
          el.style.animationPlayState = entry.isIntersecting && !reduced() ? 'running' : 'paused';
        }
      }, { rootMargin: '120px' });
    }
  }

  function stopObservingIfIdle() {
    if (registry.elements.length) return;
    if (registry.resize) root.removeEventListener('resize', registry.resize);
    if (registry.motion && registry.mq) {
      if (registry.mq.removeEventListener) registry.mq.removeEventListener('change', registry.motion);
      else if (registry.mq.removeListener) registry.mq.removeListener(registry.motion);
    }
    if (registry.observer) registry.observer.disconnect();
    registry.resize = registry.motion = registry.observer = registry.mq = null;
  }

  /* ---- one set of page listeners, however many layers are used ---- */
  var subscribers = [];
  var shared = { resize: null, motion: null, mq: null, observer: null };
  var watched = new Map();

  function emitDensity() {
    for (var i = 0; i < subscribers.length; i++) {
      if (subscribers[i].density) subscribers[i].density();
    }
  }

  function emitMotion() {
    var still = reduced();
    for (var i = 0; i < subscribers.length; i++) {
      if (subscribers[i].motion) subscribers[i].motion(still);
    }
  }

  function onEntries(entries) {
    for (var i = 0; i < entries.length; i++) {
      var handler = watched.get(entries[i].target);
      if (handler) handler(entries[i].target, entries[i].isIntersecting);
    }
  }

  function ensureListeners() {
    if (!shared.resize && typeof root.addEventListener === 'function') {
      shared.resize = emitDensity;
      root.addEventListener('resize', shared.resize);
    }
    if (!shared.mq && typeof root.matchMedia === 'function') {
      shared.mq = root.matchMedia('(prefers-reduced-motion: reduce)');
      shared.motion = emitMotion;
      if (shared.mq.addEventListener) shared.mq.addEventListener('change', shared.motion);
      else if (shared.mq.addListener) shared.mq.addListener(shared.motion);
    }
    if (!shared.observer && typeof IntersectionObserver === 'function') {
      shared.observer = new IntersectionObserver(onEntries, { rootMargin: '120px' });
    }
  }

  function releaseListeners() {
    if (subscribers.length) return;
    if (shared.resize) root.removeEventListener('resize', shared.resize);
    if (shared.mq && shared.motion) {
      if (shared.mq.removeEventListener) shared.mq.removeEventListener('change', shared.motion);
      else if (shared.mq.removeListener) shared.mq.removeListener(shared.motion);
    }
    if (shared.observer) shared.observer.disconnect();
    shared.resize = shared.motion = shared.mq = shared.observer = null;
    watched.clear();
  }

  /* Every subscriber shares one resize listener, one motion listener and one
     intersection observer. A page can use a grain layer a dozen times without
     paying for a dozen of each. */
  function subscribe(handlers) {
    subscribers.push(handlers);
    ensureListeners();
    return {
      observe: function (el) {
        if (!handlers.visibility || !shared.observer) return;
        watched.set(el, handlers.visibility);
        shared.observer.observe(el);
      },
      unsubscribe: function () {
        var at = subscribers.indexOf(handlers);
        if (at > -1) subscribers.splice(at, 1);
        releaseListeners();
      }
    };
  }

  function attach(el) {
    if (!el || el.getAttribute('data-sift-ready') === '1') return el;
    el.setAttribute('data-sift-ready', '1');

    var sub = subscribe({
      density: function () { paint(el); },
      motion: function (still) {
        el.style.animationPlayState = still || el.__siftVisible === false ? 'paused' : 'running';
      },
      visibility: function (node, visible) {
        el.__siftVisible = visible;
        el.style.animationPlayState = visible && !reduced() ? 'running' : 'paused';
      }
    });
    sub.observe(el);
    el.__siftSub = sub;
    paint(el);
    return el;
  }

  function detach(el) {
    if (!el) return el;
    if (el.__siftSub) el.__siftSub.unsubscribe();
    if (shared.observer) shared.observer.unobserve(el);
    watched.delete(el);
    el.__siftSub = null;
    if (el.__siftKey) { releaseImageVar(el.__siftKey); el.__siftKey = null; }
    delete el.__siftVisible;
    el.removeAttribute('data-sift-ready');
    el.removeAttribute('data-sift-painted');
    return el;
  }

  function init(scope) {
    var els = (scope || document).querySelectorAll('[data-sift]');
    for (var i = 0; i < els.length; i++) attach(els[i]);
    return els.length;
  }

  function background(options) {
    var o = {};
    for (var k in DEFAULTS) o[k] = options && options[k] != null ? options[k] : DEFAULTS[k];
    var url = tile(o);
    if (!url) return 'none';
    return 'var(' + imageVar(url, keyOf(o)) + ')';
  }

  function releaseBackground(value) {
    var match = /var\((--sift-image-\d+)\)/.exec(value || '');
    if (!match) return;
    for (var key in imageVars) {
      if (imageVars[key].name === match[1]) { releaseImageVar(key); return; }
    }
  }

  root.Sift = {
    tile: tile,
    background: background,
    releaseBackground: releaseBackground,
    attach: attach,
    detach: detach,
    init: init,
    subscribe: subscribe,
    defaults: DEFAULTS
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { init(); });
    } else {
      init();
    }
  }
})(typeof window !== 'undefined' ? window : this);
