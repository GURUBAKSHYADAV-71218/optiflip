import type { ModeInfo } from '../../types/simulation';
import Slider from '../ui/Slider';

export default function ModeStrength({ info, value, onChange, id }: { info: ModeInfo; value: number; onChange: (v: number) => void; id: string }) {
  return (
    <Slider id={id} label={info.controlLabel} help={info.controlHelp} value={value} onChange={onChange} disabled={info.kind === 'reference'} />
  );
}
