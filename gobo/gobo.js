/* Gobo: a pointer-follow light that stays inside its frame.
   MIT. No dependencies, no build step.

   <div data-gobo class="gobo">
     <div data-gobo-track class="gobo__track"> ...content... </div>
     <div data-gobo-glow class="gobo__glow"></div>
   </div>
*/
(function (root) {
  'use strict';

  var ACTIVE = 'data-gobo-active';

  /* One listener for the page, not three per light. A page with forty cards is
     one pointer, so it needs one pointermove handler; the frame under the
     pointer is found from the event target. */
  var frames = new Map();
  var active = null;
  var listening = false;

  function paint(state) {
    state.queued = 0;
    var frame = state.frame;
    /* The light is a child of the frame, not of the scrolling content, so the
       frame's box is the whole coordinate system. Nothing here has to know
       about scroll position, which is the point. */
    var box = frame.getBoundingClientRect();
    var x = state.x - box.left - frame.clientLeft;
    var y = state.y - box.top - frame.clientTop;
    state.glow.style.transform =
      'translate3d(calc(' + x + 'px - 50%), calc(' + y + 'px - 50%), 0)';
  }

  function schedule(state) {
    if (!state.queued) {
      state.queued = root.requestAnimationFrame(function () { paint(state); });
    }
  }

  function hide(frame) {
    if (!frame) return;
    frame.removeAttribute(ACTIVE);
    var state = frames.get(frame);
    if (state) state.seen = false;
    if (active === frame) active = null;
  }

  function follow(event) {
    if (event.pointerType === 'touch') return;
    var target = event.target;
    var frame = target && target.closest ? target.closest('[data-gobo]') : null;
    if (!frame) {
      if (active) hide(active);
      return;
    }
    var state = frames.get(frame);
    if (!state) return;
    if (active && active !== frame) hide(active);
    active = frame;
    state.x = event.clientX;
    state.y = event.clientY;
    if (!state.seen) {
      state.seen = true;
      frame.setAttribute(ACTIVE, '');
    }
    schedule(state);
  }

  /* The pointer leaving the window never produces a pointermove on the page, so
     the light would stay where it was. */
  function leavePage(event) {
    if (event.relatedTarget) return;
    if (active) hide(active);
  }

  function listen() {
    if (listening || typeof document === 'undefined') return;
    document.addEventListener('pointermove', follow, { passive: true });
    document.addEventListener('pointerdown', follow, { passive: true });
    document.addEventListener('pointerout', leavePage, true);
    document.addEventListener('pointercancel', leavePage, true);
    listening = true;
  }

  function unlisten() {
    if (!listening) return;
    document.removeEventListener('pointermove', follow);
    document.removeEventListener('pointerdown', follow);
    document.removeEventListener('pointerout', leavePage, true);
    document.removeEventListener('pointercancel', leavePage, true);
    listening = false;
  }

  function attach(frame) {
    if (!frame || frame.getAttribute('data-gobo-ready') === '1') return frame;
    var glow = frame.querySelector('[data-gobo-glow]');
    if (!glow) return frame;
    frame.setAttribute('data-gobo-ready', '1');
    frames.set(frame, { frame: frame, glow: glow, x: 0, y: 0, seen: false, queued: 0 });
    listen();
    return frame;
  }

  function detach(frame) {
    if (!frame) return frame;
    hide(frame);
    var state = frames.get(frame);
    if (state && state.queued) root.cancelAnimationFrame(state.queued);
    frames.delete(frame);
    frame.removeAttribute('data-gobo-ready');
    if (!frames.size) unlisten();
    return frame;
  }

  function init(scope) {
    var list = (scope || document).querySelectorAll('[data-gobo]');
    for (var i = 0; i < list.length; i++) attach(list[i]);
    return list.length;
  }

  root.Gobo = { attach: attach, detach: detach, init: init };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { init(); });
    } else {
      init();
    }
  }
})(typeof window !== 'undefined' ? window : this);
