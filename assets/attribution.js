// Keep the public campaign tags when visitors follow a call or class link.
const inbound = new URLSearchParams(location.search);
document.querySelectorAll('a[data-enquiry], a[href="bootcamp/"]').forEach(link => {
  const target = new URL(link.href);
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
    const value = inbound.get(key);
    if (value) target.searchParams.set(key,value.slice(0,100));
  }
  if (!link.hasAttribute('data-enquiry') && !target.searchParams.has('utm_source')) target.searchParams.set('utm_source','danielsadiq.com');
  link.href = target.href;
});
