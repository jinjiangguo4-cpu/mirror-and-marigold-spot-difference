// scene-data.js — the four scenes and every planted difference.
// Coordinates live in the shared 800x600 viewBox. `r` is the fair click
// radius around the changed detail; `label` is revealed in the message
// bar once the difference is found, so a find also teaches the eye.

window.MMScenes = [
  {
    id: 'harbor',
    kicker: 'Scene 1 · Gentle',
    name: 'Dawn Harbor',
    blurb: 'Fishing boats, a lighthouse, and one smug cat.',
    time: 150,
    hints: 3,
    diffs: [
      { id: 'sail-stripe', x: 448, y: 362, r: 46, label: 'the big sail changed its stripe from teal to rose' },
      { id: 'lighthouse-lamp', x: 112, y: 178, r: 42, label: 'the lighthouse lamp went dark' },
      { id: 'harbor-gull', x: 302, y: 104, r: 38, label: 'one gull slipped away from the flock' },
      { id: 'harbor-window', x: 337, y: 337, r: 34, label: 'a cottage window lit up' },
      { id: 'buoy', x: 252, y: 486, r: 38, label: 'the buoy swapped its red coat for green' },
      { id: 'dock-cat', x: 698, y: 540, r: 44, label: 'the dock cat vanished' },
      { id: 'mast-flag', x: 424, y: 282, r: 36, label: 'the mast flag changed colour' },
    ],
  },
  {
    id: 'market',
    kicker: 'Scene 2 · Busy',
    name: 'Lantern Night Market',
    blurb: 'Steam, fruit stalls and a hundred small lights.',
    time: 170,
    hints: 3,
    diffs: [
      { id: 'moon-shadow', x: 692, y: 92, r: 44, label: 'the moon lost its crescent shadow' },
      { id: 'string-lantern', x: 252, y: 178, r: 38, label: 'one string lantern turned teal' },
      { id: 'awning', x: 402, y: 352, r: 50, label: 'the middle awning changed its stripes' },
      { id: 'hanging-sign', x: 148, y: 302, r: 40, label: 'the hanging sign swapped its star for a moon' },
      { id: 'fruit-pile', x: 172, y: 472, r: 46, label: 'the oranges became green apples' },
      { id: 'shopper-hat', x: 612, y: 492, r: 42, label: 'a shopper lost her hat' },
      { id: 'extra-lantern', x: 562, y: 208, r: 36, label: 'an extra lantern joined the string' },
      { id: 'chimney-smoke', x: 472, y: 206, r: 40, label: 'the chimney smoke stopped curling' },
    ],
  },
  {
    id: 'observatory',
    kicker: 'Scene 3 · Keen eye',
    name: 'Alpine Observatory',
    blurb: 'Aurora, deep snow and a dome that watches stars.',
    time: 190,
    hints: 3,
    diffs: [
      { id: 'shooting-star', x: 252, y: 92, r: 44, label: 'a shooting star streaked in' },
      { id: 'dome-slit', x: 596, y: 308, r: 48, label: 'the observatory dome slit closed' },
      { id: 'cabin-window', x: 172, y: 446, r: 36, label: 'the cabin window went dark' },
      { id: 'snowman-scarf', x: 332, y: 502, r: 40, label: 'the snowman changed its scarf' },
      { id: 'little-pine', x: 92, y: 472, r: 42, label: 'a little pine grew by the path' },
      { id: 'skier-coat', x: 472, y: 518, r: 42, label: 'the skier changed coats' },
      { id: 'bright-star', x: 118, y: 92, r: 38, label: 'the brightest star faded out' },
      { id: 'cabin-smoke', x: 238, y: 372, r: 40, label: 'the cabin chimney stopped smoking' },
      { id: 'dome-flag', x: 656, y: 214, r: 36, label: 'the dome flag changed colour' },
    ],
  },
  {
    id: 'glasshouse',
    kicker: 'Scene 4 · Master',
    name: 'The Glasshouse',
    blurb: 'Ferns, a fountain and a peacock with opinions.',
    time: 210,
    hints: 3,
    diffs: [
      { id: 'butterfly', x: 318, y: 198, r: 40, label: 'the butterfly changed its wings' },
      { id: 'flower-bed', x: 208, y: 448, r: 48, label: 'the pink flower bed turned yellow' },
      { id: 'fountain-arc', x: 402, y: 398, r: 46, label: 'one fountain arc dried up' },
      { id: 'hanging-basket', x: 622, y: 182, r: 42, label: 'a hanging basket disappeared' },
      { id: 'watering-can', x: 562, y: 522, r: 40, label: 'the watering can changed colour' },
      { id: 'bench-book', x: 252, y: 520, r: 40, label: 'the book on the bench changed its cover' },
      { id: 'peacock-eye', x: 662, y: 448, r: 50, label: 'the peacock lost a tail eye' },
      { id: 'glass-pane', x: 402, y: 112, r: 48, label: 'one glass pane caught a teal tint' },
      { id: 'pot-stripe', x: 92, y: 522, r: 40, label: 'the big plant pot lost its stripe' },
      { id: 'sign-arrow', x: 522, y: 302, r: 40, label: 'the fern sign arrow flipped direction' },
    ],
  },
];

window.MMTotalDiffs = window.MMScenes.reduce((sum, scene) => sum + scene.diffs.length, 0);
