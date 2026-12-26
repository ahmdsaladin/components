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

  function attach(frame) {
    if (!frame || frame.getAttribute('data-gobo-ready') === '1') return frame;
    var glow = frame.querySelector('[data-gobo-glow]');
    if (!glow) return frame;
    frame.setAttribute('data-gobo-ready', '1');

    var queued = 0;
    var clientX = 0;
    var clientY = 0;
    var seen = false;

    function paint() {
      queued = 0;
      /* The light is a child of the frame, not of the scrolling content, so
         the frame's box is the whole coordinate system. Nothing here has to
         know about scroll position, which is the point. */
      var box = frame.getBoundingClientRect();
      var x = clientX - box.left - frame.clientLeft;
      var y = clientY - box.top - frame.clientTop;
      glow.style.transform =
        'translate3d(calc(' + x + 'px - 50%), calc(' + y + 'px - 50%), 0)';
    }

    function schedule() {
      if (!queued) queued = requestAnimationFrame(paint);
    }

    function follow(event) {
      if (event.pointerType === 'touch') return;
      clientX = event.clientX;
      clientY = event.clientY;
      if (!seen) {
        seen = true;
        frame.setAttribute(ACTIVE, '');
      }
      schedule();
    }

    function hide(event) {
      if (event.pointerType === 'touch') return;
      frame.removeAttribute(ACTIVE);
    }

    frame.addEventListener('pointermove', follow, { passive: true });
    frame.addEventListener('pointerdown', follow, { passive: true });
    frame.addEventListener('pointerleave', hide, { passive: true });

    return frame;
  }

  function init(scope) {
    var frames = (scope || document).querySelectorAll('[data-gobo]');
    for (var i = 0; i < frames.length; i++) attach(frames[i]);
    return frames.length;
  }

  root.Gobo = { attach: attach, init: init };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { init(); });
    } else {
      init();
    }
  }
})(typeof window !== 'undefined' ? window : this);
