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
  ".section-meta, .intro-grid, .project, .statement, .service-list article, .about-copy, .contact-main"
);

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealTargets.forEach((element) => element.classList.add("is-visible"));
} else {
  revealTargets.forEach((element) => element.classList.add("reveal"));
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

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
