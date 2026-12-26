(() => {
 const track=document.querySelector('#project-track');
 if(!track)return;
 const slides=[...track.querySelectorAll('.project-slide')],tabs=[...document.querySelectorAll('.project-tab')];
 if(!slides.length)return;
 let active=0,frame=0,drag=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const name=document.querySelector('#project-name'),category=document.querySelector('#project-category'),description=document.querySelector('#project-description'),status=document.querySelector('#project-status'),count=document.querySelector('#project-count');
 function sync(index){
  if(index===active&&count.dataset.ready)return;
  active=index;const d=slides[index].dataset;
  name.textContent=d.name;category.textContent=d.category;description.textContent=d.description;status.textContent=d.status;
  count.textContent=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');count.dataset.ready='true';
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===index)));
 }
 function nearest(){return Math.max(0,Math.min(slides.length-1,Math.round(track.scrollLeft/Math.max(1,track.clientWidth))))}
 function go(index){index=(index+slides.length)%slides.length;track.scrollTo({left:track.clientWidth*index,behavior:reduced.matches?'auto':'smooth'});sync(index)}
 track.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync(nearest())})},{passive:true});
 document.querySelector('#project-prev').addEventListener('click',()=>go(nearest()-1));
 document.querySelector('#project-next').addEventListener('click',()=>go(nearest()+1));
 tabs.forEach(tab=>tab.addEventListener('click',()=>go(Number(tab.dataset.index))));
 track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(nearest()+(e.key==='ArrowRight'?1:-1))}else if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:slides.length-1)}});
 track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;drag={start:e.clientX,left:track.scrollLeft,index:nearest(),id:e.pointerId};track.classList.add('dragging');track.setPointerCapture(e.pointerId)});
 track.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id)track.scrollLeft=drag.left+drag.start-e.clientX});
 function end(e){if(!drag||e.pointerId!==drag.id)return;const delta=drag.start-e.clientX;const target=Math.abs(delta)>Math.min(70,track.clientWidth*.15)?drag.index+Math.sign(delta):drag.index;drag=null;track.classList.remove('dragging');go(Math.max(0,Math.min(slides.length-1,target)))}
 track.addEventListener('pointerup',end);track.addEventListener('pointercancel',end);track.addEventListener('lostpointercapture',end);
 new ResizeObserver(()=>{track.scrollLeft=active*track.clientWidth}).observe(track);
 sync(0);
})();