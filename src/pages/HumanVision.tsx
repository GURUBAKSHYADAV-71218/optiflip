import { useSearchParams } from 'react-router-dom';
import CompareTab from '../components/human/CompareTab';
import ScenesTab from '../components/human/ScenesTab';
import SimulateTab from '../components/human/SimulateTab';
import PageHeader from '../components/ui/PageHeader';
import Tabs from '../components/ui/Tabs';
import { SCENES } from '../utils/scenes';

type TabId = 'simulate' | 'compare' | 'scenes';
const TABS: ReadonlyArray<{ id: TabId; label: string }> = [
  { id: 'simulate', label: 'Simulate' },
  { id: 'compare', label: 'Compare modes' },
  { id: 'scenes', label: 'Scenes' },
];

export default function HumanVision() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab: TabId = raw === 'compare' || raw === 'scenes' ? raw : 'simulate';
  const sceneParam = params.get('scene');
  const sceneId = SCENES.some((s) => s.id === sceneParam) ? (sceneParam as string) : 'traffic';

  const update = (next: TabId, scene?: string) => {
    const p = new URLSearchParams();
    p.set('tab', next);
    if (scene) p.set('scene', scene);
    setParams(p, { replace: true });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Human Vision Lab"
        title="Same World. Different Colors."
        intro="Explore eight human color-vision simulations on test scenes or your own images. Everything runs in your browser."
      />
      <div className="mb-6">
        <Tabs label="Human Vision Lab sections" tabs={TABS} value={tab} onChange={(id) => update(id, id === 'simulate' ? sceneId : undefined)} idPrefix="hv" />
      </div>
      <div role="tabpanel" id={`hv-panel-${tab}`} aria-labelledby={`hv-tab-${tab}`}>
        {tab === 'simulate' && <SimulateTab sceneId={sceneId} onScene={(id) => update('simulate', id)} />}
        {tab === 'compare' && <CompareTab />}
        {tab === 'scenes' && <ScenesTab onOpen={(id) => update('simulate', id)} />}
      </div>
    </div>
  );
}
