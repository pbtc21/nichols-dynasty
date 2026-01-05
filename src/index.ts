import { Hono } from 'hono';

const app = new Hono();

// Sample publication data - David E. Nichols & Charles D. Nichols
const publications = [
  { id: 1, author: "David E. Nichols", year: 2016, title: "Psychedelics", journal: "Pharmacological Reviews", doi: "10.1124/pr.115.011478", topic: "review" },
  { id: 2, author: "David E. Nichols", year: 2004, title: "Hallucinogens", journal: "Pharmacology & Therapeutics", doi: "10.1016/j.pharmthera.2003.11.002", topic: "hallucinogens" },
  { id: 3, author: "David E. Nichols", year: 2018, title: "Chemistry and Structure-Activity Relationships of Psychedelics", journal: "Current Topics in Behavioral Neurosciences", doi: "10.1007/7854_2017_475", topic: "SAR" },
  { id: 4, author: "David E. Nichols", year: 1986, title: "Differences between the mechanism of action of MDMA, MBDB, and the classic hallucinogens", journal: "Psychopharmacology", doi: "10.1007/BF00176848", topic: "MDMA" },
  { id: 5, author: "David E. Nichols", year: 2020, title: "Psilocybin: from ancient magic to modern medicine", journal: "Journal of Antibiotics", doi: "10.1038/s41429-020-0311-8", topic: "psilocybin" },
  { id: 6, author: "David E. Nichols", year: 2022, title: "DARK Classics in Chemical Neuroscience: Lysergic Acid Diethylamide (LSD)", journal: "ACS Chemical Neuroscience", doi: "10.1021/acschemneuro.2c00043", topic: "LSD" },
  { id: 7, author: "Charles D. Nichols", year: 2020, title: "Psychedelics as Anti-Inflammatory Agents", journal: "International Review of Psychiatry", doi: "10.1080/09540261.2020.1751141", topic: "inflammation" },
  { id: 8, author: "Charles D. Nichols", year: 2016, title: "Serotonin 5-HT2A receptor signaling and psychedelic drug action", journal: "Behavioral Brain Research", doi: "10.1016/j.bbr.2016.02.029", topic: "5-HT2A" },
  { id: 9, author: "Charles D. Nichols", year: 2022, title: "Psychedelics and Neuroplasticity", journal: "Neuropsychopharmacology", doi: "10.1038/s41386-022-01389-z", topic: "neuroplasticity" },
  { id: 10, author: "David E. Nichols", year: 2012, title: "Structure-activity relationships of serotonin 5-HT2A agonists", journal: "WIREs Membrane Transport and Signaling", doi: "10.1002/wmts.42", topic: "SAR" },
  { id: 11, author: "David E. Nichols", year: 1991, title: "Role of serotonergic neurons in the mechanism of action of hallucinogens", journal: "Neuropsychopharmacology", topic: "serotonin" },
  { id: 12, author: "Charles D. Nichols", year: 2019, title: "Anti-inflammatory effects of psychedelics", journal: "Journal of Neuroinflammation", topic: "inflammation" },
  { id: 13, author: "David E. Nichols", year: 2014, title: "The Heffter Research Institute: Past and Hopeful Future", journal: "Journal of Psychoactive Drugs", topic: "Heffter" },
  { id: 14, author: "David E. Nichols", year: 1997, title: "Medicinal chemistry and structure-activity relationships", journal: "Psychopharmacology", topic: "SAR" },
  { id: 15, author: "Charles D. Nichols", year: 2021, title: "Psychedelic-induced modulation of inflammatory pathways", journal: "ACS Pharmacology & Translational Science", topic: "inflammation" },
];

app.get('/api/search', (c) => {
  const query = c.req.query('q')?.toLowerCase() || '';
  const author = c.req.query('author')?.toLowerCase() || '';

  let results = publications;

  if (query) {
    results = results.filter(p =>
      p.title.toLowerCase().includes(query) ||
      p.topic.toLowerCase().includes(query) ||
      p.journal.toLowerCase().includes(query)
    );
  }

  if (author) {
    results = results.filter(p => p.author.toLowerCase().includes(author));
  }

  return c.json(results);
});

