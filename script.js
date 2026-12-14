const $ = id => document.getElementById(id);
const modal = $("modal");

$("grid").append(...projects.map((p, i) => {
  const card = document.createElement("button");
  card.type = "button"; card.className = "card";
  card.style.setProperty("--d", (i % 3) * 0.12 + "s");
  const media = document.createElement("span"), img = document.createElement("img"), over = document.createElement("span");
  media.className = "media"; over.className = "over"; over.textContent = "مشاهده پروژه";
  img.src = p.thumb || p.image;
  media.style.setProperty("--bg", `url("${new URL(img.getAttribute("src"), location.href).href}")`); img.alt = p.title; img.loading = "lazy";
  media.append(img, over);
  const box = document.createElement("div"), c = document.createElement("small"), t = document.createElement("h3");
  c.textContent = p.category; t.textContent = p.title; box.append(c, t);
  card.append(media, box);
  card.onclick = () => {
    $("m-img").src = p.image; $("m-img").alt = p.title;
    $("m-title").textContent = p.title; $("m-desc").textContent = p.description;
    modal.showModal();
  };
  return card;
}));

function closeModal() {
  modal.classList.add("closing");
  setTimeout(() => { modal.close(); modal.classList.remove("closing"); }, 240);
}
$("close").onclick = closeModal;
modal.onclick = e => { if (e.target === modal) closeModal(); };
modal.addEventListener("cancel", e => { e.preventDefault(); closeModal(); });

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
