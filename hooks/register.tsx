import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Winter white with touches of gold, pine green and ice blue.
const { theme, problems } = makeColors({
  label: 'Christmas',
  roles: { accent: '#2f6fa3', danger: '#c4382f', success: '#2f7d4f', warning: '#c27c12', pro: '#a8801f' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f3f6f9',
        'surface-1': '#f8fafc',
        'surface-2': '#fdfefe',
        'text-primary': '#18232e',
        'text-secondary': '#384754',
        'text-muted': '#52616e',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0d1826',
        'surface-1': '#13202f',
        'surface-2': '#182637',
        'surface-3': '#1d2c3e',
        'text-primary': '#eef3f8',
        'text-secondary': '#c6d1dc',
        'text-muted': '#9eacba',
      },
    },
  },
})

// ---- scene pieces, built once ----
let seed = 11
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

// Snowfall
let flakes = ''
let flakeCss = ''
for (let i = 0; i < 80; i++) {
  const x = Math.round(rand() * 1600)
  const y = Math.round(rand() * 1000)
  const r = (1 + rand() * 2.8).toFixed(1)
  const dur = (14 + rand() * 20).toFixed(1)
  const delay = (-rand() * 34).toFixed(1)
  const o = (0.55 + rand() * 0.45).toFixed(2)
  flakes += `<circle class="f f${i}" cx="${x}" cy="${y}" r="${r}" opacity="${o}"/>`
  flakeCss += `.f${i}{animation:fall${i % 4} ${dur}s linear ${delay}s infinite}`
}
for (let k = 0; k < 4; k++) {
  const sway = 12 + k * 9
  flakeCss += `@keyframes fall${k}{from{transform:translate(0,-1050px)}50%{transform:translate(${sway}px,-525px)}to{transform:translate(0,0)}}`
}

// Mountains with snow caps
type P = [number, number]
const ridge = (pts: P[], base: number, cls: string, capDepth: number) => {
  const first = pts[0]!
  let d = `M${first[0]} ${first[1]}`
  for (const [x, y] of pts.slice(1)) d += ` L${x} ${y}`
  d += ` V${base} H${first[0]} Z`
  let caps = ''
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i]!
    const [lx, ly] = pts[i - 1]!
    const [rx, ry] = pts[i + 1]!
    if (py > ly || py > ry) continue
    const y = py + capDepth
    const xl = px - ((px - lx) * capDepth) / (ly - py)
    const xr = px + ((rx - px) * capDepth) / (ry - py)
    const w = xr - xl
    caps += `<path class="cap" d="M${px} ${py} L${xr.toFixed(0)} ${y} L${(xr - w * 0.2).toFixed(0)} ${y - 8} L${(xr - w * 0.4).toFixed(0)} ${y + 10} L${(xl + w * 0.45).toFixed(0)} ${y - 6} L${(xl + w * 0.22).toFixed(0)} ${y + 8} L${xl.toFixed(0)} ${y} Z"/>`
  }
  return `<path class="${cls}" d="${d}"/>${caps}`
}
const BACK = ridge([[0, 600], [170, 440], [300, 520], [470, 320], [640, 530], [800, 390], [980, 560], [1150, 330], [1320, 500], [1460, 400], [1600, 510]], 1000, 'mb', 60)
const FRONT = ridge([[0, 760], [220, 560], [380, 680], [560, 480], [760, 700], [950, 540], [1120, 690], [1300, 520], [1600, 720]], 1000, 'mf', 55)

// Pines
const pine = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect class="trunk" x="-5" y="-6" width="10" height="16"/>` +
  '<path class="pine" d="M0 -120 L34 -70 L18 -70 L46 -32 L26 -32 L58 0 L-58 0 L-26 -32 L-46 -32 L-18 -70 L-34 -70 Z"/>' +
  '<path class="tip" d="M0 -120 L14 -100 L4 -104 L0 -98 L-4 -104 L-14 -100 Z"/></g>'
const PINES = pine(420, 830, 0.8) + pine(470, 845, 0.6) + pine(1060, 820, 0.75) + pine(1110, 838, 0.55) + pine(760, 810, 0.45) + pine(830, 815, 0.4)

// Gold stars
let stars = ''
const starAt: P[] = [[160, 120], [380, 70], [620, 150], [860, 60], [1040, 130], [1480, 90], [260, 260], [1540, 250], [720, 250]]
starAt.forEach(([x, y], i) => {
  stars += `<path class="star s${i % 3}" transform="translate(${x} ${y})" d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2 Z"/>`
})

// Santa, sleigh and reindeer, facing right, drawn around the origin
const reindeer = (x: number, lead: boolean) =>
  `<g transform="translate(${x} 0)">` +
  '<g class="legs"><path d="M-12 6 L-18 17 M-6 6 L-2 17 M8 6 L4 17 M14 6 L20 17"/></g>' +
  '<ellipse class="deer" cx="0" cy="0" rx="18" ry="8"/>' +
  '<path class="deer" d="M12 -4 L20 -16 L27 -14 L19 0 Z"/><ellipse class="deer" cx="27" cy="-16" rx="7" ry="4.5"/>' +
  '<path class="antler" d="M24 -20 L21 -30 M22 -26 L17 -31 M22 -26 L27 -33"/>' +
  (lead ? '<circle cx="34" cy="-16" r="2.6" fill="#e0364b"/>' : '') +
  '</g>'
