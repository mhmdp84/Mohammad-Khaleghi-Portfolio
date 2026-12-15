const $ = id => document.getElementById(id);
const modal = $("modal");
const imageViewer = $("image-viewer");
const viewerImg = $("viewer-img");
const menuToggle = $("menu-toggle");
const mainNav = $("main-nav");
const mobileNavQuery = window.matchMedia("(max-width: 700px)");
const up = $("up");

let activeProject = null;
let viewerOpen = false;
let closeTimer = null;
let viewerLoadToken = 0;
let projectTrigger = null;

// Build project cards safely; project text is inserted as text, not HTML.
const cards = document.createDocumentFragment();
const projectList = Array.isArray(window.projects) ? window.projects : [];
projectList.forEach((project, index) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "card";
  card.style.setProperty("--d", (index % 3) * 0.12 + "s");

  const media = document.createElement("span");
  media.className = "media";
  media.style.setProperty("--bg", 'url("' + new URL(project.thumb || project.image, document.baseURI).href + '")');

  const image = document.createElement("img");
  image.src = project.thumb || project.image;
  image.alt = project.title;
  image.loading = "lazy";
  image.decoding = "async";
  image.addEventListener("error", () => { media.classList.add("image-missing"); image.hidden = true; }, { once: true });

  const copy = document.createElement("span");
  copy.className = "card-copy";
  const category = document.createElement("small");
  category.textContent = project.category;
  const title = document.createElement("h3");
  title.textContent = project.title;
  copy.append(category, title);

  const hint = document.createElement("span");
  hint.className = "preview-hint";
  hint.textContent = "مشاهده پروژه";
  media.append(image, copy, hint);
  card.append(media);
  card.addEventListener("click", () => openProject(project));
  cards.append(card);
});
$("grid").append(cards);

function openProject(project) {
  projectTrigger = document.activeElement;
  activeProject = project;
  if (closeTimer !== null) { window.clearTimeout(closeTimer); closeTimer = null; }
  modal.classList.remove("closing");
  const modalImage = $("m-img");
  modalImage.hidden = false;
  modalImage.parentElement.classList.remove("image-missing");
  modalImage.onerror = () => { modalImage.hidden = true; modalImage.parentElement.classList.add("image-missing"); };
  modalImage.src = project.image;
  modalImage.alt = project.title;
  $("m-category").textContent = project.category;
  $("m-title").textContent = project.title;
  $("m-desc").textContent = project.description;
  if (!modal.open) modal.showModal();
}

function closeModal() {
  if (!modal.open || closeTimer !== null) return;
  closeImageViewer({ closeProject: false });
  modal.classList.add("closing");
  closeTimer = window.setTimeout(() => {
    if (modal.open) modal.close();
    modal.classList.remove("closing");
    closeTimer = null;
    activeProject = null;
  }, 240);
}
$("close").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
modal.addEventListener("cancel", event => {
  event.preventDefault();
  if (viewerOpen) closeImageViewer({ closeProject: false });
  else closeModal();
});

function closeImageViewer({ closeProject = true } = {}) {
  viewerLoadToken++;
  viewerOpen = false;
  imageViewer.classList.remove("open");
  imageViewer.setAttribute("aria-hidden", "true");
  if (closeProject && modal.open) {
    modal.close();
    activeProject = null;
    if (projectTrigger && typeof projectTrigger.focus === "function") projectTrigger.focus();
  }
}

function openImageViewer() {
  if (!activeProject || viewerOpen) return;
  viewerOpen = true;
  const token = ++viewerLoadToken;
  const nextSrc = activeProject.image;
  const nextAlt = activeProject.title;
  const preload = new Image();
  imageViewer.classList.remove("open");
  imageViewer.setAttribute("aria-hidden", "true");
  preload.onload = () => {
    if (!viewerOpen || token !== viewerLoadToken) return;
    viewerImg.src = nextSrc;
    viewerImg.alt = nextAlt;
    if (modal.open) modal.close();
    imageViewer.classList.add("open");
    imageViewer.setAttribute("aria-hidden", "false");
    $("viewer-close").focus();
  };
  preload.onerror = () => { if (token === viewerLoadToken) viewerOpen = false; };
  preload.src = nextSrc;
}
$("fullscreen-btn").addEventListener("click", event => { event.preventDefault(); event.stopPropagation(); openImageViewer(); });
$("m-img").addEventListener("click", openImageViewer);
$("m-img").style.cursor = "zoom-in";
$("viewer-close").addEventListener("click", () => closeImageViewer());
imageViewer.addEventListener("click", event => { if (event.target === imageViewer) closeImageViewer(); });

// Reveal sections when they enter the viewport, with a fallback for older browsers.
const revealTargets = document.querySelectorAll("h2, .card, .skills li, .timeline > li, .ways li");
revealTargets.forEach((element, index) => {
  element.classList.add("reveal");
  element.style.setProperty("--d", (index % 4) * 0.12 + "s");
});
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  revealTargets.forEach(element => observer.observe(element));
} else { revealTargets.forEach(element => element.classList.add("in")); }

// Back-to-top control.
window.addEventListener("scroll", () => up.classList.toggle("show", window.scrollY > 500), { passive: true });
up.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// Mobile navigation.
function closeMobileMenu() {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "باز کردن منو");
}
function toggleMobileMenu() {
  if (!mobileNavQuery.matches) return;
  const isOpen = !mainNav.classList.contains("open");
  mainNav.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "بستن منو" : "باز کردن منو");
}
menuToggle.addEventListener("click", event => { event.preventDefault(); event.stopPropagation(); toggleMobileMenu(); });
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMobileMenu));
document.addEventListener("click", event => { if (mobileNavQuery.matches && !event.target.closest(".top")) closeMobileMenu(); });
mobileNavQuery.addEventListener("change", closeMobileMenu);

// A single Escape handler coordinates the image viewer and mobile menu.
document.addEventListener("keydown", event => {
  if (viewerOpen && event.key === "Tab") {
    event.preventDefault();
    $("viewer-close").focus();
    return;
  }
  if (event.key !== "Escape") return;
  if (viewerOpen) { event.preventDefault(); event.stopPropagation(); closeImageViewer(); return; }
  if (mobileNavQuery.matches && mainNav.classList.contains("open")) closeMobileMenu();
});
