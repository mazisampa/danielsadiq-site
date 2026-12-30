// Configure live booking URLs only after the scheduler is authenticated and verified.
const bookingLinks = {
  discovery: '',
  coaching: '',
  workshop: '',
  hiring: ''
};
// Keep the published enquiry form as an honest, functioning fallback.
const newsletterUrl = '';
const labels = {discovery: 'Book a free discovery call', coaching: 'Book a coaching session',
workshop: 'Book a workshop or speaking call', hiring: "Let's talk about the role."};
for (const link of document.querySelectorAll('a[data-book]')) {
  const type=link.dataset.book;
  if (bookingLinks[type]) {
    link.href=bookingLinks[type];
    if (type==='discovery' && link.textContent.trim()==='Request a call') link.textContent='Book a call';
    else if (labels[type]) link.textContent=labels[type];
  }
}
const newsletter=document.getElementById('newsletter-link');
if (newsletter && newsletterUrl) {newsletter.href=newsletterUrl;newsletter.hidden=false;}
