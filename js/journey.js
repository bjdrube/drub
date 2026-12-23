/* DRUB — één scrollanimatie die de zes fotografiediensten toont */
(() => {
 const section=document.querySelector('.services-scroll');
 if(!section)return;
 const track=section.querySelector('.services-scroll-track');
 const stage=section.querySelector('.services-stage');
 const number=section.querySelector('.services-number');
 const category=section.querySelector('.services-category');
 const title=section.querySelector('.services-feature h3');
 const description=section.querySelector('.services-description');
 const tags=section.querySelector('.services-tags');
 const fill=section.querySelector('.services-progress span');
 const aperture=section.querySelector('.services-aperture');
 const artNumber=section.querySelector('.services-art-symbol>b');
 const artName=section.querySelector('.services-art-name');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const data=[
  {category:'BEDRIJF',title:'Bedrijfs-<em>fotografie.</em>',description:'De werkvloer, dagelijkse praktijk en de mensen die jouw bedrijf bijzonder maken. Authentieke beelden die laten zien hoe het er écht aan toegaat.',tags:'Bedrijfsreportage · Werkprocessen · Beeldbank'},
  {category:'MENSEN',title:'Portret &amp; <em>team.</em>',description:'De mensen achter je merk verdienen een gezicht. Van professionele portretten tot spontane teambeelden: persoonlijk, toegankelijk en herkenbaar.',tags:'Zakelijke portretten · Teamfotografie · Directie'},
  {category:'RUIMTE',title:'Interieur &amp; <em>architectuur.</em>',description:'Laat zien waar je werkt, ontvangt of creëert. Met aandacht voor lijnen, licht, materiaal en sfeer breng ik ruimtes overtuigend in beeld.',tags:'Kantoren · Bedrijfsruimtes · Architectuur'},
  {category:'PRODUCT',title:'Product &amp; <em>detail.</em>',description:'Van het totaalbeeld tot de kleinste afwerking. Fotografie die vorm, kwaliteit en karakter benadrukt en jouw aanbod aantrekkelijk presenteert.',tags:'Productfotografie · Details · Sfeerbeelden'},
  {category:'MERK',title:'Campagne &amp; <em>branding.</em>',description:'Een herkenbare beeldstijl voor jouw merk of campagne. Beelden die samenhang brengen in je communicatie en blijven hangen.',tags:'Campagnebeelden · Merkidentiteit · Contentseries'},
  {category:'CONTENT',title:'Content voor <em>online.</em>',description:'Een veelzijdige selectie foto’s voor je website en social media. Consistente content die jouw verhaal op ieder kanaal vertelt.',tags:'Website · Social media · Online communicatie'}
 ];
 let active=-1,raf=0;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const render=(i,p)=>{
  if(i!==active){
   active=i;const item=data[i];
   number.innerHTML=String(i+1).padStart(2,'0')+' <i>/ 06</i>';
   category.textContent=item.category;
   title.innerHTML=item.title;
   description.textContent=item.description;
   tags.textContent=item.tags;
   artNumber.textContent=String(i+1).padStart(2,'0');
   artName.textContent=item.category;
  }
  fill.style.width=(p*100)+'%';
  aperture.style.transform='rotate('+(p*210)+'deg) scale('+(1+Math.sin(p*Math.PI)*.035)+')';
 };
 const update=()=>{
  raf=0;
  const distance=Math.max(1,track.offsetHeight-stage.offsetHeight);
  const p=clamp(-track.getBoundingClientRect().top/distance,0,1);
  render(Math.min(5,Math.floor(p*6)),p);
 };
 const request=()=>{if(!raf)raf=requestAnimationFrame(update)};
 if(reduced){
  render(0,0);
  track.style.height='auto';
  stage.style.position='relative';
  stage.style.height='auto';
  stage.style.minHeight='620px';
 }else{
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',request,{passive:true});
  request();
 }
})();