/** Lab and study links shown at the end of each Learn article, so reading leads to doing. */
export const ARTICLE_LABS: Record<string, { to: string; label: string }[]> = {
  'what-is-colour-vision': [{ to: '/human-vision', label: 'Try the Human Vision Lab' }],
  'types-of-colour-vision-deficiency': [
    { to: '/human-vision?tab=compare', label: 'Compare all types side by side' },
    { to: '/learn/study', label: 'Study each type' },
  ],
  'how-the-simulation-works': [
    { to: '/live', label: 'Open the Live Lab' },
    { to: '/studio', label: 'Open the Studio' },
    { to: '/learn/study/tools/performance', label: 'Study the benchmark method' },
  ],
  'designing-for-colour-vision-differences': [
    { to: '/accessibility', label: 'Check a colour pair' },
    { to: '/palette', label: 'Explore palettes' },
  ],
  'wcag-contrast-explained': [{ to: '/contrast', label: 'Open Colour & Contrast' }],
  'how-animals-see': [
    { to: '/animal-vision', label: 'Open the Animal Vision Lab' },
    { to: '/learn/study', label: 'Study every animal' },
  ],
  'evidence-and-science': [{ to: '/animal-vision', label: 'See the evidence tiers' }],
};
