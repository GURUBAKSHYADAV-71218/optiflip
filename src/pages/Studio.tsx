import { useState } from 'react';
import ImageTab from '../components/studio/ImageTab';
import VideoTab from '../components/studio/VideoTab';
import PageHeader from '../components/ui/PageHeader';
import Tabs from '../components/ui/Tabs';
import StudyPanel from '../components/study/StudyPanel';
import { STUDY } from '../data/study';

type TabId = 'image' | 'video';
const TABS: ReadonlyArray<{ id: TabId; label: string }> = [
  { id: 'image', label: 'Image' },
  { id: 'video', label: 'Video' },
];

export default function Studio() {
  const [tab, setTab] = useState<TabId>('image');
  return (
    <div>
      <PageHeader
        eyebrow="Image & Video Studio"
        title="Simulate your own images and videos"
        intro="Apply a color-vision simulation to a local file and save the result. Files are processed on this device and never uploaded."
      />
      <div className="mb-6">
        <StudyPanel topic={STUDY.studio} />
      </div>
      <div className="mb-6">
        <Tabs label="Studio sections" tabs={TABS} value={tab} onChange={setTab} idPrefix="studio" />
      </div>
      <div role="tabpanel" id={`studio-panel-${tab}`} aria-labelledby={`studio-tab-${tab}`}>
        {tab === 'image' ? <ImageTab /> : <VideoTab />}
      </div>
    </div>
  );
}
