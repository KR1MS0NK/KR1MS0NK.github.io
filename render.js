document.addEventListener("DOMContentLoaded", async () => {
  // 1. Auto-update copyright year
  const yearEl = document.getElementById("copyright-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 2. Sidebar navigation
  const menuBtn = document.getElementById("menu-btn");
  const closeBtn = document.getElementById("close-btn");
  const sidebar = document.getElementById("sidebar");

  if (menuBtn && sidebar) {
    menuBtn.addEventListener("click", () => sidebar.classList.add("sidebar-open"));
  }
  if (closeBtn && sidebar) {
    closeBtn.addEventListener("click", () => sidebar.classList.remove("sidebar-open"));
  }

  // 3. Smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const target = document.querySelector(this.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      if (sidebar) sidebar.classList.remove("sidebar-open");
      target.scrollIntoView({ behavior: "smooth" });
    });
  });

  // 4. Fade-in scroll observer
  function checkFadeIn() {
    document.querySelectorAll(".fade-in").forEach((element) => {
      if (element.getBoundingClientRect().top < window.innerHeight - 100) {
        element.classList.add("visible");
      }
    });
  }
  window.addEventListener("scroll", checkFadeIn);

  // 5. Fetch and render portfolio data
  try {
    const response = await fetch("data.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    // Profile & Hero
    if (data.profile) {
      const { name, tagline, cvUrl, profileImage, profileAlt, aboutParagraphs } = data.profile;
      const headerName = document.getElementById("header-name");
      const heroName = document.getElementById("hero-name");
      const heroTagline = document.getElementById("hero-tagline");
      const cvLink = document.getElementById("cv-link");
      const profileImg = document.getElementById("profile-img");
      const aboutContainer = document.getElementById("about-paragraphs");

      if (headerName && name) headerName.textContent = name;
      if (heroName && name) heroName.textContent = name;
      if (heroTagline && tagline) heroTagline.textContent = tagline;
      if (cvLink && cvUrl) cvLink.href = cvUrl;
      if (profileImg && profileImage) {
        profileImg.src = profileImage;
        if (profileAlt) profileImg.alt = profileAlt;
      }
      if (aboutContainer && Array.isArray(aboutParagraphs)) {
        aboutContainer.innerHTML = aboutParagraphs
          .map((text, idx) => {
            const spacing = idx < aboutParagraphs.length - 1 ? " mb-4" : "";
            return `<p class="text-gray-700${spacing}">${text}</p>`;
          })
          .join("");
      }
    }

    // Skills
    const skillsList = document.getElementById("skills-list");
    if (skillsList && Array.isArray(data.skills)) {
      skillsList.innerHTML = data.skills
        .map(
          (skill) => `
          <li class="flex items-center">
            <span class="w-2 h-2 bg-red-600 rounded-full mr-2"></span>
            ${skill}
          </li>`
        )
        .join("");
    }

    // Projects Carousel
    const projectsCarousel = document.getElementById("projects-carousel");
    if (projectsCarousel && Array.isArray(data.projects)) {
      projectsCarousel.innerHTML = data.projects
        .map((project) => {
          const fitClass = project.imageFit || "object-cover";
          const highlightsHtml = Array.isArray(project.highlights)
            ? project.highlights.map((item) => `<li>- ${item}</li>`).join("")
            : "";

          return `
            <div class="carousel-item px-4">
              <div class="bg-white rounded-xl shadow-md overflow-hidden flex flex-col md:flex-row h-full">
                <div class="w-full md:w-1/2 p-6 flex flex-col justify-center">
                  <h3 class="text-xl font-bold mb-4">${project.title}</h3>
                  <p class="text-gray-700 mb-4">${project.description}</p>
                  <ul class="text-sm text-gray-600 space-y-2">
                    ${highlightsHtml}
                  </ul>
                </div>
                <div class="w-full md:w-1/2 aspect-[4/3] md:aspect-auto md:h-72 shrink-0 bg-gray-100 overflow-hidden">
                  <img src="${project.image}" alt="${project.imageAlt || project.title}"
                    class="w-full h-full ${fitClass} object-center" loading="lazy">
                </div>
              </div>
            </div>`;
        })
        .join("");
    }

    // Experience Carousel
    const expCarousel = document.getElementById("experience-carousel");
    if (expCarousel && Array.isArray(data.experience)) {
      expCarousel.innerHTML = data.experience
        .map(
          (item) => `
          <div class="carousel-item px-4">
            <div class="bg-white rounded-xl shadow-md p-6 text-center h-full">
              <img src="${item.image}" alt="${item.imageAlt || item.role}"
                class="w-full h-48 object-cover rounded-lg mb-4" loading="lazy">
              <h3 class="text-xl font-bold mb-2">${item.role}</h3>
              <p class="text-gray-700">${item.details}</p>
            </div>
          </div>`
        )
        .join("");

      // Initialize Experience auto-rotation AFTER slides are rendered
      const expSlides = expCarousel.querySelectorAll(".carousel-item");
      if (expSlides.length > 1) {
        let currentExpSlide = 0;
        const rotateExperience = () => {
          currentExpSlide = (currentExpSlide + 1) % expSlides.length;
          expCarousel.scrollTo({
            left: currentExpSlide * expSlides[0].offsetWidth,
            behavior: "smooth",
          });
        };

        let rotationInterval = setInterval(rotateExperience, 5000);
        expCarousel.addEventListener("mouseenter", () => clearInterval(rotationInterval));
        expCarousel.addEventListener("mouseleave", () => {
          rotationInterval = setInterval(rotateExperience, 5000);
        });
      }
    }
  } catch (error) {
    console.error("Failed to load portfolio data:", error);
  } finally {
    checkFadeIn();
  }
});
