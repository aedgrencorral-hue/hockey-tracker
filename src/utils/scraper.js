const CORS_PROXY = 'https://corsproxy.io/?url=';

export async function fetchSweHockeyStats(homeTeam, awayTeam, date) {
  try {
    const url = `https://stats.swehockey.se/GamesByDate/${date}`;
    const res = await fetch(`${CORS_PROXY}${encodeURIComponent(url)}`);
    if (!res.ok) throw new Error('Failed to fetch');
    const html = await res.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    // Find game rows - stats.swehockey.se lists games in tables
    const rows = doc.querySelectorAll('table tr');
    let gameUrl = null;

    for (const row of rows) {
      const text = row.textContent || '';
      const normHome = homeTeam?.toLowerCase().trim() || '';
      const normAway = awayTeam?.toLowerCase().trim() || '';
      if (
        normHome && normAway &&
        text.toLowerCase().includes(normHome) &&
        text.toLowerCase().includes(normAway)
      ) {
        const link = row.querySelector('a');
        if (link) {
          gameUrl = link.href.startsWith('http')
            ? link.href
            : `https://stats.swehockey.se${link.getAttribute('href')}`;
        }
        break;
      }
    }

    if (!gameUrl) return { found: false, raw: html.substring(0, 500) };

    // Fetch the game detail page
    const gameRes = await fetch(`${CORS_PROXY}${encodeURIComponent(gameUrl)}`);
    if (!gameRes.ok) throw new Error('Failed to fetch game page');
    const gameHtml = await gameRes.text();
    const gameDoc = parser.parseFromString(gameHtml, 'text/html');

    // Extract score
    const scoreEl = gameDoc.querySelector('.gameHeadline, .score, [class*="score"]');
    const score = scoreEl?.textContent?.trim() || null;

    // Extract events from tables
    const tables = gameDoc.querySelectorAll('table');
    const goals = [];
    const penalties = [];

    tables.forEach(table => {
      const header = table.querySelector('th, caption')?.textContent?.toLowerCase() || '';
      if (header.includes('goal') || header.includes('mål')) {
        table.querySelectorAll('tr').forEach(row => {
          const cells = row.querySelectorAll('td');
          if (cells.length >= 3) {
            goals.push({
              time: cells[0]?.textContent?.trim(),
              team: cells[1]?.textContent?.trim(),
              scorer: cells[2]?.textContent?.trim()
            });
          }
        });
      }
      if (header.includes('penalty') || header.includes('utvisning')) {
        table.querySelectorAll('tr').forEach(row => {
          const cells = row.querySelectorAll('td');
          if (cells.length >= 3) {
            penalties.push({
              time: cells[0]?.textContent?.trim(),
              player: cells[1]?.textContent?.trim(),
              minutes: cells[2]?.textContent?.trim()
            });
          }
        });
      }
    });

    return { found: true, gameUrl, score, goals, penalties };
  } catch (err) {
    return { found: false, error: err.message };
  }
}

export function parseSvenskHockeyUrl(url) {
  try {
    const u = new URL(url);
    // Try to extract match ID from path like /watch/12345 or /game/12345
    const pathMatch = u.pathname.match(/\/(?:watch|game|match)\/(\d+)/i);
    const matchId = pathMatch ? pathMatch[1] : null;
    return { matchId, hostname: u.hostname, valid: u.hostname.includes('svenskhockey') };
  } catch {
    return { matchId: null, valid: false };
  }
}