const SLEIGH =
  '<g class="sleigh" transform="translate(1120 210)"><g class="bob">' +
  '<path class="rein" d="M-48 -6 Q30 -18 120 -12"/>' +
  reindeer(20, false) + reindeer(70, false) + reindeer(120, true) +
  '<circle cx="-118" cy="-22" r="13" fill="#8b5a3c"/>' +
  '<circle cx="-95" cy="-22" r="12" fill="#c4382f"/>' +
  '<circle cx="-88" cy="-37" r="6.5" fill="#f3d3b8"/>' +
  '<path d="M-94 -36 Q-88 -22 -81 -36 Q-85 -30 -88 -30 Q-91 -30 -94 -36 Z" fill="#ffffff"/>' +
  '<path d="M-95 -41 L-81 -41 L-93 -56 Z" fill="#c4382f"/><circle cx="-93" cy="-56" r="3" fill="#ffffff"/>' +
  '<path d="M-130 -12 L-50 -12 Q-40 -12 -42 -2 L-50 12 L-122 12 Q-134 4 -130 -12 Z" fill="#c4382f"/>' +
  '<path d="M-128 -4 L-48 -4" stroke="#d9b45a" stroke-width="2"/>' +
  '<path class="runner" d="M-136 20 L-44 20 Q-28 20 -30 6 M-110 12 L-110 20 M-66 12 L-66 20"/>' +
  '</g></g>'

// Snowman, pinned bottom left
const SNOWMAN =
  '<svg viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMinYMax meet">' +
  '<ellipse class="shadow" cx="190" cy="945" rx="90" ry="12"/>' +
  '<path class="arm" d="M142 790 L92 752 M110 765 L96 748 M238 790 L288 754 M270 767 L286 750"/>' +
  '<circle class="snow" cx="190" cy="885" r="62"/><circle class="snow" cx="190" cy="792" r="46"/><circle class="snow" cx="190" cy="720" r="33"/>' +
  '<circle cx="190" cy="778" r="4.5" fill="#c9a24a"/><circle cx="190" cy="798" r="4.5" fill="#c9a24a"/><circle cx="190" cy="818" r="4.5" fill="#c9a24a"/>' +
  '<path d="M157 748 Q190 762 223 748 L223 761 Q190 775 157 761 Z" fill="#2f7d4f"/><path d="M205 758 L216 806 L200 806 L195 762 Z" fill="#2f7d4f"/>' +
  '<path d="M200 806 L216 806 M202 800 L214 800" stroke="#c9a24a" stroke-width="2"/>' +
  '<circle cx="179" cy="712" r="3.8" fill="#18232e"/><circle cx="201" cy="712" r="3.8" fill="#18232e"/>' +
  '<path d="M190 721 L224 727 L190 730 Z" fill="#e8892b"/>' +
  '<path d="M176 735 Q190 744 204 735" stroke="#18232e" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-dasharray="0.1 6"/>' +
  '<rect x="158" y="684" width="64" height="8" rx="2" fill="#18232e"/><rect x="170" y="644" width="40" height="42" rx="2" fill="#18232e"/><rect x="170" y="674" width="40" height="7" fill="#c9a24a"/>' +
  '</svg>'

