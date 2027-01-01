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
// Eén tik/klik op de vergrote foto brengt je direct terug naar de pagina.
lightboxImage.setAttribute("role", "button");
lightboxImage.tabIndex = 0;
lightboxImage.setAttribute("aria-label", "Foto verkleinen en terug naar project");
lightboxImage.style.cursor = "zoom-out";
lightboxImage.addEventListener("click", closeLightbox);
lightboxImage.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    closeLightbox();
  }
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


// DRUB-menu: betrouwbaar openen op hover op desktop, native tikbediening op mobiel.
document.querySelectorAll(".drub-menu:not([data-studio-drawer])").forEach((menu) => {
  const desktopHover = window.matchMedia("(hover: hover) and (min-width: 651px)");
  if (!desktopHover.matches) return;
  menu.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse" || event.pointerType === "pen") menu.open = true;
  });
  menu.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" || event.pointerType === "pen") menu.open = false;
  });
  menu.addEventListener("focusout", () => {
    requestAnimationFrame(() => {
      if (!menu.contains(document.activeElement)) menu.open = false;
    });
  });
});

// DRUB contactvenster en intakeformulier.
const contactTrigger = document.querySelector(".drub-top-contact");
const contactModal = document.querySelector("#drub-contact-modal");
const contactCloseButtons = contactModal ? contactModal.querySelectorAll("[data-contact-close]") : [];
const intakeToggle = document.querySelector("#drub-intake-toggle");
const intakeForm = document.querySelector("#drub-intake-form");
const pigeonToggle = document.querySelector("#drub-pigeon-toggle");
const pigeonMessage = document.querySelector("#drub-pigeon-message");
// Shared premium contact composition, using the existing working actions on every page.
const enhanceContactPanel = () => {
  const panel = contactModal?.querySelector(".drub-contact-panel");
  if (!panel || panel.classList.contains("drub-contact-premium")) return;
  const eyebrow = panel.querySelector(".eyebrow");
  const heading = panel.querySelector("#drub-contact-title");
  const intro = panel.querySelector(".drub-contact-intro");
  const options = panel.querySelector(".drub-contact-options");
  const phone = options?.querySelector('a[href^="tel:"]');
  const whatsapp = options?.querySelector('a[href*="wa.me/"]');
  if (!eyebrow || !heading || !intro || !options || !phone || !whatsapp) return;
  const make = (className, tag = "div") => {
    const element = document.createElement(tag);
    element.className = className;
    return element;
  };
  const visual = make("drub-contact-visual");
  const copy = make("drub-contact-visual-copy");
  const person = make("drub-contact-person");
  person.innerHTML = '<span class="drub-contact-person-mark" aria-hidden="true">D</span><span><strong>Bjorn Drube</strong><small>Katwijk aan Zee</small></span>';
  intro.textContent = "Een idee voor je website? Vertel me wat je voor ogen hebt.";
  copy.append(heading, intro);
  visual.append(eyebrow, copy, person);
  const content = make("drub-contact-content");
  const selection = make("drub-contact-selection-title", "h3");
  selection.textContent = "Hoe wil je contact opnemen?";
  const primary = make("drub-contact-primary");
  const other = make("drub-contact-other");
  const rest = Array.from(options.children).filter(el => el !== phone && el !== whatsapp);
  whatsapp.classList.add("drub-contact-whatsapp");
  phone.classList.add("drub-contact-phone");
  const whatsappHint = whatsapp.querySelector("small");
  const phoneHint = phone.querySelector("small");
  if (whatsappHint) whatsappHint.textContent = "Stuur een bericht";
  if (phoneHint) phoneHint.textContent = "Bel rechtstreeks";
  primary.append(whatsapp, phone);
  other.append(...[intakeToggle, ...rest.filter(el => el !== intakeToggle && el !== pigeonToggle), pigeonToggle].filter(Boolean));
  options.append(primary, other);
  content.append(selection, options);
  if (pigeonMessage) content.append(pigeonMessage);
  if (intakeForm && intakeToggle) {
    intakeToggle.setAttribute("aria-expanded", String(!intakeForm.hidden));
    intakeToggle.setAttribute("aria-controls", intakeForm.id);
    const hint = intakeToggle.querySelector("small");
    if (hint) hint.textContent = "Spreek een moment af";
    const note = intakeForm.querySelector(".drub-intake-note");
    if (note) {
      note.textContent = "Het formulier is nog niet actief. Je kunt wel direct een terugbelmoment afspreken via WhatsApp.";
      const url = new URL(whatsapp.href);
      url.searchParams.set("text", "Hoi Bjorn, ik wil graag een terugbelmoment afspreken.");
      const link = make("drub-contact-callback-link", "a");
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Vraag een terugbelmoment via WhatsApp";
      note.after(link);
    }
    content.append(intakeForm);
  }
  panel.append(visual, content);
  panel.classList.add("drub-contact-premium");
};
enhanceContactPanel();
let contactFocusReturn = null;
const openContactModal = (trigger) => {
  if (!contactModal) return;
  contactFocusReturn = trigger || document.activeElement;
  contactModal.classList.add("is-open");
  contactModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("contact-modal-open");
  const panel = contactModal.querySelector(".drub-contact-panel");
  if (panel) panel.scrollTop = 0;
  const content = contactModal.querySelector(".drub-contact-content");
  if (content) content.scrollTop = 0;
  contactModal.querySelector(".drub-contact-close")?.focus({ preventScroll: true });
};
const closeContactModal = () => {
  if (!contactModal) return;
  contactModal.classList.remove("is-open");
  contactModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("contact-modal-open");
  (contactFocusReturn || contactTrigger)?.focus();
};
if (contactTrigger && contactModal) {
  contactTrigger.addEventListener("click", () => openContactModal(contactTrigger));
  document.querySelectorAll("[data-open-contact]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openContactModal(trigger);
    });
  });
  contactCloseButtons.forEach((button) => button.addEventListener("click", closeContactModal));
  pigeonToggle?.addEventListener("click", () => {
    const isHidden = pigeonMessage.hidden;
    pigeonMessage.hidden = !isHidden;
    pigeonToggle.setAttribute("aria-expanded", String(isHidden));
    pigeonToggle.classList.toggle("is-selected", isHidden);
    if (isHidden) pigeonMessage.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
  });
  intakeToggle?.addEventListener("click", () => {
    const isHidden = intakeForm.hidden;
    intakeForm.hidden = !isHidden;
    intakeToggle.classList.toggle("is-selected", isHidden);
    intakeToggle.setAttribute("aria-expanded", String(isHidden));
    if (isHidden) (intakeForm.querySelector(".drub-contact-callback-link") || intakeForm.querySelector("input"))?.focus();
  });
  document.addEventListener("keydown", (event) => {
    if (!contactModal.classList.contains("is-open")) return;
    if (event.key === "Escape") closeContactModal();
    if (event.key === "Tab") {
      const focusable = Array.from(contactModal.querySelectorAll('a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')).filter((el) => !el.closest("[hidden]") && el.getClientRects().length);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
}


/* DRUB — interactief beeldarchief: kaarten komen filmisch in beeld en openen een projectviewer */
const archiveCards = Array.from(document.querySelectorAll("[data-archive-card]"));
const archiveViewer = document.querySelector(".archive-viewer");
if (archiveCards.length && archiveViewer) {
  const archiveProjects = [
    {number:"01 / 04",title:"Ruimte met karakter.",category:"Interieur · Architectuur",images:["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2200&q=88","https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2200&q=88","https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=2200&q=88","https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2200&q=88"]},
    {number:"02 / 04",title:"Mensen maken merken.",category:"Bedrijf · Portret",images:["https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2200&q=88","https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=2200&q=88","https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=2200&q=88","https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2200&q=88"]},
    {number:"03 / 04",title:"Oog voor detail.",category:"Product · Detail",images:["https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=2200&q=88","https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=2200&q=88","https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=2200&q=88","https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=2200&q=88"]},
    {number:"04 / 04",title:"Gemaakt om bij te blijven.",category:"Campagne · Branding",images:["https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2200&q=88","https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2200&q=88","https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=2200&q=88","https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=2200&q=88"]}
  ];
  const viewerNumber = archiveViewer.querySelector(".archive-viewer-number");
  const viewerTitle = archiveViewer.querySelector(".archive-viewer-title");
  const viewerCategory = archiveViewer.querySelector(".archive-viewer-category");
  const viewerImage = archiveViewer.querySelector(".archive-viewer-image");
  const viewerCounter = archiveViewer.querySelector(".archive-viewer-counter");
  let activeProject = 0;
  let activeImage = 0;
  let archiveReturnFocus = null;
  const renderArchiveViewer = () => {
    const project = archiveProjects[activeProject];
    viewerNumber.textContent = project.number;
    viewerTitle.textContent = project.title;
    viewerCategory.textContent = project.category;
    viewerImage.src = project.images[activeImage];
    viewerImage.alt = project.title + " — beeld " + (activeImage + 1);
    viewerCounter.textContent = String(activeImage + 1).padStart(2,"0") + " / " + String(project.images.length).padStart(2,"0");
  };
  const openArchiveViewer = (index, trigger) => {
    activeProject = index;
    activeImage = 0;
    archiveReturnFocus = trigger;
    renderArchiveViewer();
    archiveViewer.classList.add("is-open");
    archiveViewer.setAttribute("aria-hidden","false");
    document.body.style.overflow = "hidden";
    archiveViewer.querySelector(".archive-viewer-close").focus();
  };
  const closeArchiveViewer = () => {
    archiveViewer.classList.remove("is-open");
    archiveViewer.setAttribute("aria-hidden","true");
    document.body.style.overflow = "";
    archiveReturnFocus?.focus();
  };
  archiveCards.forEach((card,index) => {
    card.addEventListener("click",(event) => {
      event.preventDefault();
      openArchiveViewer(index,card);
    });
  });
  archiveViewer.querySelector(".archive-viewer-close").addEventListener("click",closeArchiveViewer);
  archiveViewer.querySelector("[data-archive-prev]").addEventListener("click",() => {
    activeImage--;
    if(activeImage<0){activeProject=(activeProject+archiveProjects.length-1)%archiveProjects.length;activeImage=archiveProjects[activeProject].images.length-1;}
    renderArchiveViewer();
  });
  archiveViewer.querySelector("[data-archive-next]").addEventListener("click",() => {
    activeImage++;
    if(activeImage>=archiveProjects[activeProject].images.length){activeProject=(activeProject+1)%archiveProjects.length;activeImage=0;}
    renderArchiveViewer();
  });
  document.addEventListener("keydown",(event) => {
    if(!archiveViewer.classList.contains("is-open")) return;
    if(event.key==="Escape") closeArchiveViewer();
    if(event.key==="ArrowRight") archiveViewer.querySelector("[data-archive-next]").click();
    if(event.key==="ArrowLeft") archiveViewer.querySelector("[data-archive-prev]").click();
  });
  if("IntersectionObserver" in window){
    const archiveObserver=new IntersectionObserver((entries,observer)=>{
      entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}});
    },{threshold:.14});
    archiveCards.forEach(card=>archiveObserver.observe(card));
  } else archiveCards.forEach(card=>card.classList.add("is-visible"));
}
