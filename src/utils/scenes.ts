import { createCanvas } from './canvas';

export type SceneCategory = 'Test patterns' | 'Traffic' | 'Charts' | 'Maps' | 'Interfaces' | 'Everyday objects' | 'Nature' | 'Wildlife';

export interface SceneDef {
  id: string;
  category: SceneCategory;
  title: string;
  description: string;
  lookFor: string;
}

export const SCENE_WIDTH = 960;
export const SCENE_HEIGHT = 600;

export const SCENES: readonly SceneDef[] = [
  {
    id: 'hues',
    category: 'Test patterns',
    title: 'Hue swatches and confusion pairs',
    description: 'Eight hues, a gray ramp, and four pairs of colors that are often mixed up.',
    lookFor: 'Watch which neighboring swatches drift together, and which pairs in the bottom row become hard to separate.',
  },
  {
    id: 'status',
    category: 'Interfaces',
    title: 'Status indicators',
    description: 'The same three statuses shown with color only, and again with labels and shapes.',
    lookFor: 'The color-only dots can lose their meaning. The labeled versions keep it. This is why color should not be the only cue.',
  },
  {
    id: 'text',
    category: 'Interfaces',
    title: 'Text on colored backgrounds',
    description: 'Eight text and background combinations, some with similar lightness.',
    lookFor: 'Pairs with similar lightness (like the gray-on-gray tile) are hard to read for everyone. Compare how the others change.',
  },
  {
    id: 'shapes',
    category: 'Charts',
    title: 'Shapes and a color-coded chart',
    description: 'Colored geometric shapes on a neutral background, and a bar chart with a color-only legend.',
    lookFor: 'Shapes keep their outlines. Try matching each bar to its legend swatch under different modes.',
  },
  {
    id: 'traffic',
    category: 'Traffic',
    title: 'Traffic signals and road signs',
    description: 'Traffic signals showing different lights, with road signs.',
    lookFor: 'Red and amber lights can look alike. The position of the lit lamp (top, middle, bottom) is the cue that still works.',
  },
  {
    id: 'chart',
    category: 'Charts',
    title: 'Line chart and pie chart',
    description: 'Four colored series with a legend, and a pie chart whose neighboring slices differ mostly by hue.',
    lookFor: 'Try to follow each line from the legend. Direct labels and different line styles would fix what color alone cannot.',
  },
  {
    id: 'map',
    category: 'Maps',
    title: 'Transit map',
    description: 'Five colored lines meeting at shared stations, with a color-keyed legend.',
    lookFor: 'Lines with similar lightness can merge. Line names printed on the map keep it readable.',
  },
  {
    id: 'ui',
    category: 'Interfaces',
    title: 'Form with success and error states',
    description: 'A small form with a green success message, a red error message and primary and danger buttons.',
    lookFor: 'Success and error colors can look alike. The icons and words in the messages carry the meaning.',
  },
  {
    id: 'everyday',
    category: 'Everyday objects',
    title: 'Fruit and vegetables',
    description: 'Ripe and unripe fruit and vegetables in different colours.',
    lookFor: 'Ripeness cues such as red versus green can be hard to judge. Notice which fruits stay easy to tell apart.',
  },
  {
    id: 'flowers',
    category: 'Nature',
    title: 'Flower meadow',
    description: 'A meadow of coloured flowers among green stems.',
    lookFor: 'Red flowers can sink into the green. Yellow and blue-violet flowers usually stay clear.',
  },
  {
    id: 'landscape',
    category: 'Nature',
    title: 'Lake and forest landscape',
    description: 'Hills, a lake and trees under a wide sky.',
    lookFor: 'Reds, oranges and greens in foliage can merge. Watch how the sky and water change.',
  },
  {
    id: 'savanna',
    category: 'Wildlife',
    title: 'Savanna landscape',
    description: 'Acacia trees and grassland under a warm sky.',
    lookFor: 'Orange sky and yellow-green grass can merge. Shapes stay readable because they depend on lightness.',
  },
  {
    id: 'parrot',
    category: 'Wildlife',
    title: 'Macaw on a branch',
    description: 'A red, blue and green macaw against soft foliage.',
    lookFor: 'Red feathers against green leaves are a classic trouble spot for red-green colour blindness.',
  },
  {
    id: 'sunset',
    category: 'Nature',
    title: 'Sunset wetland',
    description: 'A stream through a meadow under a pink and orange sky.',
    lookFor: 'Pink clouds and green grass can look alike. Watch how the sky and its reflection change.',
  },
];


