import { asset } from '../config'

// Built-in games. `c` = "color1,color2" theme gradient, `f` = cover focus point.
// Cover images live in public/assets/games/. Delete the folder and the app falls back
// to a coloured gradient with the game initials.
export const BUILTIN = [
  { id: 'b_uncharted', n: 'Uncharted', t: 'The Lost Legacy', c: '#3f8a6e,#0f2a22', m: 'Squad of 4 · Prize ₹50,000 · 128 teams', src: asset('assets/games/uncharted.jpg') },
  { id: 'b_spiderman', n: 'Spider-Man', t: 'Remastered', c: '#e0242a,#5a0a0f', m: 'Solo · Prize ₹30,000 · 96 players', src: asset('assets/games/spiderman.jpg') },
  { id: 'b_reddead2', n: 'Red Dead 2', t: 'Redemption II', c: '#e8832a,#5a1010', m: 'Solo · Prize ₹75,000 · 64 players', src: asset('assets/games/reddead2.jpg') },
  { id: 'b_wolverine', f: '50% 12%', n: 'Wolverine', t: 'Marvel Insomniac', c: '#f4d21f,#6a4a05', m: 'Solo · Prize ₹40,000 · 48 players', src: asset('assets/games/wolverine.jpg') },
  { id: 'b_codmw2', f: '50% 8%', n: 'COD MW II', t: 'Call of Duty · Shooter', c: '#4ccf2a,#0b1a08', m: '5 vs 5 · Prize ₹60,000 · 48 teams', src: asset('assets/games/codmw2.jpg') },
  { id: 'b_battlefield5', n: 'Battlefield V', t: 'War Shooter', c: '#3d8bff,#4a1a2a', m: 'Squad of 4 · Prize ₹45,000 · 64 teams', src: asset('assets/games/battlefield5.jpg') },
  { id: 'b_pubg', f: '50% 45%', n: 'PUBG Mobile', t: 'Battle Royale', c: '#e8a33a,#2a1a0a', m: 'Squad of 4 · Prize ₹60,000 · 100 teams', src: asset('assets/games/pubg.jpg') },
  { id: 'b_freefire', f: '50% 35%', n: 'Free Fire', t: 'Battle Royale', c: '#ff9a1f,#103a6b', m: 'Squad of 4 · Prize ₹30,000 · 96 teams', src: asset('assets/games/freefire.jpg') },
]

export const THEMES = [
  ['Neon Purple', '#743BFF', '#160B3A'],
  ['Inferno Red', '#ff4d4d', '#4a0a0a'],
  ['Toxic Green', '#3dff8a', '#06301a'],
  ['Ocean Blue', '#398BFF', '#0a1f4a'],
  ['Royal Gold', '#D8B45A', '#3a2a08'],
]

export const PTHEMES = [
  ['Neon Purple', '#743BFF', '#160B3A', '#9B6BFF'],
  ['Inferno Red', '#ff4d4d', '#4a0a0a', '#ff9a6b'],
  ['Toxic Green', '#3dff8a', '#06301a', '#b6ffd0'],
  ['Ocean Blue', '#398BFF', '#0a1f4a', '#8cc4ff'],
  ['Royal Gold', '#D8B45A', '#3a2a08', '#ffe9a3'],
]
export const PTHIRD = ['255,107,214', '255,190,107', '57,200,255', '155,107,255', '255,140,107']

export const themeIdx = (name, c) => {
  for (let i = 0; i < THEMES.length; i++) {
    if (THEMES[i][0] === name || (c && THEMES[i][1].toLowerCase() === String(c).split(',')[0].toLowerCase())) return i
  }
  return 0
}

export const TIERS = [['Rookie', 0], ['Bronze', 200], ['Silver', 500], ['Gold', 900], ['Platinum', 1400], ['Diamond', 2000], ['Legend', 2800]]
export const POOL = ['ShadowFox', 'NeoViper', 'Ravi_X', 'KiranOP', 'Meena_Pro', 'AshuGG', 'SaiStorm', 'PriyaX', 'ArjunZ', 'NehaBlaze', 'VikramPK', 'DivyaAce', 'RohitHQ', 'Anjali_01']
