/* Grip: a scroll lock that holds the page still.
   MIT. No dependencies, no build step.

   Grip.lock()      stop the page scrolling, without moving it
   Grip.unlock()    put it back exactly where it was
   Grip.toggle(on)  the two above
   Grip.locked()    how many locks are held

   Locks nest: two dialogs opening and closing in any order leave the page in
   the state it started in.
*/
(function (root) {
  'use strict';

  var ATTR = 'data-grip';
  var depth = 0;
  var saved = null;

  function html() {
    return document.documentElement;
  }

  /* What the scrollbar is costing in width right now, or 0 on a page that has
     no scrollbar and on overlay scrollbars. */
  function gutter() {
    var d = html();
    var g = root.innerWidth - d.clientWidth;
    return g > 0 ? Math.round(g) : 0;
  }

  function offset() {
    return root.pageYOffset || html().scrollTop || 0;
  }

  function snapshot(el) {
    return { style: el.getAttribute('style') || '', had: el.hasAttribute('style') };
  }

  function putBack(el, s) {
    if (s.had) el.setAttribute('style', s.style);
    else el.removeAttribute('style');
  }

  function lock() {
    if (depth > 0) {
      depth++;
      return depth;
    }
    depth = 1;

    var d = html();
    var b = document.body;
    var g = gutter();
    var y = offset();

    saved = { y: y, gutter: g, html: snapshot(d), body: snapshot(b) };

    d.setAttribute(ATTR, '');
    d.style.setProperty('--grip-gutter', g + 'px');

    /* The page is pinned rather than told not to scroll. `overflow: hidden` on
       the document stops a mouse wheel and does nothing at all to a finger on
       iOS Safari, which is the browser where a scroll lock most often leaks. */
    b.style.position = 'fixed';
    b.style.top = -y + 'px';
    b.style.left = '0';
    b.style.right = '0';
    b.style.width = '100%';
    b.style.boxSizing = 'border-box';

    /* The scrollbar is gone, so the viewport is g pixels wider. Give that width
       back to the page, or every centred thing jumps sideways by half of it. */
    if (g) b.style.paddingRight = g + 'px';

    d.style.overflow = 'hidden';
    return depth;
  }

  function unlock() {
    if (depth === 0) return 0;
    depth--;
    if (depth > 0) return depth;

    var d = html();
    var b = document.body;
    var y = saved.y;

    putBack(b, saved.body);
    putBack(d, saved.html);
    d.removeAttribute(ATTR);
    d.style.removeProperty('--grip-gutter');

    /* Restore the position, not just the ability to scroll: the pinned body
       reports a scroll offset of 0, so the page would otherwise be back at the
       top. A smooth-scroll page is put back instantly, on purpose. */
    var behaviour = d.style.scrollBehavior;
    d.style.scrollBehavior = 'auto';
    root.scrollTo(0, y);
    if (behaviour) d.style.scrollBehavior = behaviour;
    else d.style.removeProperty('scroll-behavior');

    saved = null;
    return 0;
  }

  function toggle(on) {
    return on ? lock() : unlock();
  }

  root.Grip = {
    lock: lock,
    unlock: unlock,
    toggle: toggle,
    locked: function () { return depth; }
  };
})(typeof window !== 'undefined' ? window : this);