// Cabin with a warm window, pinned bottom right
const CABIN =
  '<svg viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMaxYMax meet">' +
  '<ellipse class="shadow" cx="1400" cy="925" rx="120" ry="12"/>' +
  '<rect x="1440" y="770" width="18" height="50" fill="#6b4a32"/><path class="cap2" d="M1437 770 H1461 V764 H1437 Z"/>' +
  '<rect x="1330" y="828" width="140" height="92" fill="#8a5a3b"/>' +
  '<path d="M1330 850 H1470 M1330 872 H1470 M1330 894 H1470" stroke="#6b4329" stroke-width="2"/>' +
  '<circle class="glow" cx="1385" cy="868" r="34"/>' +
  '<rect x="1370" y="852" width="32" height="30" fill="#f2c14e"/><path d="M1386 852 V882 M1370 867 H1402" stroke="#8a5a3b" stroke-width="3"/>' +
  '<rect x="1420" y="866" width="28" height="54" fill="#5e3b25"/><circle cx="1442" cy="894" r="2.2" fill="#d9b45a"/>' +
  '<path class="roof" d="M1312 836 L1400 772 L1488 836 L1478 842 Q1400 800 1322 842 Z"/>' +
  '<path d="M1336 842 Q1350 848 1360 842 Q1372 850 1384 842" stroke="#c9a24a" stroke-width="1.5" fill="none"/>' +
  pine(1530, 925, 0.9) + pine(1260, 925, 0.55) +
  '</svg>'

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>
.sky{fill:url(#day)}
.moonglow{fill:#f6dc8c;opacity:.35}
.moon{fill:#f4d47c}
.star{fill:#d9b45a;opacity:.55}
.s0{animation:tw 5s ease-in-out infinite}
.s1{animation:tw 7s ease-in-out -2s infinite}
.s2{animation:tw 9s ease-in-out -5s infinite}
@keyframes tw{0%,100%{opacity:.55}50%{opacity:.2}}
.mb{fill:#a9c1d9}
.mf{fill:#7d9ec0}
.cap{fill:#ffffff}
.cap2{fill:#ffffff}
.hill1{fill:#eef3f8}
.hill2{fill:#ffffff}
.pine{fill:#2f7050}
.tip{fill:#ffffff;opacity:.9}
.trunk{fill:#6b4a32}
.snow{fill:#ffffff;stroke:#c3d4e5;stroke-width:2}
.shadow{fill:#9fb6cf;opacity:.35}
.arm{stroke:#6b4a32;stroke-width:4;stroke-linecap:round;fill:none}
.roof{fill:#ffffff;stroke:#c3d4e5;stroke-width:2}
.glow{fill:#f6d27a;opacity:.25}
.f{fill:#ffffff}
.deer{fill:#8b5a3c}
.legs{stroke:#8b5a3c;stroke-width:2.6;stroke-linecap:round;fill:none}
.antler{stroke:#6b4a2e;stroke-width:2;stroke-linecap:round;fill:none}
.rein{stroke:#c9a24a;stroke-width:1.3;fill:none}
.runner{stroke:#c9a24a;stroke-width:3;fill:none;stroke-linecap:round}
.sleigh{animation:fly 80s linear infinite}
.bob{animation:bob 4s ease-in-out infinite}
@keyframes fly{from{transform:translate(-300px,260px)}to{transform:translate(1950px,120px)}}
@keyframes bob{0%,100%{transform:translate(0,0)}50%{transform:translate(0,-8px)}}
.f{filter:none}
@media (prefers-color-scheme: dark){
.sky{fill:url(#night)}
.moonglow{opacity:.18}
.star{fill:#f2d27a;opacity:.8}
@keyframes tw{0%,100%{opacity:.85}50%{opacity:.35}}
.mb{fill:#2a4566}
.mf{fill:#1f3653}
.cap{fill:#dce6f1}
.hill1{fill:#b9c8d8}
.hill2{fill:#d3dee9}
.pine{fill:#1e4d38}
.snow{fill:#e6edf5;stroke:#9fb3c8}
.roof{fill:#dce6f1;stroke:#9fb3c8}
.shadow{fill:#0d1826;opacity:.4}
.glow{opacity:.45}
}
${flakeCss}
</style>
<defs>
<linearGradient id="day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0f0"/><stop offset=".6" stop-color="#eaf1f8"/><stop offset="1" stop-color="#f7f9fc"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081322"/><stop offset=".6" stop-color="#14294a"/><stop offset="1" stop-color="#22406a"/></linearGradient>
</defs>
<rect class="sky" width="1600" height="1000"/>
${stars}
<circle class="moonglow" cx="1250" cy="190" r="100"/>
<circle class="moon" cx="1250" cy="190" r="52"/>
${BACK}
${SLEIGH}
${FRONT}
<path class="hill1" d="M0 830 Q300 770 600 820 T1200 810 T1600 790 V1000 H0 Z"/>
${PINES}
<path class="hill2" d="M0 905 Q400 865 800 900 T1600 885 V1000 H0 Z"/>
${SNOWMAN}
${CABIN}
<g>${flakes}</g>
</svg>`

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'winter-village', glass: { blur: 16, opacity: 0.7 } },
}

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    Heading: { color: '#8f6b14' },
    UserMessage: { backgroundColor: 'surface-2', borderColor: '#c9a24a', borderWidth: 1, radius: 16, paddingX: 14, paddingY: 10 },
    ToolUse: { backgroundColor: 'surface-1', radius: 8, paddingX: 8 },
  },
}

const countdown = () => {
  const now = new Date()
  const xmas = new Date(now.getFullYear(), 11, 25)
  const days = Math.ceil((xmas.getTime() - now.getTime()) / 86400000)
  if (now.getMonth() === 11 && now.getDate() === 25) return '🎄 Merry Christmas!'
  if (days > 0 && days <= 40) return `🎅 ${days} day${days === 1 ? '' : 's'} to Christmas`
  return '❄️ Happy holidays'
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) $.ui.toast(unpainted)
    let set
    try {
      set = await $.theme.set(LOOK)
    } catch (error) {
      $.ui.log(String(error))
      set = await $.theme.set(BASE)
    }
    $.ui.status(set.isDrawn ? countdown() : `${countdown()} · ${set.reason}`)
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="Snowy blue mountains under a golden moon, Santa's sleigh flying past, a snowman, a cabin with a warm window and falling snow" />
  })
}
