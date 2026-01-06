/**
 * Fetch all Nichols publications from PubMed
 * Run with: bun run scripts/fetch-publications.ts
 */

const DAVID_DE_IDS = [
  "40683247", "40549349", "40541313", "40418878", "40384932",
  "40108183", "39354889", "40046858", "37729529", "37138078",
  "37130596", "40047004", "36087581", "35699130", "35401275",
  "34724434", "33285579", "32946782", "32398764", "31303095",
  "30443792", "30298278", "30252437", "30052548", "29991342",
  "29461039", "29408722", "29095071", "28947075", "28585392",
  "28500275", "28401524", "28342178", "28143767", "28129538",
  "28019026", "27265891", "26841800", "26340558", "26212274",
  "25547199", "25320048", "24830182", "24704148", "24149187",
  "23756634", "23336049", "23209503", "23018094", "22334593",
  "22222862", "22222861", "22204903", "22176338", "21862338",
  "21827831", "21814134", "21714510", "21538900", "21352832",
  "20709559", "20304925", "19479848", "19179855", "19028082",
  "18628241", "18604600", "18476671", "18468904", "18467103",
  "18354055", "18296055", "17715398", "17640955", "17618679",
  "17596915", "17467956", "17363047", "17154515", "17064910",
  "17010161", "17008722", "17000863", "16970404", "16915381",
  "16872575", "16821786", "16803859", "16787233", "16277614",
  "15985612", "15801832", "15723230", "15681020", "15308297",
  "15213300", "15018913", "14761703", "14759732", "14647959",
  "14593087", "12887695", "12877591", "12682215", "12628671",
  "12510883", "12490596", "12379247", "12373423", "12213075",
  "12175458", "12150876", "12113827", "12023553", "12023552",
  "11763161", "11754490", "11551759", "11526741", "11440198",
  "11300881", "11277522", "11160615", "11101361", "10514296",
  "10464009", "10428424", "10090793", "10072690", "9857084",
  "9836617", "9836014", "9834903", "9787258", "9703756",
  "9694528", "9655879", "9622555", "9621349", "9526575",
  "9512076", "9470118", "9423936", "9301661", "9216832",
  "9105873", "8968349", "8938655", "8937435", "8864689",
  "8709129", "8558526", "8568818", "8848466", "8788487",
  "8749023", "8584979", "7658446", "7636869", "8539318",
  "9359789", "7608904", "7566481", "7538579", "7714807",
  "7568626", "7542394", "7699712", "7830274", "7996545",
  "7996543", "7824160", "7914538", "7925587", "7912934",
  "8208787", "8742794", "7934616", "8246240", "7902811",
  "8223910", "8104811", "8100195", "8400010", "7870948",
  "1473561", "1352553", "1534585", "1732537", "1726189",
  "1684499", "1682479", "1717649", "1665020", "1682005",
  "1722755", "1722753", "1685125", "1680717", "1717873",
  "1674539", "1674533", "2068194", "1676172", "1992127",
  "1924637", "1826785", "1979813", "1982656", "1971308",
  "2140899", "1967651", "2315361", "1979214", "2623014",
  "2576134", "2570151", "2572425", "2476831", "2536576",
  "2575223", "2568652", "3385733", "2898791", "3437942",
  "2894441", "3656362", "3309317", "2956423", "2886126",
  "2886355", "3598597", "3585593", "2880735", "3784567",
  "3761319", "2880944", "3952123", "3950910", "4032428",
  "6502600", "6482656", "6471065", "6737421", "6422174",
  "6321967", "6604211", "6827479", "7161602", "7097723",
  "17396775", "7100305", "7087506", "7086839", "7086838",
  "6123601", "7340463", "7328594", "7031221", "7277398",
  "6259355", "6256053", "7452680", "7365752", "574901",
  "513074", "467513", "430485", "156369", "574070",
  "672453", "650669", "729354", "101890", "101889",
  "101882", "927027", "925910", "904435", "890502",
  "836502", "978423", "7711", "240731", "1174022",
  "1120990", "4455128", "4851775", "4809251", "4809263",
  "4766265", "4719787", "4725926", "4718460", "5070643",
  "5007083", "5125790", "5553756", "5549244"
];

