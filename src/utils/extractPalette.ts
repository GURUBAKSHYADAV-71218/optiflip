import { rgbToHex } from './colorMath';

export interface ExtractedColor {
  hex: string;
  /** Share of sampled pixels, 0-1. */
  share: number;
}

interface Box {
  pixels: Array<[number, number, number]>;
}

/**
 * Median-cut palette extraction from an RGBA buffer. Deterministic: the same pixels always give
 * the same colors. Transparent pixels are ignored and large images are sampled evenly.
 */
export function extractPalette(data: Uint8ClampedArray, count: number, maxSamples = 40000): ExtractedColor[] {
  const total = Math.floor(data.length / 4);
  const stride = Math.max(1, Math.floor(total / maxSamples));
  const pixels: Array<[number, number, number]> = [];
  for (let p = 0; p < total; p += stride) {
    const i = p * 4;
    if (data[i + 3] < 128) continue;
    pixels.push([data[i], data[i + 1], data[i + 2]]);
  }
  if (pixels.length === 0 || count < 1) return [];

  const boxes: Box[] = [{ pixels }];
  while (boxes.length < count) {
    let target = -1;
    let widest = 0;
    boxes.forEach((box, index) => {
      if (box.pixels.length < 2) return;
      const range = channelRange(box);
      if (range.size > widest) {
        widest = range.size;
        target = index;
      }
    });
    if (target < 0 || widest === 0) break;
    const box = boxes[target];
    const { channel } = channelRange(box);
    const sorted = [...box.pixels].sort((a, b) => a[channel] - b[channel]);
    const mid = bestSplit(sorted, channel);
    boxes.splice(target, 1, { pixels: sorted.slice(0, mid) }, { pixels: sorted.slice(mid) });
  }

  return boxes
    .filter((box) => box.pixels.length > 0)
    .map((box) => {
      const sum = box.pixels.reduce((acc, px) => [acc[0] + px[0], acc[1] + px[1], acc[2] + px[2]], [0, 0, 0]);
      const n = box.pixels.length;
      return { hex: rgbToHex([sum[0] / n, sum[1] / n, sum[2] / n]), share: n / pixels.length };
    })
    .sort((a, b) => b.share - a.share);
}

/**
 * Index at which to cut a list sorted by one channel: the split that maximises the between-group
 * variance (Otsu's criterion). Unlike a plain median cut, it does not slice through the middle of a
 * large block of similar colors. Always leaves at least one pixel on each side.
 */
function bestSplit(sorted: Array<[number, number, number]>, channel: 0 | 1 | 2): number {
  const n = sorted.length;
  let total = 0;
  for (const px of sorted) total += px[channel];
  let left = 0;
  let bestIndex = Math.floor(n / 2);
  let bestScore = -1;
  for (let i = 1; i < n; i++) {
    left += sorted[i - 1][channel];
    if (sorted[i][channel] === sorted[i - 1][channel]) continue;
    const meanLeft = left / i;
    const meanRight = (total - left) / (n - i);
    const score = i * (n - i) * (meanLeft - meanRight) ** 2;
    if (score > bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }
  return bestIndex;
}

function channelRange(box: Box): { channel: 0 | 1 | 2; size: number } {
  const min = [255, 255, 255];
  const max = [0, 0, 0];
  for (const px of box.pixels) {
    for (let c = 0; c < 3; c++) {
      if (px[c] < min[c]) min[c] = px[c];
      if (px[c] > max[c]) max[c] = px[c];
    }
  }
  const sizes = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  const channel = sizes[0] >= sizes[1] && sizes[0] >= sizes[2] ? 0 : sizes[1] >= sizes[2] ? 1 : 2;
  return { channel, size: sizes[channel] };
}
