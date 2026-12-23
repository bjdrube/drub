/* DRUB — interactieve klantreis met reizende fotograaf */
(() => {
 const section=document.querySelector('.journey-redesign'); if(!section)return;
 const map=section.querySelector('.journey-map'),path=section.querySelector('.journey-route-progress');
 const stops=[...section.querySelectorAll('.journey-stop')],traveler=section.querySelector('.journey-traveler');
 const number=section.querySelector('.journey-detail-index strong'),kicker=section.querySelector('.journey-detail-kicker');
 const title=section.querySelector('.journey-detail-copy h3'),copy=section.querySelector('.journey-detail-text'),output=section.querySelector('.journey-detail-output strong');
 if(!map||!stops.length||!traveler)return;
 if(path){const length=path.getTotalLength();path.style.strokeDasharray=length;path.style.strokeDashoffset=length;requestAnimationFrame(()=>path.style.strokeDashoffset=0)}
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;let active=0,pausedUntil=0,timer=null;
 const move=(i)=>{const m=map.getBoundingClientRect(),r=stops[i].getBoundingClientRect();if(window.matchMedia('(max-width: 700px)').matches){traveler.style.left='5px';traveler.style.top=(r.top-m.top-45)+'px';}else{traveler.style.left=(r.left-m.left+r.width/2)+'px';const y=i<3?(r.top-m.top-38):(r.bottom-m.top-38);traveler.style.top=y+'px';}};
 const select=(i,user=false)=>{
  active=(i+stops.length)%stops.length;const s=stops[active];
  stops.forEach((el,n)=>{el.classList.toggle('is-active',n===active);el.setAttribute('aria-pressed',String(n===active))});
  number.innerHTML=String(active+1).padStart(2,'0')+' <i>/ 06</i>';
  kicker.textContent=s.querySelector('.journey-step-label').textContent.toUpperCase();
  title.textContent=s.dataset.title;copy.textContent=s.dataset.detail;output.textContent=s.dataset.output;move(active);
  if(user)pausedUntil=Date.now()+8500;
 };
 stops.forEach((s,i)=>{s.addEventListener('mouseenter',()=>select(i,true));s.addEventListener('focus',()=>select(i,true));s.addEventListener('click',()=>select(i,true))});
 const tour=()=>{if(reduced){select(0);return}timer=window.setInterval(()=>{if(Date.now()>=pausedUntil)select(active+1)},3300)};
 select(0);
 if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){section.classList.add('is-visible');tour();io.disconnect()}},{threshold:.12});io.observe(section)}
 else{section.classList.add('is-visible');tour()}
 window.addEventListener('resize',()=>move(active),{passive:true});
})();
