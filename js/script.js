const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Menu sluiten" : "Menu openen");
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Menu openen");
    });
  });
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealTargets = document.querySelectorAll(
  ".section-meta, .intro-grid, .work-title, .statement, .services-layout, .service-list article, .about-image, .about-copy, .contact-heading, .project-form"
);
document.querySelectorAll(".service-list article").forEach((item, index) => {
  item.style.setProperty("--reveal-delay", (index * 90) + "ms");
});

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealTargets.forEach((element) => element.classList.add("is-visible"));
} else {
  revealTargets.forEach((element) => element.classList.add("reveal"));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });

  revealTargets.forEach((element) => observer.observe(element));
}


// Eenvoudige intake: zet de ingevulde antwoorden klaar in het e-mailprogramma van de bezoeker.
const projectForm = document.getElementById("project-form");
if (projectForm) {
  projectForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!projectForm.reportValidity()) return;
    const data = new FormData(projectForm);
    const labels = { name: "Naam", email: "E-mailadres", company: "Bedrijf of merk", project: "Type fotografie", timing: "Planning", budget: "Budgetindicatie", details: "Toelichting" };
    const body = Array.from(data.entries()).filter(([, value]) => String(value).trim()).map(([key, value]) => labels[key] + ":\n" + value).join("\n\n");
    const subject = "Projectaanvraag DRUB — " + data.get("name");
    const mailto = "mailto:?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    document.getElementById("form-feedback").textContent = "Je e-mailprogramma wordt geopend met je projectaanvraag. Vul het e-mailadres van DRUB in en verstuur je bericht.";
    window.location.href = mailto;
  });
}


// Koppel de voortgang van de projectpresentatie aan de verticale pagina-scroll.
const portfolioScroll = document.getElementById("portfolio-scroll");
if (portfolioScroll && !reduceMotion) {
  const portfolioTrack = portfolioScroll.querySelector(".portfolio-track");
  const portfolioSlides = Array.from(portfolioScroll.querySelectorAll(".portfolio-slide"));
  const currentLabel = portfolioScroll.querySelector(".portfolio-current");
  const progressFill = portfolioScroll.querySelector(".portfolio-progress i");
  let portfolioFrame = 0;
  const updatePortfolio = () => {
    portfolioFrame = 0;
    const bounds = portfolioScroll.getBoundingClientRect();
    const travel = Math.max(1, portfolioScroll.offsetHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -bounds.top / travel));
    const maxShift = Math.max(0, portfolioTrack.scrollWidth - window.innerWidth);
    portfolioTrack.style.transform = "translate3d(" + (-progress * maxShift) + "px,0,0)";
    const activeIndex = Math.min(portfolioSlides.length - 1, Math.floor(progress * portfolioSlides.length));
    portfolioSlides.forEach((slide, index) => slide.classList.toggle("is-active", index === activeIndex));
    if (currentLabel) currentLabel.textContent = String(activeIndex + 1).padStart(2, "0");
    if (progressFill) progressFill.style.width = ((activeIndex + 1) / portfolioSlides.length * 100) + "%";
  };
  const requestPortfolioUpdate = () => {
    if (!portfolioFrame) portfolioFrame = window.requestAnimationFrame(updatePortfolio);
  };
  window.addEventListener("scroll", requestPortfolioUpdate, { passive: true });
  window.addEventListener("resize", requestPortfolioUpdate);
  updatePortfolio();
}


// Laat complete secties rustig in beeld komen, aanvullend op de animaties
// van de afzonderlijke onderdelen.
const flowSections = document.querySelectorAll("main > section:not(.hero)");
if (reduceMotion || !("IntersectionObserver" in window)) {
  flowSections.forEach((section) => section.classList.add("section-flow-visible"));
} else {
  const flowObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("section-flow-visible");
        flowObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.02, rootMargin: "0px 0px -5% 0px" });
  flowSections.forEach((section) => flowObserver.observe(section));
}
