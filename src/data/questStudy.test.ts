import { describe, expect, it } from 'vitest';
import { studyLinksForRound } from './questStudy';
import { getStudyEntry, STUDY_ENTRIES } from './studyCatalogue';
import { buildRounds, type QuestId } from '../utils/quest';

const QUESTS: QuestId[] = ['which-pair-disappears', 'safer-palette', 'contrast-check', 'science-quiz'];

describe('quest study links', () => {
  it('every link from every generated round points to an existing page', () => {
    const paths = new Set(STUDY_ENTRIES.map((e) => e.path));
    paths.add('/learn/study');
    for (const q of QUESTS) {
      for (const seed of [1, 7, 42]) {
        for (const round of buildRounds(q, seed)) {
          for (const l of studyLinksForRound(q, round)) expect(paths.has(l.to)).toBe(true);
        }
      }
    }
  });
  it('adds the vision-type page only when the round has a mode', () => {
    expect(studyLinksForRound('contrast-check', {}).length).toBe(1);
    const withMode = studyLinksForRound('which-pair-disappears', { mode: 'deuteranopia' });
    expect(withMode.length).toBe(2);
    expect(getStudyEntry('modes', 'deuteranopia')).toBeDefined();
  });
});
