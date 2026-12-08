// Mobile navigation menu, used on every page.
// The "js-enabled" class tells the CSS that the menu can fold away on phones.
// Without JavaScript the links simply stay visible.
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const navLinks = document.querySelectorAll('.nav-links a');

// Opens or closes the menu and keeps the button's screen-reader text in step.
function setMenuOpen(isOpen) {
  siteNav.classList.toggle('is-open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
}

if (menuToggle && siteNav) {
  document.body.classList.add('js-enabled');

  menuToggle.addEventListener('click', () => {
    setMenuOpen(!siteNav.classList.contains('is-open'));
  });

  // Close the menu after a link is chosen.
  navLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });
}
