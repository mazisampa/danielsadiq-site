// The appointment links are in the HTML so they work even without JavaScript.
// Set the newsletter URL after Daniel's publication is connected.
const newsletterUrl = '';
const newsletter = document.getElementById('newsletter-link');
if (newsletter && newsletterUrl) { newsletter.href = newsletterUrl; newsletter.hidden = false; }
