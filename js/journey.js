/* DRUB — scrollgestuurde crossfade tussen zes fotografische diensten */
(() => {
 const section=document.querySelector('.services-scroll');
 if(!section)return;
 const track=section.querySelector('.services-scroll-track');
 const stage=section.querySelector('.services-stage');
 const photos=[...section.querySelectorAll('.services-photo')];
 const number=section.querySelector('.services-number');
 const category=section.querySelector('.services-category');
 const title=section.querySelector('.services-feature h3');
 const description=section.querySelector('.services-description');
 const tags=section.querySelector('.services-tags');
 const fill=section.querySelector('.services-progress span');
 const photoIndex=section.querySelector('.services-photo-index');
 const data=[
  {category:'BEDRIJF',title:'Bedrijfs-<em>fotografie.</em>',description:'De werkvloer, dagelijkse praktijk en de mensen die jouw bedrijf bijzonder maken. Authentieke beelden die laten zien hoe het er écht aan toegaat.',tags:'Bedrijfsreportage · Werkprocessen · Beeldbank'},
  {category:'MENSEN',title:'Portret &amp; <em>team.</em>',description:'De mensen achter je merk verdienen een gezicht. Van professionele portretten tot spontane teambeelden: persoonlijk, toegankelijk en herkenbaar.',tags:'Zakelijke portretten · Teamfotografie · Directie'},
  {category:'RUIMTE',title:'Interieur &amp; <em>architectuur.</em>',description:'Laat zien waar je werkt, ontvangt of creëert. Met aandacht voor lijnen, licht, materiaal en sfeer breng ik ruimtes overtuigend in beeld.',tags:'Kantoren · Bedrijfsruimtes · Architectuur'},
  {category:'PRODUCT',title:'Product &amp; <em>detail.</em>',description:'Van het totaalbeeld tot de kleinste afwerking. Fotografie die vorm, kwaliteit en karakter benadrukt en jouw aanbod aantrekkelijk presenteert.',tags:'Productfotografie · Details · Sfeerbeelden'},
  {category:'MERK',title:'Campagne &amp; <em>branding.</em>',description:'Een herkenbare beeldstijl voor jouw merk of campagne. Beelden die samenhang brengen in je communicatie en blijven hangen.',tags:'Campagnebeelden · Merkidentiteit · Contentseries'},
  {category:'CONTENT',title:'Content voor <em>online.</em>',description:'Een veelzijdige selectie foto’s voor je website en social media. Consistente content die jouw verhaal op ieder kanaal vertelt.',tags:'Website · Social media · Online communicatie'}
 ];
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 let active=-1,raf=0;
 const setCopy=i=>{
  if(i===active)return;
  active=i;const item=data[i];
  number.innerHTML=String(i+1).padStart(2,'0')+' <i>/ 06</i>';
  category.textContent=item.category;
  title.innerHTML=item.title;
  description.textContent=item.description;
  tags.textContent=item.tags;
 };
 const update=()=>{
  raf=0;
  const distance=Math.max(1,track.offsetHeight-stage.offsetHeight);
  const progress=clamp(-track.getBoundingClientRect().top/distance,0,1);
  const position=progress*(photos.length-1);
  const lower=Math.floor(position);
  const blend=position-lower;
  const upper=Math.min(photos.length-1,lower+1);
  photos.forEach((photo,i)=>{
   let opacity=0;
   if(i===lower)opacity=1-blend;
   if(i===upper)opacity=blend;
   photo.style.opacity=String(opacity);
   photo.style.transform='scale('+(1.045-.045*opacity)+')';
   photo.classList.toggle('is-active',opacity>.5);
  });
  const copyIndex=Math.min(data.length-1,Math.round(position));
  setCopy(copyIndex);
  fill.style.width=(progress*100)+'%';
  photoIndex.innerHTML=String(copyIndex+1).padStart(2,'0')+' <i>—</i> 06';
 };
 const request=()=>{if(!raf)raf=requestAnimationFrame(update)};
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced){
  track.style.height='auto';
  stage.style.position='relative';
  stage.style.height='auto';
  photos.forEach((photo,i)=>{photo.style.opacity=i===0?'1':'0';});
  setCopy(0);
 }else{
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',request,{passive:true});
  request();
 }
})();
