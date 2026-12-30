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

  /* One observer and one scroll listener per scrolling root, not per element.
     A page with forty reveals used to carry forty of each; nothing about a
     reveal needs its own. */
  var groups = [];

  function groupFor(scroller) {
    for (var i = 0; i < groups.length; i++) {
      if (groups[i].scroller === scroller) return groups[i];
    }
    var group = {
      scroller: scroller,
      host: scroller || root,
      elements: [],
      observer: null,
      ticking: 0
    };

    if (typeof IntersectionObserver === 'function') {
      group.observer = new IntersectionObserver(function (entries) {
        for (var j = 0; j < entries.length; j++) {
          if (entries[j].isIntersecting) reveal(entries[j].target, group);
        }
      }, { root: scroller, rootMargin: '0px 0px -8% 0px', threshold: 0 });
    }

    group.onScroll = function () {
      if (group.ticking) return;
      group.ticking = root.requestAnimationFrame(function () {
        group.ticking = 0;
        var edge = edgeOf(group);
        for (var k = group.elements.length - 1; k >= 0; k--) {
          var el = group.elements[k];
          if (el.getBoundingClientRect().top < edge) reveal(el, group);
        }
      });
    };

    group.host.addEventListener('scroll', group.onScroll, { passive: true });
    groups.push(group);
    return group;
  }

  function edgeOf(group) {
    return group.scroller
      ? group.scroller.getBoundingClientRect().bottom
      : root.innerHeight;
  }

  function releaseIfIdle(group) {
    if (group.elements.length) return;
    if (group.observer) group.observer.disconnect();
    group.host.removeEventListener('scroll', group.onScroll);
    if (group.ticking) root.cancelAnimationFrame(group.ticking);
    var at = groups.indexOf(group);
    if (at > -1) groups.splice(at, 1);
  }

  function reveal(el, group) {
    if (el.hasAttribute(REVEALED)) return;
    el.setAttribute(REVEALED, '');
    var at = group.elements.indexOf(el);
    if (at > -1) group.elements.splice(at, 1);
    if (group.observer) group.observer.unobserve(el);
    el.__curtainGroup = null;
    releaseIfIdle(group);
  }

  function attach(el) {
    if (!el || el.hasAttribute('data-curtain-ready')) return el;
    el.setAttribute('data-curtain-ready', '');

    /* No observer, or the visitor asked for less motion: leave the content
       alone. Nothing in this file can hide content on its own. */
    if (reduced() || typeof IntersectionObserver !== 'function') return el;

    var scroller = scrollParent(el);

    /* Already on screen at load. Reveal it and never hide it: the most common
       way to strand content is to arm something the visitor can already see.
       This happens before a group exists, so an element that needs nothing from
       the page does not create anything on it. */
    var edge = scroller ? scroller.getBoundingClientRect().bottom : root.innerHeight;
    if (el.getBoundingClientRect().top < edge) {
      el.setAttribute(REVEALED, '');
      return el;
    }

    var group = groupFor(scroller);
    el.setAttribute(ARMED, '');
    group.elements.push(el);
    el.__curtainGroup = group;
    if (group.observer) group.observer.observe(el);
    return el;
  }

  function detach(el) {
    if (!el) return el;
    var group = el.__curtainGroup;
    if (group) {
      var at = group.elements.indexOf(el);
      if (at > -1) group.elements.splice(at, 1);
      if (group.observer) group.observer.unobserve(el);
      releaseIfIdle(group);
    }
    el.__curtainGroup = null;
    el.removeAttribute('data-curtain-ready');
    el.removeAttribute(ARMED);
    return el;
  }

  function init(scope) {
    var els = (scope || document).querySelectorAll('[data-curtain]');
    for (var i = 0; i < els.length; i++) attach(els[i]);
    return els.length;
  }

  root.Curtain = { attach: attach, detach: detach, init: init };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { init(); });
    } else {
      init();
    }
  }
})(typeof window !== 'undefined' ? window : this);
