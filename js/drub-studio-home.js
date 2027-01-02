/* Local interactions for DRUB's studio homepage. No external runtime required. */
(() => {
  const root = document.querySelector('.drub-studio-home');
  if (!root) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width:1000px) and (min-height:690px)');
  const mobile = matchMedia('(max-width:650px)');
  const clamp = (n, min=0, max=1) => Math.max(min, Math.min(max,n));
  const manifest = root.querySelector('[data-word-reveal]');
  const walker = document.createTreeWalker(manifest, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const words = [];
  nodes.forEach(node => {
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach(part => {
      if (!part || /^\s+$/.test(part)) frag.append(part);
      else {
        const word = document.createElement('span');
        word.className = 'os-word'; word.textContent = part;
        words.push(word); frag.append(word);
      }
    });
    node.replaceWith(frag);
  });
  const work = root.querySelector('.os-work');
  const stage = work.querySelector('.os-work-stage');
  const track = work.querySelector('.os-work-track');
  const viewport = work.querySelector('.os-work-viewport');
  let travel = 0, scrollTrack = false, frame = 0, lastActive = -1;
  function sizeTrack() {
    scrollTrack = wide.matches && !motion.matches;
    work.classList.toggle('is-scroll-track', scrollTrack);
    travel = Math.max(0, track.scrollWidth - viewport.clientWidth);
    if (scrollTrack && travel > 0) {
      work.style.setProperty('--work-height', (stage.offsetHeight + travel * 1.07) + 'px');
    } else {
      work.style.removeProperty('--work-height');
      work.style.removeProperty('--work-x');
    }
    queue();
  }
  viewport.addEventListener('scroll', () => {
    if (!scrollTrack) work.style.setProperty('--work-progress', Math.max(.05,viewport.scrollLeft / Math.max(1,travel)));
  }, {passive:true});
  // A keyboard-focused card is brought into view within the scroll-driven stage.
  track.addEventListener('focusin', e => {
    if (!scrollTrack || !travel) return;
    const card = e.target.closest('.os-project');
    if (!card) return;
    const r = card.getBoundingClientRect();
    const vr = viewport.getBoundingClientRect();
    if (r.left < vr.left + 18 || r.right > vr.right - 18) {
      const target = clamp(card.offsetLeft - 0.06*innerWidth,0,travel);
      window.scrollTo({top:window.scrollY+work.getBoundingClientRect().top + target*1.07,behavior:'instant'});
      viewport.scrollLeft = 0;
      queue();
    }
  });
  const services = [...root.querySelectorAll('.os-service')];
  const preview = root.querySelector('.os-service-preview');
  const previewCopy = {
    strategy:['Strategie','Een helder','vertrekpunt.'],
    design:['Webdesign','Een eigen','karakter.'],
    build:['Websitebouw','Van ontwerp','naar online.'],
    search:['Vindbaarheid','Een sterke','basis.'],
    care:['Hosting & onderhoud','Ruimte om','te groeien.']
  };
  function showService(key) {
    if (!previewCopy[key]) return;
    const [label,a,b] = previewCopy[key];
    preview.dataset.preview = key;
    preview.querySelector('[data-preview-name]').textContent = label;
    const title = preview.querySelector('[data-preview-title]');
    title.replaceChildren(a,document.createElement('br'),b);
  }
  services.forEach(detail => {
    detail.addEventListener('toggle', () => {
      if (detail.open) {
        services.forEach(other => {if(other !== detail) other.open = false;});
        showService(detail.dataset.service);
      }
    });
    detail.addEventListener('pointerenter', () => showService(detail.dataset.service));
    detail.addEventListener('focusin', () => showService(detail.dataset.service));
    detail.addEventListener('pointerleave', () => {
      const opened = services.find(item => item.open);
      if (opened) showService(opened.dataset.service);
    });
  });
  const steps = [...root.querySelectorAll('.os-steps li')];
  const canvas = root.querySelector('#os-tree-canvas');
  const ctx = canvas.getContext('2d');
  // Deterministic branching: original, procedural illustration with no image asset dependency.
  let seed = 1279;
  const random = () => {seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296;};
  const branches=[], leaves=[];
  function grow(x,y,angle,length,width,depth,delay){
    const t = angle + (random()-.5)*.11;
    const x2=x+Math.sin(t)*length, y2=y-Math.cos(t)*length;
    const end=delay + .11 + length/1000;
    branches.push({x,y,x2,y2,width,delay,end,bend:(random()-.5)*length*.16});
    if (depth < 5 && length > 22) {
      const spread=.41+random()*.23;
      grow(x2,y2,t-spread,length*(.63+random()*.09),width*.65,depth+1,end-.025);
      grow(x2,y2,t+spread*.86,length*(.65+random()*.1),width*.64,depth+1,end-.025);
      if(depth<2) grow(x2,y2,t+(random()-.5)*.23,length*.57,width*.55,depth+1,end-.025);
    } else {
      for(let j=0;j<9;j++){
        const a=random()*Math.PI*2,r=8+random()*27;
        leaves.push({x:x2+Math.cos(a)*r,y:y2+Math.sin(a)*r,angle:a,r:4+random()*7,delay:end+random()*.16,color:['#9b542b','#c47c3b','#d5a052','#ac7342','#8c8f52','#bf6740'][Math.floor(random()*6)]});
      }
    }
  }
  grow(300,535,-.035,144,14,0,.01);
  const maxEnd=Math.max(...leaves.map(l=>l.delay))+.09;
  let lastTree=-1;
  function tree(progress){
    if (!ctx || Math.abs(progress-lastTree)<.004) return;
    lastTree=progress;
    ctx.clearRect(0,0,600,600);
    const v=progress*maxEnd;
    // Baseline and early roots ground the illustration.
    ctx.save();ctx.translate(0,4);ctx.strokeStyle='#a18d6a';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(300,540,119,13,0,0,2*Math.PI);ctx.stroke();ctx.restore();
    for(let i=0;i<7;i++){
      const sign=i%2?1:-1;const len=24+i*8;const q=clamp(v/.17);
      ctx.beginPath();ctx.moveTo(300,534);
      ctx.quadraticCurveTo(300+sign*len*.7*q,536+i*2*q,300+sign*len*q,548+((i%3)*6)*q);
      ctx.strokeStyle='#806039';ctx.lineWidth=1.3;ctx.stroke();
    }
    branches.forEach(b=>{
      const q=clamp((v-b.delay)/(b.end-b.delay));
      if(!q)return;
      ctx.beginPath();ctx.moveTo(b.x,b.y);
      ctx.quadraticCurveTo(b.x+(b.x2-b.x)*q*.55+b.bend*q,b.y+(b.y2-b.y)*q*.55,b.x+(b.x2-b.x)*q,b.y+(b.y2-b.y)*q);
      ctx.lineWidth=Math.max(.6,b.width*(1-.18*q));ctx.lineCap='round';ctx.strokeStyle=b.width>6?'#62452e':'#8c633e';ctx.stroke();
    });
    leaves.forEach(l=>{
      const q=clamp((v-l.delay)/.09);
      if(!q)return;
      ctx.beginPath();ctx.ellipse(l.x,l.y,l.r*q,l.r*.43*q,l.angle,0,2*Math.PI);ctx.fillStyle=l.color;ctx.globalAlpha=.83*q;ctx.fill();
    });
    ctx.globalAlpha=1;
  }
  function paint() {
    frame = 0;
    const vh=innerHeight;
    if (motion.matches) {
      words.forEach(w=>w.classList.remove('is-dim'));
      tree(1);
    } else {
      const r=manifest.getBoundingClientRect();
      const p=clamp((vh*.9-r.top)/(r.height+vh*.15));
      const count=Math.ceil(words.length*p);
      words.forEach((word,i)=>word.classList.toggle('is-dim',i>=count));
      if (scrollTrack) {
        const r=work.getBoundingClientRect();
        const p=clamp(-r.top/Math.max(1,work.offsetHeight-stage.offsetHeight));
        work.style.setProperty('--work-x',(-travel*p)+'px');
        work.style.setProperty('--work-progress',Math.max(.05,p));
      }
      const top=steps[0].getBoundingClientRect().top;
      const bottom=steps[steps.length-1].getBoundingClientRect().bottom;
      tree(mobile.matches ? 1 : .26+.74*clamp((vh*.79-top)/(bottom-top)));
    }
    const active=steps.reduce((a,step,i)=>step.getBoundingClientRect().top<=vh*.62?i:a,0);
    if(active!==lastActive){
      steps.forEach((step,i)=>step.classList.toggle('is-active',i===active));
      root.querySelector('[data-tree-stage]').textContent=String(active+1).padStart(2,'0')+' / 04';
      lastActive=active;
    }
  }
  function queue(){if(!frame) frame=requestAnimationFrame(paint);}
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',sizeTrack,{passive:true});
  wide.addEventListener('change',sizeTrack);
  motion.addEventListener('change',sizeTrack);
  if(document.fonts?.ready) document.fonts.ready.then(sizeTrack);
  sizeTrack();
  const quotes=[...root.querySelectorAll('[data-belief]')];
  let quote=0;
  function showQuote(n){
    quote=(n+quotes.length)%quotes.length;
    quotes.forEach((q,i)=>q.hidden=i!==quote);
    root.querySelector('[data-belief-index]').textContent=String(quote+1).padStart(2,'0')+' / '+String(quotes.length).padStart(2,'0');
  }
  root.querySelector('[data-belief-prev]').addEventListener('click',()=>showQuote(quote-1));
  root.querySelector('[data-belief-next]').addEventListener('click',()=>showQuote(quote+1));
  root.querySelector('[data-copy-email]').addEventListener('click',async ()=>{
    const status=root.querySelector('.os-copy-status');
    try{await navigator.clipboard.writeText('info@drub.nl');status.textContent='E-mailadres gekopieerd.';}
    catch{status.textContent='Kopiëren lukt niet. Selecteer het e-mailadres hierboven.';}
  });
  const time=root.querySelector('[data-local-time]');
  const clock=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit',hour12:false});
  function tick(){time.textContent=clock.format(new Date())+' · Lokale tijd';}
  tick();setInterval(tick,30000);
  root.querySelector('[data-year]').textContent=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',year:'numeric'}).format(new Date());
})();
