// Contact form demo on contact.html: checks the fields and explains that the form does not send messages yet.
const contactForm = document.querySelector('.contact-form');

if (contactForm) {
  const nameInput = contactForm.querySelector('[name="name"]');
  const emailInput = contactForm.querySelector('[name="email"]');
  const messageInput = contactForm.querySelector('[name="message"]');
  const feedback = document.querySelector('.contact-form-feedback');

  if (nameInput && emailInput && messageInput && feedback) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      feedback.hidden = true;
      feedback.textContent = '';

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const message = messageInput.value.trim();

      if (!name || !email || !emailInput.validity.valid || !message) {
        feedback.textContent = 'Please enter your name, a valid email address, and a message.';
        feedback.hidden = false;
        return;
      }

      // Nothing is sent, so the fields keep their text and the visitor can still copy the message.
      feedback.textContent = `Thanks, ${name}! This is a demo form and does not send messages yet. To reach me, please use the "Email me" sticker.`;
      feedback.hidden = false;
    });
  }
}
