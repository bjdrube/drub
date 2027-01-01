(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const targets = '.drub-top-contact, .drub-hero-concept, .drub-quiet-projects, .web-cta .web-button, .price-button, .drub-cinema-contact-button';
  document.querySelectorAll(targets).forEach(button => {
    let effect;
    function move(x,y) {
      if (!button.animate) return;
      const start = getComputedStyle(button).translate;
      effect?.cancel();
      effect = button.animate([{translate:start === 'none' ? '0px 0px' : start},
        {translate:x+'px '+y+'px'}], {duration:260,easing:'cubic-bezier(.2,.8,.25,1)',fill:x||y?'forwards':'none'});
    }
    function reset() {
      if (!effect) return;
      if (calm.matches || !mouse.matches) effect.cancel();
      else move(0,0);
    }
    button.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !mouse.matches || calm.matches || e.buttons) return;
      const r = button.getBoundingClientRect();
      const fraction = n => Math.max(-1,Math.min(1,2*n-1));
      move(5*fraction((e.clientX-r.left)/r.width),3*fraction((e.clientY-r.top)/r.height));
    });
    for (const name of ['pointerleave','pointercancel','pointerdown','blur']) button.addEventListener(name,reset);
    calm.addEventListener('change',reset);
    mouse.addEventListener('change',reset);
    window.addEventListener('pagehide',reset);
  });
})();