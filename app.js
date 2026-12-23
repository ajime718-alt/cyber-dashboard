// ===== ការកំណត់ =====
const NEWS_FEEDS = [
  { name: 'Threatpost', url: 'https://threatpost.com/feed/' },
  { name: 'The Hacker News', url: 'https://feeds.feedburner.com/TheHackersNews' },
  { name: 'BleepingComputer', url: 'https://www.bleepingcomputer.com/feed/' },
  { name: 'Krebs on Security', url: 'https://krebsonsecurity.com/feed/' },
  { name: 'CyberPress', url: 'https://cyberpress.org/feed/' },
  { name: 'Dark Reading', url: 'https://www.darkreading.com/rss.xml' },
  { name: 'SecurityWeek', url: 'https://www.securityweek.com/feed/' },
  { name: 'The Record', url: 'https://therecord.media/feed' },
  { name: 'Help Net Security', url: 'https://www.helpnetsecurity.com/feed/' },
  { name: 'Infosecurity Magazine', url: 'https://www.infosecurity-magazine.com/rss/news/' }
];

const CISA_KEV_URL = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';

// ===== ឧបករណ៍ជំនួយ =====
function formatDate(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d)) return 'មិនស្គាល់កាលបរិច្ឆេទ';
  return d.toLocaleDateString('km-KH', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function stripHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
}

// ===== ទាញ RSS តាម Proxy (ដើម្បីជៀសវាង CORS) =====
const PROXIES = [
  url => 'https://proxy.corsfix.com/?' + url,
  url => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(url),
  url => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(url)
];
async function fetchWithTimeout(url, ms = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try { return await fetch(url, { signal: controller.signal }); }
  finally { clearTimeout(timer); }
}
async function fetchRSS(feedUrl) {
  let lastError;
  for (const proxy of PROXIES) {
    try {
      const res = await fetchWithTimeout(proxy(feedUrl));
      if (!res.ok) throw new Error('RSS fetch failed: ' + res.status);
      const text = await res.text();
      const parser = new DOMParser();
      const xml = parser.parseFromString(text, 'text/xml');
      const items = xml.querySelectorAll('item');
      if (!items.length) throw new Error('RSS data empty');
      return Array.from(items).map(item => ({
        title: stripHtml(item.querySelector('title')?.textContent || 'គ្មានចំណងជើង'),
        link: item.querySelector('link')?.textContent || '#',
        pubDate: item.querySelector('pubDate')?.textContent || '',
        description: stripHtml(item.querySelector('description')?.textContent || '').slice(0, 120)
      }));
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('RSS fetch failed');
}  
// ===== ប្រមូលព័ត៌មានពីគ្រប់ប្រភព =====
async function fetchAllNews() {
  const results = await Promise.allSettled(
    NEWS_FEEDS.map(async (feed) => {
      const items = await fetchRSS(feed.url);
      return items.map(item => ({ ...item, source: feed.name }));
    })
  );

  let all = [];
  results.forEach(r => {
    if (r.status === 'fulfilled') all = all.concat(r.value);
  });

  // តម្រៀបតាមកាលបរិច្ឆេទ (ថ្មីបំផុតមុន)
  all.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));

  return all.slice(0, 5); // Top 5
}

// ===== បង្ហាញព័ត៌មាន =====
function renderNews(news) {
  const container = document.getElementById('news-list');
  if (!news.length) {
    container.innerHTML = '<div class="loading">មិនអាចទាញព័ត៌មានបានទេ</div>';
    return;
  }

  container.innerHTML = news.map(item => `
    <a href="${item.link}" target="_blank" rel="noopener" class="news-card" style="text-decoration:none; color:inherit;">
      <div class="news-title">${item.title}</div>
      <div class="news-meta">
        <span class="source-badge">${item.source}</span>
        <span>${formatDate(item.pubDate)}</span>
      </div>
    </a>
  `).join('');
}

// ===== CISA KEV =====
async function fetchKEV() {
  const urls = [
    'https://api.allorigins.win/raw?url=' + encodeURIComponent(CISA_KEV_URL),
    'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(CISA_KEV_URL),
    CISA_KEV_URL
  ];
  let lastError;
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('KEV fetch failed: ' + res.status);
      const data = await res.json();
      const vulns = data.vulnerabilities || [];
      if (!vulns.length) throw new Error('KEV data empty');
      vulns.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
      return vulns.slice(0, 5);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('KEV fetch failed');
}

function renderKEV(vulns) {
  const container = document.getElementById('kev-list');
  if (!vulns.length) {
    container.innerHTML = '<div class="loading">មិនមានទិន្នន័យ KEV</div>';
    return;
  }

  container.innerHTML = vulns.map(v => `
    <div class="kev-card">
      <div class="cve-id">${v.cveID || 'N/A'}</div>
      <div class="kev-desc">${v.vulnerabilityName || v.shortDescription || 'គ្មានពិពណ៌នា'}</div>
      <div class="kev-desc">បន្ថែម៖ ${formatDate(v.dateAdded)}</div>
    </div>
  `).join('');
}

// ===== ធ្វើបច្ចុប្បន្នភាពទាំងអស់ =====
async function refreshAll() {
  const updatedEl = document.getElementById('last-updated');
  updatedEl.textContent = 'កំពុងធ្វើបច្ចុប្បន្នភាព...';

  try {
    const [news, kev] = await Promise.all([
      fetchAllNews().catch(() => []),
      fetchKEV().catch(() => [])
    ]);

    renderNews(news);
    renderKEV(kev);

    updatedEl.textContent = `ធ្វើបច្ចុប្បន្នភាព៖ ${new Date().toLocaleTimeString('km-KH')}`;
  } catch (err) {
    updatedEl.textContent = 'មានបញ្ហាក្នុងការទាញទិន្នន័យ';
  }
}

// ===== ចាប់ផ្តើម =====
document.addEventListener('DOMContentLoaded', () => {
  refreshAll();

  // Refresh ស្វ័យប្រវត្តិរៀងរាល់ 5 នាទី
  setInterval(refreshAll, 5 * 60 * 1000);

  // ប៊ូតុង Refresh
  document.getElementById('refresh-btn').addEventListener('click', refreshAll);

  // ចុះឈ្មោះ Service Worker សម្រាប់ PWA
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js')
      .then(() => console.log('✅ Service Worker បានចុះឈ្មោះ'))
      .catch(err => console.warn('⚠️ Service Worker បរាជ័យ:', err));
  }
});
