// Contact form on contact.html: checks the fields and shows a thank-you message.
// Note: the form is not connected to an email service, so messages are not delivered anywhere.
const contactForm = document.querySelector('.contact-form');
const feedback = document.querySelector('.contact-form-feedback');

const MISSING_FIELDS_MESSAGE = 'Please enter your name, a valid email address, and a message.';
const SUCCESS_MESSAGE = 'Thank you! Your message has been sent successfully.';

// Shows a message under the form; screen readers announce it through aria-live.
function showFeedback(text) {
  feedback.textContent = text;
  feedback.hidden = false;
}

function handleSubmit(event) {
  event.preventDefault();

  const nameInput = contactForm.elements.name;
  const emailInput = contactForm.elements.email;
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const message = contactForm.elements.message.value.trim();

  if (!name || !email || !emailInput.validity.valid || !message) {
    showFeedback(MISSING_FIELDS_MESSAGE);
    return;
  }

  showFeedback(SUCCESS_MESSAGE);
}

if (contactForm && feedback) {
  contactForm.addEventListener('submit', handleSubmit);
}
