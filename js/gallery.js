const gallery = document.querySelector('.gallery');
if (gallery) {
  const cards = [...gallery.querySelectorAll('.gallery-card')];
  const filters = document.querySelector('.gallery-filters');
  const categoryLinks = [...filters.querySelectorAll('a[data-category]')];
  const controls = gallery.querySelector('.gallery-controls');
  const more = controls.querySelector('button');
  const count = controls.querySelector('.gallery-count');
  const pageSize = 36;
  let matching = [];
  let visible = 0;
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && visible < matching.length) revealNext(false);
  }, {rootMargin: '0px 0px 160px 0px'}) : null;

  for (const card of cards) {
    const image = card.querySelector('img');
    if (!image) continue;
    const updateImage = () => {
      card.classList.toggle('has-image', image.naturalWidth >= 48 && image.naturalHeight >= 48);
      if (!card.classList.contains('has-image')) image.hidden = true;
    };
    image.addEventListener('load', updateImage, {once: true});
    image.addEventListener('error', updateImage, {once: true});
    if (image.complete) updateImage();
  }

  function revealNext(moveFocus) {
    const first = visible;
    visible = Math.min(visible + pageSize, matching.length);
    for (let index = first; index < visible; index++) matching[index].hidden = false;
    if (moveFocus && first < visible) matching[first].querySelector('a').focus();
    count.textContent = matching.length ? `${visible} / ${matching.length}개 글` : '이 카테고리에 글이 없습니다.';
    more.hidden = visible === matching.length;
    observer?.disconnect();
    if (!more.hidden) observer?.observe(controls);
  }

  function applyCategory() {
    observer?.disconnect();
    const requested = new URLSearchParams(location.search).get('category');
    const oldAnchor = location.hash.slice(1);
    const selected = categoryLinks.find(link => requested === null
      ? link.dataset.categoryAnchor === oldAnchor
      : link.dataset.category === requested) || categoryLinks[0];
    const category = selected.dataset.category;
    for (const link of categoryLinks) {
      if (link === selected) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    for (const card of cards) card.hidden = true;
    matching = category ? cards.filter(card => card.dataset.categories.split('|').includes(category)) : cards;
    visible = 0;
    revealNext(false);
  }

  filters.addEventListener('click', event => {
    const link = event.target.closest('a[data-category]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.getAttribute('aria-current') === 'true') return;
    history.pushState(null, '', link.href);
    applyCategory();
  });
  more.addEventListener('click', () => revealNext(true));
  window.addEventListener('popstate', applyCategory);
  window.addEventListener('hashchange', applyCategory);
  controls.hidden = false;
  applyCategory();
}
