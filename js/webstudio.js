document.addEventListener("DOMContentLoaded",()=>{const toggle=document.querySelector(".mock-menu-toggle");const menu=document.querySelector("#mock-menu");const site=document.querySelector(".exploded-site");if(!toggle||!menu||!site)return;const close=()=>{menu.hidden=true;toggle.setAttribute("aria-expanded","false")};toggle.addEventListener("click",()=>{const open=toggle.getAttribute("aria-expanded")!=="true";toggle.setAttribute("aria-expanded",String(open));menu.hidden=!open});menu.querySelectorAll("a").forEach(link=>link.addEventListener("click",event=>{event.preventDefault();close();const label=link.childNodes[0].textContent.trim();const headline=site.querySelector(".mock-headline");const kicker=site.querySelector(".mock-kicker");const description=site.querySelector(".mock-description");if(label==="Diensten"){kicker.textContent="VAN IDEE TOT REALISATIE";headline.innerHTML="Sterk<br><em>gemaakt.</em>";description.textContent="Strategie, ontwerp en ontwikkeling."}else if(label==="Over ons"){kicker.textContent="KLEIN TEAM · GROOT IDEE";headline.innerHTML="Aandacht<br><em>werkt.</em>";description.textContent="Persoonlijk contact. Een eigen gezicht."}else{kicker.textContent="TIJD VOOR IETS MOOIS?";headline.innerHTML="Jouw<br><em>idee.</em>";description.textContent="Samen maken we er iets sterks van."}}));document.addEventListener("click",event=>{if(!site.contains(event.target))close()});document.addEventListener("keydown",event=>{if(event.key==="Escape")close()});});

/* Scroll progress drives the exploded layers */
document.addEventListener("DOMContentLoaded",()=>{
 const section=document.querySelector(".exploded-scroll-section");
 const site=section?.querySelector(".exploded-site");
 if(!section||!site)return;
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
 let frame=0;
 const update=()=>{
  frame=0;
  if(reduce.matches){site.style.setProperty("--explode-progress","1");return;}
  const rect=section.getBoundingClientRect();
  const travel=section.offsetHeight-window.innerHeight;
  const progress=travel>0?Math.min(1,Math.max(0,-rect.top/travel)):0;
  site.style.setProperty("--explode-progress",progress.toFixed(4));
 };
 const requestUpdate=()=>{if(!frame)frame=requestAnimationFrame(update)};
 window.addEventListener("scroll",requestUpdate,{passive:true});
 window.addEventListener("resize",requestUpdate);
 reduce.addEventListener?.("change",requestUpdate);
 update();
});


/* Scroll controls the orbit of the website planets */
document.addEventListener("DOMContentLoaded",()=>{
 const section=document.querySelector(".planet-scroll-section");
 const system=section?.querySelector(".planet-system");
 if(!section||!system)return;
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
 let frame=0;
 const update=()=>{
  frame=0;
  if(reduce.matches){system.style.setProperty("--orbit-turn","0deg");return;}
  const rect=section.getBoundingClientRect();
  const travel=section.offsetHeight-window.innerHeight;
  const progress=travel>0?Math.min(1,Math.max(0,-rect.top/travel)):0;
  system.style.setProperty("--orbit-turn",(progress*300).toFixed(2)+"deg");
 };
 const requestUpdate=()=>{if(!frame)frame=requestAnimationFrame(update)};
 window.addEventListener("scroll",requestUpdate,{passive:true});
 window.addEventListener("resize",requestUpdate);
 reduce.addEventListener?.("change",requestUpdate);
 update();
});
