(() => {
  const stage = document.querySelector('.project-stage');
  const track = document.querySelector('#project-track');
  if (!stage || !track) return;
  const slides = [...track.querySelectorAll('.project-slide')];
  const tabs = [...document.querySelectorAll('.project-tab')];
  if (!slides.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const name = document.querySelector('#project-name');
  const category = document.querySelector('#project-category');
  const description = document.querySelector('#project-description');
  const status = document.querySelector('#project-status');
  const count = document.querySelector('#project-count');
  const caption = document.querySelector('.project-caption');
  const prev = document.querySelector('#project-prev');
  const next = document.querySelector('#project-next');
  const viewer = document.querySelector('#project-viewer');
  const viewerScreen = viewer.querySelector('.project-viewer-screen');
  const expand = document.querySelector('#project-expand');
  const motion = document.querySelector('.project-device-motion');
  let active = 0, target = null, settle = 0, frame = 0, drag = null;

  function clonePreview(slide) {
    const clone = slide.cloneNode(true);
    clone.classList.remove('is-active');
    clone.removeAttribute('aria-hidden');
    return clone;
  }
  slides.forEach((slide, i) => {
    const thumb = tabs[i]?.querySelector('.project-tab-preview');
    if (thumb) thumb.replaceChildren(clonePreview(slide));
  });

  function sync(index, initial = false) {
    if (index === active && !initial) return;
    active = index;
    const d = slides[index].dataset;
    stage.dataset.project = String(index);
    stage.style.setProperty('--progress', (index + 1) / slides.length * 100 + '%');
    name.textContent = d.name;
    category.textContent = d.category;
    description.textContent = d.description;
    status.textContent = d.status;
    count.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === index)));
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === index);
      slide.setAttribute('aria-hidden', String(i !== index));
    });
    if (!initial && !reduced.matches) {
      caption.classList.remove('is-changing');
      void caption.offsetWidth;
      caption.classList.add('is-changing');
    }
  }

  function nearest() {
    return Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / Math.max(1, track.clientWidth))));
  }
  function finishScroll() {
    clearTimeout(settle);
    target = null;
    sync(nearest());
  }
  function go(index) {
    index = (index + slides.length) % slides.length;
    target = index;
    sync(index);
    clearTimeout(settle);
    track.scrollTo({left: track.clientWidth * index, behavior: reduced.matches ? 'auto' : 'smooth'});
    settle = setTimeout(finishScroll, 750);
  }
  track.addEventListener('scroll', () => {
    if (target === null && !frame) frame = requestAnimationFrame(() => { frame = 0; sync(nearest()); });
    clearTimeout(settle);
    settle = setTimeout(finishScroll, 140);
  }, {passive: true});

  prev.addEventListener('click', () => go(active - 1));
  next.addEventListener('click', () => go(active + 1));
  tabs.forEach((tab, i) => tab.addEventListener('click', () => {
    go(i);
    stage.scrollIntoView({behavior: reduced.matches ? 'auto' : 'smooth', block: 'center'});
  }));
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      go(active + (e.key === 'ArrowRight' ? 1 : -1));
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      go(e.key === 'Home' ? 0 : slides.length - 1);
    }
  });

  // Native swipe follows the finger. Pointer capture additionally enables mouse dragging.
  track.addEventListener('pointerdown', e => {
    target = null;
    clearTimeout(settle);
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = {start: e.clientX, left: track.scrollLeft, index: nearest(), id: e.pointerId};
    track.classList.add('dragging');
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', e => {
    if (drag && e.pointerId === drag.id) track.scrollLeft = drag.left + drag.start - e.clientX;
  });
  function end(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const delta = drag.start - e.clientX;
    const index = e.type === 'pointerup' && Math.abs(delta) > Math.min(65, track.clientWidth * .12)
      ? drag.index + Math.sign(delta) : nearest();
    drag = null;
    track.classList.remove('dragging');
    if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
    go(Math.max(0, Math.min(slides.length - 1, index)));
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(event => track.addEventListener(event, end));
  track.addEventListener('wheel', () => { target = null; }, {passive: true});
  if ('ResizeObserver' in window) {
    let width = track.clientWidth;
    new ResizeObserver(() => {
      if (width !== track.clientWidth) {
        width = track.clientWidth;
        track.scrollTo({left: width * active, behavior: 'auto'});
      }
    }).observe(track);
  }

  // Subtle 3D response remains opt-in to a fine pointer and respects reduced motion.
  stage.addEventListener('pointermove', e => {
    if (!fine.matches || reduced.matches || e.pointerType !== 'mouse' || drag) return;
    const r = stage.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    stage.style.setProperty('--spot-x', (x * 100).toFixed(1) + '%');
    stage.style.setProperty('--spot-y', (y * 100).toFixed(1) + '%');
    motion.style.setProperty('--tilt-x', ((.5 - y) * 5).toFixed(2) + 'deg');
    motion.style.setProperty('--tilt-y', ((x - .5) * 7).toFixed(2) + 'deg');
  }, {passive: true});
  function resetMotion() {
    stage.style.removeProperty('--spot-x');
    stage.style.removeProperty('--spot-y');
    motion.style.removeProperty('--tilt-x');
    motion.style.removeProperty('--tilt-y');
  }
  stage.addEventListener('pointerleave', resetMotion);
  reduced.addEventListener?.('change', resetMotion);

  // The enlarged view uses the same content, not a second inconsistent mockup.
  expand.addEventListener('click', () => {
    viewer.querySelector('#project-viewer-title').textContent = slides[active].dataset.name;
    viewerScreen.replaceChildren(clonePreview(slides[active]));
    viewer.showModal();
    viewer.querySelector('.project-viewer-close').focus();
  });
  viewer.querySelector('.project-viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => {
    if (e.target === viewer) {
      const r = viewer.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) viewer.close();
    }
  });
  viewer.addEventListener('close', () => {
    viewerScreen.replaceChildren();
    expand.focus({preventScroll: true});
  });

  if ('IntersectionObserver' in window && !reduced.matches) {
    const collection = document.querySelector('.project-collection');
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        collection.classList.add('is-revealed');
        observer.disconnect();
      }
    }, {threshold: .12});
    observer.observe(collection);
  }
  sync(0, true);
})();