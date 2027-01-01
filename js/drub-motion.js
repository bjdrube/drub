(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const menu = document.querySelector('.drub-menu');
  if (menu && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    const trigger = menu.querySelector('summary');
    const panel = document.createElement('dialog');
    panel.id = 'studio-navigation';
    panel.setAttribute('aria-label', 'Menu');
    panel.innerHTML = '<button type="button" autofocus>Sluiten <span aria-hidden="true">×</span></button>';
    const nav = menu.querySelector('nav').cloneNode(true);
    nav.removeAttribute('class');
    const home = nav.querySelector('a').cloneNode(true);
    home.href = 'index.html';
    home.firstChild.textContent = 'Home ';
    nav.prepend(home);
    [...nav.children].forEach((link, i) => {
      link.style.setProperty('--order',i);
      if (link.pathname === (location.pathname === '/' ? '/index.html' : location.pathname))
        link.setAttribute('aria-current','page');
    });
    panel.append(nav);
    document.body.append(panel);
    menu.dataset.studioDrawer = '';
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-controls',panel.id);
    trigger.setAttribute('aria-expanded','false');
    let timer;
    function finish() {
      clearTimeout(timer);
      panel.close();
      panel.classList.remove('leaving');
      trigger.setAttribute('aria-expanded','false');
    }
    function dismiss() {
      if (calm.matches) return finish();
      if (panel.classList.contains('leaving')) return;
      panel.classList.add('leaving');
      timer = setTimeout(finish,230);
    }
    trigger.addEventListener('click', event => {
      event.preventDefault();
      panel.showModal();
      trigger.setAttribute('aria-expanded','true');
    });
    panel.oncancel = event => { event.preventDefault(); dismiss(); };
    panel.querySelector('button').onclick = dismiss;
    panel.onclick = event => {
      if (event.target === panel && event.clientX < panel.getBoundingClientRect().left) dismiss();
      if (event.target.closest('a') && !event.metaKey && !event.ctrlKey && !event.shiftKey) finish();
    };
    window.addEventListener('pagehide',finish);
  }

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