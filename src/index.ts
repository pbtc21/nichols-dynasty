import { Hono } from 'hono';
import publicationsData from './publications.json';

const app = new Hono();

interface Publication {
  pmid: string;
  title: string;
  authors: string[];
  primaryAuthor: string;
  journal: string;
  year: number;
  doi?: string;
  citations?: number;
}

const publications: Publication[] = publicationsData.publications;
const totalCitations = publicationsData.totalCitations || 0;

app.get('/api/search', (c) => {
  const query = c.req.query('q')?.toLowerCase() || '';
  const author = c.req.query('author')?.toLowerCase() || '';
  const decade = c.req.query('decade') || '';
  const limit = parseInt(c.req.query('limit') || '50');
  const offset = parseInt(c.req.query('offset') || '0');

  let results = publications;

  if (query) {
    results = results.filter(p =>
      p.title.toLowerCase().includes(query) ||
      p.journal.toLowerCase().includes(query) ||
      p.authors.some(a => a.toLowerCase().includes(query))
    );
  }

  if (author) {
    if (author === 'david') {
      results = results.filter(p => p.primaryAuthor === 'David E. Nichols');
    } else if (author === 'charles') {
      results = results.filter(p => p.primaryAuthor === 'Charles D. Nichols');
    }
  }

  if (decade) {
    const decadeStart = parseInt(decade);
    results = results.filter(p => p.year >= decadeStart && p.year < decadeStart + 10);
  }

  const total = results.length;
  const paged = results.slice(offset, offset + limit);

  return c.json({
    total,
    offset,
    limit,
    results: paged,
  });
});

app.get('/api/publications', (c) => {
  return c.json({
    total: publications.length,
    publications,
  });
});

app.get('/api/stats', (c) => {
  const davidCount = publications.filter(p => p.primaryAuthor === 'David E. Nichols').length;
  const charlesCount = publications.filter(p => p.primaryAuthor === 'Charles D. Nichols').length;

  const byDecade: Record<string, number> = {};
  for (const pub of publications) {
    const decade = Math.floor(pub.year / 10) * 10;
    byDecade[decade] = (byDecade[decade] || 0) + 1;
  }

  const journals: Record<string, number> = {};
  for (const pub of publications) {
    journals[pub.journal] = (journals[pub.journal] || 0) + 1;
  }

  const topJournals = Object.entries(journals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({ name, count }));

  return c.json({
    total: publications.length,
    totalCitations,
    byAuthor: {
      "David E. Nichols": davidCount,
      "Charles D. Nichols": charlesCount,
    },
    byDecade,
    topJournals,
    yearRange: {
      earliest: Math.min(...publications.map(p => p.year)),
      latest: Math.max(...publications.map(p => p.year)),
    },
  });
});

