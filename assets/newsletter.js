(() => {
  const target = document.querySelector('[data-newsletter-posts]');
  if (!target || !Array.isArray(window.DANIEL_POSTS)) return;
  const origin = 'https://lifewithoutsemesters.substack.com';
  const home = target.dataset.newsletterPosts === 'home';
  const prefix = home ? 'writing/' : '';
  const normal = title => title.trim().toLowerCase().replace(/\s+/g, ' ');
  const local = window.DANIEL_POSTS.map(post => ({
    ...post, url: prefix + post.slug + '.html', time: Date.parse(post.date)
  }));
  const seen = new Set(local.map(post => normal(post.title)));
  function parse(xmlText) {
    const xml = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (xml.querySelector('parsererror') || !xml.querySelector('rss > channel')) return [];
    const remote = [];
    for (const item of xml.querySelectorAll('rss > channel > item')) {
      const title = item.querySelector('title')?.textContent.trim();
      const time = Date.parse(item.querySelector('pubDate')?.textContent || '');
      if (!title || !Number.isFinite(time) || seen.has(normal(title))) continue;
      let url;
      try { url = new URL(item.querySelector('link')?.textContent.trim()); } catch { continue; }
      if (url.origin !== origin || !url.pathname.startsWith('/p/') || url.username || url.password) continue;
      url.search = ''; url.hash = '';
      const raw = item.querySelector('description')?.textContent || '';
      const excerpt = raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      seen.add(normal(title));
      remote.push({title, time, url: url.href, displayDate: new Date(time).toLocaleDateString('en-US', {year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}),
        excerpt: excerpt ? excerpt.slice(0, 180) + (excerpt.length > 180 ? '…' : '') : 'Read on Life Without Semesters.'});
    }
    return remote;
  }
  function row(post) {
    const a = document.createElement('a');
    if (!home) a.className = 'post-row';
    a.href = post.url;
    const date = document.createElement('span');
    date.className = home ? 'date' : 'post-date';
    date.textContent = post.displayDate;
    const body = document.createElement('div');
    const h = document.createElement('h3'); h.textContent = post.title;
    const p = document.createElement('p'); p.textContent = post.excerpt;
    body.append(h,p);
    const label = document.createElement('span');
    label.className = home ? 'read' : 'arrow';
    label.textContent = home ? 'Read' : '↗';
    if (!home) label.setAttribute('aria-hidden','true');
    a.append(date,body,label);
    return a;
  }
  async function update() {
    try {
      const response = await fetch('/api/newsletter-feed', {signal: AbortSignal.timeout(10000)});
      if (!response.ok) return;
      const remote = parse(await response.text());
      if (!remote.length) return;
      const combined = [...local,...remote].sort((a,b) => b.time-a.time);
      target.replaceChildren(...(home ? combined.slice(0,3) : combined).map(row));
    } catch { /* Existing essays and subscription links remain available. */ }
  }
  update();
})();
