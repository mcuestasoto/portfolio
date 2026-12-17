const root = document.documentElement;
root.classList.add("js");

const isEnglish = root.lang.startsWith("en");
const strings = isEnglish
  ? {
      openMenu: "Open menu",
      closeMenu: "Close menu",
      copied: "Email copied",
      copyFailed: "Could not copy",
    }
  : {
      openMenu: "Abrir menú",
      closeMenu: "Cerrar menú",
      copied: "Email copiado",
      copyFailed: "No se ha podido copiar",
    };

const sections = Array.from(document.querySelectorAll("main section[id]"));
const navLinks = Array.from(
  document.querySelectorAll(".nav__link, .mobile-menu__link"),
);

const setActiveNavLink = (sectionId) => {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${sectionId}`;
    link.classList.toggle("is-active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

let scrollTicking = false;

const updateActiveSection = () => {
  if (!sections.length) return;

  const activationPoint = Math.min(window.innerHeight * 0.3, 220);
  const atPageBottom =
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 2;

  let currentSection = null;

  if (atPageBottom) {
    currentSection = sections[sections.length - 1];
  } else {
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= activationPoint) {
        currentSection = section;
      }
    });
  }

  setActiveNavLink(currentSection?.id ?? "");
  scrollTicking = false;
};

const requestActiveSectionUpdate = () => {
  if (scrollTicking) return;
  scrollTicking = true;
  window.requestAnimationFrame(updateActiveSection);
};

window.addEventListener("scroll", requestActiveSectionUpdate, {
  passive: true,
});
window.addEventListener("resize", requestActiveSectionUpdate);

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const targetId = link.getAttribute("href")?.replace("#", "");
    if (targetId) {
      setActiveNavLink(targetId);
    }
  });
});

updateActiveSection();

const mobileMenu = document.querySelector(".mobile-menu");
const mobileMenuToggle = document.querySelector(".mobile-menu-toggle");
const mobileMenuLinks = document.querySelectorAll(".mobile-menu a");
const pageLayout = document.querySelector(".page-layout");
const mobileHeaderBrand = document.querySelector(".mobile-header__brand");
const firstMobileMenuLink = mobileMenu?.querySelector("a");
const compactNavigation = window.matchMedia(
  "(max-width: 1120px), (max-height: 700px)",
);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const setMobileMenuOpen = (isOpen, restoreFocus = false) => {
  if (!mobileMenu || !mobileMenuToggle) return;

  mobileMenu.classList.toggle("is-open", isOpen);
  mobileMenu.setAttribute("aria-hidden", isOpen ? "false" : "true");
  mobileMenu.inert = !isOpen;

  if (pageLayout) {
    pageLayout.inert = isOpen;
  }

  if (mobileHeaderBrand) {
    mobileHeaderBrand.inert = isOpen;
  }

  mobileMenuToggle.setAttribute("aria-expanded", String(isOpen));
  mobileMenuToggle.setAttribute(
    "aria-label",
    isOpen ? strings.closeMenu : strings.openMenu,
  );
  document.body.classList.toggle("is-mobile-menu-open", isOpen);

  if (isOpen && firstMobileMenuLink) {
    window.requestAnimationFrame(() => firstMobileMenuLink.focus());
  }

  if (!isOpen && restoreFocus) {
    mobileMenuToggle.focus();
  }
};

if (mobileMenu && mobileMenuToggle) {
  mobileMenuToggle.addEventListener("click", () => {
    const isOpen = mobileMenuToggle.getAttribute("aria-expanded") === "true";
    setMobileMenuOpen(!isOpen);
  });

  mobileMenuLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      const target = targetId?.startsWith("#")
        ? document.querySelector(targetId)
        : null;

      setMobileMenuOpen(false);

      if (target) {
        event.preventDefault();
        setActiveNavLink(target.id);

        window.requestAnimationFrame(() => {
          window.history.pushState(null, "", targetId);
          target.scrollIntoView({
            behavior: reducedMotion.matches ? "auto" : "smooth",
            block: "start",
          });
          target.focus({ preventScroll: true });
        });
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      mobileMenuToggle.getAttribute("aria-expanded") === "true"
    ) {
      setMobileMenuOpen(false, true);
    }
  });

  const closeMenuOutsideCompactLayout = () => {
    if (
      !compactNavigation.matches &&
      mobileMenuToggle.getAttribute("aria-expanded") === "true"
    ) {
      setMobileMenuOpen(false);
    }
  };

  compactNavigation.addEventListener("change", closeMenuOutsideCompactLayout);
}

const copyButtons = document.querySelectorAll(
  ".contact__email-copy[data-copy]",
);

// Con portapapeles disponible, el email se copia al hacer clic; si no, queda el enlace mailto.
if (navigator.clipboard && window.isSecureContext) {
  copyButtons.forEach((button) => {
    const container = button.parentElement;
    const mailLink = container?.querySelector("a.contact__email-link");
    const status = container?.querySelector(".copy-status");
    let resetTimer;

    if (mailLink) mailLink.hidden = true;
    button.hidden = false;

    button.addEventListener("click", async () => {
      window.clearTimeout(resetTimer);

      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        if (status) status.textContent = strings.copied;
      } catch {
        if (status) status.textContent = strings.copyFailed;
      }

      resetTimer = window.setTimeout(() => {
        if (status) status.textContent = "";
      }, 3000);
    });
  });
}

const themeToggles = document.querySelectorAll(".theme-toggle");
const darkScheme = window.matchMedia("(prefers-color-scheme: dark)");
const themeColorMetas = document.querySelectorAll('meta[name="theme-color"]');

const isDarkTheme = () =>
  root.dataset.theme ? root.dataset.theme === "dark" : darkScheme.matches;

const syncThemeUi = () => {
  const dark = isDarkTheme();

  themeToggles.forEach((toggle) => {
    toggle.setAttribute("aria-pressed", String(dark));
  });

  if (root.dataset.theme) {
    themeColorMetas.forEach((meta) => {
      meta.setAttribute("content", dark ? "#0F1117" : "#F7F8FC");
    });
  }
};

themeToggles.forEach((toggle) => {
  toggle.hidden = false;

  toggle.addEventListener("click", () => {
    const nextTheme = isDarkTheme() ? "light" : "dark";
    root.dataset.theme = nextTheme;

    try {
      localStorage.setItem("theme", nextTheme);
    } catch {
      // Sin almacenamiento: el cambio dura solo esta visita.
    }

    syncThemeUi();
  });
});

darkScheme.addEventListener("change", syncThemeUi);
syncThemeUi();
