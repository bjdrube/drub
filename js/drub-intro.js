/* DRUB brand intro — once per tab/session, never wait on media. */
(()=>{
 const root=document.documentElement;
 const intro=document.getElementById("drub-intro");
 if(!intro)return;
 if(!root.classList.contains("drub-intro-active")){intro.remove();return}
 const reduce=matchMedia("(prefers-reduced-motion: reduce)");
 let finished=false,timer;
 const reveal=()=>{
  if(finished)return;
  finished=true;clearTimeout(timer);
  root.classList.add("drub-intro-done");
  root.classList.remove("drub-intro-active");
  setTimeout(()=>intro.remove(),reduce.matches?0:680);
 };
 if(reduce.matches){reveal();return}
 timer=setTimeout(reveal,1740);
 if(reduce.addEventListener)reduce.addEventListener("change",()=>{if(reduce.matches)reveal()},{once:true});
 // Don't replay an intro restored through the back-forward cache.
 window.addEventListener("pageshow",event=>{if(event.persisted)reveal()});
})();
