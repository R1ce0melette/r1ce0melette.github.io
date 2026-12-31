// Transforms the grouped tags listing (tag heading + its posts) into a tag
// cloud: only the tags are shown, and clicking a tag reveals its posts in a
// panel below the cloud.
document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var headings = document.querySelectorAll('h3[id^="tag:"]');
  if (!headings.length) return;

  var first = headings[0];

  var cloud = document.createElement('div');
  cloud.className = 'tag-cloud';
  first.parentNode.insertBefore(cloud, first);

  var panel = document.createElement('div');
  panel.className = 'tag-panel';
  panel.setAttribute('aria-live', 'polite');
  cloud.parentNode.insertBefore(panel, cloud.nextSibling);

  headings.forEach(function (h) {
    var label = h.querySelector('.md-tag');
    var name = label ? label.textContent.trim() : h.textContent.trim();

    var chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'tag-chip';
    chip.textContent = name;

    var list = h.nextElementSibling;
    var posts = list ? list.outerHTML : '';

    chip.addEventListener('click', function () {
      var active = cloud.querySelector('.tag-chip.active');
      if (active === chip) {
        chip.classList.remove('active');
        panel.innerHTML = '';
        return;
      }
      if (active) active.classList.remove('active');
      chip.classList.add('active');
      panel.innerHTML = posts;
    });

    cloud.appendChild(chip);
    h.remove();
    if (list) list.remove();
  });
});
