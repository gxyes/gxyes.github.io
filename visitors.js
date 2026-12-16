(() => {
  'use strict';

  const map = document.querySelector('#visitor-map');
  const count = document.querySelector('#visitor-count');
  const status = document.querySelector('#visitor-status');

  // The map request records the visit and returns the updated total and map.
  // Reuse the response for the expanded view so opening it never counts again.
  fetch(map.dataset.source, {credentials: 'omit', cache: 'no-store'})
    .then(response => {
      if (!response.ok) throw new Error('Visitor map request failed');
      return response.text();
    })
    .then(source => {
      const svg = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement;
      const total = svg.getAttribute('aria-label')?.match(/^Stats4U: World ([\d,\s]+)$/i);
      if (svg.localName !== 'svg' || !total) throw new Error('Unexpected visitor map response');

      const url = URL.createObjectURL(new Blob([source], {type: 'image/svg+xml'}));
      map.addEventListener('load', () => {
        URL.revokeObjectURL(url);
        count.textContent = total[1].trim();
        map.hidden = false;
        status.hidden = true;
      }, {once: true});
      map.addEventListener('error', () => {
        URL.revokeObjectURL(url);
        status.textContent = 'Visitor statistics are temporarily unavailable.';
      }, {once: true});
      map.src = url;
    })
    .catch(() => {
      status.textContent = 'Visitor statistics are temporarily unavailable.';
    });
})();
