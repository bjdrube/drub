const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Scrolltour: activeer elk project zodra het de centrale kijkzone binnenkomt.
const showreelProjects = document.querySelectorAll(".showreel-project");
const portfolioIntro = document.querySelector(".portfolio-intro");
const progressFill = document.querySelector(".showreel-progress span");
if ("IntersectionObserver" in window) {
  const projectObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-active");
      else entry.target.classList.remove("is-active");
    });
  }, { threshold: 0.32, rootMargin: "-10% 0px -10% 0px" });
  showreelProjects.forEach((project) => projectObserver.observe(project));
  if (portfolioIntro) projectObserver.observe(portfolioIntro);
} else {
  showreelProjects.forEach((project) => project.classList.add("is-active"));
  if (portfolioIntro) portfolioIntro.classList.add("is-active");
}

// Cinematische scrollbeweging: de projectcompositie reageert subtiel op de positie in beeld.
let tourFrame = 0;
const updateTourMotion = () => {
  tourFrame = 0;
  const viewportCenter = window.innerHeight / 2;
  const travel = window.innerHeight * 0.92;
  if (portfolioIntro) {
    const introRect = portfolioIntro.getBoundingClientRect();
    const introCenter = introRect.top + introRect.height / 2;
    const introDistance = Math.min(1, Math.abs(introCenter - viewportCenter) / travel);
    portfolioIntro.style.setProperty("--intro-progress", (1 - introDistance).toFixed(3));
  }
  showreelProjects.forEach((project) => {
    const rect = project.getBoundingClientRect();
    const projectCenter = rect.top + rect.height / 2;
    const distance = Math.min(1, Math.abs(projectCenter - viewportCenter) / travel);
    const progress = 1 - distance;
    project.style.setProperty("--tour-progress", progress.toFixed(3));
  });
};
const requestTourMotion = () => {
  if (!tourFrame) tourFrame = window.requestAnimationFrame(updateTourMotion);
};
window.addEventListener("scroll", requestTourMotion, { passive: true });
window.addEventListener("resize", requestTourMotion);
updateTourMotion();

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


// Typewriter in de afsluitende contactsectie; start zodra deze in beeld komt.
const typewriter = document.querySelector(".typewriter-text");
const contactSection = document.querySelector(".showreel-end");
if (typewriter && contactSection) {
  const fullText = typewriter.dataset.text || "";
  const typeText = () => {
    if (reduceMotion) {
      typewriter.textContent = fullText;
      return;
    }
    let position = 0;
    let deleting = false;
    const typeNext = () => {
      if (!deleting) {
        if (position < fullText.length) {
          typewriter.textContent = fullText.slice(0, position + 1);
          const delay = fullText.charAt(position) === " " ? 105 : 58;
          position += 1;
          window.setTimeout(typeNext, delay);
        } else {
          deleting = true;
          window.setTimeout(typeNext, 1800);
        }
      } else if (position > 0) {
        position -= 1;
        typewriter.textContent = fullText.slice(0, position);
        window.setTimeout(typeNext, 32);
      } else {
        deleting = false;
        window.setTimeout(typeNext, 450);
      }
    };
    typeNext();
  };
  if ("IntersectionObserver" in window) {
    const typingObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        typeText();
        observer.disconnect();
      }
    }, { threshold: 0.45 });
    typingObserver.observe(contactSection);
  } else {
    typeText();
  }
}


// Tactiele hover op de hero-titel: indrukken bij aanraken, soepel terugveren.
document.querySelectorAll(".showreel-hero .hero h1").forEach((heading) => {
  if (reduceMotion) return;
  heading.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse" || event.pointerType === "pen") {
      heading.classList.add("is-pressed");
    }
  });
  heading.addEventListener("pointerleave", () => {
    heading.classList.remove("is-pressed");
  });
  heading.addEventListener("pointercancel", () => {
    heading.classList.remove("is-pressed");
  });
});


