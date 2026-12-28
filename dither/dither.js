/* Dither: a gradient drawn by a shader, without the steps.
   MIT. No dependencies, no build step.

   <canvas data-dither
           style="--dither-from:#000000; --dither-to:#262633; --dither-angle:180deg"></canvas>
*/
(function (root) {
  'use strict';

  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}';

  var FRAG = [
    'precision highp float;',
    'uniform vec2 uRes;',
    'uniform vec3 uFrom;',
    'uniform vec3 uTo;',
    'uniform float uAngle;',
    'uniform float uAmount;',
    'float hash(vec2 p){',
    '  p = fract(p * vec2(443.8975, 397.2973));',
    '  p += dot(p, p.yx + 19.19);',
    '  return fract((p.x + p.y) * p.x);',
    '}',
    'void main(){',
    '  vec2 uv = vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y);',
    '  float a = radians(uAngle);',
    '  vec2 d = vec2(sin(a), -cos(a));',
    '  float t = 0.5 + dot(uv - 0.5, d) / (abs(d.x) + abs(d.y));',
    '  t = clamp(t, 0.0, 1.0);',
    '  vec3 c = mix(uFrom, uTo, t);',
    '  float n = (hash(gl_FragCoord.xy) - 0.5) / 255.0 * uAmount;',
    '  gl_FragColor = vec4(c + n, 1.0);',
    '}'
  ].join('\n');

  var scratch = null;

  function rgb(color) {
    if (!scratch) {
      scratch = document.createElement('canvas');
      scratch.width = 1;
      scratch.height = 1;
    }
    var ctx = scratch.getContext('2d');
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#000000';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    var d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0] / 255, d[1] / 255, d[2] / 255];
  }

  function setting(style, name, fallback) {
    var v = style.getPropertyValue(name).trim();
    return v || fallback;
  }

  function options(canvas) {
    var style = getComputedStyle(canvas);
    var amount = parseFloat(setting(style, '--dither-amount', '1'));
    var angle = parseFloat(setting(style, '--dither-angle', '180deg'));
    return {
      from: rgb(setting(style, '--dither-from', '#000000')),
      to: rgb(setting(style, '--dither-to', '#1e1e28')),
      angle: isNaN(angle) ? 180 : angle,
      amount: isNaN(amount) ? 1 : Math.min(1, Math.max(0, amount))
    };
  }

  function size(canvas) {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(root.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(rect.width * dpr));
    var h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    return { w: w, h: h };
  }

  var warned = false;

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !warned) {
      warned = true;
      if (typeof console !== 'undefined') {
        console.warn('[dither] shader did not compile, falling back to the 2D gradient', gl.getShaderInfoLog(s));
      }
    }
    return s;
  }

  function program(gl) {
    var p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(p, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    return {
      program: p,
      uRes: gl.getUniformLocation(p, 'uRes'),
      uFrom: gl.getUniformLocation(p, 'uFrom'),
      uTo: gl.getUniformLocation(p, 'uTo'),
      uAngle: gl.getUniformLocation(p, 'uAngle'),
      uAmount: gl.getUniformLocation(p, 'uAmount')
    };
  }

  /* WebGL has no dither of its own, which is the whole reason this exists.
     A 2D canvas is dithered by the browser, so the fallback is already smooth. */
  function drawGL(canvas) {
    var gl = canvas.__ditherGL;
    if (!gl) {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
      if (!gl) return false;
      var built = program(gl);
      if (!built) return false;
      canvas.__ditherGL = gl;
      canvas.__ditherProgram = built;
    }
    var s = size(canvas);
    var o = options(canvas);
    var b = canvas.__ditherProgram;
    gl.viewport(0, 0, s.w, s.h);
    gl.useProgram(b.program);
    gl.uniform2f(b.uRes, s.w, s.h);
    gl.uniform3f(b.uFrom, o.from[0], o.from[1], o.from[2]);
    gl.uniform3f(b.uTo, o.to[0], o.to[1], o.to[2]);
    gl.uniform1f(b.uAngle, o.angle);
    gl.uniform1f(b.uAmount, o.amount);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  }

  function draw2D(canvas) {
    var s = size(canvas);
    var ctx = canvas.getContext('2d');
    var o = options(canvas);
    var rad = (o.angle * Math.PI) / 180;
    var dx = Math.sin(rad);
    var dy = -Math.cos(rad);
    var half = Math.max(s.w, s.h);
    var cx = s.w / 2;
    var cy = s.h / 2;
    var g = ctx.createLinearGradient(cx - dx * half, cy - dy * half, cx + dx * half, cy + dy * half);
    g.addColorStop(0, 'rgb(' + Math.round(o.from[0] * 255) + ',' + Math.round(o.from[1] * 255) + ',' + Math.round(o.from[2] * 255) + ')');
    g.addColorStop(1, 'rgb(' + Math.round(o.to[0] * 255) + ',' + Math.round(o.to[1] * 255) + ',' + Math.round(o.to[2] * 255) + ')');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s.w, s.h);
  }

  function draw(canvas) {
    if (!drawGL(canvas)) draw2D(canvas);
    return canvas;
  }

  /* What the eye reads as a band is a hard edge: a row that is suddenly a whole
     level brighter than the row above it. So the number is the biggest jump in
     average brightness between one row and the next, read from the canvas's own
     buffer rather than from a screenshot. */
  function measure(canvas) {
    draw(canvas);
    var w = canvas.width;
    var h = canvas.height;
    var px;
    var gl = canvas.__ditherGL;
    if (gl) {
      px = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    } else {
      px = canvas.getContext('2d').getImageData(0, 0, w, h).data;
    }

    var rows = new Array(h);
    var x = w >> 1;
    var column = new Array(h);
    for (var y = 0; y < h; y++) {
      var sum = 0;
      for (var i = 0; i < w; i++) {
        var p = (y * w + i) * 4;
        sum += px[p] + px[p + 1] + px[p + 2];
      }
      rows[y] = sum / (w * 3);
      column[y] = px[(y * w + x) * 4];
    }

    var jump = 0;
    for (var j = 1; j < h; j++) {
      var d = Math.abs(rows[j] - rows[j - 1]);
      if (d > jump) jump = d;
    }

    var changes = 0;
    for (var k = 1; k < h; k++) if (column[k] !== column[k - 1]) changes++;

    return {
      rows: h,
      maxJump: Math.round(jump * 100) / 100,
      changes: changes,
      rowsPerChange: Math.round((h / (changes + 1)) * 10) / 10,
      values: new Set(column).size
    };
  }

  function attach(canvas) {
    if (!canvas || canvas.hasAttribute('data-dither-ready')) return canvas;
    canvas.setAttribute('data-dither-ready', '');
    draw(canvas);
    if (typeof ResizeObserver === 'function') {
      var last = Math.round(canvas.getBoundingClientRect().width) + 'x' +
        Math.round(canvas.getBoundingClientRect().height);
      var observer = new ResizeObserver(function () {
        var r = canvas.getBoundingClientRect();
        var key = Math.round(r.width) + 'x' + Math.round(r.height);
        if (key === last) return;
        last = key;
        draw(canvas);
      });
      observer.observe(canvas);
      canvas.__ditherRO = observer;
    }
    return canvas;
  }

  /* Unmounting a component must not leave an observer on a node that is gone. */
  function detach(canvas) {
    if (!canvas) return canvas;
    if (canvas.__ditherRO) {
      canvas.__ditherRO.disconnect();
      canvas.__ditherRO = null;
    }
    canvas.removeAttribute('data-dither-ready');
    return canvas;
  }

  function init(scope) {
    var list = (scope || document).querySelectorAll('[data-dither]');
    for (var i = 0; i < list.length; i++) attach(list[i]);
    return list.length;
  }

  root.Dither = { attach: attach, detach: detach, init: init, draw: draw, measure: measure };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { init(); });
    } else {
      init();
    }
  }
})(typeof window !== 'undefined' ? window : this);