type Ctx = CanvasRenderingContext2D;

function rect(ctx: Ctx, x: number, y: number, w: number, h: number, fill: string, radius = 10) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

function text(ctx: Ctx, value: string, x: number, y: number, size: number, fill: string, align: CanvasTextAlign = 'left', weight = 600) {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
}

function polygon(ctx: Ctx, points: Array<[number, number]>, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

function star(cx: number, cy: number, outer: number, inner: number): Array<[number, number]> {
  return Array.from({ length: 10 }, (_, i) => {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outer : inner;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r] as [number, number];
  });
}

function drawHues(ctx: Ctx) {
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  const hues = ['#E53935', '#FB8C00', '#FDD835', '#43A047', '#00ACC1', '#1E88E5', '#8E24AA', '#EC407A'];
  const names = ['Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Purple', 'Pink'];
  hues.forEach((hex, i) => {
    rect(ctx, 30 + i * 115, 30, 100, 150, hex);
    text(ctx, names[i], 80 + i * 115, 205, 18, '#101010', 'center');
  });
  for (let i = 0; i < 8; i++) {
    const v = Math.round((i / 7) * 255);
    rect(ctx, 30 + i * 115, 235, 100, 70, `rgb(${v},${v},${v})`);
  }
  const pairs: Array<[string, string, string]> = [
    ['#C62828', '#2E7D32', 'Red / green'],
    ['#EF6C00', '#9E9D24', 'Orange / olive'],
    ['#1565C0', '#6A1B9A', 'Blue / purple'],
    ['#F48FB1', '#9E9E9E', 'Pink / gray'],
  ];
  pairs.forEach(([a, b, label], i) => {
    const x = 30 + i * 230;
    rect(ctx, x, 345, 105, 150, a);
    rect(ctx, x + 110, 345, 105, 150, b);
    text(ctx, label, x + 108, 530, 18, '#101010', 'center');
  });
}

function drawStatus(ctx: Ctx) {
  ctx.fillStyle = '#f2f4f8';
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  text(ctx, 'Color only', 40, 60, 28, '#101828');
  text(ctx, 'Color + label + shape', 520, 60, 28, '#101828');
  const dots = ['#D32F2F', '#F9A825', '#388E3C'];
  dots.forEach((hex, i) => {
    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.arc(120 + i * 140, 250, 55, 0, Math.PI * 2);
    ctx.fill();
  });
  text(ctx, 'Which one means "OK"?', 40, 400, 22, '#475467', 'left', 500);
  const pills: Array<[string, string, string]> = [
    ['#388E3C', 'Passed', 'ok'],
    ['#F9A825', 'Warning', 'warn'],
    ['#D32F2F', 'Failed', 'fail'],
  ];
  pills.forEach(([hex, label, kind], i) => {
    const y = 130 + i * 110;
    rect(ctx, 520, y, 360, 80, hex, 40);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (kind === 'ok') {
      ctx.moveTo(556, y + 42);
      ctx.lineTo(574, y + 58);
      ctx.lineTo(604, y + 24);
    } else if (kind === 'warn') {
      ctx.moveTo(580, y + 22);
      ctx.lineTo(580, y + 44);
      ctx.moveTo(580, y + 58);
      ctx.lineTo(580, y + 59);
    } else {
      ctx.moveTo(560, y + 26);
      ctx.lineTo(600, y + 56);
      ctx.moveTo(600, y + 26);
      ctx.lineTo(560, y + 56);
    }
    ctx.stroke();
    text(ctx, label, 640, y + 52, 30, hex === '#F9A825' ? '#1b1b1b' : '#ffffff');
  });
}