const CHARLES_CD_IDS = [
  "41476288", "41444454", "41224969", "40622304", "40541318",
  "40541313", "40534669", "40418878", "40051761", "38357283",
  "38099480", "40046858", "38072874", "40046568", "40046566",
  "36921889", "40047012", "40047008", "40047006", "40047004",
  "36374715", "36007854", "35987353", "35705666", "35699130",
  "35546383", "35391733", "35152533", "34729786", "34611182",
  "34185087", "33860179", "32133835", "32116806", "31853557",
  "31626791", "31571840", "31530895", "31303095", "30102081",
  "28947075", "28806860", "28677095", "28135061", "28019026",
  "27649637", "25416380", "24716691", "24704148", "24218119",
  "24098382", "24092690", "24012754", "23257289", "23115394",
  "22433384", "22404651", "21818550", "21749913", "21674056",
  "21415126", "21359088", "21352832", "20579884", "20029624",
  "19893765", "19118123", "19041376", "18708586", "18476671",
  "17478886", "17443822", "16935347", "15868204", "15255935",
  "12654518", "12435434", "12111211", "11927188", "7751943",
  "8167960", "2923430", "2641261"
];

interface Publication {
  pmid: string;
  title: string;
  authors: string[];
  primaryAuthor: "David E. Nichols" | "Charles D. Nichols";
  journal: string;
  year: number;
  doi?: string;
  abstract?: string;
}

async function fetchPubMedDetails(ids: string[]): Promise<any[]> {
  const results: any[] = [];

  // Fetch in batches of 100
  for (let i = 0; i < ids.length; i += 100) {
    const batch = ids.slice(i, i + 100);
    const idsParam = batch.join(",");

    console.log(`Fetching batch ${Math.floor(i/100) + 1}/${Math.ceil(ids.length/100)}...`);

    const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${idsParam}&retmode=json`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.result) {
      for (const id of batch) {
        if (data.result[id]) {
          results.push(data.result[id]);
        }
      }
    }

    // Rate limiting - NCBI asks for 3 requests per second max
    await new Promise(resolve => setTimeout(resolve, 400));
  }

  return results;
}

function parsePublication(raw: any, primaryAuthor: "David E. Nichols" | "Charles D. Nichols"): Publication {
  const authors = raw.authors?.map((a: any) => a.name) || [];

  // Extract year from pubdate or sortpubdate
  let year = 0;
  if (raw.pubdate) {
    const match = raw.pubdate.match(/(\d{4})/);
    if (match) year = parseInt(match[1]);
  }
  if (!year && raw.sortpubdate) {
    const match = raw.sortpubdate.match(/(\d{4})/);
    if (match) year = parseInt(match[1]);
  }

  // Extract DOI from articleids
  let doi: string | undefined;
  if (raw.articleids) {
    const doiEntry = raw.articleids.find((a: any) => a.idtype === "doi");
    if (doiEntry) doi = doiEntry.value;
  }
  if (!doi && raw.elocationid && raw.elocationid.startsWith("doi:")) {
    doi = raw.elocationid.replace("doi: ", "").replace("doi:", "");
  }

  return {
    pmid: raw.uid,
    title: raw.title || "Untitled",
    authors,
    primaryAuthor,
    journal: raw.fulljournalname || raw.source || "Unknown Journal",
    year,
    doi,
  };
}

async function main() {
  console.log("Fetching David E. Nichols publications...");
  const davidRaw = await fetchPubMedDetails(DAVID_DE_IDS);
  const davidPubs = davidRaw.map(r => parsePublication(r, "David E. Nichols"));
  console.log(`Got ${davidPubs.length} David E. Nichols publications`);

  console.log("\nFetching Charles D. Nichols publications...");
  const charlesRaw = await fetchPubMedDetails(CHARLES_CD_IDS);
  const charlesPubs = charlesRaw.map(r => parsePublication(r, "Charles D. Nichols"));
  console.log(`Got ${charlesPubs.length} Charles D. Nichols publications`);

  // Merge and dedupe by PMID
  const allPubs = new Map<string, Publication>();
  for (const pub of [...davidPubs, ...charlesPubs]) {
    if (!allPubs.has(pub.pmid)) {
      allPubs.set(pub.pmid, pub);
    }
  }

  const publications = Array.from(allPubs.values())
    .sort((a, b) => b.year - a.year); // Sort by year descending

  console.log(`\nTotal unique publications: ${publications.length}`);

  // Write to file
  const output = {
    generated: new Date().toISOString(),
    count: publications.length,
    publications,
  };

  await Bun.write("./src/publications.json", JSON.stringify(output, null, 2));
  console.log("Saved to src/publications.json");

  // Print some stats
  const byYear = new Map<number, number>();
  for (const pub of publications) {
    byYear.set(pub.year, (byYear.get(pub.year) || 0) + 1);
  }

  console.log("\nPublications by decade:");
  const decades = [1970, 1980, 1990, 2000, 2010, 2020];
  for (const decade of decades) {
    let count = 0;
    for (let y = decade; y < decade + 10; y++) {
      count += byYear.get(y) || 0;
    }
    console.log(`  ${decade}s: ${count}`);
  }
}

main().catch(console.error);
