(() => {
  const journey = document.querySelector('#gallery-journey');
  const stage = journey?.querySelector('.project-stage');
  const track = stage?.querySelector('#project-track');
  if (!journey || !stage || !track) return;
  const slides = [...track.querySelectorAll('.project-slide')];
  const stops = [...stage.querySelectorAll('.gallery-stop')];
  if (!slides.length) return;
  const media = matchMedia('(min-width: 900px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const name = document.querySelector('#project-name');
  const category = document.querySelector('#project-category');
  const description = document.querySelector('#project-description');
  const status = document.querySelector('#project-status');
  const count = document.querySelector('#project-count');
  const caption = document.querySelector('.project-caption');
  const details = stage.querySelector('.project-details');
  const toolbar = stage.querySelector('.project-toolbar');
  const intro = stage.querySelector('.gallery-entrance');
  const enter = document.querySelector('#gallery-enter');
  const hint = stage.querySelector('.gallery-scroll-hint');
  const detail = stage.querySelector('.gallery-detail');
  const phone = document.querySelector('#gallery-phone-view');
  const art = stage.querySelector('.gallery-art-sample');
  const typeSample = document.querySelector('#gallery-type-sample');
  const colors = document.querySelector('#gallery-colors');
  const viewer = document.querySelector('#project-viewer');
  const viewerScreen = viewer.querySelector('.project-viewer-screen');
  const expand = document.querySelector('#project-expand');
  const motion = document.querySelector('.project-device-motion');
  const palettes = [
    ['#e8e1d3','#30352c','#cfbda2','#938269'],
    ['#c9d1c3','#26382d','#b6c1b4','#627e67'],
    ['#d9c8b7','#372821','#9d735d','#d9ab88']
  ];
  const introUnits = .65, sceneUnits = 1.25, totalUnits = introUnits + slides.length * sceneUnits;
  let active = 0, pinned = false, frame = 0, settle = 0, target = null, drag = null;

  const clamp = (n, min=0, max=1) => Math.min(max, Math.max(min, n));
  const ease = (a,b,n) => {const t=clamp((n-a)/(b-a));return t*t*(3-2*t)};
  const css = (key,value) => stage.style.setProperty(key,String(value));
  function clonePreview(slide) {
    const clone = slide.cloneNode(true);
    clone.classList.remove('is-active');
    clone.removeAttribute('aria-hidden');
    return clone;
  }
  function sync(index, initial=false) {
    index = clamp(index,0,slides.length-1);
    if (!initial && index === active) return;
    active = index;
    const slide = slides[index];
    const d = slide.dataset;
    stage.dataset.project = String(index);
    css('--progress', (index + 1) / slides.length * 100 + '%');
    if (!pinned) css('--timeline', (index + 1) / slides.length * 100 + '%');
    name.textContent = d.name;
    category.textContent = d.category;
    description.textContent = d.description;
    status.textContent = d.status;
    count.textContent = String(index + 1).padStart(2,'0') + ' / ' + String(slides.length).padStart(2,'0');
    stops.forEach((button,i) => button.setAttribute('aria-pressed',String(i===index)));
    slides.forEach((item,i) => {
      item.classList.toggle('is-active',i===index);
      item.setAttribute('aria-hidden',String(i!==index));
    });
    phone.replaceChildren(clonePreview(slide));
    art.className = 'gallery-art-sample ' + [...slide.classList].find(c=>c.startsWith('preview-'));
    art.replaceChildren(slide.querySelector('.preview-art').cloneNode(true));
    typeSample.replaceChildren(...[...slide.querySelector('.preview-copy h2').childNodes].map(n=>n.cloneNode(true)));
    colors.replaceChildren(...palettes[index].map(hex => {
      const chip = document.createElement('i');
      chip.style.backgroundColor = hex;
      chip.setAttribute('aria-label',hex);
      chip.title = hex;
      return chip;
    }));
    if (!initial && !reduced.matches) {
      caption.classList.remove('is-changing');
      void caption.offsetWidth;
      caption.classList.add('is-changing');
    }
  }

  // This is a regular, native scrolling document. The sticky stage reflects
  // scroll position instead of capturing wheel events or forcing visitors down the page.
  function renderScroll() {
    frame = 0;
    if (!pinned) return;
    const r = journey.getBoundingClientRect();
    const travel = Math.max(1,journey.offsetHeight-stage.offsetHeight);
    const progress = clamp(-r.top / travel);
    const unit = progress * totalUnits;
    const isIntro = unit < introUnits;
    const introProgress = ease(.05,introUnits,unit);
    const chapterPosition = Math.max(0,unit-introUnits)/sceneUnits;
    const index = clamp(Math.floor(chapterPosition),0,slides.length-1);
    const phase = clamp(chapterPosition-index);
    const detailIn = ease(.24,.56,phase);
    const detailOut = index === slides.length-1 ? 0 : ease(.8,.99,phase);
    const detailAmount = isIntro ? 0 : detailIn*(1-detailOut);
    const arriving = index===0 ? 1 : ease(0,.18,phase);
    const exiting = index===slides.length-1 ? 0 : ease(.86,1,phase);
    const closeUp = .035*ease(.08,.2,phase)*(1-ease(.25,.42,phase));
    const sceneMotion = isIntro ? 1 : 1+closeUp-.13*(1-arriving)-.13*exiting;
    sync(index);
    css('--intro-alpha', (1-introProgress).toFixed(4));
    css('--intro-y', (-65*introProgress).toFixed(2)+'px');
    css('--scene-alpha', ease(.34,introUnits,unit).toFixed(4));
    css('--device-scale', ((.62+.38*introProgress)*sceneMotion*(1-.18*detailAmount)).toFixed(4));
    css('--device-x', (-Math.min(innerWidth,1600)*.165*detailAmount + innerWidth*.09*(1-introProgress)).toFixed(2)+'px');
    css('--device-y', (38*(1-introProgress)+18*(1-arriving)-15*exiting).toFixed(2)+'px');
    css('--device-opacity', ((.27+.73*introProgress)*(1-.18*exiting)).toFixed(4));
    css('--detail-alpha', detailAmount.toFixed(4));
    css('--detail-x', (65*(1-detailAmount)).toFixed(2)+'px');
    css('--timeline', (progress*100).toFixed(2)+'%');
    const introActive = unit < .43;
    stage.classList.toggle('gallery-is-intro',introActive);
    enter.tabIndex = introActive ? 0 : -1;
    if (!introActive && document.activeElement===enter) {name.tabIndex=-1;name.focus({preventScroll:true});}
    enter.setAttribute('aria-hidden',String(!introActive));
    details.inert = introActive;
    toolbar.inert = introActive;
    track.inert = introActive;
    detail.setAttribute('aria-hidden',String(detailAmount < .5));
    const message = phase < .32 ? 'Scroll om details te ontdekken' : index < slides.length-1 ? 'Scroll naar het volgende project' : 'Scroll verder om de expositie te verlaten';
    if (hint.dataset.message!==message) {hint.dataset.message=message;hint.lastChild.textContent=' '+message;}
  }
  function requestRender(){if(pinned&&!frame)frame=requestAnimationFrame(renderScroll)}
  function resetMotionVars() {
    ['--intro-alpha','--intro-y','--scene-alpha','--device-scale','--device-x','--device-y','--device-opacity','--detail-alpha','--detail-x'].forEach(p=>stage.style.removeProperty(p));
  }
  function updateMode(){
    const nextMode=media.matches;
    if (nextMode===pinned && journey.dataset.modeReady) {requestRender();return}
    pinned=nextMode;journey.dataset.modeReady='true';
    journey.classList.toggle('gallery-pinned',pinned);
    clearTimeout(settle);target=null;drag=null;track.classList.remove('dragging');
    if (pinned) {
      track.scrollLeft=0;
      requestRender();
    } else {
      stage.classList.remove('gallery-is-intro');
      resetMotionVars();
      enter.tabIndex=0;enter.removeAttribute('aria-hidden');
      details.inert=false;toolbar.inert=false;track.inert=false;detail.removeAttribute('aria-hidden');
      css('--timeline',(active+1)/slides.length*100+'%');
      const message = innerWidth<=760 ? 'Swipe of kies een project' : 'Sleep of kies een project';
      hint.dataset.message=message;hint.lastChild.textContent=' '+message;
      requestAnimationFrame(()=>track.scrollTo({left:track.clientWidth*active,behavior:'auto'}));
    }
  }
  function scrollToChapter(index) {
    const r=journey.getBoundingClientRect();
    const travel=Math.max(1,journey.offsetHeight-stage.offsetHeight);
    const unit=introUnits+index*sceneUnits+.13;
    window.scrollTo({top:window.scrollY+r.top+(unit/totalUnits)*travel,behavior:'smooth'});
  }
  function nearest(){
    return clamp(Math.round(track.scrollLeft/Math.max(1,track.clientWidth)),0,slides.length-1);
  }
  function finishScroll(){
    clearTimeout(settle);target=null;
    if(!pinned)sync(nearest());
  }
  function go(index) {
    index=(index+slides.length)%slides.length;
    if (pinned) {scrollToChapter(index);return}
    target=index;sync(index);clearTimeout(settle);
    track.scrollTo({left:track.clientWidth*index,behavior:reduced.matches?'auto':'smooth'});
    settle=setTimeout(finishScroll,750);
  }
  enter.addEventListener('click',()=>{
    if(pinned)scrollToChapter(0);
    else details.scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});
  });
  document.querySelector('#project-prev').addEventListener('click',()=>go(active-1));
  document.querySelector('#project-next').addEventListener('click',()=>go(active+1));
  stops.forEach((button,i)=>button.addEventListener('click',()=>go(i)));
  track.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(active+(e.key==='ArrowRight'?1:-1))}
    else if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:slides.length-1)}
  });
  track.addEventListener('scroll',()=>{
    if(pinned)return;
    if(target===null)sync(nearest());
    clearTimeout(settle);settle=setTimeout(finishScroll,150);
  },{passive:true});
  // On touch devices, the browser provides native drag and scroll snapping.
  track.addEventListener('pointerdown',e=>{
    if(pinned)return;
    target=null;clearTimeout(settle);
    if(e.pointerType!=='mouse'||e.button!==0)return;
    drag={start:e.clientX,left:track.scrollLeft,index:nearest(),id:e.pointerId};
    track.classList.add('dragging');track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove',e=>{
    if(drag&&e.pointerId===drag.id)track.scrollLeft=drag.left+drag.start-e.clientX;
  });
  function endDrag(e) {
    if(!drag||e.pointerId!==drag.id)return;
    const delta=drag.start-e.clientX;
    const index=e.type==='pointerup'&&Math.abs(delta)>Math.min(65,track.clientWidth*.12)
      ?drag.index+Math.sign(delta):nearest();
    drag=null;track.classList.remove('dragging');
    if(track.hasPointerCapture(e.pointerId))track.releasePointerCapture(e.pointerId);
    go(clamp(index,0,slides.length-1));
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(event=>track.addEventListener(event,endDrag));
  track.addEventListener('wheel',()=>{if(!pinned)target=null},{passive:true});
  if('ResizeObserver'in window){
    let width=track.clientWidth;
    new ResizeObserver(()=>{
      if(width!==track.clientWidth){
        width=track.clientWidth;
        if(!pinned)track.scrollTo({left:width*active,behavior:'auto'});
      }
      requestRender();
    }).observe(track);
  }

  stage.addEventListener('pointermove',e=>{
    if(!fine.matches||reduced.matches||e.pointerType!=='mouse'||drag)return;
    const r=stage.getBoundingClientRect();
    const x=clamp((e.clientX-r.left)/r.width),y=clamp((e.clientY-r.top)/r.height);
    css('--spot-x',(x*100).toFixed(1)+'%');
    css('--spot-y',(y*100).toFixed(1)+'%');
    motion.style.setProperty('--tilt-x',((.5-y)*4).toFixed(2)+'deg');
    motion.style.setProperty('--tilt-y',((x-.5)*5).toFixed(2)+'deg');
  },{passive:true});
  function resetMotion(){['--spot-x','--spot-y'].forEach(p=>stage.style.removeProperty(p));['--tilt-x','--tilt-y'].forEach(p=>motion.style.removeProperty(p))}
  stage.addEventListener('pointerleave',resetMotion);
  reduced.addEventListener?.('change',resetMotion);
  expand.addEventListener('click',()=>{
    viewer.querySelector('#project-viewer-title').textContent=slides[active].dataset.name;
    viewerScreen.replaceChildren(clonePreview(slides[active]));
    viewer.showModal();viewer.querySelector('.project-viewer-close').focus();
  });
  viewer.querySelector('.project-viewer-close').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',e=>{
    if(e.target!==viewer)return;
    const r=viewer.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close();
  });
  viewer.addEventListener('close',()=>{viewerScreen.replaceChildren();if(!details.inert)expand.focus({preventScroll:true})});
  media.addEventListener?.('change',updateMode);
  window.addEventListener('scroll',requestRender,{passive:true});
  window.addEventListener('resize',()=>{updateMode();requestRender()},{passive:true});
  sync(0,true);
  updateMode();
})();