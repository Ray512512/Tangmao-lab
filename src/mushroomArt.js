// Single-square artwork for the fairground targets and the two invitations.
// Store the drawings once. Each insertion needs its own SVG paint-server IDs.
let serial = 0
function svg(className, art) {
  const id = 'fairyM' + (++serial) + '-'
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true" class="' +
    className + '" stroke-linejoin="round" stroke-linecap="round">' + art.replaceAll('@', id) + '</svg>'
}

function gradient(id, a, b, c) {
  return `<linearGradient id="@${id}" x1=".32" y1="0" x2=".49" y2="1">
    <stop stop-color="#${a}"/><stop offset=".53" stop-color="#${b}"/><stop offset="1" stop-color="#${c}"/>
  </linearGradient>`
}
const gold = gradient('gold', 'fffda0', 'ffd443', 'ff9220')
const milk = gradient('milk', 'fff3bc', 'fffdf1', 'ffcf86')
function glint(x,y,size,c='#fffbc1') {
  return `<path transform="translate(${x} ${y}) scale(${size})" fill="${c}" d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z"/>`
}
const palette = [
  ['ffac7a','ff5d54','e12543','ac2d34'],
  ['fff78a','ffcf25','ff8f0f','bf6318'],
  ['a3fbff','48befe','4774e9','2d61a9'],
  ['edbdff','bc7dfb','8552d8','653a97'],
  ['d3fc7e','69df63','1ab975','188050']
]

const smiles = [
  '<path d="M43 77Q50 79 57 77C57 90 43 90 43 77Z" fill="#782e32" stroke="#78332d" stroke-width="2"/><path d="M45 82Q50 79 55 82Q50 89 45 82" fill="#ff8590"/>',
  '<path d="M43 78Q49 86 56 78" fill="none" stroke="#713329" stroke-width="3.2"/><path d="M54 77L58 79" stroke="#713329" stroke-width="2.4"/>',
  '<path d="M41 78Q45 84 50 77Q55 84 59 78" fill="none" stroke="#713329" stroke-width="3"/>',
  '<path d="M49 80Q50 86 54 85Q58 84 57 78Z" fill="#ff7891" stroke="#793432" stroke-width="2.1"/><path d="M43 77Q49 82 57 77" fill="none" stroke="#713329" stroke-width="2.6"/>',
  '<path d="M45 77Q50 75 55 77Q56 84 50 85Q44 84 45 77" fill="#7a3432"/><ellipse cx="50" cy="82" rx="3.6" ry="2" fill="#ff92a2"/>'
]

function eye(x) {
  return `<g transform="translate(${x} 71.8)">
    <ellipse rx="5.1" ry="6.2" fill="#4c2630"/>
    <ellipse cy="-1" rx="4.7" ry="4.9" fill="#2c2232"/>
    <circle cx="-1.7" cy="-2.3" r="2" fill="white"/>
    <circle cx="1.7" cy="2.9" r="1" fill="#ffdaa5"/>
  </g>`
}

const leaves = `<g stroke="#268452" stroke-width="2.35">
  <path d="M70 20Q58 7 68 2Q81 3 70 20Z" fill="#88dc51"/>
  <path d="M69 20Q74 3 91 7Q90 23 69 20Z" fill="#4fcb65"/>
  <path d="M74 16L83 11M68 7V11" fill="none" stroke="#ccff78"/>
</g>`

const flower = `<path d="M72 19C74 11 83 13 83 21C91 20 93 30 85 32C87 40 78 43 74 36C68 42 60 36 64 29C56 24 63 16 72 19Z"
  fill="#fffdf1" stroke="#ce7f32" stroke-width="1.9"/>
  <circle cx="75.8" cy="27.2" r="5.5" fill="#ffc72f" stroke="#eb831d" stroke-width="1.5"/>
  <circle cx="74" cy="25" r="1.7" fill="#ffffc6"/>`

function mushroom([light,base,deep,border], i) {
  const flip = i%2 ? 'translate(100 0) scale(-1 1)' : ''
  return `<defs>${milk}${gradient('hat',light,base,deep)}</defs>
    <g transform="${flip}">${leaves}</g>
    <path fill="#ffc365" stroke="#a75227" stroke-width="3" d="M6 46C2 78 97 78 94 46Q59 25 6 46Z"/>
    <path d="M30 49C29 61 17 76 24 88C30 100 70 100 76 88C83 76 71 61 70 49Z" fill="url(#@milk)" stroke="#aa562b" stroke-width="3"/>
    <path d="M25 69Q49 62 75 69L70 53H30Z" fill="#f8bc6e" opacity=".58"/>
    <path d="M6 54C-1 45 12 10 47 9C80 6 104 41 93 55C84 66 71 55 50 58C24 55 15 67 6 54Z" fill="url(#@hat)" stroke="#${border}" stroke-width="3.6"/>
    <path d="M7 48C19 62 33 48 51 52C72 49 87 61 93 45Q96 62 76 58Q51 53 24 58Q8 61 7 48" fill="#${deep}" opacity=".73"/>
    <g transform="${flip}">
      <g fill="#fff8dc">
        <ellipse cx="45" cy="29" rx="11" ry="9.4" transform="rotate(-11 45 29)"/>
        <ellipse cx="19" cy="45" rx="7.1" ry="8.5" transform="rotate(24 19 45)"/>
        <ellipse cx="81" cy="48" rx="5.2" ry="4.2"/>
        <circle cx="58.6" cy="44" r="4.5"/>
      </g>
      <path d="M16 32Q23 20 35 18" stroke="#fff" stroke-width="5.5" opacity=".83" fill="none"/>
      <circle cx="23" cy="33" r="2.4" fill="#fffde0"/>
      ${flower}
    </g>
    <g fill="#ff947e"><ellipse cx="29.7" cy="80.3" rx="5.4" ry="3.4"/><ellipse cx="70.3" cy="80.3" rx="5.4" ry="3.4"/></g>
    ${eye(35.7)}${eye(64.3)}${smiles[i]}`
}
const mushrooms = palette.map(mushroom)

