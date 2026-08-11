/* ==========================================================================
   CINEMATIC KNOWLEDGE - BRAND COLLABORATION MODULE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const collabForm = document.getElementById('collabForm');
  if (!collabForm) return;

  collabForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = collabForm.querySelector('button[type="submit"]');
    const alertBox = document.getElementById('collabAlert');

    const originalBtnText = submitBtn.innerHTML;
    submitBtn.innerHTML = 'Sending Request...';
    submitBtn.disabled = true;

    if (alertBox) {
      alertBox.className = 'form-alert';
      alertBox.style.display = 'none';
    }

    // Gather checked platforms
    const selectedPlatforms = Array.from(
      collabForm.querySelectorAll('input[name="platforms"]:checked')
    ).map(cb => cb.value);

    const payload = {
      name: document.getElementById('collabName').value.trim(),
      company: document.getElementById('collabCompany').value.trim(),
      email: document.getElementById('collabEmail').value.trim(),
      phone: document.getElementById('collabPhone').value.trim(),
      website: document.getElementById('collabWebsite').value.trim(),
      campaignType: document.getElementById('collabCampaignType').value,
      budget: document.getElementById('collabBudget').value,
      platforms: selectedPlatforms.length ? selectedPlatforms : ['Instagram'],
      description: document.getElementById('collabDescription').value.trim(),
      deliveryDate: document.getElementById('collabDeliveryDate') ? document.getElementById('collabDeliveryDate').value : null
    };

    try {
      const response = await fetch('/api/collaborations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (data.success) {
        if (alertBox) {
          alertBox.className = 'form-alert success';
          alertBox.innerHTML = `
            <strong>Thank you!</strong><br/>
            Your collaboration request has been received. I will review your campaign details and get back to you within 24 hours.
          `;
          alertBox.style.display = 'block';
        }
        collabForm.reset();
        if (window.analytics) window.analytics.track('collaboration_submitted', { company: payload.company });
      } else {
        throw new Error(data.error || 'Failed to submit collaboration request.');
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