app.get('/api/publications', (c) => {
  return c.json(publications);
});

app.get('/', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nichols Psychedelic Dynasty</title>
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

    /* Animated psychedelic background */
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

    /* Floating molecules */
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
      font-size: 3rem;
      font-weight: 900;
      background: linear-gradient(135deg, var(--neon-pink), var(--neon-cyan), var(--neon-purple), var(--neon-green));
      background-size: 300% 300%;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      animation: gradientShift 4s ease infinite;
      text-shadow: 0 0 40px rgba(255, 0, 255, 0.5);
      letter-spacing: 0.1em;
    }

    @keyframes gradientShift {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    .subtitle {
      font-size: 1.2rem;
      color: var(--neon-cyan);
      margin-top: 1rem;
      text-shadow: 0 0 10px var(--neon-cyan);
      letter-spacing: 0.3em;
      text-transform: uppercase;
    }

    .researchers {
      display: flex;
      justify-content: center;
      gap: 3rem;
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
    }

    .researcher:hover {
      transform: scale(1.05);
      box-shadow: 0 0 30px rgba(191, 0, 255, 0.5);
    }

    .researcher h3 {
      font-family: 'Orbitron', monospace;
      color: var(--neon-pink);
      margin-bottom: 0.5rem;
    }

    .researcher p {
      font-size: 0.9rem;
      color: rgba(255, 255, 255, 0.7);
    }

    .search-section {
      background: rgba(26, 10, 46, 0.6);
      backdrop-filter: blur(20px);
      border-radius: 20px;
      padding: 2rem;
      margin: 2rem 0;
      border: 1px solid rgba(191, 0, 255, 0.3);
      box-shadow: 0 0 40px rgba(191, 0, 255, 0.1);
    }

    .search-box {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    input, select {
      flex: 1;
      min-width: 200px;
      padding: 1rem 1.5rem;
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
      min-width: 180px;
      flex: 0;
    }

    select option {
      background: var(--dark-bg);
    }

    button {
      padding: 1rem 2.5rem;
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

    .results {
      margin-top: 2rem;
    }

    .result-count {
      color: var(--neon-green);
      font-family: 'Orbitron', monospace;
      margin-bottom: 1rem;
      text-shadow: 0 0 10px var(--neon-green);
    }

    .publication {
      background: rgba(26, 10, 46, 0.6);
      border-left: 4px solid var(--neon-pink);
      padding: 1.5rem;
      margin-bottom: 1rem;
      border-radius: 0 10px 10px 0;
      transition: all 0.3s;
      animation: slideIn 0.5s ease-out;
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateX(-20px); }
      to { opacity: 1; transform: translateX(0); }
    }

    .publication:hover {
      background: rgba(26, 10, 46, 0.9);
      border-left-color: var(--neon-cyan);
      box-shadow: 0 0 20px rgba(0, 255, 255, 0.2);
    }

    .publication h4 {
      color: var(--neon-cyan);
      font-size: 1.1rem;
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

    .view-btn {
      display: inline-block;
      margin-top: 0.8rem;
      padding: 0.4rem 1rem;
      font-size: 0.8rem;
      font-family: 'Orbitron', monospace;
      background: linear-gradient(135deg, var(--neon-cyan), var(--neon-purple));
      border-radius: 20px;
      color: #fff;
      text-decoration: none;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      transition: all 0.3s;
    }

    .view-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 20px rgba(0, 255, 255, 0.4);
    }

    .publication .meta {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      font-size: 0.9rem;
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

    .publication .doi {
      color: var(--neon-purple);
    }

    .publication .doi a {
      color: inherit;
      text-decoration: none;
    }

    .publication .doi a:hover {
      text-decoration: underline;
    }

    .topic-tag {
      display: inline-block;
      padding: 0.2rem 0.8rem;
      background: linear-gradient(135deg, var(--neon-purple), var(--neon-pink));
      border-radius: 20px;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }

    footer {
      text-align: center;
      padding: 3rem 0;
      color: rgba(255, 255, 255, 0.5);
      font-size: 0.9rem;
    }

    footer a {
      color: var(--neon-cyan);
      text-decoration: none;
    }

    @media (max-width: 600px) {
      h1 { font-size: 1.8rem; }
      .subtitle { font-size: 0.9rem; letter-spacing: 0.1em; }
      .researchers { gap: 1rem; }
      .search-box { flex-direction: column; }
      input, select, button { width: 100%; }
    }
  </style>
</head>
<body>
  <div class="bg-animation"></div>

  <!-- Floating molecules -->
  <div class="molecule" style="top: 10%; left: 5%;">&#x2B21;</div>
  <div class="molecule" style="top: 30%; right: 10%; animation-delay: -5s;">&#x2B22;</div>
  <div class="molecule" style="top: 60%; left: 8%; animation-delay: -10s;">&#x2B21;</div>
  <div class="molecule" style="top: 80%; right: 5%; animation-delay: -15s;">&#x2B22;</div>

  <div class="container">
    <header>
      <h1>NICHOLS PSYCHEDELIC DYNASTY</h1>
      <p class="subtitle">Scientific Literature Archive</p>

      <div class="researchers">
        <div class="researcher" onclick="filterAuthor('david')">
          <h3>David E. Nichols, PhD</h3>
          <p>Medicinal Chemistry Pioneer</p>
          <p>Purdue University</p>
          <p>Founder, Heffter Research Institute</p>
        </div>
        <div class="researcher" onclick="filterAuthor('charles')">
          <h3>Charles D. Nichols, PhD</h3>
          <p>Pharmacology & Neuroscience</p>
          <p>LSU Health Sciences Center</p>
          <p>Psychedelic Anti-Inflammatory Research</p>
        </div>
      </div>
    </header>

    <section class="search-section">
      <div class="search-box">
        <input type="text" id="searchInput" placeholder="Search publications..." onkeyup="if(event.key==='Enter')search()">
        <select id="authorFilter" onchange="search()">
          <option value="">All Authors</option>
          <option value="david">David E. Nichols</option>
          <option value="charles">Charles D. Nichols</option>
        </select>
        <button onclick="search()">Search</button>
      </div>

      <div class="results">
        <div class="result-count" id="resultCount"></div>
        <div id="publicationList"></div>
      </div>
    </section>

    <footer>
      <p>Exploring consciousness through chemistry</p>
      <p style="margin-top: 0.5rem;">Search <a href="https://pubmed.ncbi.nlm.nih.gov/?term=nichols+de+psychedelic" target="_blank">PubMed</a> | <a href="https://scholar.google.com/scholar?q=david+nichols+psychedelic" target="_blank">Google Scholar</a></p>
    </footer>
  </div>

  <script>
    async function search() {
      const query = document.getElementById('searchInput').value;
      const author = document.getElementById('authorFilter').value;

      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (author) params.set('author', author);

      const response = await fetch('/api/search?' + params.toString());
      const publications = await response.json();

      displayResults(publications);
    }

    function filterAuthor(author) {
      document.getElementById('authorFilter').value = author;
      search();
    }

    function displayResults(publications) {
      const container = document.getElementById('publicationList');
      const countEl = document.getElementById('resultCount');

      countEl.textContent = publications.length + ' publication' + (publications.length !== 1 ? 's' : '') + ' found';

      container.innerHTML = publications.map((pub, i) => \`
        <div class="publication" style="animation-delay: \${i * 0.1}s">
          <h4>\${pub.doi ? \`<a href="https://doi.org/\${pub.doi}" target="_blank">\${pub.title}</a>\` : pub.title}</h4>
          <div class="meta">
            <span class="author">\${pub.author}</span>
            <span class="year">\${pub.year}</span>
            <span class="journal">\${pub.journal}</span>
          </div>
          <div style="margin-top: 0.5rem;">
            <span class="topic-tag">\${pub.topic}</span>
            \${pub.doi ? \`<a href="https://doi.org/\${pub.doi}" target="_blank" class="view-btn">View Article</a>\` : ''}
          </div>
        </div>
      \`).join('');
    }

    // Load all on start
    search();
  </script>
</body>
</html>`);
});

export default app;
