import { Link } from 'react-router-dom';
import Icon, { type IconName } from '../ui/Icon';
import TierBadge from '../ui/TierBadge';
import Photo from '../ui/Photo';
import { animalPhotoPosition, animalPhotoUrl } from '../../data/images';
import type { Animal, AnimalGroup } from '../../data/animals';

export const GROUP_ICON: Record<AnimalGroup, IconName> = {
  Mammal: 'paw',
  Bird: 'bird',
  Insect: 'bug',
  Fish: 'fish',
  'Other invertebrate': 'bug',
};

/** Animal card with its photograph (placeholder icon until photos are downloaded). */
export default function AnimalTile({ animal }: { animal: Animal }) {
  return (
    <Link to={`/animal-vision/${animal.id}`} className="card group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lift">
      <Photo
        src={animalPhotoUrl(animal.id, 1)}
        alt={`${animal.name}`}
        position={animalPhotoPosition(animal.id)}
        className="h-36 w-full transition-transform duration-300 group-hover:scale-105"
        fallback={<Icon name={GROUP_ICON[animal.group]} size={40} />}
      />
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="font-display text-lg font-semibold text-brand">{animal.name}</p>
        <p className="text-xs italic text-muted">{animal.scientific}</p>
        <div className="mt-auto pt-1">
          <TierBadge tier={animal.tier} short />
        </div>
      </div>
    </Link>
  );
}
