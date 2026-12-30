// Keep native links as a full-size, no-JavaScript fallback.
document.querySelectorAll('.walkthrough-play').forEach(function (link) {
  var image = link.querySelector('img');
  var control = link.querySelector('.walkthrough-control');
  var action = link.querySelector('.walkthrough-action');
  var duration = Number(link.getAttribute('data-duration-ms'));
  if (!image || !control || !action || !(duration > 0)) return;

  var poster = image.getAttribute('src');
  var playLabel = action.textContent;
  var playAriaLabel = link.getAttribute('aria-label');
  var timer;
  var cleanup;
  var plays = 0;

  function showControl(isReplay) {
    control.hidden = false;
    action.textContent = isReplay ? link.getAttribute('data-replay-label') : playLabel;
    link.setAttribute('aria-label', isReplay ? link.getAttribute('data-replay-aria-label') : playAriaLabel);
  }

  link.addEventListener('click', function (event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
    event.preventDefault();
    clearTimeout(timer);
    if (cleanup) cleanup();

    var url = new URL(link.href);
    plays += 1;
    // A distinct URL restarts the animation even if the previous image is cached.
    if (plays > 1) url.searchParams.set('replay', String(plays));
    control.hidden = true;
    link.setAttribute('aria-label', link.getAttribute('data-replay-aria-label'));

    function finishLoad() {
      cleanup();
      timer = setTimeout(function () { showControl(true); }, duration);
    }
    function failLoad() {
      cleanup();
      image.src = poster;
      showControl(false);
    }
    cleanup = function () {
      image.removeEventListener('load', finishLoad);
      image.removeEventListener('error', failLoad);
      cleanup = undefined;
    };
    image.addEventListener('load', finishLoad);
    image.addEventListener('error', failLoad);
    image.src = url.href;
  });
});
