(() => {
  const pattern = document.createElement('template');
  pattern.innerHTML = `<div class="drub-dunes" aria-hidden="true">
   <svg viewBox="0 0 1600 180" preserveAspectRatio="none" focusable="false">
    <path d="M0 81 C128 74 164 30 279 43 S504 122 668 105 S827 55 973 65 C1103 74 1184 36 1278 31 S1455 92 1600 66 V185 H0Z" fill="#e1cc99" fill-opacity=".09" stroke="#f9e3b4" stroke-opacity=".35"/>
   </svg>
   <svg viewBox="0 0 1600 180" preserveAspectRatio="none" focusable="false">
    <path d="M0 97 C157 43 255 142 424 111 S577 64 730 100 S871 142 1053 88 S1251 143 1445 89 Q1510 66 1600 82 V185 H0Z" fill="#253b2b" fill-opacity=".36" stroke="#faf6ed" stroke-opacity=".29"/>
    <path d="M0 105 C164 48 247 151 427 118 S576 73 723 106 S886 150 1055 94" fill="none" stroke="#faf6ed" stroke-opacity=".13"/>
   </svg>
   <svg viewBox="0 0 1600 180" preserveAspectRatio="none" focusable="false">
    <path d="M0 153 C98 147 200 98 324 122 S471 174 697 140 S988 164 1127 138 S1334 84 1463 119 Q1538 141 1600 132 V185 H0Z" fill="#102018" fill-opacity=".48" stroke="#dcebcf" stroke-opacity=".23"/>
   </svg>
 </div>`;
  // The sticky stage is shared by the transparent home scenes.
  const hosts = [
    '.drub-cinema-stage', '.drub-daynight-sky', '.drub-compare',
    '.ph-hero', '.pc-sticky', '.drub-personal-hero', '.web-cta',
    '.price-hero', '.price-scope', '.price-light', '.price-end'
  ];
  document.querySelectorAll(hosts.join(',')).forEach(host => {
    if (getComputedStyle(host).position === 'static') host.classList.add('dune-anchor');
    host.classList.add('dune-host');
    if (host.matches('.pc-sticky,.drub-personal-hero,.price-hero,.price-light'))
      host.classList.add('dune-light');
    host.append(pattern.content.cloneNode(true));
  });

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const active = new Map();
  const shapes = new WeakMap();
  const bands = document.querySelectorAll('.drub-dunes');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        target.classList.toggle('dune-paused', !isIntersecting);
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      }
    });
    bands.forEach(band => observer.observe(band));
  } else bands.forEach(band => visible.add(band));

  // Sample only the upper contours, once. Leave the closed base below the frame.
  function contours(band) {
    if (shapes.has(band)) return shapes.get(band);
    const lines = [...band.querySelectorAll('path')].map(path => {
      const original = path.getAttribute('d');
      const ridge = path.cloneNode();
      ridge.setAttribute('d',original.split(' V')[0]);
      const length = ridge.getTotalLength();
      const points = Array.from({length:101},(_,i) => ridge.getPointAtLength(length*i/100));
      return {path,original,points,base:original.includes(' V')?' V185 H0Z':'',
        layer:[...band.children].indexOf(path.ownerSVGElement)};
    });
    shapes.set(band,lines);
    return lines;
  }
  let frame=0, pointer=null, previous=0, touchTimer;
  function schedule() {
    if (!frame) frame=requestAnimationFrame(draw);
  }
  function draw(now) {
    frame=0;
    const ease=1-Math.exp(-Math.min(50,now-previous)/105);
    previous=now;
    let moving=false;
    for (const state of active.values()) state.goal=0;
    if (pointer && !reduced.matches) for (const band of visible) {
      const rect=band.getBoundingClientRect();
      if (!rect.height || pointer.y<rect.top-90 || pointer.y>rect.bottom ||
          pointer.x<rect.left || pointer.x>rect.right || getComputedStyle(band).visibility==='hidden') continue;
      const x=(pointer.x-rect.left)/rect.width;
      const state=active.get(band)||{x,lift:0};
      state.target=x;
      state.goal=Math.min(1,(pointer.y-rect.top+90)/110);
      active.set(band,state);
    }
    for (const [band,state] of active) {
      const lines=contours(band);
      state.x+=(state.target-state.x)*ease;
      state.lift+=(state.goal-state.lift)*ease;
      if (reduced.matches || !visible.has(band) || (!state.goal && state.lift<.005)) {
        lines.forEach(line=>line.path.setAttribute('d',line.original));
        active.delete(band);
        continue;
      }
      const bounds=band.getBoundingClientRect();
      const layers=[...band.children].map(svg=>svg.getBoundingClientRect());
      for (const {path,points,layer,base} of lines) {
        const rect=layers[layer];
        const center=(bounds.left+state.x*bounds.width-rect.left)*1600/rect.width;
        const radius=Math.min(260,Math.max(95,150*1600/rect.width));
        const strength=(15+layer*10)*state.lift;
        let d='M';
        for(const point of points) {
          const delta=(point.x-center)/radius;
          const y=point.y-strength*Math.exp(-delta*delta);
          d+=point.x.toFixed(1)+' '+y.toFixed(1)+' ';
        }
        path.setAttribute('d',d+base);
      }
      if(Math.abs(state.goal-state.lift)>.004 || Math.abs(state.x-state.target)>.001) moving=true;
    }
    if(moving) schedule();
  }
  function react(event) {
    if(reduced.matches || !event.isPrimary) return;
    clearTimeout(touchTimer);
    pointer={x:event.clientX,y:event.clientY};
    schedule();
  }
  function release() {
    clearTimeout(touchTimer);
    pointer=null;
    if(active.size) schedule();
  }
  window.addEventListener('pointermove',react,{passive:true});
  window.addEventListener('pointerdown',react,{passive:true});
  window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse') touchTimer=setTimeout(release,210)},{passive:true});
  window.addEventListener('pointercancel',release);
  document.documentElement.addEventListener('pointerleave',release);
  window.addEventListener('blur',release);
  window.addEventListener('scroll',release,{passive:true});
  reduced.addEventListener('change',release);
})();