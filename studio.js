"use strict";

const demo = document.querySelector("#demo");
const filters = document.querySelector("#filters");
const items = document.querySelector("#items");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let activeCafe;

function renderMenu(category) {
  for (const button of filters.children) {
    const selected = button.textContent === category;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  }
  items.replaceChildren();
  for (const [group, name, description, price] of activeCafe.menu) {
    if (category !== "Semua" && category !== group) continue;
    const row = document.createElement("article");
    row.className = "menuitem";
    const details = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = name;
    const text = document.createElement("p");
    text.textContent = description;
    const amount = document.createElement("strong");
    amount.textContent = "RM" + price;
    details.append(title, text);
    row.append(details, amount);
    items.append(row);
  }
}

function openDemo(key) {
  activeCafe = cafeDemos[key];
  demo.classList.toggle("green", key === "daun");
  document.querySelector("#dbrand").textContent = activeCafe.brand;
  document.querySelector("#dlabel").textContent = activeCafe.label;
  document.querySelector("#dtitle").textContent = activeCafe.title;
  document.querySelector("#ddesc").textContent = activeCafe.desc;
  document.querySelector("#dart").setAttribute("href", activeCafe.art);
  const categories = new Set(activeCafe.menu.map(item => item[0]));
  filters.replaceChildren();
  for (const label of ["Semua", ...categories]) {
    const button = document.createElement("button");
    button.textContent = label;
    button.addEventListener("click", () => renderMenu(label));
    filters.append(button);
  }
  renderMenu("Semua");
  demo.showModal();
  demo.scrollTop = 0;
  document.querySelector("#back").focus({ preventScroll: true });
}

document.querySelectorAll("[data-demo]").forEach(button => {
  button.addEventListener("click", () => openDemo(button.dataset.demo));
});
document.querySelector("#back").addEventListener("click", () => demo.close());
demo.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    const section = document.querySelector(link.hash);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    section.scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth" });
  });
});

const lightbox = document.querySelector("#lightbox");
const fullPoster = document.querySelector("#full-poster");
const posters = [...document.querySelectorAll("[data-poster]")];
let currentPoster = 0;

function showPoster(index) {
  currentPoster = (index + posters.length) % posters.length;
  const link = posters[currentPoster];
  fullPoster.src = link.href;
  fullPoster.alt = link.querySelector("img").alt;
  document.querySelector("#poster-title").textContent = link.dataset.name;
  document.querySelector("#poster-category").textContent = link.dataset.category;
}

posters.forEach((link, index) => {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showPoster(index);
    lightbox.showModal();
    document.querySelector("#dismiss").focus();
  });
});
document.querySelector("#dismiss").addEventListener("click", () => lightbox.close());
lightbox.querySelectorAll("[data-step]").forEach(button => {
  button.addEventListener("click", () => showPoster(currentPoster + Number(button.dataset.step)));
});
lightbox.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showPoster(currentPoster + (event.key === "ArrowLeft" ? -1 : 1));
  }
});
lightbox.addEventListener("click", event => {
  if (event.target !== lightbox) return;
  const box = lightbox.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) lightbox.close();
});

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("appear");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.08 });
  document.querySelectorAll(".reveal").forEach(card => observer.observe(card));
}