app.get('/', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nichols Psychedelic Research Archive</title>
  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Quicksand:wght@400;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --neon-pink: #ff00ff;
      --neon-cyan: #00ffff;
      --neon-purple: #bf00ff;
      --neon-green: #00ff88;
      --deep-purple: #1a0a2e;
      --dark-bg: #0d0221;
    }

    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: 'Quicksand', sans-serif;
      background: var(--dark-bg);
      min-height: 100vh;
      overflow-x: hidden;
      color: #fff;
    }

    .bg-animation {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: -1;
      background:
        radial-gradient(ellipse at 20% 80%, rgba(191, 0, 255, 0.3) 0%, transparent 50%),
        radial-gradient(ellipse at 80% 20%, rgba(0, 255, 255, 0.3) 0%, transparent 50%),
        radial-gradient(ellipse at 40% 40%, rgba(255, 0, 255, 0.2) 0%, transparent 40%),
        radial-gradient(ellipse at 60% 60%, rgba(0, 255, 136, 0.2) 0%, transparent 40%),
        var(--dark-bg);
      animation: bgPulse 8s ease-in-out infinite;
    }

    @keyframes bgPulse {
      0%, 100% { filter: hue-rotate(0deg); }
      50% { filter: hue-rotate(30deg); }
    }

    .molecule {
      position: fixed;
      font-size: 2rem;
      opacity: 0.1;
      animation: float 20s infinite ease-in-out;
      pointer-events: none;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0) rotate(0deg); }
      25% { transform: translateY(-30px) rotate(90deg); }
      50% { transform: translateY(0) rotate(180deg); }
      75% { transform: translateY(30px) rotate(270deg); }
    }

    .container {
      max-width: 1000px;
      margin: 0 auto;
      padding: 2rem;
      position: relative;
      z-index: 1;
    }

    header {
      text-align: center;
      padding: 3rem 0;
    }

    h1 {
      font-family: 'Orbitron', monospace;
      font-size: 2.5rem;
      font-weight: 900;
      background: linear-gradient(135deg, var(--neon-pink), var(--neon-cyan), var(--neon-purple), var(--neon-green));
      background-size: 300% 300%;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      animation: gradientShift 4s ease infinite;
      text-shadow: 0 0 40px rgba(255, 0, 255, 0.5);
      letter-spacing: 0.05em;
    }

    @keyframes gradientShift {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    .subtitle {
      font-size: 1.1rem;
      color: var(--neon-cyan);
      margin-top: 1rem;
      text-shadow: 0 0 10px var(--neon-cyan);
      letter-spacing: 0.2em;
      text-transform: uppercase;
    }

    .stats-bar {
      display: flex;
      justify-content: center;
      gap: 2rem;
      flex-wrap: wrap;
      margin: 2rem 0;
      padding: 1rem;
      background: rgba(26, 10, 46, 0.6);
      border-radius: 10px;
      border: 1px solid rgba(191, 0, 255, 0.3);
    }

    .stat {
      text-align: center;
    }

    .stat-value {
      font-family: 'Orbitron', monospace;
      font-size: 2rem;
      color: var(--neon-green);
      text-shadow: 0 0 10px var(--neon-green);
    }

    .stat-label {
      font-size: 0.8rem;
      color: rgba(255, 255, 255, 0.7);
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }

    .researchers {
      display: flex;
      justify-content: center;
      gap: 2rem;
      margin: 2rem 0;
      flex-wrap: wrap;
    }

    .researcher {
      text-align: center;
      padding: 1.5rem;
      border: 2px solid transparent;
      border-image: linear-gradient(135deg, var(--neon-pink), var(--neon-cyan)) 1;
      background: rgba(26, 10, 46, 0.8);
      backdrop-filter: blur(10px);
      transition: all 0.3s;
      cursor: pointer;
    }

    .researcher:hover {
      transform: scale(1.05);
      box-shadow: 0 0 30px rgba(191, 0, 255, 0.5);
    }

    .researcher.active {
      border-image: linear-gradient(135deg, var(--neon-green), var(--neon-cyan)) 1;
      box-shadow: 0 0 30px rgba(0, 255, 136, 0.5);
    }

    .researcher h3 {
      font-family: 'Orbitron', monospace;
      color: var(--neon-pink);
      margin-bottom: 0.5rem;
      font-size: 1rem;
    }

    .researcher p {
      font-size: 0.8rem;
      color: rgba(255, 255, 255, 0.7);
    }

    .researcher .pub-count {
      margin-top: 0.5rem;
      font-family: 'Orbitron', monospace;
      color: var(--neon-green);
    }

    .search-section {
      background: rgba(26, 10, 46, 0.6);
      backdrop-filter: blur(20px);
      border-radius: 20px;
      padding: 1.5rem;
      margin: 2rem 0;
      border: 1px solid rgba(191, 0, 255, 0.3);
    }

    .search-box {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 1rem;
    }

    input, select {
      flex: 1;
      min-width: 150px;
      padding: 0.8rem 1.2rem;
      font-size: 1rem;
      font-family: inherit;
      background: rgba(13, 2, 33, 0.8);
      border: 2px solid var(--neon-purple);
      border-radius: 50px;
      color: #fff;
      outline: none;
      transition: all 0.3s;
    }

    input::placeholder { color: rgba(255, 255, 255, 0.5); }

    input:focus, select:focus {
      border-color: var(--neon-cyan);
      box-shadow: 0 0 20px rgba(0, 255, 255, 0.3);
    }

    select {
      cursor: pointer;
      min-width: 120px;
      flex: 0;
    }

    select option { background: var(--dark-bg); }

    button {
      padding: 0.8rem 2rem;
      font-size: 1rem;
      font-family: 'Orbitron', monospace;
      font-weight: 700;
      background: linear-gradient(135deg, var(--neon-pink), var(--neon-purple));
      border: none;
      border-radius: 50px;
      color: #fff;
      cursor: pointer;
      transition: all 0.3s;
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }

    button:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 30px rgba(255, 0, 255, 0.4);
    }

    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }

    .results {
      margin-top: 1rem;
    }

    .result-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .result-count {
      color: var(--neon-green);
      font-family: 'Orbitron', monospace;
      text-shadow: 0 0 10px var(--neon-green);
    }

    .pagination {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .pagination button {
      padding: 0.5rem 1rem;
      font-size: 0.8rem;
    }

    .page-info {
      font-family: 'Orbitron', monospace;
      font-size: 0.9rem;
      color: var(--neon-cyan);
    }

    .publication {
      background: rgba(26, 10, 46, 0.6);
      border-left: 4px solid var(--neon-pink);
      padding: 1rem 1.5rem;
      margin-bottom: 0.8rem;
      border-radius: 0 10px 10px 0;
      transition: all 0.3s;
    }

    .publication:hover {
      background: rgba(26, 10, 46, 0.9);
      border-left-color: var(--neon-cyan);
      box-shadow: 0 0 20px rgba(0, 255, 255, 0.2);
    }

    .publication h4 {
      color: var(--neon-cyan);
      font-size: 1rem;
      margin-bottom: 0.5rem;
      line-height: 1.4;
    }

    .publication h4 a {
      color: inherit;
      text-decoration: none;
      transition: all 0.3s;
    }

    .publication h4 a:hover {
      text-decoration: underline;
      text-shadow: 0 0 10px var(--neon-cyan);
    }

    .publication .meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.8rem;
      font-size: 0.85rem;
      color: rgba(255, 255, 255, 0.7);
    }

    .publication .author {
      color: var(--neon-pink);
      font-weight: 600;
    }

    .publication .year {
      color: var(--neon-green);
      font-family: 'Orbitron', monospace;
    }

    .publication .journal {
      font-style: italic;
    }

    .view-btn {
      display: inline-block;
      margin-left: 0.5rem;
      padding: 0.2rem 0.6rem;
      font-size: 0.7rem;
      font-family: 'Orbitron', monospace;
      background: linear-gradient(135deg, var(--neon-cyan), var(--neon-purple));
      border-radius: 20px;
      color: #fff;
      text-decoration: none;
      text-transform: uppercase;
      transition: all 0.3s;
    }

    .view-btn:hover {
      box-shadow: 0 5px 20px rgba(0, 255, 255, 0.4);
    }

    .citation-badge {
      display: inline-block;
      background: linear-gradient(135deg, var(--neon-green), #00aa55);
      color: #000;
      font-family: 'Orbitron', monospace;
      font-size: 0.7rem;
      font-weight: 700;
      padding: 0.15rem 0.5rem;
      border-radius: 10px;
      margin-right: 0.5rem;
      vertical-align: middle;
    }

    .loading {
      text-align: center;
      padding: 2rem;
      color: var(--neon-cyan);
      font-family: 'Orbitron', monospace;
    }

    footer {
      text-align: center;
      padding: 2rem 0;
      color: rgba(255, 255, 255, 0.5);
      font-size: 0.85rem;
    }

    footer a {
      color: var(--neon-cyan);
      text-decoration: none;
    }

    @media (max-width: 600px) {
      h1 { font-size: 1.6rem; }
      .subtitle { font-size: 0.8rem; }
      .researchers { gap: 1rem; }
      .researcher { padding: 1rem; }
      .search-box { flex-direction: column; }
      input, select, button { width: 100%; }
      .stat-value { font-size: 1.5rem; }
    }
  </style>
</head>
<body>
  <div class="bg-animation"></div>

  <div class="molecule" style="top: 10%; left: 5%;">&#x2B21;</div>
  <div class="molecule" style="top: 30%; right: 10%; animation-delay: -5s;">&#x2B22;</div>
  <div class="molecule" style="top: 60%; left: 8%; animation-delay: -10s;">&#x2B21;</div>
  <div class="molecule" style="top: 80%; right: 5%; animation-delay: -15s;">&#x2B22;</div>

  <div class="container">
    <header>
      <h1>NICHOLS PSYCHEDELIC RESEARCH</h1>
      <p class="subtitle">Scientific Literature Archive</p>

      <div class="stats-bar">
        <div class="stat">
          <div class="stat-value" id="totalCount">-</div>
          <div class="stat-label">Publications</div>
        </div>
        <div class="stat">
          <div class="stat-value" id="totalCitations">-</div>
          <div class="stat-label">Total Citations</div>
        </div>
        <div class="stat">
          <div class="stat-value" id="yearRange">-</div>
          <div class="stat-label">Years of Research</div>
        </div>
      </div>

      <div class="researchers">
        <div class="researcher" id="davidCard" onclick="filterAuthor('david')">
          <h3>David E. Nichols, PhD</h3>
          <p>Medicinal Chemistry Pioneer</p>
          <p>Purdue University</p>
          <p class="pub-count" id="davidCount">- pubs</p>
        </div>
        <div class="researcher" id="charlesCard" onclick="filterAuthor('charles')">
          <h3>Charles D. Nichols, PhD</h3>
          <p>Pharmacology & Neuroscience</p>
          <p>LSU Health Sciences Center</p>
          <p class="pub-count" id="charlesCount">- pubs</p>
        </div>
      </div>
    </header>

    <section class="search-section">
      <div class="search-box">
        <input type="text" id="searchInput" placeholder="Search publications..." onkeyup="if(event.key==='Enter')search()">
        <select id="decadeFilter" onchange="search()">
          <option value="">All Decades</option>
          <option value="2020">2020s</option>
          <option value="2010">2010s</option>
          <option value="2000">2000s</option>
          <option value="1990">1990s</option>
          <option value="1980">1980s</option>
          <option value="1970">1970s</option>
        </select>
        <button onclick="search()">Search</button>
      </div>

      <div class="results">
        <div class="result-header">
          <div class="result-count" id="resultCount">Loading...</div>
          <div class="pagination">
            <button id="prevBtn" onclick="prevPage()" disabled>&lt; Prev</button>
            <span class="page-info" id="pageInfo">1/1</span>
            <button id="nextBtn" onclick="nextPage()" disabled>Next &gt;</button>
          </div>
        </div>
        <div id="publicationList"><div class="loading">Loading publications...</div></div>
      </div>
    </section>

    <footer>
      <p>Exploring consciousness through chemistry</p>
      <p style="margin-top: 0.5rem;">
        Data from <a href="https://pubmed.ncbi.nlm.nih.gov" target="_blank">PubMed</a> |
        <a href="https://scholar.google.com/scholar?q=david+nichols+psychedelic" target="_blank">Google Scholar</a>
      </p>
    </footer>
  </div>

  <script>
    let currentOffset = 0;
    let currentTotal = 0;
    let currentAuthor = '';
    const LIMIT = 25;

    async function loadStats() {
      const response = await fetch('/api/stats');
      const stats = await response.json();

      document.getElementById('totalCount').textContent = stats.total;
      document.getElementById('totalCitations').textContent = stats.totalCitations.toLocaleString();
      document.getElementById('yearRange').textContent =
        (stats.yearRange.latest - stats.yearRange.earliest + 1) + '+';
      document.getElementById('davidCount').textContent = stats.byAuthor['David E. Nichols'] + ' pubs';
      document.getElementById('charlesCount').textContent = stats.byAuthor['Charles D. Nichols'] + ' pubs';
    }

    async function search() {
      currentOffset = 0;
      await loadResults();
    }

    async function loadResults() {
      const query = document.getElementById('searchInput').value;
      const decade = document.getElementById('decadeFilter').value;

      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (currentAuthor) params.set('author', currentAuthor);
      if (decade) params.set('decade', decade);
      params.set('limit', LIMIT);
      params.set('offset', currentOffset);

      document.getElementById('publicationList').innerHTML = '<div class="loading">Searching...</div>';

      const response = await fetch('/api/search?' + params.toString());
      const data = await response.json();

      currentTotal = data.total;
      displayResults(data.results, data.total);
      updatePagination();
    }

    function filterAuthor(author) {
      if (currentAuthor === author) {
        currentAuthor = '';
        document.getElementById('davidCard').classList.remove('active');
        document.getElementById('charlesCard').classList.remove('active');
      } else {
        currentAuthor = author;
        document.getElementById('davidCard').classList.toggle('active', author === 'david');
        document.getElementById('charlesCard').classList.toggle('active', author === 'charles');
      }
      search();
    }

    function displayResults(publications, total) {
      const container = document.getElementById('publicationList');
      const countEl = document.getElementById('resultCount');

      countEl.textContent = total + ' publication' + (total !== 1 ? 's' : '') + ' found';

      if (publications.length === 0) {
        container.innerHTML = '<div class="loading">No publications found</div>';
        return;
      }

      container.innerHTML = publications.map(pub => \`
        <div class="publication">
          <h4>
            \${pub.citations ? \`<span class="citation-badge">\${pub.citations}</span>\` : ''}
            \${pub.doi ? \`<a href="https://doi.org/\${pub.doi}" target="_blank">\${pub.title}</a>\` : pub.title}
            \${pub.pmid ? \`<a href="https://pubmed.ncbi.nlm.nih.gov/\${pub.pmid}" target="_blank" class="view-btn">PubMed</a>\` : ''}
          </h4>
          <div class="meta">
            <span class="author">\${pub.primaryAuthor}</span>
            <span class="year">\${pub.year}</span>
            <span class="journal">\${pub.journal}</span>
          </div>
        </div>
      \`).join('');
    }

    function updatePagination() {
      const totalPages = Math.ceil(currentTotal / LIMIT);
      const currentPage = Math.floor(currentOffset / LIMIT) + 1;

      document.getElementById('pageInfo').textContent = currentPage + '/' + totalPages;
      document.getElementById('prevBtn').disabled = currentOffset === 0;
      document.getElementById('nextBtn').disabled = currentOffset + LIMIT >= currentTotal;
    }

    function prevPage() {
      if (currentOffset > 0) {
        currentOffset -= LIMIT;
        loadResults();
      }
    }

    function nextPage() {
      if (currentOffset + LIMIT < currentTotal) {
        currentOffset += LIMIT;
        loadResults();
      }
    }

    // Initialize
    loadStats();
    search();
  </script>
</body>
</html>`);
});

export default app;
