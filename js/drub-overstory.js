/* Scroll and pointer-driven canopy flight, no runtime dependency. */
(() => {
  const rise = document.querySelector('.drub-canopy-rise');
  if (!rise) return;
  const hero = rise.querySelector('.drub-quiet-hero');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  let frame = 0, x = 0, y = 0;
  const clamp = value => Math.max(0, Math.min(1, value));
  function paint() {
    frame = 0;
    if (motion.matches) return;
    const rect = rise.getBoundingClientRect();
    const travel = Math.max(1, rise.offsetHeight - hero.offsetHeight);
    const p = clamp(-rect.top / travel);
    hero.style.setProperty('--canopy-x', `${x * (1-p)}px`);
    hero.style.setProperty('--canopy-y', `${y * (1-p)}px`);
    hero.style.setProperty('--canopy-scale', (1.04 + p * .85).toFixed(3));
    hero.style.setProperty('--canopy-mist', clamp((p-.25)/.75).toFixed(3));
    hero.style.setProperty('--canopy-copy', (1-clamp(p*1.35)).toFixed(3));
    hero.style.setProperty('--canopy-copy-y', `${-45*p}px`);
  }
  function queue() { if (!frame) frame = requestAnimationFrame(paint); }
  function setup() {
    rise.classList.toggle('is-canopy-motion', !motion.matches);
    if (motion.matches) for (const prop of ['--canopy-x','--canopy-y','--canopy-scale','--canopy-mist','--canopy-copy','--canopy-copy-y']) hero.style.removeProperty(prop);
    else queue();
  }
  window.addEventListener('scroll', queue, {passive:true});
  window.addEventListener('resize', queue, {passive:true});
  hero.addEventListener('pointermove', e => {
    if (!pointer.matches || motion.matches) return;
    x = (e.clientX / innerWidth - .5) * 12;
    y = (e.clientY / innerHeight - .5) * 12; queue();
  }, {passive:true});
  hero.addEventListener('pointerleave', () => { x = y = 0; queue(); });
  motion.addEventListener('change', setup);
  setup();
})();
