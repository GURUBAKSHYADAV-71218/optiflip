import { getModeInfo, type SimulationMode } from '../types/simulation';
import { canvasToBlob, createCanvas } from './canvas';

export const REPORT_DISCLAIMER =
  'Approximate simulations for education and awareness. Color vision varies between individuals. Not a diagnostic or medical result.';

export interface ReportTile {
  label: string;
  canvas: HTMLCanvasElement;
}

export interface ReportMeta {
  sourceLabel: string;
  sourceWidth: number;
  sourceHeight: number;
  modes: Array<{ mode: SimulationMode; valuePercent: number }>;
}

export function buildReportJson(meta: ReportMeta, generatedAt = new Date()): string {
  return JSON.stringify(
    {
      app: 'OptiFlip',
      generatedAt: generatedAt.toISOString(),
      source: { label: meta.sourceLabel, width: meta.sourceWidth, height: meta.sourceHeight },
      simulations: meta.modes.map(({ mode, valuePercent }) => {
        const info = getModeInfo(mode);
        return { mode: info.label, control: info.controlLabel, valuePercent, method: info.evidence, limitations: info.limitations };
      }),
      disclaimer: REPORT_DISCLAIMER,
    },
    null,
    2,
  );
}

/** Draws a labeled grid of tiles with a header and disclaimer. Everything stays in the browser. */
export async function buildReportPng(tiles: ReportTile[], meta: ReportMeta): Promise<Blob> {
  const columns = Math.min(3, Math.max(1, tiles.length));
  const tileWidth = 480;
  const gap = 24;
  const margin = 32;
  const labelHeight = 36;
  const headerHeight = 96;
  const footerHeight = 64;
  const tileHeights = tiles.map((t) => Math.round((t.canvas.height / t.canvas.width) * tileWidth));
  const rows = Math.ceil(tiles.length / columns);
  const rowHeights = Array.from({ length: rows }, (_, row) =>
    Math.max(...tileHeights.slice(row * columns, row * columns + columns)) + labelHeight,
  );

  const width = margin * 2 + columns * tileWidth + (columns - 1) * gap;
  const height = headerHeight + rowHeights.reduce((a, b) => a + b + gap, 0) + footerHeight;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available in this browser.');

  ctx.fillStyle = '#05070f';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#e7ecff';
  ctx.font = '600 28px system-ui, sans-serif';
  ctx.fillText('OptiFlip comparison report', margin, 48);
  ctx.fillStyle = '#9aa6c9';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`${meta.sourceLabel} · ${meta.sourceWidth}×${meta.sourceHeight}px · ${new Date().toLocaleDateString()}`, margin, 76);

  let y = headerHeight;
  tiles.forEach((tile, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    if (column === 0 && row > 0) y += rowHeights[row - 1] + gap;
    const x = margin + column * (tileWidth + gap);
    ctx.drawImage(tile.canvas, x, y, tileWidth, tileHeights[index]);
    ctx.fillStyle = '#e7ecff';
    ctx.font = '500 16px system-ui, sans-serif';
    ctx.fillText(tile.label, x, y + tileHeights[index] + 24);
  });

  ctx.fillStyle = '#9aa6c9';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(REPORT_DISCLAIMER, margin, height - 28);
  return canvasToBlob(canvas);
}
