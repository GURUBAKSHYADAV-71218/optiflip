import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Notice from '../components/ui/Notice';
import Icon from '../components/ui/Icon';
import QuestPlayer from '../components/quest/QuestPlayer';
import { QUESTS } from '../data/quests';
import { usePassport } from '../hooks/usePassport';
import { isQuestId, ROUNDS_PER_QUEST, type QuestId } from '../utils/quest';
import StudyPanel from '../components/study/StudyPanel';
import { STUDY } from '../data/study';

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? 'unknown date' : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function VisionQuest() {
  const passport = usePassport();
  const [active, setActive] = useState<QuestId | null>(null);
  const meta = QUESTS.find((q) => q.id === active);

  return (
    <div>
      <PageHeader
        eyebrow="Vision Quest"
        title="Short challenges that teach how color vision works"
        intro={`Each quest has ${ROUNDS_PER_QUEST} rounds. Answers are computed by the same simulation and contrast code used in the labs, and every round explains why. You can replay as often as you like.`}
      />
      <div className="mb-6">
        <StudyPanel topic={STUDY.quest} />
      </div>

      <div className="mb-6">
        <Notice tone="info" title="Educational, not a color vision test">
          Vision Quest checks what you have learned about color vision and contrast. It cannot tell you whether you have a color vision deficiency. A screening feature is planned on the{' '}
          <Link to="/screening" className="text-brand underline underline-offset-4">
            Screening page (Coming soon)
          </Link>
          . Scores are kept only in your Vision Passport on this device; there are no leaderboards.
        </Notice>
      </div>

      {active && meta ? (
        <QuestPlayer key={active} meta={meta} questId={active} onExit={() => setActive(null)} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2" aria-label="Quests">
          {QUESTS.map((quest) => {
            const best = passport.quest[quest.id];
            return (
              <li key={quest.id} className="card flex min-w-0 flex-col p-5 sm:p-6">
                <h2 className="text-xl text-brand">{quest.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{quest.blurb}</p>
                <p className="mt-3 text-sm text-ink">
                  {best ? (
                    <>
                      <Icon name="trophy" className="mr-1 inline h-4 w-4 align-text-bottom text-brand" />
                      Best: <span className="tabular font-semibold">{best.score} of {best.total}</span> on {formatDate(best.completedAt)}
                    </>
                  ) : (
                    'Not played yet'
                  )}
                </p>
                <div className="mt-4">
                  <button type="button" className="btn-primary" disabled={!isQuestId(quest.id)} onClick={() => isQuestId(quest.id) && setActive(quest.id)}>
                    {best ? 'Play again' : 'Start quest'} <Icon name="arrow-right" className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
