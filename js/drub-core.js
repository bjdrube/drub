/* Interactive DRUB Core */
document.addEventListener("DOMContentLoaded",()=>{
 const section=document.querySelector(".drub-core");
 if(!section)return;
 const globe=section.querySelector(".drub-core-globe");
 const nodes=[...section.querySelectorAll(".drub-core-node")];
 const kicker=section.querySelector(".detail-kicker");
 const title=section.querySelector(".drub-core-detail h3");
 const copy=section.querySelector(".drub-core-detail p");
 const link=section.querySelector(".drub-core-detail a");
 const content={
  shop:{kicker:"01 / COMMERCE",title:"Een winkel die blijft hangen.",copy:"Van productpresentatie tot afrekenen: een webshop die jouw merk laat spreken en bezoekers soepel naar hun aankoop begeleidt.",link:"Ontdek de mogelijkheden"},
  business:{kicker:"02 / BUSINESS",title:"Een merk met een sterk gezicht.",copy:"Een heldere bedrijfswebsite die vertrouwen wekt, jouw verhaal scherp neerzet en van bezoekers nieuwe klanten maakt.",link:"Ontdek de mogelijkheden"},
  journal:{kicker:"03 / EDITORIAL",title:"Ruimte voor verhalen.",copy:"Een blog of magazine met karakter. Een sterke typografie, fijne leeservaring en een structuur die uitnodigt om verder te ontdekken.",link:"Ontdek de mogelijkheden"},
  portfolio:{kicker:"04 / PORTFOLIO",title:"Laat je werk voor zich spreken.",copy:"Een portfolio dat projecten de ruimte geeft en jouw stijl, vakmanschap en visie overtuigend presenteert.",link:"Bekijk concepten"}
 };
 const select=node=>{
  const item=content[node.dataset.core];
  nodes.forEach(button=>button.setAttribute("aria-pressed",String(button===node)));
  kicker.textContent=item.kicker;title.textContent=item.title;copy.textContent=item.copy;link.textContent=item.link;
  link.href=node.dataset.core==="portfolio"?"portfolio.html":"diensten.html";
  globe.style.filter=node.dataset.core==="shop"?"hue-rotate(18deg)":node.dataset.core==="business"?"hue-rotate(-12deg)":node.dataset.core==="journal"?"hue-rotate(32deg)":"hue-rotate(0deg)";
 };
 nodes.forEach(node=>node.addEventListener("click",()=>select(node)));
 const stage=section.querySelector(".drub-core-center");
 stage.addEventListener("pointermove",event=>{
  if(event.pointerType==="touch"||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const r=stage.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;
  stage.style.setProperty("--core-y",(x*22).toFixed(1)+"deg");
  stage.style.setProperty("--core-x",(-y*22).toFixed(1)+"deg");
 });
 stage.addEventListener("pointerleave",()=>{stage.style.setProperty("--core-x","0deg");stage.style.setProperty("--core-y","0deg")});
});
