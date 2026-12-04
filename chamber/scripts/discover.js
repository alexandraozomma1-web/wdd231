import { discoverItems } from "../data/discover.mjs";

document.addEventListener("DOMContentLoaded", () => {
  // 1. Hamburger Menu Toggle
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // 2. Light / Dark Mode Toggle (saved in localStorage)
  const themeToggle = document.getElementById("theme-toggle");
  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
  }
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      document.body.classList.toggle("dark-mode");
      const isDark = document.body.classList.contains("dark-mode");
      localStorage.setItem("theme", isDark ? "dark" : "light");
    });
  }

  // 3. Footer Year & Last Modified
  const yearEl = document.getElementById("currentyear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
  const lastModEl = document.getElementById("lastModified");
  if (lastModEl) {
    lastModEl.textContent = `Last Modification: ${document.lastModified}`;
  }

  // 4. Visit Message (localStorage)
  const visitContainer = document.getElementById("visit-message");
  if (visitContainer) {
    const lastVisit = localStorage.getItem("lastVisitDate");
    const currentVisit = Date.now();

    if (!lastVisit) {
      visitContainer.textContent = "Welcome! Let us know if you have any questions.";
    } else {
      const msBetween = currentVisit - parseInt(lastVisit, 10);
      const daysBetween = Math.floor(msBetween / (1000 * 60 * 60 * 24));

      if (daysBetween < 1) {
        visitContainer.textContent = "Back so soon! Awesome!";
      } else {
        const dayWord = daysBetween === 1 ? "day" : "days";
        visitContainer.textContent = `You last visited ${daysBetween} ${dayWord} ago.`;
      }
    }
    localStorage.setItem("lastVisitDate", currentVisit.toString());
  }

  // 5. Render Cards (Title + Image + Address + Description + Learn More)
  const gallery = document.getElementById("discover-gallery");
  const modal = document.getElementById("discover-modal");
  const closeBtn = document.getElementById("modal-close");

  if (gallery) {
    gallery.innerHTML = "";

    discoverItems.forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "discover-card";
      card.style.gridArea = `card-${index + 1}`;

      card.innerHTML = `
        <h2>${item.name}</h2>
        <figure>
          <img src="${item.image}" alt="${item.alt}" width="300" height="200" loading="lazy">
        </figure>
        <address>${item.address ?? ""}</address>
        <p class="card-description">${item.description ?? ""}</p>
        <button class="learn-more-btn" type="button">Learn More</button>
      `;

      const btn = card.querySelector(".learn-more-btn");
      btn.addEventListener("click", () => {
        if (modal) {
          document.getElementById("modal-title").textContent = item.name;

          const modalImg = document.getElementById("modal-image");
          modalImg.src = item.image;
          modalImg.alt = item.alt;

          document.getElementById("modal-category").innerHTML =
            `<strong>Category:</strong> ${item.category ?? ""}`;
          document.getElementById("modal-address").innerHTML =
            `<strong>Location:</strong> ${item.address ?? ""}`;
          document.getElementById("modal-description").innerHTML =
            `<strong>Overview:</strong> ${item.description ?? ""}`;
          document.getElementById("modal-highlights").innerHTML =
            `<strong>Highlights:</strong> ${item.highlights ?? ""}`;
          document.getElementById("modal-best-time").innerHTML =
            `<strong>Best Time to Visit:</strong> ${item.bestTime ?? ""}`;

          modal.showModal();
        }
      });

      gallery.appendChild(card);
    });
  }

  if (modal && closeBtn) {
    closeBtn.addEventListener("click", () => modal.close());
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        modal.close();
      }
    });
  }
});