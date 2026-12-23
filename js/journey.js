/* DRUB — vloeiende scrollgestuurde klantreis */
(() => {
 const section=document.querySelector('.journey-redesign');
 if(!section)return;
 const track=section.querySelector('.journey-scroll-track');
 const stage=section.querySelector('.journey-stage');
 const counter=section.querySelector('.journey-step-counter strong');
 const label=section.querySelector('.journey-step-label');
 const title=section.querySelector('.journey-step-title');
 const description=section.querySelector('.journey-step-description');
 const result=section.querySelector('.journey-step-result strong');
 const progress=section.querySelector('.journey-progress-fill');
 const path=section.querySelector('.journey-route-progress-path');
 const photographer=section.querySelector('.journey-photographer');
 const waypoints=[...section.querySelectorAll('.journey-waypoint')];
 const sceneIndex=section.querySelector('.journey-scene-index');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const points=[{x:9,y:72},{x:28,y:28},{x:48,y:72},{x:67,y:28},{x:87,y:72},{x:96,y:43}];
 const steps=[
  {label:'DE KENNISMAKING',title:'Alles begint<br><em>met een idee.</em>',description:'We beginnen met een goed gesprek. We leren jouw organisatie kennen, bespreken je wensen en ontdekken wat je met de fotografie wilt vertellen.',result:'Heldere doelen en wensen'},
  {label:'DE RICHTING BEPALEN',title:'Een plan met<br><em>karakter.</em>',description:'We vertalen jouw verhaal naar een creatief beeldconcept. We bepalen de sfeer, stijl, locaties en welke beelden jouw merk het beste laten zien.',result:'Een helder beeldconcept'},
  {label:'DE VOORBEREIDING',title:'Alles op<br><em>zijn plek.</em>',description:'We werken de planning uit en bereiden de shoot voor. Denk aan de shotlist, locaties, mensen en praktische details. Zo weet iedereen waar hij aan toe is.',result:'Een duidelijke shootplanning'},
  {label:'DE FOTOGRAFIE',title:'Van plan<br><em>naar beeld.</em>',description:'Op de shootdag brengen we het concept tot leven. Met aandacht voor licht, compositie en echte momenten maken we beelden die bij jouw organisatie passen.',result:'Een serie authentieke beelden'},
  {label:'SELECTIE & NABEWERKING',title:'Selecteren.<br><em>Versterken.</em>',description:'We kiezen de sterkste foto’s en werken ze zorgvuldig af. Kleur, contrast en details worden verfijnd, zodat de hele serie één herkenbare uitstraling krijgt.',result:'Een sterke, consistente beeldserie'},
  {label:'DE OPLEVERING',title:'Klaar om<br><em>te spreken.</em>',description:'Je ontvangt de definitieve foto’s digitaal in hoge kwaliteit. Klaar voor je website, social media, campagnes of drukwerk. Jouw verhaal kan de wereld in.',result:'Beelden klaar voor gebruik'}
 ];
 let current=-1,raf=0,lastProgress=0;
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 const setStep=index=>{
  if(index===current)return;
  current=index;
  const s=steps[index];
  counter.textContent=String(index+1).padStart(2,'0');
  label.textContent=s.label;
  title.innerHTML=s.title;
  description.textContent=s.description;
  result.textContent=s.result;
  sceneIndex.innerHTML=String(index+1).padStart(2,'0')+' <i>/</i> 06';
  waypoints.forEach((point,i)=>{
   point.classList.toggle('is-current',i===index);
   point.classList.toggle('is-done',i<index);
  });
 };
 const update=()=>{
  raf=0;
  const total=Math.max(1,track.offsetHeight-stage.offsetHeight);
  const rect=track.getBoundingClientRect();
  const p=clamp(-rect.top/total,0,1);
  lastProgress=p;
  progress.style.width=(p*100)+'%';
  if(path)path.style.strokeDashoffset=String(1-p);
  const scaled=p*(points.length-1);
  const segment=Math.min(points.length-2,Math.floor(scaled));
  const local=scaled-segment;
  const from=points[segment],to=points[segment+1];
  const eased=local*local*(3-2*local);
  const x=from.x+(to.x-from.x)*eased;
  const y=from.y+(to.y-from.y)*eased;
  photographer.style.left=x+'%';
  photographer.style.top=y+'%';
  photographer.classList.toggle('is-moving',Math.abs(p-(photographer.dataset.lastP||p))>.0005);
  photographer.dataset.lastP=String(p);
  setStep(Math.min(5,Math.round(scaled)));
 };
 const requestUpdate=()=>{if(!raf)raf=requestAnimationFrame(update)};
 if(path){
  path.style.strokeDasharray='1';
  path.style.strokeDashoffset='1';
 }
 if(reduced){
  setStep(0);
  progress.style.width='0%';
  photographer.style.left=points[0].x+'%';
  photographer.style.top=points[0].y+'%';
  track.style.height='auto';
  stage.style.position='relative';
  stage.style.height='auto';
  stage.style.minHeight='640px';
 }else{
  window.addEventListener('scroll',requestUpdate,{passive:true});
  window.addEventListener('resize',requestUpdate,{passive:true});
  requestUpdate();
 }
})();