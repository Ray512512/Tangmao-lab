// The editor, the 3D player and the portrait use the same palette and option order.
export const skins = ['#ffc28c', '#ffe0c0', '#a66447']
export const hairs = ['#71331e', '#302938', '#da762a']
export const eyeLabels = ['星星眼', '豆豆眼', '月牙眼']
export const outfits = [
  {name:'花田晴日', color:'#ef4a42'},
  {name:'海风水手', color:'#2386ca'},
  {name:'森林探险', color:'#28a170'}
]

function index(value, choices) {
  return Number.isInteger(value) && value >= 0 && value < choices.length ? value : 0
}

// Accept only the five appearance fields. User-provided names never enter markup here.
export function normalizeAvatar(value) {
  return {
    gender: value?.gender === 'boy' ? 'boy' : 'girl',
    skin: index(value?.skin, skins), hair: index(value?.hair, hairs),
    eyes: index(value?.eyes, eyeLabels), outfit: index(value?.outfit, outfits)
  }
}

let current = Object.freeze(normalizeAvatar())
export function getAvatar() { return current }
export function setAvatar(value) {
  current = Object.freeze(normalizeAvatar(value))
  return current
}

function portraitEye(type) {
  if (type === 2) return '<path d="M30 60Q36 50 42 60" fill="none" stroke="#35191d" stroke-width="3.8"/>'
  if (type === 1) return '<circle cx="36" cy="58" r="4.9" fill="#321e20"/><circle cx="34.5" cy="56" r="1.4" fill="white"/>'
  return '<ellipse cx="36" cy="58" rx="6" ry="8" fill="#fff7ea"/><ellipse cx="36" cy="58" rx="5.3" ry="7.5" fill="#28151c"/><ellipse cx="36" cy="61" rx="4" ry="3" fill="#ac583b"/><ellipse cx="36" cy="57" rx="4" ry="5" fill="#251419"/><circle cx="34" cy="55" r="2" fill="white"/><circle cx="38" cy="60" r="1.1" fill="#fff1ce"/>'
}

function outfitPortrait(type, color) {
  if (type === 1) return {
    shirt:'<path d="M28 86H72L75 91H25Z" fill="#fff9df"/><path d="M30 78L50 88L70 78M50 86L54 94L50 97L46 94Z" stroke="#ff5442" stroke-width="4" fill="#ff5442"/>',
    hat:'<path d="M15 29Q5 5 50 4Q95 5 85 29L79 34H21Z" fill="#fffdf1" stroke="#475675" stroke-width="3"/><path d="M18 23Q50 26 82 23L80 34Q50 39 20 34Z" fill="#257dc6" stroke="#1f4b78" stroke-width="2.5"/><path d="M50 10V24M42 19Q50 30 58 19M45 16H55" fill="none" stroke="#de8a23" stroke-width="3"/><circle cx="50" cy="11" r="3" fill="#ffdc65" stroke="#e48f28" stroke-width="1.7"/>'
  }
  if (type === 2) return {
    shirt:'<path d="M35 80L50 92L65 80" fill="none" stroke="#ffca4a" stroke-width="6"/><path d="M35 88H40V93H35ZM60 88H65V93H60Z" fill="#9f5a25"/>',
    hat:'<path d="M16 32Q17 5 50 5Q83 5 84 32Z" fill="#55be7e" stroke="#226e56" stroke-width="3"/><path d="M29 31Q28 6 50 5Q72 6 71 31Z" fill="'+color+'"/><path d="M16 30Q50 25 84 30Q91 37 83 38Q50 34 17 38Q9 36 16 30Z" fill="#218565" stroke="#1d614c" stroke-width="2.4"/><path d="M24 34Q36 32 51 32" fill="none" stroke="#87d882" stroke-width="2.5"/><circle cx="50" cy="5" r="3.5" fill="#ffbe3b"/><path d="M42 24Q39 10 59 11Q58 25 42 24Z" fill="#ffd44d"/><path d="M42 24L52 17" stroke="#fc8b29" stroke-width="2"/>'
  }
  return {
    shirt:'<path d="M25 90Q26 80 34 80L35 95H27ZM75 90Q74 80 66 80L65 95H73Z" fill="#fff8db"/><circle cx="38" cy="88" r="2.8" fill="#ffd066"/><circle cx="62" cy="88" r="2.8" fill="#ffd066"/><path d="M43 92H57M50 86V98M46 88L54 96M54 88L46 96" stroke="#fffbe9" stroke-width="4"/><circle cx="50" cy="92" r="2.4" fill="#ffbf43"/>',
    hat:'<ellipse cx="50" cy="31" rx="46" ry="9" fill="#ffd56e" stroke="#9c4b23" stroke-width="3"/><path d="M19 27Q20 4 50 4Q80 4 81 27Q50 35 19 27Z" fill="#ffce59" stroke="#a15324" stroke-width="2.8"/><path d="M30 14Q36 8 54 9" fill="none" stroke="#fff8b9" stroke-width="3.8"/><path d="M20 20Q48 26 79 19L81 27Q50 37 19 27Z" fill="'+color+'" stroke="#b93826" stroke-width="2"/><path d="M66 24Q53 21 57 15Q65 14 66 24" fill="#60bb58"/><path d="M62 22H80M71 13V31M65 16L77 28M77 16L65 28" stroke="#fffbe9" stroke-width="6"/><circle cx="71" cy="22" r="4.2" fill="#ffb52a"/>'
  }
}

