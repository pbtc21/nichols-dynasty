/**
 * Fetch citation counts from Semantic Scholar API
 * Run with: bun run scripts/fetch-citations.ts
 */

import publicationsData from '../src/publications.json';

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

async function fetchCitationCount(pub: Publication): Promise<number | null> {
  // Try DOI first, then PMID
  let url: string;

  if (pub.doi) {
    url = `https://api.semanticscholar.org/graph/v1/paper/DOI:${pub.doi}?fields=citationCount`;
  } else {
    url = `https://api.semanticscholar.org/graph/v1/paper/PMID:${pub.pmid}?fields=citationCount`;
  }

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'NicholsDynasty/1.0 (research archive)'
      }
    });

    if (response.status === 404) {
      return null;
    }

    if (response.status === 429) {
      // Rate limited, wait and retry
      console.log('  Rate limited, waiting 5s...');
      await new Promise(r => setTimeout(r, 5000));
      return fetchCitationCount(pub);
    }

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data.citationCount ?? null;
  } catch (error) {
    return null;
  }
}

async function main() {
  console.log(`Fetching citation counts for ${publications.length} publications...`);
  console.log('Using Semantic Scholar API (rate limit: ~100/5min)\n');

  let totalCitations = 0;
  let foundCount = 0;
  let notFoundCount = 0;

  const updatedPubs: Publication[] = [];

  for (let i = 0; i < publications.length; i++) {
    const pub = publications[i];

    process.stdout.write(`[${i + 1}/${publications.length}] ${pub.pmid}: `);

    const citations = await fetchCitationCount(pub);

    if (citations !== null) {
      console.log(`${citations} citations`);
      updatedPubs.push({ ...pub, citations });
      totalCitations += citations;
      foundCount++;
    } else {
      console.log('not found');
      updatedPubs.push({ ...pub, citations: 0 });
      notFoundCount++;
    }

    // Rate limiting - Semantic Scholar allows ~100 requests per 5 minutes
    // So ~1 request per 3 seconds to be safe
    await new Promise(r => setTimeout(r, 500));
  }

  // Sort by citations descending
  updatedPubs.sort((a, b) => (b.citations || 0) - (a.citations || 0));

  console.log('\n--- Summary ---');
  console.log(`Found citations for: ${foundCount}/${publications.length}`);
  console.log(`Not found: ${notFoundCount}`);
  console.log(`Total citations: ${totalCitations.toLocaleString()}`);

  // Top 10
  console.log('\nTop 10 most cited:');
  updatedPubs.slice(0, 10).forEach((pub, i) => {
    console.log(`  ${i + 1}. [${pub.citations}] ${pub.title.slice(0, 60)}...`);
  });

  // Write updated data
  const output = {
    generated: new Date().toISOString(),
    count: updatedPubs.length,
    totalCitations,
    publications: updatedPubs,
  };

  await Bun.write('./src/publications.json', JSON.stringify(output, null, 2));
  console.log('\nSaved to src/publications.json');
}

main().catch(console.error);
