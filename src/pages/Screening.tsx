import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import Notice from '../components/ui/Notice';
import PageHeader from '../components/ui/PageHeader';

export default function Screening() {
  return (
    <div>
      <PageHeader
        eyebrow="Coming soon"
        title="Color vision screening"
        intro="A guided screening experience is planned, but it is not available yet. Nothing on this page tests your vision."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-xl text-brand">What this will be</h2>
          <p className="mt-2 text-muted">An educational, self-guided set of color tasks that helps you notice how you tell colors apart, with clear explanations of what the results do and do not mean.</p>
        </section>
        <section className="card p-6">
          <h2 className="text-xl text-brand">What it will never be</h2>
          <p className="mt-2 text-muted">A medical diagnosis. Screens, lighting and browsers all change color, so only an eye-care professional with calibrated tests can assess color vision.</p>
        </section>
      </div>
      <Notice tone="info" className="mt-6" title="In the meantime">
        You can already explore how different forms of color vision may look in the{' '}
        <Link to="/human-vision" className="font-semibold text-brand underline underline-offset-4">
          Human Vision Lab
        </Link>
        , or take a short knowledge challenge in{' '}
        <Link to="/vision-quest" className="font-semibold text-brand underline underline-offset-4">
          Vision Quest
        </Link>
        .
      </Notice>
      <button type="button" disabled aria-disabled="true" className="btn-secondary mt-6">
        <Icon name="clock" size={18} />
        Not available yet
      </button>
    </div>
  );
}
