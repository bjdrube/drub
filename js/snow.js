/* DRUB — subtle, decorative seasonal snow. Remove this script to disable. */
(() => {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const compact = window.matchMedia("(max-width: 700px), (pointer: coarse)");
  if (!document.body || document.querySelector(".drub-snow-layer")) return;

  const style = document.createElement("style");
  style.textContent = `
.drub-snow-layer {
  position: fixed; inset: 0; z-index: 30; overflow: hidden;
  pointer-events: none !important; user-select: none;
  contain: strict; isolation: isolate;
  --snow-travel: calc(100vh + 28px);
}
@supports (height: 100lvh) {
  .drub-snow-layer { --snow-travel: calc(100lvh + 28px); }
}
.drub-snow-layer .drub-snowflake {
  position: absolute; top: -12px; left: var(--snow-x);
  width: var(--snow-size); height: var(--snow-size); border-radius: 50%;
  background: #f9fcff;
  box-shadow: 0 0 1px #36473845;
  pointer-events: none !important;
  opacity: 0;
  animation: drub-snow-fall var(--snow-duration) var(--snow-delay) linear infinite;
}
@keyframes drub-snow-fall {
  0% { transform: translate3d(0,0,0); opacity: 0; }
  9% { opacity: var(--snow-opacity); }
  48% { transform: translate3d(var(--snow-sway),calc(var(--snow-travel) / 2),0); }
  90% { opacity: var(--snow-opacity); }
  100% { transform: translate3d(var(--snow-drift),var(--snow-travel),0); opacity: 0; }
}
html.drub-intro-active .drub-snow-layer,
body.contact-modal-open .drub-snow-layer,
body:has(.drub-menu[open]) .drub-snow-layer,
body:has(.archive-viewer.is-open) .drub-snow-layer {
  visibility: hidden;
}
html.drub-intro-active .drub-snowflake,
body.contact-modal-open .drub-snowflake,
body:has(.drub-menu[open]) .drub-snowflake,
body:has(.archive-viewer.is-open) .drub-snowflake,
.drub-snow-layer.is-paused .drub-snowflake { animation-play-state: paused; }
@media (max-width: 700px), (pointer: coarse) {
  body.drub-cinema-in-motion .drub-snow-layer { visibility: hidden; }
  body.drub-cinema-in-motion .drub-snowflake { animation-play-state: paused; }
}
@media (prefers-reduced-motion: reduce) {
  .drub-snow-layer { display: none !important; }
  .drub-snow-layer .drub-snowflake { animation: none !important; }
}
`;
  document.head.append(style);
  const layer = document.createElement("div");
  layer.className = "drub-snow-layer";
  layer.setAttribute("aria-hidden", "true");
  layer.setAttribute("inert", "");
  document.body.append(layer);

  const random = (min, max) => min + Math.random() * (max - min);
  const render = () => {
    layer.replaceChildren();
    if (motion.matches) return;
    const mobile = compact.matches;
    const total = mobile ? 12 : 28;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < total; i++) {
      const flake = document.createElement("span");
      flake.className = "drub-snowflake";
      const edge = i % 4 !== 0;
      const x = edge ? (i % 2 ? random(3, 29) : random(71, 97)) : random(29, 71);
      const duration = random(15, 26);
      const size = random(2.0, mobile ? 4.0 : 5.2);
      const alpha = random(.33, edge ? .74 : .49);
      const sway = random(-18, 18);
      const drift = random(-35, 35);
      const vars = {
        "--snow-x": x.toFixed(2) + "%",
        "--snow-size": size.toFixed(2) + "px",
        "--snow-opacity": alpha.toFixed(2),
        "--snow-duration": duration.toFixed(2) + "s",
        "--snow-delay": (-duration * random(0, 1)).toFixed(2) + "s",
        "--snow-sway": sway.toFixed(1) + "px",
        "--snow-drift": drift.toFixed(1) + "px"
      };
      Object.entries(vars).forEach(([name, value]) => flake.style.setProperty(name, value));
      fragment.append(flake);
    }
    layer.append(fragment);
  };
  const pause = () => layer.classList.toggle("is-paused", document.hidden);
  const watch = query => {
    if (query.addEventListener) query.addEventListener("change", render);
    else if (query.addListener) query.addListener(render);
  };
  watch(motion);
  watch(compact);
  document.addEventListener("visibilitychange", pause);
  render();
  pause();
})();
