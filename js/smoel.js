(() => {
  const root = document.querySelector('.smoel');
  const dialog = document.querySelector('#drub-concept-dialog');
  const contact = document.querySelector('#drub-contact-modal');
  const menu = root.querySelector('.poster-menu');
  const nav = root.querySelector('nav');
  const toggle = open => {
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Sluiten ×' : 'Menu +';
  };
  menu.addEventListener('click',()=>toggle(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target) && !nav.contains(e.target))toggle(false)});
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()}
  });
  root.querySelector('header').addEventListener('focusout',e=>{
    if(!e.currentTarget.contains(e.relatedTarget) && !contact.classList.contains('is-open')) toggle(false);
  });
  let visible=true;
  function playing(){
    return visible && motion.matches && !document.hidden && !dialog.open &&
      !contact.classList.contains('is-open') && !document.documentElement.classList.contains('drub-intro-active');
  }
  const print = root.querySelector('.print');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  // Only the two eyelid curves move. The iris stays fixed in the portrait.
  const aperture = root.querySelector('#dog-lids path');
  const lid = root.querySelector('.eyelid');
  let nextWink, frame;
  function eye(open) {
    const upper = 'M185 111 Q250 ' + (79 - 26 * open) + ' 296 108';
    aperture.setAttribute('d', upper + ' Q250 ' + (79 + 47 * open) + ' 185 111Z');
    lid.setAttribute('d', upper);
    lid.style.opacity = open;
  }
  function wink() {
    const start = performance.now();
    const ease = t => t * t * (3 - 2 * t);
    function paint(now) {
      const ms = Math.max(0, now - start);
      eye(ms < 115 ? 1 - ease(ms / 115) : ms < 225 ? 0 : ease(Math.min(1, (ms - 225) / 245)));
      if (ms < 470) frame = requestAnimationFrame(paint);
      else nextWink = setTimeout(wink, 10000 + Math.random() * 4500);
    }
    frame = requestAnimationFrame(paint);
  }
  function resetEye() {
    clearTimeout(nextWink);
    cancelAnimationFrame(frame);
    eye(1);
    if (playing()) nextWink = setTimeout(wink, 2450);
  }
  document.addEventListener('visibilitychange', resetEye);
  motion.addListener(resetEye);
  resetEye();
  const changes=new MutationObserver(resetEye);
  changes.observe(dialog,{attributes:true,attributeFilter:['open']});
  changes.observe(contact,{attributes:true,attributeFilter:['class']});
  changes.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resetEye()}).observe(root);
  }
  const headerState=()=>{
    document.body.classList.toggle('past-poster',root.getBoundingClientRect().bottom<=75);
  };
  window.addEventListener('scroll',headerState,{passive:true});
  window.addEventListener('resize',headerState);
  headerState();
  const drift = (x,y) => {
    print.style.setProperty('--dx',x*0.55+'%');
    print.style.setProperty('--dy',y*1.1+'%');
    print.style.setProperty('--angle',x*1.35+y*.6+'deg');
  };
  print.addEventListener('pointermove', e => {
    if (!motion.matches || e.pointerType !== 'mouse') return;
    const r = print.getBoundingClientRect();
    drift(2*(e.clientX-r.left)/r.width-1,2*(e.clientY-r.top)/r.height-1);
  });
  print.addEventListener('pointerleave',()=>drift(0,0));
})();


