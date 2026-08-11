/* ==========================================================================
   CINEMATIC KNOWLEDGE - CONTACT MODULE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const contactForm = document.getElementById('contactForm');
  if (!contactForm) return;

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const alertBox = document.getElementById('contactAlert');

    const originalBtnText = submitBtn.innerHTML;
    submitBtn.innerHTML = 'Sending Message...';
    submitBtn.disabled = true;

    if (alertBox) {
      alertBox.className = 'form-alert';
      alertBox.style.display = 'none';
    }

    const payload = {
      name: document.getElementById('contactName').value.trim(),
      email: document.getElementById('contactEmail').value.trim(),
      subject: document.getElementById('contactSubject').value.trim(),
      message: document.getElementById('contactMessage').value.trim()
    };

    try {
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (data.success) {
        if (alertBox) {
          alertBox.className = 'form-alert success';
          alertBox.innerHTML = `<strong>Thank you!</strong> Your message has been sent successfully.`;
          alertBox.style.display = 'block';
        }
        contactForm.reset();
      } else {
        throw new Error(data.error || 'Failed to send message.');
      }
    } catch (err) {
      if (alertBox) {
        alertBox.className = 'form-alert error';
        alertBox.innerHTML = `<strong>Error:</strong> ${err.message || 'Something went wrong. Please try again.'}`;
        alertBox.style.display = 'block';
      }
    } finally {
      submitBtn.innerHTML = originalBtnText;
      submitBtn.disabled = false;
    }
  });
});