function drawText(ctx: Ctx) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  const combos: Array<[string, string, string]> = [
    ['#C62828', '#2E7D32', 'Red on green'],
    ['#2E7D32', '#C62828', 'Green on red'],
    ['#1565C0', '#6A1B9A', 'Blue on purple'],
    ['#EF6C00', '#2E7D32', 'Orange on green'],
    ['#FDD835', '#FFFFFF', 'Yellow on white'],
    ['#9E9E9E', '#B0B0B0', 'Gray on gray'],
    ['#FFFFFF', '#1565C0', 'White on blue'],
    ['#101828', '#FDD835', 'Dark on yellow'],
  ];
  combos.forEach(([fg, bg, label], i) => {
    const x = 30 + (i % 2) * 460;
    const y = 30 + Math.floor(i / 2) * 140;
    rect(ctx, x, y, 440, 120, bg);
    ctx.strokeStyle = '#d0d5dd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, 440, 120, 10);
    ctx.stroke();
    text(ctx, label, x + 24, y + 70, 36, fg);
  });
}

function drawShapes(ctx: Ctx) {
  ctx.fillStyle = '#d9dce3';
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  ctx.fillStyle = '#E53935';
  ctx.beginPath();
  ctx.arc(110, 130, 65, 0, Math.PI * 2);
  ctx.fill();
  rect(ctx, 210, 70, 120, 120, '#43A047');
  polygon(ctx, [[430, 70], [500, 190], [360, 190]], '#1E88E5');
  polygon(ctx, star(110, 330, 70, 30), '#FDD835');
  polygon(ctx, [[270, 270], [330, 270], [360, 330], [330, 390], [270, 390], [240, 330]], '#FB8C00');
  polygon(ctx, [[430, 260], [490, 330], [430, 400], [370, 330]], '#8E24AA');

  rect(ctx, 540, 40, 390, 360, '#ffffff');
  const bars: Array<[string, number]> = [['#E53935', 220], ['#43A047', 150], ['#1E88E5', 270], ['#FDD835', 100]];
  bars.forEach(([hex, h], i) => {
    rect(ctx, 575 + i * 85, 370 - h, 60, h, hex, 4);
  });
  ctx.fillStyle = '#475467';
  ctx.fillRect(560, 372, 350, 3);
  const names = ['Red', 'Green', 'Blue', 'Yellow'];
  bars.forEach(([hex], i) => {
    rect(ctx, 560 + i * 90, 430, 22, 22, hex, 4);
    text(ctx, names[i], 588 + i * 90, 448, 16, '#101828', 'left', 500);
  });
  text(ctx, 'Legend uses color only', 560, 495, 16, '#475467', 'left', 500);
}


