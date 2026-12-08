// Contact form demo on contact.html: checks the fields and explains that the form does not send messages yet.
const contactForm = document.querySelector('.contact-form');
const feedback = document.querySelector('.contact-form-feedback');

const MISSING_FIELDS_MESSAGE = 'Please enter your name, a valid email address, and a message.';

function demoFormMessage(name) {
  return `Thanks, ${name}! This is a demo form and does not send messages yet. To reach me, please use the "Email me" sticker.`;
}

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

  // Nothing is sent, so the fields keep their text and the visitor can still copy the message.
  showFeedback(demoFormMessage(name));
}

if (contactForm && feedback) {
  contactForm.addEventListener('submit', handleSubmit);
}
