// Aplica el tema guardado antes de pintar la página para evitar parpadeos.
(() => {
  try {
    const theme = localStorage.getItem("theme");
    if (theme === "light" || theme === "dark") {
      document.documentElement.dataset.theme = theme;
    }
  } catch {
    // Sin acceso a localStorage: se usa la preferencia del sistema.
  }
})();