export function avatarIcon(value = getAvatar()) {
  const p = normalizeAvatar(value)
  const skin = skins[p.skin], hair = hairs[p.hair], color = outfits[p.outfit].color
  const {shirt, hat} = outfitPortrait(p.outfit, color)
  const mirror = body => body+'<g transform="translate(100 0) scale(-1 1)">'+body+'</g>'
  const girl = p.gender === 'girl'
  const fringe = girl ? 'M17 36Q21 16 54 21Q85 20 83 43L80 56Q75 53 75 44Q67 47 56 36L58 42Q51 42 47 36Q38 44 26 43Q25 54 19 57Z'
    : 'M16 45Q16 16 50 18Q85 19 84 42L88 49L82 48L84 55L76 51L73 43L60 39L65 46Q53 45 42 39Q38 45 25 46L27 42L24 51L16 55L18 48L12 49Z'
  const blush = p.skin === 2 ? '#df775b' : '#ff8c74'
  return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 100 100" class="icon i-player" stroke-linejoin="round" stroke-linecap="round">'+
    (girl ? mirror('<path d="M26 55Q9 48 5 65Q4 72 8 76Q7 85 18 91Q16 86 20 84Q30 78 25 70Q31 62 26 55Z" fill="'+hair+'" stroke="#542925" stroke-width="2.6"/><path d="M10 66Q10 62 14 60M12 77Q12 80 15 81" stroke="#fff" opacity=".26" stroke-width="2.5" fill="none"/><ellipse cx="15" cy="59" rx="8" ry="5" fill="'+color+'" stroke="#763a28" stroke-width="2" transform="rotate(35 15 59)"/>') : '')+
    '<path d="M25 90Q28 75 50 75Q72 75 75 90Q75 97 50 97Q25 97 25 90Z" fill="'+color+'" stroke="#773a28" stroke-width="2.6"/>'+shirt+
    '<ellipse cx="50" cy="46" rx="36" ry="33" fill="'+hair+'" stroke="#5b2b22" stroke-width="3"/>'+
    mirror('<ellipse cx="19" cy="57" rx="7.5" ry="8" fill="'+skin+'" stroke="#843b29" stroke-width="2.6"/><ellipse cx="18" cy="57" rx="3" ry="4" fill="'+blush+'"/>')+
    '<path d="M18 52C18 29 33 22 50 22S82 29 82 52C82 72 68 81 50 81S18 72 18 52Z" fill="'+skin+'" stroke="#713020" stroke-width="2.9"/>'+
    mirror('<ellipse cx="26" cy="65" rx="6" ry="3.8" fill="'+blush+'"/><circle cx="24" cy="64" r="1.2" fill="#ffdbbd"/><path d="M30 48Q33 45 39 47" stroke="'+hair+'" fill="none" stroke-width="2.2"/>'+portraitEye(p.eyes))+
    '<ellipse cx="50" cy="64" rx="2.5" ry="1.8" fill="'+blush+'"/><path d="M43 69Q50 78 57 69" stroke="#802d2b" stroke-width="2.8" fill="none"/>'+
    '<path d="'+fringe+'" fill="'+hair+'" stroke="#572622" stroke-width="2.3"/><g transform="rotate(-4 50 29)">'+hat+'</g></svg>'
}