// Vergroot projectfoto's in een toegankelijke fullscreen lightbox.
const lightbox = document.createElement("div");
lightbox.className = "drub-lightbox";
lightbox.setAttribute("role", "dialog");
lightbox.setAttribute("aria-modal", "true");
lightbox.setAttribute("aria-label", "Vergrote projectfoto");
lightbox.setAttribute("aria-hidden", "true");
lightbox.innerHTML = '<button class="drub-lightbox-close" type="button" aria-label="Foto sluiten">×</button><img class="drub-lightbox-image" alt=""><p class="drub-lightbox-caption"></p>';
document.body.appendChild(lightbox);
const lightboxImage = lightbox.querySelector(".drub-lightbox-image");
const lightboxCaption = lightbox.querySelector(".drub-lightbox-caption");
const lightboxClose = lightbox.querySelector(".drub-lightbox-close");
let lastFocusedImage = null;
const closeLightbox = () => {
  if (!lightbox.classList.contains("is-open")) return;
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");
  if (lastFocusedImage) lastFocusedImage.focus?.();
};
const openLightbox = (image) => {
  lastFocusedImage = image;
  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt || "Vergrote projectfoto";
  lightboxCaption.textContent = image.alt || "";
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
  lightboxClose.focus();
};
document.querySelectorAll(".project-carousel-image").forEach((image) => {
  image.tabIndex = 0;
  image.setAttribute("role", "button");
  image.setAttribute("aria-label", (image.alt || "Projectfoto") + " — vergroten");
  image.addEventListener("click", () => openLightbox(image));
  image.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(image);
    }
  });
});
lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("is-open")) return;
  if (event.key === "Escape") closeLightbox();
});

// Mobiele fotogalerijen: swipe naar links/rechts wisselt de foto.
document.querySelectorAll("[data-carousel] .project-carousel-stage").forEach((stage) => {
  let startX = 0;
  let startY = 0;
  let tracking = false;
  stage.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch") return;
    startX = event.clientX;
    startY = event.clientY;
    tracking = true;
  }, { passive: true });
  stage.addEventListener("pointerup", (event) => {
    if (!tracking || event.pointerType !== "touch") return;
    tracking = false;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
    const carousel = stage.closest("[data-carousel]");
    const control = carousel && carousel.querySelector(dx < 0 ? ".carousel-next" : ".carousel-prev");
    if (control) control.click();
  }, { passive: true });
  stage.addEventListener("pointercancel", () => { tracking = false; }, { passive: true });
});


// DRUB contactvenster en intakeformulier.
const contactTrigger = document.querySelector(".drub-top-contact");
const contactModal = document.querySelector("#drub-contact-modal");
const contactCloseButtons = contactModal ? contactModal.querySelectorAll("[data-contact-close]") : [];
const intakeToggle = document.querySelector("#drub-intake-toggle");
const intakeForm = document.querySelector("#drub-intake-form");
let contactFocusReturn = null;
const closeContactModal = () => {
  if (!contactModal) return;
  contactModal.classList.remove("is-open");
  contactModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("contact-modal-open");
  contactTrigger?.focus();
};
if (contactTrigger && contactModal) {
  contactTrigger.addEventListener("click", () => {
    contactFocusReturn = document.activeElement;
    contactModal.classList.add("is-open");
    contactModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("contact-modal-open");
    contactModal.querySelector(".drub-contact-close")?.focus();
  });
  contactCloseButtons.forEach((button) => button.addEventListener("click", closeContactModal));
  intakeToggle?.addEventListener("click", () => {
    const isHidden = intakeForm.hidden;
    intakeForm.hidden = !isHidden;
    intakeToggle.classList.toggle("is-selected", isHidden);
    if (isHidden) intakeForm.querySelector("input")?.focus();
  });
  document.addEventListener("keydown", (event) => {
    if (!contactModal.classList.contains("is-open")) return;
    if (event.key === "Escape") closeContactModal();
    if (event.key === "Tab") {
      const focusable = Array.from(contactModal.querySelectorAll('button:not(:disabled),input:not(:disabled)')).filter((el) => !el.closest("[hidden]"));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
}
