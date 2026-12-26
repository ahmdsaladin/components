/* Curtain: reveal on scroll that cannot strand content.
   MIT. No dependencies, no build step.

   Put data-curtain on any element. That is the whole API.

   <p data-curtain>The content is here in the HTML, so it is visible
   before this script runs, and it stays visible if the script never runs.</p>
*/
(function (root) {
  'use strict';

  var ARMED = 'data-curtain-armed';
  var REVEALED = 'data-curtain-revealed';

  function reduced() {
    return typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function scrollParent(el) {
    var node = el.parentElement;
    while (node && node !== document.body && node !== document.documentElement) {
      var oy = getComputedStyle(node).overflowY;
      if (oy === 'auto' || oy === 'scroll') return node;
      node = node.parentElement;
    }
    return null;
  }

  function attach(el) {
    if (el.hasAttribute('data-curtain-ready')) return el;
    el.setAttribute('data-curtain-ready', '');

    /* No observer, or the visitor asked for less motion: leave the content
       alone. Nothing in this file can hide content on its own. */
    if (reduced() || typeof IntersectionObserver !== 'function') return el;

    var scroller = scrollParent(el);

    function edge() {
      return scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight;
    }

    /* Already on screen at load. Reveal it and never hide it: the most common
       way to strand content is to arm something the visitor can already see. */
    if (el.getBoundingClientRect().top < edge()) {
      el.setAttribute(REVEALED, '');
      return el;
    }

    var ticking = 0;
    var observer = null;
    var host = scroller || window;

    function stop() {
      if (observer) { observer.disconnect(); observer = null; }
      host.removeEventListener('scroll', onScroll);
    }

    function show() {
      if (el.hasAttribute(REVEALED)) return;
      el.setAttribute(REVEALED, '');
      stop();
    }

    /* Second path to the same outcome. If the observer is ever missed, a plain
       rectangle check on scroll still reveals it. */
    function check() {
      ticking = 0;
      if (el.getBoundingClientRect().top < edge()) show();
    }

    function onScroll() {
      if (!ticking) ticking = requestAnimationFrame(check);
    }

    el.setAttribute(ARMED, '');

    observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) { show(); break; }
      }
    }, { root: scroller, rootMargin: '0px 0px -8% 0px', threshold: 0 });

    observer.observe(el);
    host.addEventListener('scroll', onScroll, { passive: true });

    return el;
  }

  function init(scope) {
    var els = (scope || document).querySelectorAll('[data-curtain]');
    for (var i = 0; i < els.length; i++) attach(els[i]);
    return els.length;
  }

  root.Curtain = { attach: attach, init: init };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { init(); });
    } else {
      init();
    }
  }
})(typeof window !== 'undefined' ? window : this);
