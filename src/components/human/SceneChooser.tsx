import { useMemo } from 'react';
import { SCENES, type SceneCategory } from '../../utils/scenes';
import { cx } from '../../utils/cx';

export const QUICK_PRESETS: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'traffic', label: 'Traffic signals' },
  { id: 'chart', label: 'Charts' },
  { id: 'map', label: 'Maps' },
  { id: 'ui', label: 'Interface' },
  { id: 'everyday', label: 'Everyday objects' },
];

interface Props {
  value: string | null;
  onChange: (id: string) => void;
}

/** One-click presets plus the full scene list grouped by category. */
export default function SceneChooser({ value, onChange }: Props) {
  const groups = useMemo(() => {
    const map = new Map<SceneCategory, typeof SCENES[number][]>();
    for (const scene of SCENES) map.set(scene.category, [...(map.get(scene.category) ?? []), scene]);
    return Array.from(map.entries());
  }, []);
  const chip = (active: boolean) =>
    cx('min-h-9 rounded-full border px-3 text-sm font-semibold transition-colors', active ? 'border-forest bg-forest text-ivory' : 'border-line bg-card text-brand hover:bg-sage');

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-ink">Quick presets</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {QUICK_PRESETS.map((preset) => (
            <button key={preset.id} type="button" aria-pressed={value === preset.id} onClick={() => onChange(preset.id)} className={chip(value === preset.id)}>
              {preset.label}
            </button>
          ))}
        </div>
      </div>
      <details className="rounded-xl border border-line bg-card p-3">
        <summary className="cursor-pointer text-sm font-semibold text-brand">All {SCENES.length} scenes by category</summary>
        <div className="mt-3 space-y-3">
          {groups.map(([category, scenes]) => (
            <div key={category}>
              <p className="eyebrow">{category}</p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {scenes.map((scene) => (
                  <button key={scene.id} type="button" aria-pressed={value === scene.id} onClick={() => onChange(scene.id)} className={chip(value === scene.id)}>
                    {scene.title}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
