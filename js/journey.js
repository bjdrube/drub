/* DRUB — scrollgestuurde klantreis met reizende fotograaf */
(() => {
 const section=document.querySelector('.journey-redesign'); if(!section)return;
 const track=section.querySelector('.journey-scroll-track');
 const stage=section.querySelector('.journey-stage');
 const counter=section.querySelector('.journey-step-counter strong');
 const label=section.querySelector('.journey-step-label');
 const title=section.querySelector('.journey-step-title');
 const description=section.querySelector('.journey-step-description');
 const result=section.querySelector('.journey-step-result strong');
 const progress=section.querySelector('.journey-progress-fill');
 const pathFill=section.querySelector('.journey-path-fill');
 const photographer=section.querySelector('.journey-photographer');
 const waypoints=[...section.querySelectorAll('.journey-waypoint')];
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const steps=[
  {label:'DE KENNISMAKING',title:'Alles begint<br><em>met een idee.</em>',description:'We beginnen met een goed gesprek. We leren jouw organisatie kennen, bespreken je wensen en ontdekken wat je met de fotografie wilt vertellen.',result:'Heldere doelen en wensen'},
  {label:'DE RICHTING BEPALEN',title:'Een plan met<br><em>karakter.</em>',description:'We vertalen jouw verhaal naar een creatief beeldconcept. We bepalen de sfeer, stijl, locaties en welke beelden jouw merk het beste laten zien.',result:'Een helder beeldconcept'},
  {label:'DE VOORBEREIDING',title:'Alles op<br><em>zijn plek.</em>',description:'We werken de planning uit en bereiden de shoot voor. Denk aan de shotlist, locaties, mensen en praktische details. Zo weet iedereen waar hij aan toe is.',result:'Een duidelijke shootplanning'},
  {label:'DE FOTOGRAFIE',title:'Van plan<br><em>naar beeld.</em>',description:'Op de shootdag brengen we het concept tot leven. Met aandacht voor licht, compositie en echte momenten maken we beelden die bij jouw organisatie passen.',result:'Een serie authentieke beelden'},
  {label:'SELECTIE & NABEWERKING',title:'Selecteren.<br><em>Versterken.</em>',description:'We kiezen de sterkste foto's en werken ze zorgvuldig af. Kleur, contrast en details worden verfijnd, zodat de hele serie één herkenbare uitstraling krijgt.',result:'Een sterke, consistente beeldserie'},
  {label:'DE OPLEVERING',title:'Klaar om<br><em>te spreken.</em>',description:'Je ontvangt de definitieve foto's digitaal in hoge kwaliteit. Klaar voor je website, social media, campagnes of drukwerk. Jouw verhaal kan de wereld in.',result:'Beelden klaar voor gebruik'}
 ];
 let current=-1,raf=0;
 const setStep=(index)=>{
  if(index===current)return;current=index;
  const s=steps[index];
  counter.textContent=String(index+1).padStart(2,'0');
  label.textContent=s.label;title.innerHTML=s.title;description.textContent=s.description;result.textContent=s.result;
  progress.style.width=((index+1)/steps.length*100)+'%';
  pathFill.style.width=(index/(steps.length-1)*100)+'%';
  photographer.style.left=(8+(index/ (steps.length-1))*84)+'%';
  waypoints.forEach((point,i)=>{point.classList.toggle('is-current',i===index);point.classList.toggle('is-done',i<index)});
  const panel=section.querySelector('.journey-copy-panel');
  panel.style.animation='none';void panel.offsetWidth;panel.style.animation='journeyCopyIn .55s ease both';
 };
 const update=()=>{
  raf=0;const rect=track.getBoundingClientRect();
  const total=track.offsetHeight-stage.offsetHeight;
  const progressValue=Math.min(1,Math.max(0,-rect.top/Math.max(1,total)));
  setStep(Math.min(5,Math.floor(progressValue*6)));
 };
 const onScroll=()=>{if(!raf)raf=requestAnimationFrame(update)};
 if(reduced){setStep(0);track.style.height='auto';stage.style.position='relative';stage.style.height='auto';}
 else{window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true});update();}
})();
