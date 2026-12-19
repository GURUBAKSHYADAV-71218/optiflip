import { useState } from 'react';
import { animalPhotoCount, animalPhotoPosition, animalPhotoUrl } from '../../data/images';
import Photo from '../ui/Photo';
import { useCredits } from '../../hooks/useCredits';
import type { Animal } from '../../data/animals';

/** Photographs of the animal itself (not of how it sees), each with its licence and author. */
export default function AnimalGallery({ animal }: { animal: Animal }) {
  const credits = useCredits();
  const count = animalPhotoCount(animal.id);
  const [missing, setMissing] = useState<number[]>([]);
  if (count === 0) return null;
  if (missing.length === count) {
    return <p className="my-6 rounded-xl border border-line bg-card p-4 text-sm text-muted">No photograph of this animal has been added yet. Run "npm run images" with internet, or put a file named {animal.id}-1.jpg in public/images/animals.</p>;
  }
  return (
    <section aria-label={`Photographs of ${animal.name}`} className="my-6">
      <ul className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: count }, (_, i) => {
          const key = `animals/${animal.id}-${i + 1}.jpg`;
          const c = credits[key];
          return (
            <li key={key} hidden={missing.includes(i)}>
              <figure>
                <Photo
                  src={animalPhotoUrl(animal.id, i + 1)}
                  alt={`${animal.name}, photograph ${i + 1}`}
                  position={animalPhotoPosition(animal.id)}
                  bare
                  onMissing={() => setMissing((m) => (m.includes(i) ? m : [...m, i]))}
                  className="aspect-[4/3] w-full rounded-2xl border border-line"
                />
                <figcaption className="mt-1 text-xs text-muted">
                  {c ? (
                    <>
                      Photo: {c.author} ·{' '}
                      {c.source ? (
                        <a href={c.source} target="_blank" rel="noreferrer noopener" className="underline underline-offset-2">
                          {c.licence}
                        </a>
                      ) : (
                        c.licence
                      )}
                    </>
                  ) : (
                    'Photograph supplied for this project.'
                  )}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