export function mushroomArt(color=0) {
  const i=Number.isInteger(color) && color>=0 && color<mushrooms.length ? color : 0
  return svg('mushroom-art mushroom-'+i, mushrooms[i])
}

const ticketShape='M9 20H91Q96 20 96 25V39C85 41 85 59 96 61V75Q96 80 91 80H9Q4 80 4 75V61C15 59 15 41 4 39V25Q4 20 9 20Z'
const ticket = `<defs>${gold}${gradient('rose','ffc6c5','ff859e','ef5475')}</defs>
  <g transform="rotate(-15 50 50) translate(2 2) scale(.96)">
    <path d="${ticketShape}" transform="translate(0 3)" fill="#de7927" stroke="#99481f" stroke-width="3"/>
    <path d="${ticketShape}" fill="url(#@gold)" stroke="#b25b24" stroke-width="3.5"/>
    <path d="${ticketShape}" transform="translate(7 7.5) scale(.86 .85)" fill="url(#@rose)" stroke="#fff1a0" stroke-width="2.5"/>
    <path d="M24 27V73M76 27V73" fill="none" stroke="#fff6cc" stroke-width="3.7" stroke-dasharray="3 7"/>
    <path d="M11 24H34M66 24H83" fill="none" stroke="#fffcc4" stroke-width="2.5"/>
    <circle cx="50" cy="50" r="30" fill="#ffaa19" stroke="#af5720" stroke-width="2.4"/>
    <circle cx="50" cy="48" r="27" fill="#fff7cb" stroke="#ffda52" stroke-width="3"/>
    <g transform="translate(22.8 21.5) scale(.54)">${mushrooms[0]}</g>
    ${glint(15,33,.6)}${glint(85,67,.63)}
  </g>${glint(19,16,1.25,'#ffc427')}${glint(84,81,1.15,'#ffac24')}`

const envelope = `<defs>${gold}${gradient('emerald','70f2a8','27c886','06886a')}${gradient('wax','ff9283','ff455a','cc2349')}
  <radialGradient id="@shine"><stop stop-color="#ffffc5"/><stop offset=".72" stop-color="#ffd53a" stop-opacity=".6"/><stop offset="1" stop-color="#ffcf29" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="50" cy="50" r="50" fill="url(#@shine)"/>
  <g transform="rotate(-7 50 51)">
    <rect x="6" y="30" width="88" height="58" rx="10" fill="#e28716" stroke="#98532a" stroke-width="3.5"/>
    <rect x="6" y="27" width="88" height="58" rx="9" fill="url(#@gold)" stroke="#b56a1c" stroke-width="2.7"/>
    <rect x="11" y="32" width="78" height="48" rx="5" fill="#068768"/>
    <path d="M12 78L50 48L88 78Z" fill="url(#@emerald)" stroke="#ffdd59" stroke-width="3"/>
    <path d="M10 34L43 62Q50 68 57 62L90 34Q90 30 83 30H17Q10 30 10 34Z" fill="url(#@emerald)" stroke="#ffe373" stroke-width="4"/>
    <path d="M20 36L40 52M80 36L60 52" stroke="#fff596" stroke-width="2" stroke-dasharray="3 5"/>
    <path d="M34 33L30 14L43 20L50 6L57 20L70 14L66 33Z" fill="url(#@gold)" stroke="#ae6022" stroke-width="3"/>
    <rect x="32" y="30" width="36" height="7" rx="3.5" fill="#ffdc40" stroke="#af5b21" stroke-width="2"/>
    <path d="M50 15L55 22L50 29L45 22Z" fill="#e93a57" stroke="#fffa91" stroke-width="1.7"/>
    <g fill="#ffed6f" stroke="#ba6621" stroke-width="2">
      <circle cx="50" cy="6" r="3"/><circle cx="30" cy="14" r="3"/><circle cx="70" cy="14" r="3"/>
    </g>
    <path d="M43 65L32 88L42 84L46 92L52 66L54 92L60 84L68 88L57 65Z" fill="#ec3448" stroke="#992d2e" stroke-width="2.7"/>
    <circle cx="50" cy="61" r="16" fill="url(#@wax)" stroke="#9c2832" stroke-width="2.8"/>
    <circle cx="50" cy="60" r="11.6" fill="#e82945" stroke="#ff9582" stroke-width="2"/>
    <path d="M50 68C47 65 40 62 42 56Q45 51 50 56Q55 51 58 56C60 62 53 65 50 68" fill="url(#@gold)"/>
    ${glint(20,56,.58)}${glint(79,56,.58)}
  </g>
  ${glint(14,22,1.4,'#ffca20')}${glint(14,22,.72,'#fff')}
  ${glint(84,12,.9,'#ffca20')}${glint(87,78,1.19,'#fffbc1')}`

export function passArt(royal=false) {
  return royal ? svg('pass-art pass-royal', envelope) : svg('pass-art pass-ticket', ticket)
}
