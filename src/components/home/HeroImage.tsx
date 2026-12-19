import { useState } from 'react';
import ScenicArt from '../layout/ScenicArt';

/** Hero photograph slot. Shows public/images/hero-tiger.jpg when present, else an original illustration. */
export default function HeroImage() {
  const [failed, setFailed] = useState(false);
  return (
    <div className="absolute inset-0 bg-deep" aria-hidden="true">
      {failed ? (
        <ScenicArt className="h-full w-full" />
      ) : (
        <img src="/images/hero-tiger.jpg" alt="" onError={() => setFailed(true)} className="h-full w-full object-cover object-center" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-deep/90 via-deep/75 to-deep/50 lg:via-deep/55 lg:to-transparent" />
    </div>
  );
}
