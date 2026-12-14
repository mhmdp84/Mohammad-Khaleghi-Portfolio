const $ = id => document.getElementById(id);
const modal = $("modal");
let activeProject = null;

$("grid").append(...projects.map((p, i) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "card";
  card.style.setProperty("--d", (i % 3) * 0.12 + "s");

  const media = document.createElement("span");
  media.className = "media";
  media.style.setProperty("--bg", `url("${new URL(p.thumb || p.image, location.href).href}")`);

  const img = document.createElement("img");
  img.src = p.thumb || p.image;
  img.alt = p.title;
  img.loading = "lazy";

  const copy = document.createElement("span");
  copy.className = "card-copy";
  const category = document.createElement("small");
  category.textContent = p.category;
  const title = document.createElement("h3");
  title.textContent = p.title;
  copy.append(category, title);

  const hint = document.createElement("span");
  hint.className = "preview-hint";
  hint.textContent = "مشاهده پروژه";
  media.append(img, copy, hint);
  card.append(media);
  card.onclick = () => openProject(p);
  return card;
}));

function openProject(p) {
  activeProject = p;
  $("m-img").src = p.image;
  $("m-img").alt = p.title;
  $("m-category").textContent = p.category;
  $("m-title").textContent = p.title;
  $("m-desc").textContent = p.description;
  if (!modal.open) modal.showModal();
}

function closeModal() {
  closeImageViewer();
  modal.classList.add("closing");
  setTimeout(() => {
    if (modal.open) modal.close();
    modal.classList.remove("closing");
  }, 240);
}
$("close").onclick = closeModal;
modal.onclick = e => { if (e.target === modal) closeModal(); };
modal.addEventListener("cancel", e => {
  if ($("image-viewer").classList.contains("open")) {
    e.preventDefault();
    closeImageViewer();
  } else {
    e.preventDefault();
    closeModal();
  }
});

const imageViewer = $("image-viewer");
function finishProjectView() {
  imageViewer.classList.remove("open");
  imageViewer.setAttribute("aria-hidden", "true");
  if (document.fullscreenElement === imageViewer && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
  if (modal.open) modal.close();
}
function closeImageViewer() {
  if (!imageViewer) return;
  finishProjectView();
}
async function openImageViewer() {
  if (!activeProject) return;
  const viewerImg = $("viewer-img");
  viewerImg.src = activeProject.image;
  viewerImg.alt = activeProject.title;
  if (modal.open) modal.close();
  imageViewer.classList.add("open");
  imageViewer.setAttribute("aria-hidden", "false");
  // Use native fullscreen where supported; the overlay remains the fallback.
  if (imageViewer.requestFullscreen && !document.fullscreenElement) {
    try { await imageViewer.requestFullscreen(); } catch (_) {}
  }
}
$("fullscreen-btn").onclick = event => {
  event.preventDefault();
  event.stopPropagation();
  openImageViewer();
};
// Clicking the project artwork itself opens the same fullscreen viewer.
$("m-img").addEventListener("click", openImageViewer);
$("m-img").style.cursor = "zoom-in";

document.addEventListener("fullscreenchange", () => {
  // Leaving native fullscreen also ends the project view completely.
  if (document.fullscreenElement !== imageViewer && imageViewer.classList.contains("open")) {
    imageViewer.classList.remove("open");
    imageViewer.setAttribute("aria-hidden", "true");
    if (modal.open) modal.close();
  }
});
$("viewer-close").onclick = closeImageViewer;
imageViewer.addEventListener("click", e => {
  if (e.target === imageViewer) closeImageViewer();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && imageViewer.classList.contains("open")) {
    e.preventDefault();
    closeImageViewer();
  }
});

// ظاهر شدن بخش‌ها هنگام اسکرول
const io = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add(e.target.matches(".timeline") ? "draw" : "in");
  io.unobserve(e.target);
}), { threshold: 0.1 });
document.querySelectorAll(".skills li, .timeline li, .ways li").forEach((el, i) => el.style.setProperty("--d", (i % 4) * 0.12 + "s"));
document.querySelectorAll("h2, .card, .skills li, .timeline li, .ways li").forEach(el => { el.classList.add("reveal"); io.observe(el); });
io.observe(document.querySelector(".timeline"));

// دکمه برگشت به بالا
const up = $("up");
addEventListener("scroll", () => up.classList.toggle("show", scrollY > 500), { passive: true });
up.onclick = () => scrollTo({ top: 0, behavior: "smooth" });


// منوی همبرگری نسخه موبایل
const menuToggle = $("menu-toggle");
const mainNav = $("main-nav");
function closeMobileMenu() {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "باز کردن منو");
  menuToggle.textContent = "☰";
}
menuToggle.onclick = () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "بستن منو" : "باز کردن منو");
  menuToggle.textContent = isOpen ? "×" : "☰";
};
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMobileMenu));
document.addEventListener("click", event => {
  if (!event.target.closest(".top")) closeMobileMenu();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeMobileMenu();
});
