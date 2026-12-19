import Icon from '../ui/Icon';

/** Pass or fail shown with an icon and a word, never by color alone. */
export default function PassFail({ pass }: { pass: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 font-semibold ${pass ? 'text-brand' : 'text-coral-dark'}`}>
      <Icon name={pass ? 'check' : 'close'} size={16} />
      {pass ? 'Pass' : 'Fail'}
    </span>
  );
}
