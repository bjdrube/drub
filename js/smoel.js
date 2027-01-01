(() => {
  const root = document.querySelector('.smoel');
  const dialog = document.querySelector('#drub-concept-dialog');
  const contact = document.querySelector('#drub-contact-modal');
  const menu = root.querySelector('.poster-menu');
  const nav = root.querySelector('nav');
  const toggle = open => {
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Sluiten ×' : 'Menu +';
  };
  menu.addEventListener('click',()=>toggle(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target) && !nav.contains(e.target))toggle(false)});
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()}
  });
  root.querySelector('header').addEventListener('focusout',e=>{
    if(!e.currentTarget.contains(e.relatedTarget) && !contact.classList.contains('is-open')) toggle(false);
  });
  let visible=true;
  function playing(){
    return visible && motion.matches && !document.hidden && !dialog.open &&
      !contact.classList.contains('is-open') && !document.documentElement.classList.contains('drub-intro-active');
  }
  const print = root.querySelector('.print');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  // Only the two eyelid curves move. The iris stays fixed in the portrait.
  const aperture = root.querySelector('#dog-lids path');
  const lid = root.querySelector('.eyelid');
  let nextWink, frame;
  function eye(open) {
    const upper = 'M185 111 Q250 ' + (79 - 26 * open) + ' 296 108';
    aperture.setAttribute('d', upper + ' Q250 ' + (79 + 47 * open) + ' 185 111Z');
    lid.setAttribute('d', upper);
    lid.style.opacity = open;
  }
  function wink() {
    const start = performance.now();
    const ease = t => t * t * (3 - 2 * t);
    function paint(now) {
      const ms = Math.max(0, now - start);
      eye(ms < 115 ? 1 - ease(ms / 115) : ms < 225 ? 0 : ease(Math.min(1, (ms - 225) / 245)));
      if (ms < 470) frame = requestAnimationFrame(paint);
      else nextWink = setTimeout(wink, 10000 + Math.random() * 4500);
    }
    frame = requestAnimationFrame(paint);
  }
  function resetEye() {
    clearTimeout(nextWink);
    cancelAnimationFrame(frame);
    eye(1);
    if (playing()) nextWink = setTimeout(wink, 2450);
  }
  document.addEventListener('visibilitychange', resetEye);
  motion.addListener(resetEye);
  resetEye();
  // Curves in portrait coordinates, from the roots to the ends.
  function windInCoat() {
    const portrait = print.querySelector('.portrait');
    const back = document.createElement('canvas');
    const front = document.createElement('canvas');
    back.className = 'fur-back';
    front.className = 'fur-front';
    front.setAttribute('aria-hidden','true');
    const under = back.getContext('2d'), over = front.getContext('2d');
    if (!under || !over) return;
    portrait.append(back);
    print.append(front);
    let seed=315;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const sin=Math.sin, cos=Math.cos;
    const steps=22;
    const locks=[];
    function lock(layer, count, tone, spread, pull, x0,y0,x1,y1,x2,y2,x3,y3) {
      const curve=[];
      for(let j=0;j<=steps;j++){
        const s=j/steps, a=1-s;
        const bez=(p,q,r,t)=>a*a*a*p+3*a*a*s*q+3*a*s*s*r+s*s*s*t;
        const x=bez(x0,x1,x2,x3),y=bez(y0,y1,y2,y3);
        const prev=curve[j-1];
        curve.push({x,y,px:x,py:y,len:j?Math.hypot(x-prev.x,y-prev.y):0,dy:0,v:0});
      }
      const fibres=Array.from({length:count},()=>{
        const shade=Math.round(Math.max(15,Math.min(254,tone+125*(random()-.5))));
        const phase=random()*6.28, spreadY=(random()-.5)*spread;
        return { color:'rgba('+shade+','+shade+','+shade+','+(.24+random()*.42)+')',
          width:.52+random()*.92, length:steps-random()*7,phase,
          offsets:curve.map((_,j)=>{
            const s=j/steps;
            return spreadY*(1-.65*s)+sin(phase+6*s)*(1+s*6)+sin(phase*3+12*s)*s*3+cos(phase*6)*s*s*15;
          })};
      });
      locks.push({layer,curve,fibres,pull,phase:random()*6.28});
    }
    lock(under,36,78,25,.84,524,137,281,-25,220,149,51,59);
    lock(under,28,95,16,.63,587,136,438,85,365,4,235,34);
    lock(under,17,85,14,.62,715,132,610,4,576,77,484,49);
    lock(under,49,66,34,1,478,170,353,72,177,200,28,92);
    lock(under,55,97,32,.88,403,216,267,159,197,252,4,191);
    lock(under,38,53,19,1,407,276,268,310,186,259,30,352);
    lock(under,28,76,23,.97,394,323,259,304,231,428,64,393);
    lock(under,30,54,24,.82,473,391,315,496,217,423,97,477);
    lock(under,23,96,23,.6,502,444,426,454,364,541,246,517);
    lock(under,15,122,16,.38,668,446,560,597,577,586,465,648);
    lock(over,28,198,13,.83,594,138,414,109,343,294,103,204);
    lock(over,18,120,11,.75,458,160,346,252,267,250,42,181);
    lock(over,22,227,12,.81,644,315,510,388,389,257,209,320);
    lock(over,25,222,16,.89,685,313,576,371,479,359,302,420);
    lock(over,9,175,8,.64,578,149,494,135,394,92,211,144);

    function drawLock({layer,curve,fibres,pull,phase},t,dt,gust){
      // A damped travelling wave. Constrain segment lengths so the ends bend
      // back towards the roots instead of stretching in the gust.
      for(let j=1;j<=steps;j++){
        const p=curve[j], prev=curve[j-1],s=j/steps;
        const tau=t-1.08*s-yDelay(p.y);
        const target=pull*s*s*gust*(29*sin(3.35*tau+phase*.32)+
          12*sin(5.5*tau+phase)+5*sin(9*tau+phase*2)-9);
        p.v+=((target-p.dy)*135-p.v*17)*dt;
        p.dy+=p.v*dt;
        const dx=p.x-prev.x,dy=p.y+p.dy-prev.y-prev.dy;
        const scale=p.len/Math.hypot(dx,dy);
        p.px=prev.px+dx*scale;
        p.py=prev.py+dy*scale;
      }
      for(const f of fibres){
        layer.beginPath();
        layer.moveTo(curve[0].x,curve[0].y+f.offsets[0]);
        const flutter=sin(5*t+f.phase+phase)*gust*3;
        layer.strokeStyle=f.color;
        layer.lineWidth=f.width;
        for(let j=1;j<=Math.ceil(f.length);j++){
          const p=curve[j], prev=curve[j-1], frac=Math.min(1,f.length-j+1);
          const x=prev.px+(p.px-prev.px)*frac;
          const y=prev.py+f.offsets[j-1]+(p.py+f.offsets[j]-prev.py-f.offsets[j-1])*frac+
            flutter*(j/steps)**3;
          layer.lineTo(x,y);
          if(j===Math.floor(f.length*.69)){
            layer.stroke();
            layer.beginPath();
            layer.moveTo(x,y);
            layer.lineWidth=f.width*.53;
          }
        }
        layer.stroke();
      }
    }
    function yDelay(y){return y*.0011}
    let id=0,last=0,time=0;
    function tick(now){
      id=requestAnimationFrame(tick);
      if(now-last<30)return;
      const dt=Math.min(.042,(now-last)/1000);
      last=now;time+=dt;
      const gust=.77+.34*sin(1.47*time)+.17*cos(2.19*time);
      for(const layer of [under,over])layer.clearRect(0,0,1000,667);
      for(const strand of locks)drawLock(strand,time,dt,gust);
    }
    function update(){
      cancelAnimationFrame(id);
      const run=playing();
      if(!motion.matches)for(const layer of [under,over])layer.clearRect(0,0,1000,667);
      if(run){last=performance.now();id=requestAnimationFrame(tick)}
    }
    function resize(){
      const width=Math.min(1536,Math.ceil(portrait.offsetWidth*(devicePixelRatio||1)));
      for(const layer of [under,over]){
        layer.canvas.width=width;
        layer.canvas.height=Math.round(width*.667);
        layer.setTransform(width/1000,0,0,layer.canvas.height/667,0,0);
      }
    }
    window.addEventListener('resize',resize);
    motion.addListener(update);
    document.addEventListener('visibilitychange',update);
    const refresh=()=>{update();resetEye()};
    const changes=new MutationObserver(refresh);
    changes.observe(dialog,{attributes:true,attributeFilter:['open']});
    changes.observe(contact,{attributes:true,attributeFilter:['class']});
    changes.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(root);
    }
    resize();
    update();
  }
  windInCoat();
  const headerState=()=>{
    document.body.classList.toggle('past-poster',root.getBoundingClientRect().bottom<=75);
  };
  window.addEventListener('scroll',headerState,{passive:true});
  window.addEventListener('resize',headerState);
  headerState();
  const drift = (x,y) => {
    print.style.setProperty('--dx',x*0.55+'%');
    print.style.setProperty('--dy',y*1.1+'%');
    print.style.setProperty('--angle',x*1.35+y*.6+'deg');
  };
  print.addEventListener('pointermove', e => {
    if (!motion.matches || e.pointerType !== 'mouse') return;
    const r = print.getBoundingClientRect();
    drift(2*(e.clientX-r.left)/r.width-1,2*(e.clientY-r.top)/r.height-1);
  });
  print.addEventListener('pointerleave',()=>drift(0,0));
})();


