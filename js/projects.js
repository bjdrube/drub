(() => {
 const gallery=document.querySelector('.exhibit-gallery'),dialog=document.querySelector('#exhibit-viewer');
 if(!gallery||!dialog)return;
 const tiles=[...gallery.querySelectorAll('.exhibit-tile')];
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const hover=window.matchMedia('(hover: hover) and (pointer: fine)');
 const canMove=()=>!motion.matches&&hover.matches;
 const reset=visual=>{for(const key of ['--mx','--my','--tilt-x','--tilt-y','--move-x','--move-y'])visual.style.removeProperty(key)};
 for(const tile of tiles){
  const button=tile.querySelector('.exhibit-open'),visual=button.querySelector('.exhibit-visual');
  let frame=0,coords=null;
  visual.addEventListener('pointermove',event=>{
   if(!canMove())return;
   coords={x:event.clientX,y:event.clientY};
   if(frame)return;
   frame=requestAnimationFrame(()=>{
    frame=0;if(!coords)return;
    const rect=visual.getBoundingClientRect();
    const x=Math.min(1,Math.max(0,(coords.x-rect.left)/rect.width)),y=Math.min(1,Math.max(0,(coords.y-rect.top)/rect.height));
    visual.style.setProperty('--mx',x*100+'%');visual.style.setProperty('--my',y*100+'%');
    visual.style.setProperty('--tilt-x',(0.5-y)*8+'deg');visual.style.setProperty('--tilt-y',(x-.5)*8+'deg');
    visual.style.setProperty('--move-x',(x-.5)*14+'px');visual.style.setProperty('--move-y',(y-.5)*14+'px');
   });
  },{passive:true});
  visual.addEventListener('pointerleave',()=>{coords=null;if(frame){cancelAnimationFrame(frame);frame=0}reset(visual)});
  button.addEventListener('click',()=>{
   const data=button.dataset;
   dialog.querySelector('#exhibit-viewer-title').textContent=data.name;
   dialog.querySelector('#exhibit-viewer-category').textContent=data.category;
   dialog.querySelector('#exhibit-viewer-description').textContent=data.description;
   const art=dialog.querySelector('#exhibit-viewer-art');
   art.replaceChildren(button.querySelector('.tile-preview').cloneNode(true));
   const palette=dialog.querySelector('#exhibit-palette');palette.replaceChildren();
   for(const color of data.palette.split(',')){const swatch=document.createElement('i');swatch.style.setProperty('--swatch',color);swatch.setAttribute('aria-label',color);swatch.title=color;palette.append(swatch)}
   if(typeof dialog.showModal==='function'){dialog.showModal();document.documentElement.classList.add('exhibit-dialog-open');dialog.querySelector('.exhibit-close').focus();}
   else dialog.setAttribute('open','');
  });
 }
 const close=()=>{if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open')};
 dialog.querySelector('.exhibit-close').addEventListener('click',close);
 dialog.addEventListener('click',e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)close()}});
 dialog.addEventListener('close',()=>document.documentElement.classList.remove('exhibit-dialog-open'));
 if('IntersectionObserver' in window&&!motion.matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.replace('reveal-pending','reveal-visible');observer.unobserve(entry.target)}}),{threshold:.08});
  for(const tile of tiles){if(tile.getBoundingClientRect().top>innerHeight+30){tile.classList.add('reveal-pending');observer.observe(tile)}}
 }
})();