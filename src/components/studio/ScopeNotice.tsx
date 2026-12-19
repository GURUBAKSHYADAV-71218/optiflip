import Notice from '../ui/Notice';

export default function ScopeNotice({ kind }: { kind: 'image' | 'video' }) {
  return (
    <Notice tone="info" title="What this does / does not do">
      <ul className="mt-1 list-disc space-y-1 pl-5">
        <li>Applies an approximate color-vision simulation (Machado et al., 2009; achromatopsia as a luminance approximation) to {kind === 'image' ? 'your image' : 'each video frame'}.</li>
        <li>Runs entirely in this browser. Your {kind === 'image' ? 'image' : 'video'} is never uploaded and your original file is never changed.</li>
        <li>Is for education and design awareness. It is not a diagnosis, and it does not show exactly what any one person sees.</li>
        {kind === 'video' && <li>Exporting records the simulated canvas in real time as WebM, without audio. It does not edit or convert the original file.</li>}
      </ul>
    </Notice>
  );
}
