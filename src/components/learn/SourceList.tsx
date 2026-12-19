import Icon from '../ui/Icon';
import type { Source } from '../../data/learn';

export default function SourceList({ sources, id }: { sources: readonly Source[]; id?: string }) {
  return (
    <ol id={id} className="space-y-2 text-sm leading-relaxed text-ink">
      {sources.map((s, index) => (
        <li key={`${s.authors}-${s.year}-${index}`} className="min-w-0 break-words">
          {s.authors} ({s.year}). <span className="font-semibold">{s.title}.</span> {s.venue}.
          {s.url && (
            <>
              {' '}
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 break-all text-brand underline underline-offset-4">
                Open source
                <Icon name="external" size={14} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
