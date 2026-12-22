const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Scrolltour: activeer elk project zodra het de centrale kijkzone binnenkomt.
const showreelProjects = document.querySelectorAll(".showreel-project");
const progressFill = document.querySelector(".showreel-progress span");
if ("IntersectionObserver" in window) {
  const projectObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-active");
      else entry.target.classList.remove("is-active");
    });
  }, { threshold: 0.32, rootMargin: "-10% 0px -10% 0px" });
  showreelProjects.forEach((project) => projectObserver.observe(project));
} else {
  showreelProjects.forEach((project) => project.classList.add("is-active"));
}

// Verticale voortgangsindicator volgt de volledige route door de showreel.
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

// Losse fotocarrousel per project; pijlen veranderen alleen de foto's van dat project.
document.querySelectorAll("[data-carousel]").forEach((carousel) => {
  const images = Array.from(carousel.querySelectorAll(".project-carousel-image"));
  const currentLabel = carousel.querySelector(".carousel-current");
  let current = 0;
  const showImage = (next) => {
    current = (next + images.length) % images.length;
    images.forEach((image, index) => {
      const active = index === current;
      image.hidden = !active;
      image.classList.toggle("is-current", active);
      image.setAttribute("aria-hidden", String(!active));
    });
    currentLabel.textContent = String(current + 1).padStart(2, "0");
  };
  carousel.querySelector(".carousel-prev").addEventListener("click", () => showImage(current - 1));
  carousel.querySelector(".carousel-next").addEventListener("click", () => showImage(current + 1));
  showImage(0);
});
