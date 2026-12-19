import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../ui/Icon';
import Notice from '../ui/Notice';
import RoundView, { ROUND_HEADING_ID } from './RoundView';
import { studyLinksForRound } from '../../data/questStudy';
import { updatePassport, type QuestResult } from '../../lib/passport';
import { usePassport } from '../../hooks/usePassport';
import { buildRounds, isCorrect, isNewBest, resultMessage, scoreRounds, type QuestId } from '../../utils/quest';
import type { QuestMeta } from '../../data/quests';

interface Props {
  meta: QuestMeta;
  questId: QuestId;
  onExit: () => void;
}

interface SaveInfo {
  replaced: boolean;
  stored: boolean;
  previous: QuestResult | undefined;
}

function newSeed(): number {
  return Math.floor(Math.random() * 4294967296);
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? 'an unknown date' : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function QuestPlayer({ meta, questId, onExit }: Props) {
  const passport = usePassport();
  const [seed, setSeed] = useState(newSeed);
  const rounds = useMemo(() => buildRounds(questId, seed), [questId, seed]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<string | null>>([]);
  const [finished, setFinished] = useState(false);
  const [saveInfo, setSaveInfo] = useState<SaveInfo | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const answer = answers[index] ?? null;
  const round = rounds[index];

  useEffect(() => {
    if (answer !== null) nextRef.current?.focus();
  }, [answer]);

  useEffect(() => {
    document.getElementById(finished ? 'quest-result-title' : ROUND_HEADING_ID)?.focus();
  }, [index, finished, seed]);

  const choose = (optionId: string) => {
    if (answer !== null) return;
    setAnswers((prev) => {
      const next = prev.slice();
      next[index] = optionId;
      return next;
    });
  };

  const finish = () => {
    const { score, total } = scoreRounds(rounds, answers);
    const previous = passport.quest[questId];
    const replaced = isNewBest(previous, score, total);
    let stored = true;
    if (replaced) {
      stored = updatePassport((draft) => ({ ...draft, quest: { ...draft.quest, [questId]: { score, total, completedAt: new Date().toISOString() } } }));
    }
    setSaveInfo({ replaced, stored, previous });
    setFinished(true);
  };

  const next = () => {
    if (index + 1 >= rounds.length) finish();
    else setIndex(index + 1);
  };

  const retry = () => {
    setSeed(newSeed());
    setIndex(0);
    setAnswers([]);
    setFinished(false);
    setSaveInfo(null);
  };

  if (finished) {
    const { score, total } = scoreRounds(rounds, answers);
    return (
      <section className="card p-5 sm:p-6" aria-labelledby="quest-result-title">
        <p className="eyebrow">{meta.title}</p>
        <h2 id="quest-result-title" tabIndex={-1} className="mt-1 text-3xl text-brand focus:outline-none">
          Score: {score} of {total}
        </h2>
        <p className="mt-2 text-muted">{resultMessage(score, total)}</p>

        <div className="mt-4 space-y-3" role="status" aria-live="polite">
          {saveInfo && !saveInfo.stored && (
            <Notice tone="warn" title="Result not saved">
              This browser is blocking local storage, so this result will not persist after you close the page.
            </Notice>
          )}
          {saveInfo && saveInfo.stored && saveInfo.replaced && (
            <Notice tone="success">
              {saveInfo.previous ? `New best. It replaces ${saveInfo.previous.score} of ${saveInfo.previous.total}.` : 'Saved to your Vision Passport on this device.'}
            </Notice>
          )}
          {saveInfo && saveInfo.stored && !saveInfo.replaced && saveInfo.previous && (
            <Notice tone="info">
              Your saved best stays at {saveInfo.previous.score} of {saveInfo.previous.total} ({formatDate(saveInfo.previous.completedAt)}). Only a strictly better score replaces it.
            </Notice>
          )}
        </div>

        <h3 className="mt-6 text-lg text-brand">Round review</h3>
        <ol className="mt-3 space-y-2">
          {rounds.map((r, i) => {
            const given = answers[i] ?? null;
            const ok = isCorrect(r, given);
            const chosen = r.options.find((o) => o.id === given);
            const right = r.options.find((o) => o.id === r.correctId);
            return (
              <li key={i} className="flex gap-3 rounded-xl border border-line bg-card p-3 text-sm">
                <Icon name={ok ? 'check' : 'close'} className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <div className="min-w-0">
                  <p className="font-semibold text-ink">
                    {i + 1}. {r.prompt} <span className="font-normal text-muted">({ok ? 'correct' : 'incorrect'})</span>
                  </p>
                  {!ok && (
                    <p className="text-ink/90">
                      Your answer: {chosen?.label ?? 'none'}. Correct answer: {right?.label}.
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn-primary" onClick={retry}>
            <Icon name="rotate" className="h-4 w-4" /> Try again with new rounds
          </button>
          <button type="button" className="btn-secondary" onClick={onExit}>
            All quests
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="card p-5 sm:p-6" aria-label={meta.title}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg text-brand">{meta.title}</h3>
        <button type="button" className="btn-ghost btn-sm" onClick={onExit}>
          Leave quest
        </button>
      </div>
      <div className="mb-5 h-2 overflow-hidden rounded-full bg-sage" role="progressbar" aria-label="Quest progress" aria-valuemin={0} aria-valuemax={rounds.length} aria-valuenow={index + (answer !== null ? 1 : 0)}>
        <div className="h-full bg-forest transition-all" style={{ width: `${((index + (answer !== null ? 1 : 0)) / rounds.length) * 100}%` }} />
      </div>
      <RoundView round={round} total={rounds.length} answer={answer} onAnswer={choose} studyLinks={studyLinksForRound(questId, round)} />
      <div className="mt-5">
        <button ref={nextRef} type="button" className="btn-primary" disabled={answer === null} onClick={next}>
          {index + 1 >= rounds.length ? 'See results' : 'Next round'} <Icon name="arrow-right" className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
