document.addEventListener("DOMContentLoaded", () => {
  const togglerBtn = document.querySelector(".navbar-toggler");
  const navbarMenu = document.getElementById("navbarNav");

  if (togglerBtn && navbarMenu) {
    togglerBtn.addEventListener("click", () => {
      navbarMenu.classList.toggle("show");
    });
  }
});
