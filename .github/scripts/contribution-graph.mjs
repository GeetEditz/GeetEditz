// Draws the last year of GitHub contributions as a monochrome calendar (light and dark).
import { mkdirSync, writeFileSync } from 'node:fs';

const { GITHUB_TOKEN, USERNAME } = process.env;
const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${GITHUB_TOKEN}`, 'User-Agent': 'contribution-graph' },
  body: JSON.stringify({
    query: `query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{
      totalContributions weeks{contributionDays{date weekday contributionLevel}}}}}}`,
    variables: { u: USERNAME },
  }),
});
const json = await res.json();
if (!res.ok || json.errors || !json.data?.user) throw new Error(JSON.stringify(json));
const { totalContributions, weeks } = json.data.user.contributionsCollection.contributionCalendar;

const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
const THEMES = {
  light: { bg: '#FFFFFF', fg: '#111111', muted: '#5F5F5F', line: '#DCDCDC',
    cells: ['#EDEDED', '#C6C6C6', '#939393', '#5C5C5C', '#161616'] },
  dark: { bg: '#0D1117', fg: '#F0F0F0', muted: '#A0A0A0', line: '#30363D',
    cells: ['#1C2128', '#454B53', '#6E747C', '#A6ABB2', '#F0F0F0'] },
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const CELL = 11, STEP = 14, LEFT = 44, TOP = 62;
const W = LEFT + weeks.length * STEP + 16;
const H = TOP + 7 * STEP + 34;

mkdirSync('dist', { recursive: true });
for (const [mode, c] of Object.entries(THEMES)) {
  const cells = [], months = [];
  let lastMonth = -1, lastLabel = -3;
  weeks.forEach((week, i) => {
    const month = Number(week.contributionDays[0].date.slice(5, 7)) - 1;
    if (month !== lastMonth && i - lastLabel >= 3 && i < weeks.length - 2) {
      months.push(`<text x="${LEFT + i * STEP}" y="${TOP - 8}">${MONTHS[month]}</text>`);
      lastLabel = i;
    }
    lastMonth = month;
    for (const day of week.contributionDays) {
      cells.push(`<rect x="${LEFT + i * STEP}" y="${TOP + day.weekday * STEP}" width="${CELL}" height="${CELL}" rx="2" fill="${c.cells[LEVELS.indexOf(day.contributionLevel)]}"/>`);
    }
  });
  const days = [[1, 'Mon'], [3, 'Wed'], [5, 'Fri']]
    .map(([d, label]) => `<text x="12" y="${TOP + d * STEP + 9}">${label}</text>`).join('');
  const legendY = TOP + 7 * STEP + 10;
  const legend = c.cells.map((fill, i) => `<rect x="${W - 124 + i * STEP}" y="${legendY}" width="${CELL}" height="${CELL}" rx="2" fill="${fill}"/>`).join('');
  const title = `${totalContributions.toLocaleString('en-US')} contributions in the last year`;

  writeFileSync(`dist/contributions-${mode}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="title" font-family="ui-monospace,SFMono-Regular,Consolas,Menlo,monospace" font-size="11" fill="${c.muted}">
<title id="title">${title}</title>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="${c.bg}" stroke="${c.line}"/>
<text x="12" y="28" font-size="15" fill="${c.fg}">${title}</text>
${months.join('')}
${days}
${cells.join('')}
<text x="${W - 132}" y="${legendY + 9}" text-anchor="end">Less</text>${legend}<text x="${W - 48}" y="${legendY + 9}">More</text>
</svg>
`);
}
