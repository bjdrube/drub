(() => {
  const demo = document.querySelector('.proef');
  const choices = demo.querySelectorAll('button[data-mode]');
  const note = demo.querySelector('.uitleg');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const panel = demo.querySelector('.ontwerpvlak');
  const stage = document.querySelector('.opstelling');
  const phone = stage.querySelector('.telefoon');
  const monitor = stage.querySelector('.beeldscherm');
  const clamp = n => Math.min(1,Math.max(0,n));
  choices.forEach(button => button.addEventListener('click', () => {
    if (demo.dataset.mode === button.dataset.mode) return;
    demo.dataset.mode = button.dataset.mode;
    choices.forEach(item => item.setAttribute('aria-pressed',String(item===button)));
    note.textContent = demo.dataset.mode === 'tuin'
      ? 'De foto vult het scherm. De zachte letters volgen de vormen van de beplanting.'
      : 'Strakke letters en een vaste beeldverdeling leggen de nadruk op de lijnen van het ontwerp.';
    fade(note);
  }));
  // Native adaptation of Magic UI Blur Fade (21st.dev/@dillionverma/components/blur-fade).
  function fade(node) {
    if (!reduce.matches && node.animate) node.animate([
      {opacity:0,filter:'blur(6px)',transform:'translateY(12px)'},
      {opacity:1,filter:'blur(0px)',transform:'translateY(0)'}
    ],{duration:570,easing:'ease-out'});
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if(entry.isIntersecting) {
          observer.unobserve(entry.target);
          fade(entry.target);
        }
      });
    },{rootMargin:'0px 0px -50px'});
    document.querySelectorAll('[data-fade]').forEach(node => observer.observe(node));
  }
  // 21st.dev/@manuarora700/components/container-scroll-animation
  // Map scroll progress to perspective rotation and scale, without a React runtime.
  let pending = false;
  function paint() {
    pending = false;
    if (reduce.matches) {
      [panel,monitor,phone].forEach(el => el.style.removeProperty('transform'));
      return;
    }
    const a=panel.parentElement.getBoundingClientRect();
    const b=stage.getBoundingClientRect();
    const progress = rect => clamp((innerHeight-rect.top)/(innerHeight*.72));
    const turn = (1-progress(a))**2;
    const shift = (1-progress(b))**2;
    panel.style.transform = 'rotateX('+turn*20+'deg) scale('+(1-turn*.12)+')';
    monitor.style.transform = 'translateY('+shift*10+'%)';
    phone.style.transform = 'translate3d('+shift*30+'%,'+shift*42+'%,0) rotate('+shift*8+'deg)';
  }
  function queue() {
    if(!pending) {pending=true;requestAnimationFrame(paint);}
  }
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  reduce.addEventListener('change',queue);
  paint();
})();