function circle(ctx: Ctx, x: number, y: number, r: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string, rotation = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

function line(ctx: Ctx, points: Array<[number, number]>, stroke: string, width: number, dash: number[] = []) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.setLineDash(dash);
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawTraffic(ctx: Ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#9ec9e8');
  sky.addColorStop(1, '#e6f1f8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  ctx.fillStyle = '#4a4f57';
  ctx.fillRect(0, 440, SCENE_WIDTH, 160);
  for (let x = 20; x < SCENE_WIDTH; x += 110) rect(ctx, x, 515, 60, 10, '#f5f5f5', 3);
  const states = ['red', 'amber', 'green'] as const;
  const colors = { red: '#E53935', amber: '#FFB300', green: '#43A047' };
  states.forEach((on, index) => {
    const cx = 170 + index * 250;
    rect(ctx, cx - 6, 250, 12, 190, '#2b2f36', 4);
    rect(ctx, cx - 44, 40, 88, 222, '#1c1f24', 16);
    states.forEach((lamp, lampIndex) => {
      const lit = lamp === on;
      circle(ctx, cx, 90 + lampIndex * 66, 26, lit ? colors[lamp] : '#3a3f47');
      if (lit) {
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, 90 + lampIndex * 66, 33, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    text(ctx, on === 'red' ? 'Stop' : on === 'amber' ? 'Slow' : 'Go', cx, 300 + 0, 22, '#101828', 'center');
  });
  rect(ctx, 790, 70, 130, 130, '#c62828', 14);
  rect(ctx, 802, 82, 106, 106, '#ffffff', 8);
  text(ctx, 'STOP', 855, 148, 30, '#c62828', 'center', 800);
  polygon(ctx, [[855, 225], [915, 330], [795, 330]], '#FFB300');
  polygon(ctx, [[855, 245], [900, 320], [810, 320]], '#1c1f24');
  text(ctx, '!', 855, 305, 40, '#FFB300', 'center', 800);
}

function drawChart(ctx: Ctx) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  text(ctx, 'Monthly signups', 40, 52, 26, '#101828');
  const left = 70;
  const top = 90;
  const width = 500;
  const height = 360;
  ctx.strokeStyle = '#d0d5dd';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const y = top + (height / 5) * i;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(left + width, y);
    ctx.stroke();
  }
  const series: Array<[string, number[]]> = [
    ['#E53935', [60, 90, 150, 140, 210, 260]],
    ['#43A047', [80, 130, 120, 190, 200, 240]],
    ['#1E88E5', [40, 70, 110, 150, 170, 190]],
    ['#FB8C00', [100, 100, 130, 110, 160, 150]],
  ];
  series.forEach(([hex, values]) => {
    line(ctx, values.map((v, i) => [left + (width / 5) * i, top + height - (v / 280) * height] as [number, number]), hex, 5);
    values.forEach((v, i) => circle(ctx, left + (width / 5) * i, top + height - (v / 280) * height, 6, hex));
  });
  const names = ['Alpha', 'Beta', 'Gamma', 'Delta'];
  series.forEach(([hex], i) => {
    rect(ctx, 70 + i * 125, 490, 18, 18, hex, 3);
    text(ctx, names[i], 94 + i * 125, 505, 16, '#101828', 'left', 500);
  });
  text(ctx, 'Legend uses color only', 70, 545, 15, '#475467', 'left', 500);
  const slices: Array<[string, number]> = [['#E53935', 0.22], ['#FB8C00', 0.18], ['#43A047', 0.2], ['#8BC34A', 0.15], ['#1E88E5', 0.14], ['#8E24AA', 0.11]];
  let angle = -Math.PI / 2;
  slices.forEach(([hex, share]) => {
    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.moveTo(765, 270);
    ctx.arc(765, 270, 150, angle, angle + share * Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    angle += share * Math.PI * 2;
  });
  text(ctx, 'Share by region', 765, 90, 20, '#101828', 'center');
}

function drawMap(ctx: Ctx) {
  ctx.fillStyle = '#f1efe9';
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  rect(ctx, 640, 380, 270, 170, '#cfe3f1', 30);
  const lines: Array<[string, Array<[number, number]>]> = [
    ['#E53935', [[60, 120], [260, 120], [420, 260], [420, 440]]],
    ['#43A047', [[60, 320], [260, 320], [420, 260], [620, 260], [800, 140]]],
    ['#1E88E5', [[120, 500], [260, 400], [420, 440], [620, 440]]],
    ['#FB8C00', [[260, 60], [260, 320], [260, 400]]],
    ['#8E24AA', [[420, 60], [420, 260], [620, 260], [620, 440], [860, 440]]],
  ];
  lines.forEach(([hex, points]) => line(ctx, points, hex, 12));
  const stations: Array<[number, number]> = [[260, 120], [420, 260], [260, 320], [620, 260], [260, 400], [420, 440], [620, 440]];
  stations.forEach(([x, y]) => {
    circle(ctx, x, y, 17, '#ffffff');
    circle(ctx, x, y, 11, '#1c1f24');
  });
  rect(ctx, 30, 540, 560, 44, '#ffffff', 10);
  const names = ['Red', 'Green', 'Blue', 'Orange', 'Purple'];
  lines.forEach(([hex], i) => {
    rect(ctx, 46 + i * 110, 554, 22, 16, hex, 3);
    text(ctx, names[i], 74 + i * 110, 568, 14, '#101828', 'left', 500);
  });
  text(ctx, 'Lines are identified by color', 40, 36, 20, '#475467', 'left', 500);
}

function drawUi(ctx: Ctx) {
  ctx.fillStyle = '#eef1f6';
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  rect(ctx, 80, 50, 800, 500, '#ffffff', 18);
  text(ctx, 'Create account', 120, 110, 32, '#101828');
  rect(ctx, 120, 140, 720, 52, '#ffffff', 8);
  rect(ctx, 120, 140, 720, 52, '#d0d5dd', 8);
  rect(ctx, 122, 142, 716, 48, '#ffffff', 7);
  text(ctx, 'name@example.com', 140, 174, 20, '#667085', 'left', 500);
  rect(ctx, 120, 212, 720, 56, '#e8f5e9', 10);
  circle(ctx, 152, 240, 14, '#2E7D32');
  line(ctx, [[145, 240], [150, 246], [160, 233]], '#ffffff', 3);
  text(ctx, 'Email address is available', 180, 248, 20, '#1b5e20', 'left', 600);
  rect(ctx, 120, 284, 720, 56, '#fdecea', 10);
  circle(ctx, 152, 312, 14, '#C62828');
  line(ctx, [[146, 306], [158, 318]], '#ffffff', 3);
  line(ctx, [[158, 306], [146, 318]], '#ffffff', 3);
  text(ctx, 'Password is too short', 180, 320, 20, '#8e1b1b', 'left', 600);
  rect(ctx, 120, 380, 220, 60, '#2E7D32', 12);
  text(ctx, 'Continue', 230, 418, 22, '#ffffff', 'center');
  rect(ctx, 360, 380, 220, 60, '#C62828', 12);
  text(ctx, 'Delete', 470, 418, 22, '#ffffff', 'center');
  rect(ctx, 600, 380, 240, 60, '#ffffff', 12);
  rect(ctx, 602, 382, 236, 56, '#ffffff', 11);
  ctx.strokeStyle = '#1565C0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(602, 382, 236, 56, 11);
  ctx.stroke();
  text(ctx, 'Cancel', 720, 418, 22, '#1565C0', 'center');
  ['#43A047', '#F9A825', '#E53935'].forEach((hex, i) => {
    rect(ctx, 120 + i * 120, 470, 100, 34, hex, 17);
  });
  text(ctx, 'Tags with no text', 480, 494, 16, '#667085', 'left', 500);
}

function drawEveryday(ctx: Ctx) {
  ctx.fillStyle = '#f4efe6';
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  rect(ctx, 0, 420, SCENE_WIDTH, 180, '#d9c7a7', 0);
  const fruit = (x: number, y: number, r: number, body: string, leaf: string, label: string) => {
    circle(ctx, x, y, r, body);
    ellipse(ctx, x + 4, y - r + 4, 14, 7, leaf, -0.5);
    line(ctx, [[x, y - r + 6], [x - 2, y - r - 10]], '#5d4037', 4);
    text(ctx, label, x, y + r + 34, 20, '#3e2f1f', 'center', 600);
  };
  fruit(120, 250, 70, '#D32F2F', '#2E7D32', 'Red apple');
  fruit(290, 250, 70, '#7CB342', '#2E7D32', 'Green apple');
  fruit(460, 250, 70, '#FB8C00', '#2E7D32', 'Orange');
  fruit(630, 250, 70, '#E53935', '#43A047', 'Tomato');
  fruit(800, 250, 56, '#9CCC65', '#2E7D32', 'Lime');
  ellipse(ctx, 200, 500, 90, 28, '#FDD835', -0.25);
  text(ctx, 'Banana', 200, 560, 20, '#3e2f1f', 'center', 600);
  [[430, 490, '#D32F2F'], [500, 510, '#E57373'], [570, 490, '#C8E6C9'], [640, 510, '#D32F2F']].forEach(([x, y, hex]) => {
    polygon(ctx, [[x as number, (y as number) - 34], [(x as number) + 30, (y as number) - 10], [x as number, (y as number) + 32], [(x as number) - 30, (y as number) - 10]], hex as string);
    polygon(ctx, [[(x as number) - 14, (y as number) - 32], [x as number, (y as number) - 46], [(x as number) + 14, (y as number) - 32]], '#43A047');
  });
  text(ctx, 'Strawberries: ripe, nearly, unripe, ripe', 535, 565, 18, '#3e2f1f', 'center', 600);
}

function drawFlowers(ctx: Ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 200);
  sky.addColorStop(0, '#bfe3f5');
  sky.addColorStop(1, '#f6f0d8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  const ground = ctx.createLinearGradient(0, 180, 0, SCENE_HEIGHT);
  ground.addColorStop(0, '#7fb069');
  ground.addColorStop(1, '#3d6b34');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 180, SCENE_WIDTH, SCENE_HEIGHT - 180);
  const palette = ['#E53935', '#EC407A', '#FDD835', '#7E57C2', '#FFFFFF', '#FF7043', '#42A5F5'];
  let seed = 7;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 90; i++) {
    const x = next() * SCENE_WIDTH;
    const y = 230 + next() * 340;
    const size = 8 + (y - 230) / 340 * 22;
    line(ctx, [[x, y], [x + (next() - 0.5) * 8, y + size * 2.2]], '#2f5d2a', Math.max(2, size / 6));
    const color = palette[Math.floor(next() * palette.length)];
    for (let petal = 0; petal < 6; petal++) {
      const a = (Math.PI * 2 * petal) / 6;
      circle(ctx, x + Math.cos(a) * size * 0.75, y + Math.sin(a) * size * 0.75, size * 0.55, color);
    }
    circle(ctx, x, y, size * 0.45, '#8d6e00');
  }
}

function drawLandscape(ctx: Ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#f6c177');
  sky.addColorStop(1, '#fde8c4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  circle(ctx, 740, 150, 60, '#fff3d6');
  polygon(ctx, [[0, 330], [180, 210], [360, 320], [520, 230], [700, 320], [960, 240], [960, 400], [0, 400]], '#8e6b8c');
  polygon(ctx, [[0, 380], [220, 300], [430, 380], [640, 310], [960, 390], [960, 460], [0, 460]], '#6b8f5e');
  rect(ctx, 0, 440, SCENE_WIDTH, 160, '#4f7aa5', 0);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let i = 0; i < 8; i++) ctx.fillRect(80 + i * 105, 480 + (i % 3) * 30, 70, 5);
  const trees: Array<[number, number, string]> = [[90, 430, '#C62828'], [180, 440, '#EF6C00'], [270, 428, '#2E7D32'], [680, 432, '#C62828'], [770, 442, '#F9A825'], [860, 430, '#2E7D32']];
  trees.forEach(([x, y, hex]) => {
    rect(ctx, x - 6, y - 10, 12, 50, '#4e342e', 2);
    circle(ctx, x, y - 36, 46, hex);
    circle(ctx, x - 24, y - 14, 30, hex);
    circle(ctx, x + 24, y - 14, 30, hex);
  });
}

function drawParrot(ctx: Ctx) {
  const bg = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  bg.addColorStop(0, '#2f6b3a');
  bg.addColorStop(1, '#1c4a2a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  let seed = 11;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const greens = ['#3f8a47', '#2a6f3a', '#58a35a', '#1f5b30'];
  for (let i = 0; i < 70; i++) ellipse(ctx, next() * SCENE_WIDTH, next() * SCENE_HEIGHT, 50 + next() * 40, 18 + next() * 12, greens[i % greens.length], next() * Math.PI);
  line(ctx, [[60, 430], [920, 380]], '#5d4037', 18);
  ellipse(ctx, 470, 290, 82, 130, '#D32F2F', 0.25);
  circle(ctx, 530, 160, 56, '#D32F2F');
  polygon(ctx, [[560, 150], [640, 170], [570, 195]], '#F5F0E6');
  circle(ctx, 540, 148, 11, '#ffffff');
  circle(ctx, 543, 148, 5, '#111111');
  ellipse(ctx, 430, 280, 60, 110, '#1E88E5', 0.5);
  ellipse(ctx, 400, 300, 40, 90, '#FDD835', 0.5);
  ellipse(ctx, 365, 330, 28, 70, '#43A047', 0.55);
  polygon(ctx, [[390, 380], [330, 520], [372, 540], [430, 410]], '#D32F2F');
  polygon(ctx, [[420, 400], [380, 540], [420, 548], [458, 420]], '#1E88E5');
  text(ctx, 'Scarlet macaw (illustration)', 40, 570, 18, '#e8f5e9', 'left', 500);
}

function drawSavanna(ctx: Ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, '#5b3d78');
  sky.addColorStop(0.5, '#e8714b');
  sky.addColorStop(1, '#f6c35b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  circle(ctx, 520, 360, 120, '#ffb347');
  circle(ctx, 520, 360, 90, '#ffd27a');
  rect(ctx, 0, 400, SCENE_WIDTH, 200, '#a68a3f', 0);
  rect(ctx, 0, 470, SCENE_WIDTH, 130, '#7d6a2d', 0);
  line(ctx, [[160, 410], [160, 250]], '#1d1530', 14);
  ellipse(ctx, 160, 230, 150, 38, '#1d1530');
  ellipse(ctx, 120, 262, 90, 24, '#1d1530');
  const herd: Array<[number, number, number]> = [[560, 440, 1], [640, 452, 0.85], [720, 444, 0.95], [800, 458, 0.8], [880, 448, 0.9]];
  herd.forEach(([x, y, k]) => {
    ellipse(ctx, x, y, 38 * k, 17 * k, '#1d1530');
    line(ctx, [[x - 24 * k, y + 8 * k], [x - 26 * k, y + 40 * k]], '#1d1530', 5 * k);
    line(ctx, [[x + 20 * k, y + 8 * k], [x + 22 * k, y + 40 * k]], '#1d1530', 5 * k);
    line(ctx, [[x + 30 * k, y - 8 * k], [x + 48 * k, y - 34 * k]], '#1d1530', 8 * k);
    circle(ctx, x + 52 * k, y - 36 * k, 9 * k, '#1d1530');
  });
}

const DRAWERS: Record<string, (ctx: Ctx) => void> = {
  hues: drawHues,
  status: drawStatus,
  text: drawText,
  shapes: drawShapes,
  traffic: drawTraffic,
  chart: drawChart,
  map: drawMap,
  ui: drawUi,
  everyday: drawEveryday,
  flowers: drawFlowers,
  landscape: drawLandscape,
  parrot: drawParrot,
  savanna: drawSavanna,
  sunset: drawLandscape,
};

export function getScene(id: string): SceneDef | undefined {
  return SCENES.find((scene) => scene.id === id);
}

/** Draws a built-in scene to a new canvas. Scenes are generated in code, with no external assets. */
export function renderScene(id: string): HTMLCanvasElement {
  const canvas = createCanvas(SCENE_WIDTH, SCENE_HEIGHT);
  const ctx = canvas.getContext('2d');
  if (ctx) (DRAWERS[id] ?? DRAWERS.hues)(ctx);
  return canvas;
}
