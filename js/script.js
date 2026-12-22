const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Markeer het project dat in beeld komt voor de rustige beeldanimatie.
const showreelProjects = document.querySelectorAll(".showreel-project");
const progressFill = document.querySelector(".showreel-progress span");
if ("IntersectionObserver" in window) {
  const projectObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-active");
      else entry.target.classList.remove("is-active");
    });
  }, { threshold: 0.55 });
  showreelProjects.forEach((project) => projectObserver.observe(project));
}

// Dunne voortgangsindicator langs de rechterrand.
if (progressFill) {
  const updateProgress = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    progressFill.style.height = (progress * 100) + "%";
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();
}

// Houd de hero-video stil wanneer de bezoeker minder beweging wenst.
if (reduceMotion) {
  const video = document.querySelector(".hero-video");
  if (video) video.pause();
}
