// FitLife - Menu button for phones (used by every page)

const mainNav = document.getElementById("mainNav");

document.getElementById("menuBtn").addEventListener("click", function () {
  mainNav.classList.toggle("open");
});
