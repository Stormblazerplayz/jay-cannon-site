{
  const all = (q, from = document) => [...from.querySelectorAll(q)];

  // The home page has parts 1 to 4. The image library page has part 5.
  if (document.querySelector('.panels')) {
  // 1. Panels slide open on hover, tap or keyboard focus. One is always open.
  const panels = all('.panel');
  const openPanel = p => panels.forEach(x => {
    x.classList.toggle('on', x === p);
    x.querySelector('h2 button').setAttribute('aria-expanded', x === p);
  });
  panels.forEach(p => {
    p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') openPanel(p); });
    const b = p.querySelector('h2 button');
    b.addEventListener('click', () => openPanel(p));
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) openPanel(p); });
  });
  openPanel(panels[0]);

  // 2. The cover row. The right arrow starts over once the last book is showing.
  const slider = document.querySelector('.slider'), track = slider.querySelector('.track');
  const prev = slider.querySelector('.prev'), next = slider.querySelector('.next');
  const covers = all('a', track);
  const max = () => track.scrollWidth - track.clientWidth;
  const update = () => {
    prev.hidden = track.scrollLeft < 8;
    next.hidden = max() < 8;
  };
  const move = way => track.scrollBy({ left: way * track.clientWidth * .6 });
  prev.onclick = () => move(-1);
  next.onclick = () => track.scrollLeft > max() - 8 ? track.scrollTo({ left: 0 }) : move(1);
  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener('keydown', e => {
    const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    const to = way && covers[covers.indexOf(document.activeElement) + way];
    if (to) { e.preventDefault(); to.focus(); to.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  });
  new ResizeObserver(update).observe(track);
  update();

  // 3. A cover opens that book's details under the row. Pressing it again closes them.
  const infos = all('.info');
  const showBook = id => {
    infos.forEach(i => { i.hidden = i.id !== id; });
    covers.forEach(c => c.setAttribute('aria-expanded', c.hash === '#' + id));
  };
  const clearHash = () => { try { history.replaceState(null, '', '#more-books'); } catch {} };
  covers.forEach(c => {
    c.setAttribute('aria-controls', c.hash.slice(1));
    c.addEventListener('click', e => {
      if (c.getAttribute('aria-expanded') === 'true') { e.preventDefault(); showBook(''); clearHash(); }
      else if (location.hash === c.hash) { e.preventDefault(); route(); }
    });
  });
  infos.forEach(i => {
    const close = document.createElement('button');
    close.type = 'button'; close.className = 'close'; close.textContent = 'Close';
    close.setAttribute('aria-label', 'Close ' + i.querySelector('h3').textContent);
    close.onclick = () => { showBook(''); clearHash(); covers.find(c => c.hash === '#' + i.id).focus(); };
    i.append(close);
  });
  showBook('');

  // 4. Shared links such as #alien-hitman open that book.
  const route = () => {
    const id = location.hash.slice(1), el = id && document.getElementById(id);
    if (!el || !el.classList.contains('info')) return;
    showBook(id);
    covers.find(c => c.hash === '#' + id).scrollIntoView({ block: 'nearest', inline: 'center' });
    document.getElementById('more-books').scrollIntoView();
  };
  addEventListener('hashchange', route);
  route();
  }

  if (document.querySelector('.viewer')) {
  // 5. Image library: pictures and the trailer open large. Arrows, arrow keys, swipe and Escape all work.
  const shots = all('.shots a'), viewer = document.querySelector('.viewer');
  const stage = viewer.querySelector('.stage'), what = viewer.querySelector('.what'), count = viewer.querySelector('.count');
  let at = 0;
  const show = i => {
    at = (i + shots.length) % shots.length;
    const link = shots[at], thumb = link.querySelector('img'), film = link.parentNode.classList.contains('film');
    const item = document.createElement(film ? 'video' : 'img');
    if (film) { item.controls = true; item.playsInline = true; item.poster = thumb.src; item.setAttribute('aria-label', thumb.alt); }
    else { item.alt = thumb.alt; item.className = link.parentNode.classList.contains('sq') ? 'sq' : 'tall'; }
    item.src = link.href;
    stage.replaceChildren(item);
    if (film) item.play().catch(() => {});
    what.textContent = thumb.alt;
    count.textContent = (at + 1) + ' of ' + shots.length;
  };
  const step = way => show(at + way);
  shots.forEach((a, i) => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !viewer.showModal) return;
    e.preventDefault();
    viewer.showModal();
    document.documentElement.style.overflow = 'hidden';
    show(i);
  }));
  viewer.querySelector('.back').onclick = () => step(-1);
  viewer.querySelector('.side.on').onclick = () => step(1);
  const tidy = () => {
    if (!stage.firstChild) return;
    stage.replaceChildren();
    document.documentElement.style.overflow = '';
    shots[at].focus();
  };
  const shut = () => { viewer.close(); tidy(); };
  viewer.querySelector('.shut').onclick = shut;
  viewer.addEventListener('close', tidy);
  viewer.addEventListener('click', e => { if (e.target === stage || e.target.tagName === 'FIGURE') shut(); });
  viewer.addEventListener('keydown', e => {
    const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (way && e.target.tagName !== 'VIDEO') { e.preventDefault(); step(way); }
  });
  let from = null;
  stage.addEventListener('touchstart', e => { from = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  stage.addEventListener('touchend', e => {
    const far = from === null ? 0 : e.changedTouches[0].clientX - from;
    if (Math.abs(far) > 50 && e.target.tagName !== 'VIDEO') step(far < 0 ? 1 : -1);
    from = null;
  });

  }

  // 6. Back to top button.
  const up = document.querySelector('.up');
  const showUp = () => up.classList.toggle('show', scrollY > 500);
  addEventListener('scroll', showUp, { passive: true });
  showUp();
}
