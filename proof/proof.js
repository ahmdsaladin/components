/* Proof: a page that prints, and that lands where it should when you jump to it.
   MIT. No dependencies, no build step.

   <header class="bar" data-proof-header>...</header>
   <script src="proof.js"></script>

   Proof.measure()      read the height of every [data-proof-header] and publish it
   Proof.headerHeight() the number it published
*/
(function (root) {
  'use strict';

  var VAR = '--proof-header';
  var queued = 0;

  function tallestHeader(selector) {
    var els = document.querySelectorAll(selector || '[data-proof-header]');
    var tallest = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var box = el.getBoundingClientRect();
      /* A header that is not pinned to the top of the viewport does not cover
         anything, so it does not offset anything either. */
      var style = getComputedStyle(el);
      var pinned = style.position === 'fixed' || style.position === 'sticky';
      if (pinned && box.height > tallest) tallest = box.height;
    }
    return Math.round(tallest);
  }

  /* One resize listener for the page, however many components are mounted.
     The React component subscribes here instead of adding its own. */
  var subscribers = [];
  var listening = false;

  function notify() {
    for (var i = 0; i < subscribers.length; i++) subscribers[i]();
  }

  function listen() {
    if (listening || typeof root.addEventListener !== 'function') return;
    root.addEventListener('resize', notify);
    root.addEventListener('orientationchange', notify);
    listening = true;
  }

  function unlisten() {
    if (!listening || subscribers.length) return;
    root.removeEventListener('resize', notify);
    root.removeEventListener('orientationchange', notify);
    listening = false;
  }

  function subscribe(fn) {
    subscribers.push(fn);
    listen();
    return {
      unsubscribe: function () {
        var at = subscribers.indexOf(fn);
        if (at > -1) subscribers.splice(at, 1);
        unlisten();
      }
    };
  }

  function schedule() {
    if (queued) return;
    queued = root.requestAnimationFrame
      ? root.requestAnimationFrame(function () { measure(); })
      : setTimeout(function () { measure(); }, 16);
  }

  function measure(selector) {
    queued = 0;
    var h = tallestHeader(selector);
    document.documentElement.style.setProperty(VAR, h + 'px');
    return h;
  }

  function headerHeight() {
    var v = getComputedStyle(document.documentElement).getPropertyValue(VAR);
    return parseFloat(v) || 0;
  }

  function init() {
    measure();
    subscribe(function () { measure(); });
    /* A header can change height without the window changing size: a font
       loading, a menu collapsing, a banner appearing. One observer covers
       every header on the page. */
    if (typeof root.ResizeObserver === 'function') {
      var ro = new root.ResizeObserver(schedule);
      var els = document.querySelectorAll('[data-proof-header]');
      for (var i = 0; i < els.length; i++) ro.observe(els[i]);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  }

  root.Proof = { measure: measure, headerHeight: headerHeight, subscribe: subscribe };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})(typeof window !== 'undefined' ? window : this);
