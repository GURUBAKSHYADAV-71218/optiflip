import type { QuestId, QuestRound } from '../utils/quest';

export interface StudyLink {
  to: string;
  label: string;
}

const QUEST_STUDY: Record<QuestId, StudyLink> = {
  'which-pair-disappears': { to: '/learn/study/tools/accessibility', label: 'Study why colour pairs fail' },
  'safer-palette': { to: '/learn/study/tools/palette', label: 'Study palette relationships' },
  'contrast-check': { to: '/learn/study/tools/contrast', label: 'Study WCAG contrast' },
  'science-quiz': { to: '/learn/study', label: 'Browse all study pages' },
};

/** Study links for one answered round: the topic behind the quest, plus the vision type when the round uses one. */
export function studyLinksForRound(questId: QuestId, round: Pick<QuestRound, 'mode'>): StudyLink[] {
  const links = [QUEST_STUDY[questId]];
  if (round.mode && round.mode !== 'normal') links.push({ to: `/learn/study/modes/${round.mode}`, label: 'Study this vision type' });
  return links;
}
