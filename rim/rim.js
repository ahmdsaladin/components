/* Rim: a focus ring that cannot be clipped and cannot disappear.
   MIT. No dependencies, no build step.

   <div data-rim> ...focusable things... </div>
   <script src="rim.js"></script>

   The stylesheet draws the ring. This file only answers one question: does
   something above this element clip it? If it does, the ring is drawn inside
   the element instead, where nothing can cut it.
*/
(function (root) {
  'use strict';

  var INSET = 'data-rim-inset';
  var CLIPS = /hidden|clip|auto|scroll/;

  function offsetOf(el) {
    var v = parseFloat(getComputedStyle(el).getPropertyValue('--rim-offset'));
    return isNaN(v) ? 3 : v;
  }

  /* True when the element is close enough to a clipping edge that a ring drawn
     outside its box would be cut. */
  function willClip(el, offset) {
    var box = el.getBoundingClientRect();
    var need = offset + 2;
    var node = el.parentElement;
    while (node && node !== document.documentElement) {
      var cs = getComputedStyle(node);
      if (CLIPS.test(cs.overflowX) || CLIPS.test(cs.overflowY)) {
        var nb = node.getBoundingClientRect();
        var room = Math.min(
          box.left - nb.left,
          nb.right - box.right,
          box.top - nb.top,
          nb.bottom - box.bottom
        );
        if (room < need) return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  function check(el) {
    if (!el || el.nodeType !== 1) return;
    if (willClip(el, offsetOf(el))) el.setAttribute(INSET, '');
    else el.removeAttribute(INSET);
  }

  function onFocus(event) {
    check(event.target);
  }

  function onBlur(event) {
    if (event.target && event.target.removeAttribute) event.target.removeAttribute(INSET);
  }

  function init() {
    document.addEventListener('focusin', onFocus, true);
    document.addEventListener('focusout', onBlur, true);
  }

  root.Rim = { check: check };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof window !== 'undefined' ? window : this);
