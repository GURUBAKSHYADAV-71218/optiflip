import { Link } from 'react-router-dom';
import Icon from '../ui/Icon';
import Swatch from '../color/Swatch';
import { getModeInfo } from '../../types/simulation';
import { cx } from '../../utils/cx';
import type { QuestRound, RoundOption } from '../../utils/quest';
import type { StudyLink } from '../../data/questStudy';

export const ROUND_HEADING_ID = 'quest-round-heading';

interface Props {
  /** Shown after an answer, so feedback can lead to the matching study page. */
  studyLinks?: StudyLink[];
  round: QuestRound;
  total: number;
  answer: string | null;
  onAnswer: (optionId: string) => void;
}

function OptionBody({ option, revealed }: { option: RoundOption; revealed: boolean }) {
  const colors = option.colors;
  return (
    <span className="block min-w-0">
      <span className="block text-base font-semibold text-ink">{option.label}</span>
      {colors && (
        <span className="mt-2 flex flex-wrap gap-x-3 gap-y-2">
          {colors.map((hex, i) => (
            <span key={`${hex}-${i}`} className="flex items-center gap-2">
              <Swatch hex={hex} className="h-11 w-11 sm:h-12 sm:w-12" />
              <span className="tabular text-xs text-muted">{hex}</span>
            </span>
          ))}
        </span>
      )}
      {revealed && option.simulated && (
        <span className="mt-3 block border-t border-line pt-2">
          <span className="block text-xs font-semibold uppercase tracking-wide text-muted">After simulation</span>
          <span className="mt-1 flex flex-wrap gap-x-3 gap-y-2">
            {option.simulated.map((hex, i) => (
              <span key={`${hex}-${i}`} className="flex items-center gap-2">
                <Swatch hex={hex} className="h-8 w-8" />
                <span className="tabular text-xs text-muted">{hex}</span>
              </span>
            ))}
          </span>
        </span>
      )}
      {revealed && option.note && <span className="mt-2 block text-sm text-ink/90">{option.note}</span>}
    </span>
  );
}

/** One round: the question, the answer buttons, and the immediate explanation. */
export default function RoundView({ round, total, answer, onAnswer, studyLinks = [] }: Props) {
  const answered = answer !== null;
  const correct = answered && answer === round.correctId;
  const swatchGrid = round.options.some((o) => o.colors);

  return (
    <div>
      <p className="eyebrow">
        Round {round.index + 1} of {total}
      </p>
      <h2 id={ROUND_HEADING_ID} tabIndex={-1} className="mt-1 text-2xl text-brand focus:outline-none">
        {round.prompt}
      </h2>
      {round.mode && (
        <p className="mt-2 text-sm text-muted">
          Simulation: <span className="font-semibold text-ink">{getModeInfo(round.mode).label}</span>. An approximation for a typical case, not what any one person sees.
        </p>
      )}

      {round.sample && (
        <div className="mt-4 rounded-2xl border border-line p-5" style={{ backgroundColor: round.sample.bg, color: round.sample.fg }}>
          <p className="text-base leading-relaxed">The quick brown fox jumps over the lazy dog. Colors can be tested, not guessed.</p>
          <p className="tabular mt-2 text-sm">
            Text {round.sample.fg} on {round.sample.bg}
          </p>
        </div>
      )}

      <ul className={cx('mt-5 grid gap-3', swatchGrid ? 'sm:grid-cols-2 xl:grid-cols-3' : 'sm:grid-cols-2')} aria-label="Answers">
        {round.options.map((option) => {
          const chosen = answer === option.id;
          const isRight = option.id === round.correctId;
          return (
            <li key={option.id} className="min-w-0">
              <button
                type="button"
                disabled={answered}
                aria-pressed={chosen}
                onClick={() => onAnswer(option.id)}
                className={cx(
                  'flex h-full w-full min-h-[3.25rem] items-start gap-3 rounded-2xl border-2 p-4 text-left transition-colors disabled:cursor-default',
                  !answered && 'border-line bg-card hover:border-forest hover:bg-sage',
                  answered && isRight && 'border-forest bg-sage',
                  answered && chosen && !isRight && 'border-coral-dark bg-coral/15',
                  answered && !chosen && !isRight && 'border-line bg-card',
                )}
              >
                <OptionBody option={option} revealed={answered} />
                {answered && (isRight || chosen) && (
                  <span className="ml-auto flex shrink-0 items-center gap-1 text-sm font-semibold text-ink">
                    <Icon name={isRight ? 'check' : 'close'} className="h-4 w-4" />
                    {isRight ? (chosen ? 'Your answer: correct' : 'Correct answer') : 'Your answer: incorrect'}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <div role="status" aria-live="polite" className="mt-5">
        {answered && (
          <div className={cx('rounded-2xl border p-4 text-sm leading-relaxed', correct ? 'border-forest/40 bg-sage' : 'border-coral-dark/50 bg-coral/15')}>
            <p className="flex items-center gap-2 text-base font-semibold text-ink">
              <Icon name={correct ? 'check' : 'close'} className="h-5 w-5" />
              {correct ? 'Correct.' : 'Not quite.'}
            </p>
            <p className="mt-1 text-ink/90">{round.explanation}</p>
            {studyLinks.length > 0 && (
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {studyLinks.map((l) => (
                  <Link key={l.to} to={l.to} className="font-semibold text-brand underline underline-offset-4">{l.label}</Link>
                ))}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
