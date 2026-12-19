import { Link } from 'react-router-dom';
import Notice from '../components/ui/Notice';
import PageHeader from '../components/ui/PageHeader';
import { BRAND } from '../data/nav';

const PRINCIPLES = [
  ['Honest about limits', 'Every simulation is labelled as an approximation, with its source and its limitations beside it.'],
  ['Private by design', 'Camera frames, images and videos are processed in your browser and are not uploaded. There is no backend and no analytics.'],
  ['Evidence before drama', 'Animal views are tiered by how much of the picture is backed by a cited source, and are never presented as what an animal experiences.'],
  ['Accessible to use', 'Keyboard operable, labelled controls, readable at phone width, and meaning is never carried by color alone.'],
  ['Educational, not diagnostic', 'The tools help people understand color vision. They do not assess anyone’s eyes.'],
] as const;

const TECH = [
  ['React', 'interface components'],
  ['TypeScript', 'typed source code'],
  ['Vite', 'development and bundling'],
  ['Tailwind CSS', 'styling'],
  ['React Router', 'page navigation'],
] as const;

export default function About() {
  return (
    <div>
      <PageHeader eyebrow={BRAND.line} title="About OptiFlip" intro={`${BRAND.tagline} ${BRAND.support}`} />

      <div className="grid min-w-0 gap-6">
        <section aria-labelledby="what-heading" className="card min-w-0 p-5 sm:p-6">
          <h2 id="what-heading" className="text-2xl text-brand">What OptiFlip is</h2>
          <div className="prose-lab mt-3 text-ink">
            <p>OptiFlip is a browser-based place to explore how color vision differs: between people with different types of color vision, and between humans and other animals. You can run a simulation on your camera, on your own images and videos, and on color palettes and contrast pairs, and read the evidence behind each method.</p>
            <h3>Who it is for</h3>
            <ul>
              <li>People curious about how color vision works, including their own questions about what others see.</li>
              <li>Designers, developers and teachers who want to check whether colors and charts hold up for different viewers.</li>
              <li>Students and anyone who enjoys comparing human and animal vision.</li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="not-heading" className="card min-w-0 p-5 sm:p-6">
          <h2 id="not-heading" className="text-2xl text-brand">What OptiFlip is not</h2>
          <Notice tone="warn" className="mt-3" title="Not a diagnosis, not a certification">
            OptiFlip does not diagnose color vision deficiency, does not test your vision, and does not certify that a design is accessible. Only an eye-care professional with calibrated tests can assess color vision, and accessibility needs testing with real people and the relevant standards.
          </Notice>
        </section>

        <section aria-labelledby="principles-heading" className="card min-w-0 p-5 sm:p-6">
          <h2 id="principles-heading" className="text-2xl text-brand">Design principles</h2>
          <dl className="mt-3 grid gap-4 md:grid-cols-2">
            {PRINCIPLES.map(([title, text]) => (
              <div key={title} className="min-w-0">
                <dt className="font-semibold text-brand">{title}</dt>
                <dd className="mt-0.5 text-sm leading-relaxed text-ink">{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="verify-heading" className="card min-w-0 p-5 sm:p-6">
          <h2 id="verify-heading" className="text-2xl text-brand">How it was verified, and the limits</h2>
          <div className="prose-lab mt-3 text-ink">
            <p>The human color vision matrices are the published tables of Machado, Oliveira and Fernandes (2009), applied in linear RGB. Contrast ratios follow the WCAG 2.2 definitions. The code has automated tests for the color math and the data in these pages.</p>
            <p>Several things are approximations, and the interface says so where they appear:</p>
            <ul>
              <li>Achromatopsia is a luminance approximation, not a validated model.</li>
              <li>The tritan simulations have less supporting validation than the red-green ones.</li>
              <li>Animal views use a documented receptor model with assumed display primaries. Some species have no verified data and are text profiles only.</li>
              <li>Cameras, displays and lighting change what you see, and individuals differ.</li>
            </ul>
            <p>The full list, with a table of every model and its source, is on <Link to="/learn/evidence-and-science" className="text-brand underline underline-offset-4">Evidence & Science</Link>.</p>
          </div>
        </section>

        <section aria-labelledby="tech-heading" className="card min-w-0 p-5 sm:p-6">
          <h2 id="tech-heading" className="text-2xl text-brand">Technology</h2>
          <p className="mt-2 max-w-3xl text-ink">OptiFlip is a static website. It runs entirely in your browser and has no server component. It is built with:</p>
          <ul className="mt-3 grid gap-2 text-ink sm:grid-cols-2 lg:grid-cols-3">
            {TECH.map(([name, role]) => (
              <li key={name} className="rounded-xl border border-line bg-parchment p-3"><span className="font-semibold text-brand">{name}</span>, {role}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">Saved items live only in this browser’s local storage. See <Link to="/privacy" className="text-brand underline underline-offset-4">Privacy & Camera</Link>.</p>
        </section>

        <section aria-labelledby="credits-heading" className="card min-w-0 p-5 sm:p-6">
          <h2 id="credits-heading" className="text-2xl text-brand">Credits for the published science</h2>
          <div className="prose-lab mt-3 text-ink">
            <p>OptiFlip builds on the work of the researchers whose methods and measurements it uses, including Machado, Oliveira and Fernandes; Viénot, Brettel and Mollon; Govardovskii and colleagues; Okabe and Ito; the W3C Accessibility Guidelines Working Group; and the authors cited on each species page. Full references are on <Link to="/learn/evidence-and-science" className="text-brand underline underline-offset-4">Evidence & Science</Link>. Any mistake in how a method is used here is ours, not theirs.</p>
          </div>
        </section>

        <section aria-labelledby="soon-heading" className="card min-w-0 p-5 sm:p-6">
          <h2 id="soon-heading" className="text-2xl text-brand">Coming soon: screening</h2>
          <p className="mt-2 max-w-3xl text-ink">A guided, educational screening experience is planned but is not available yet, and nothing in OptiFlip tests your vision today. See the <Link to="/screening" className="text-brand underline underline-offset-4">Screening page</Link> for what it will and will not be.</p>
        </section>

        <section aria-labelledby="images-heading" className="card min-w-0 p-5 sm:p-6">
          <h2 id="images-heading" className="text-2xl text-brand">Image credits</h2>
          <p className="mt-2 max-w-3xl text-ink">All illustrations in OptiFlip are original SVG or canvas artwork. The hero photograph slot on the home page is replaceable; public/images/README.md explains how to replace it.</p>
        </section>

        <section aria-labelledby="brand-heading" className="rounded-2xl bg-forest p-6 text-ivory">
          <h2 id="brand-heading" className="sr-only">Brand lines</h2>
          <p className="font-serif text-2xl">{BRAND.line}</p>
          <p className="mt-2">{BRAND.tagline}</p>
          <p>{BRAND.support}</p>
        </section>
      </div>
    </div>
  );
}
