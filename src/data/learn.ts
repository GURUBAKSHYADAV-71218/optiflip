import { ANIMALS } from './animals';

export interface Source {
  authors: string;
  year: number;
  title: string;
  venue: string;
  url?: string;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export type ArticleCategory = 'Basics' | 'Types of color vision' | 'Technology' | 'Design' | 'Evidence & Science';

export interface Article {
  slug: string;
  title: string;
  summary: string;
  category: ArticleCategory;
  readMinutes: number;
  keywords: string[];
  sections: ArticleSection[];
  sources: Source[];
}

export const ARTICLE_CATEGORIES: readonly ArticleCategory[] = [
  'Basics',
  'Types of color vision',
  'Technology',
  'Design',
  'Evidence & Science',
];

const MACHADO_2009: Source = {
  authors: 'Machado GM, Oliveira MM, Fernandes LAF',
  year: 2009,
  title: 'A physiologically-based model for simulation of color vision deficiency',
  venue: 'IEEE Transactions on Visualization and Computer Graphics 15(6):1291–1298',
  url: 'https://doi.org/10.1109/TVCG.2009.113',
};
const VIENOT_1999: Source = {
  authors: 'Viénot F, Brettel H, Mollon JD',
  year: 1999,
  title: 'Digital video colourmaps for checking the legibility of displays by dichromats',
  venue: 'Color Research & Application 24(4):243–252',
};
const BRETTEL_1997: Source = {
  authors: 'Brettel H, Viénot F, Mollon JD',
  year: 1997,
  title: 'Computerized simulation of color appearance for dichromats',
  venue: 'Journal of the Optical Society of America A 14(10):2647–2655',
};
const GOVARDOVSKII_2000: Source = {
  authors: 'Govardovskii VI, Fyhrquist N, Reuter T, Kuzmin DG, Donner K',
  year: 2000,
  title: 'In search of the visual pigment template',
  venue: 'Visual Neuroscience 17:509–528',
};
const STAVENGA_2010: Source = {
  authors: 'Stavenga DG',
  year: 2010,
  title: 'On visual pigment templates and the spectral shape of invertebrate rhodopsins and metarhodopsins',
  venue: 'Journal of Comparative Physiology A',
};
const WCAG_22: Source = {
  authors: 'W3C',
  year: 2023,
  title: 'Web Content Accessibility Guidelines (WCAG) 2.2',
  venue: 'W3C Recommendation',
  url: 'https://www.w3.org/TR/WCAG22/',
};
const OKABE_ITO_2008: Source = {
  authors: 'Okabe M, Ito K',
  year: 2008,
  title: 'Color Universal Design (CUD) — how to make figures and presentations that are friendly to colorblind people',
  venue: 'Web guide, J*Fly, University of Cologne',
  url: 'https://jfly.uni-koeln.de/color/',
};

/** Every distinct source cited by the Animal Vision Lab, reused from src/data/animals.ts (not retyped). */
function collectAnimalSources(): Source[] {
  const seen = new Set<string>();
  const out: Source[] = [];
  for (const animal of ANIMALS) {
    for (const s of animal.sources) {
      const key = `${s.authors}|${s.year}|${s.title}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ authors: s.authors, year: s.year, title: s.title, venue: s.venue, url: s.url });
    }
  }
  return out;
}
export const ANIMAL_SOURCES: readonly Source[] = collectAnimalSources();

export interface EvidenceRow {
  model: string;
  source: string;
  status: 'Implemented from a published method' | 'Approximation' | 'Standard formula' | 'Text profile only';
  limitation: string;
}

/** The honest table shown on the Evidence & Science page. */
export const EVIDENCE_ROWS: readonly EvidenceRow[] = [
  {
    model: 'Protanomaly, deuteranomaly, tritanomaly (severity slider)',
    source: 'Machado, Oliveira & Fernandes (2009) severity tables, 0.1 steps, interpolated between entries',
    status: 'Implemented from a published method',
    limitation:
      'Severity is a model parameter, not a clinical grade. Tritan has less supporting validation than red-green. Individuals differ.',
  },
  {
    model: 'Protanopia, deuteranopia, tritanopia (blend slider)',
    source: 'Machado et al. (2009) matrices at severity 1.0; the slider blends linearly with the original image',
    status: 'Implemented from a published method',
    limitation: 'The blend is a visual device, not a model of partial deficiency. A typical case, not a person.',
  },
  {
    model: 'Achromatopsia',
    source: 'Relative luminance with Rec. 709 weights, computed in linear light',
    status: 'Approximation',
    limitation:
      'Removes color only. Glare sensitivity, reduced acuity and rod-dominated brightness response are not modelled. Not a validated model.',
  },
  {
    model: 'Camera and image pipeline',
    source: 'sRGB to linear light, 3x3 matrix, back to sRGB (this project)',
    status: 'Approximation',
    limitation:
      'Assumes the input is sRGB and the display is roughly sRGB. Camera white balance, exposure, compression and display settings all change the result.',
  },
  {
    model: 'WCAG contrast ratio and pass/fail checks',
    source: 'WCAG 2.2 relative-luminance and contrast-ratio definitions',
    status: 'Standard formula',
    limitation:
      'Ratio checks do not measure how distinguishable two colors are to a person with a color vision difference; see the design guide.',
  },
  {
    model: 'Color difference (ΔE) and confusable-pair hints',
    source: 'CIE76 difference in CIE L*a*b* (D65)',
    status: 'Approximation',
    limitation: 'CIE76 is a rough perceptual measure. Thresholds for "confusable" are heuristics, not clinical limits.',
  },
  {
    model: 'Animal image preview (two-cone species only)',
    source:
      'Govardovskii et al. (2000) A1 template (constants as restated in Stavenga 2010) plus a Brettel-style dichromat projection',
    status: 'Approximation',
    limitation:
      'Assumed display primaries, no oil droplets, ocular media, rods, acuity or UV. Offered for Tier A, and for Tier B only as an indicative illustration.',
  },
  {
    model: 'Animal profiles without a preview',
    source: 'Sources listed on each species page',
    status: 'Text profile only',
    limitation: 'No image transform is offered where verified spectral data are missing.',
  },
];

export const LEARN_ARTICLES: readonly Article[] = [
  {
    slug: 'what-is-colour-vision',
    title: 'What is colour vision?',
    summary: 'How cones, rods and three receptor types let us tell colors apart, and why that is a model of the world rather than the world itself.',
    category: 'Basics',
    readMinutes: 4,
    keywords: ['cones', 'rods', 'trichromacy', 'retina', 'fovea', 'metamers', 'opponent'],
    sections: [
      {
        heading: 'Light is not colored',
        paragraphs: [
          'Light is a mix of wavelengths. Color is what a visual system makes of that mix. The same physical light can look different to different people, and to different animals, because the sensors that catch the light and the circuits that compare their signals differ.',
          'In the human eye, the sensors are photoreceptor cells in the retina, the thin layer at the back of the eye. Each receptor contains a light-catching pigment, and each pigment absorbs some wavelengths better than others. That preference is the receptor’s spectral sensitivity.',
        ],
      },
      {
        heading: 'Rods and cones',
        paragraphs: [
          'Rods are very sensitive and work in dim light. There is one rod type, so rods alone cannot separate colors: a single receptor type reports only how much light it caught, not what wavelength it was.',
          'Cones work in brighter light and come in three types, usually called L (long-wavelength), M (medium) and S (short). Color discrimination in daylight depends on comparing the signals of these three types.',
        ],
        bullets: [
          'S cones respond most to short wavelengths, which we call blue-violet.',
          'M cones respond most to the middle of the visible spectrum, around green.',
          'L cones respond most to longer wavelengths, around yellow-green to red.',
          'The L and M curves overlap heavily, which is why small changes in either one affect red-green discrimination so much.',
        ],
      },
      {
        heading: 'Why three types are enough',
        paragraphs: [
          'Any light reaching the eye is reduced to just three numbers: how strongly the L, M and S cones responded. This is trichromacy. It is why a screen with only three primaries (red, green and blue) can imitate a huge range of colors: it only has to produce the same three cone responses, not the same spectrum. Two different spectra that produce the same three responses look identical, and are called metamers.',
          'The signals are not used raw. Early in the visual pathway they are recombined into a light-dark channel and two opponent color channels, roughly red versus green and blue versus yellow. This is one reason color vision differences are described as red-green or blue-yellow.',
        ],
      },
      {
        heading: 'Where cones are, and why it matters for a screen',
        paragraphs: [
          'Cones are packed most densely at the fovea, the small central region used for reading and detail. Small colored items such as thin text or small icons are seen mostly with this region, and the S cones are sparse there, so tiny blue details are harder for everyone. Designers who rely on small color differences make tasks harder than they need to be.',
        ],
      },
      {
        heading: 'What OptiFlip uses from this',
        paragraphs: [
          'The human peak values used as reference curves in the Animal Vision Lab are approximately 417 nm (S), 530 nm (M) and 552 nm (L), from Stockman and Rider (2023). The same source publishes several slightly different peak sets depending on the template and on whether a figure is a pigment peak or a corneal sensitivity peak, so treat these as one reasonable set, not a single truth.',
        ],
      },
      {
        heading: 'Limits of this summary',
        paragraphs: [
          'This is a simplified account. Real color perception also depends on adaptation, surround, lighting, attention and memory, and people with typical color vision still differ from one another. Nothing here is a test of your own vision.',
        ],
      },
    ],
    sources: [
      {
        authors: 'Stockman A, Rider AT',
        year: 2023,
        title: 'Formulae for generating standard and individual human cone spectral sensitivities',
        venue: 'Color Research and Application 48(6):818–840',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10946592',
      },
    ],
  },
  {
    slug: 'types-of-colour-vision-deficiency',
    title: 'Types of colour vision deficiency',
    summary: 'Protan, deutan and tritan differences, and the difference between anomalous trichromacy, dichromacy and monochromacy.',
    category: 'Types of color vision',
    readMinutes: 4,
    keywords: ['protan', 'deutan', 'tritan', 'dichromacy', 'anomalous', 'colour blindness', 'achromatopsia', 'severity'],
    sections: [
      {
        heading: 'A spectrum, not a switch',
        paragraphs: [
          '“Color blindness” is a popular term, but most people who have a color vision difference do see color. They discriminate some colors less well than people with typical vision. Scientists group the differences by which cone type is affected and how.',
        ],
      },
      {
        heading: 'Which cone: protan, deutan, tritan',
        paragraphs: [],
        bullets: [
          'Protan: the L (long-wavelength) cone pigment is missing or altered. Reds appear darker and are confused with greens, browns and oranges.',
          'Deutan: the M (medium-wavelength) cone pigment is missing or altered. Greens and reds move closer together, but reds are not darkened as much as in protan vision.',
          'Tritan: the S (short-wavelength) cone is missing or altered. Blues and greens, and yellows and pinks, can be confused.',
        ],
      },
      {
        heading: 'How much: anomalous trichromacy, dichromacy, monochromacy',
        paragraphs: [
          'Anomalous trichromacy means all three cone types are present, but one has a shifted sensitivity. The names are protanomaly, deuteranomaly and tritanomaly. The effect ranges from very mild to close to dichromacy, which is why a single label says little about everyday experience.',
          'Dichromacy means one cone type is missing, leaving two. The names are protanopia, deuteranopia and tritanopia. These are the "strong" cases.',
          'Monochromacy means little or no cone function. Complete achromatopsia is associated with vision based mainly on lightness, often with strong sensitivity to bright light and reduced sharpness. It is a different kind of condition from the red-green types, not simply a stronger version of them.',
        ],
      },
      {
        heading: 'Inheritance and who is affected',
        paragraphs: [
          'The genes for the L and M pigments lie on the X chromosome, which is why red-green differences are more common in males than in females. Blue-yellow differences are inherited differently and are much rarer. Color vision can also change because of eye disease, medication or injury.',
          'This site does not quote prevalence figures. Reported percentages vary with the population studied and the test used, and a number is not needed to use the tools here. If you need one, take it from a named clinical or epidemiological source.',
        ],
      },
      {
        heading: 'What OptiFlip offers',
        paragraphs: [
          'The Human Vision Lab offers eight modes: normal vision, three anomalous (with a severity slider), three dichromacies and a grayscale approximation of achromatopsia. Rare types are marked as such. Blue cone monochromacy is deliberately not offered; see the article on how the simulation works.',
        ],
      },
      {
        heading: 'Limits',
        paragraphs: [
          'A simulation shows a typical case computed by a published model. Two people with the same diagnosis can differ, and no simulation can show your own experience. Only an eye-care professional using calibrated clinical tests can assess color vision, and OptiFlip is not a diagnostic tool.',
        ],
      },
    ],
    sources: [MACHADO_2009, VIENOT_1999],
  },
  {
    slug: 'how-the-simulation-works',
    title: 'How the simulation works',
    summary: 'Linear RGB, 3x3 matrices, severity tables and interpolation: what happens to each pixel, and where the approximations are.',
    category: 'Technology',
    readMinutes: 5,
    keywords: ['matrix', 'linear rgb', 'gamma', 'machado', 'severity', 'interpolation', 'tritan', 'achromatopsia', 'camera'],
    sections: [
      {
        heading: 'The short version',
        paragraphs: [
          'Each pixel is converted from the gamma-encoded sRGB values stored in an image to linear light, multiplied by a 3x3 matrix that depends on the chosen mode, and converted back. Everything runs in your browser, on your own pixels.',
        ],
      },
      {
        heading: 'Why linear RGB',
        paragraphs: [
          'The numbers in an ordinary image are gamma-encoded: they are not proportional to the amount of light. Cone responses are, to a good approximation, proportional to light, so the matrix is applied to linear values. Applying it directly to encoded values would give wrong colors, especially in darker regions. OptiFlip converts with a lookup table, applies the matrix, clamps to the displayable range and converts back.',
        ],
      },
      {
        heading: 'The Machado, Oliveira and Fernandes tables',
        paragraphs: [
          'The matrices come from Machado, Oliveira and Fernandes (2009). Their model treats anomalous trichromacy as a shift in the peak sensitivity of one cone type and dichromacy as the extreme case. Severity runs from 0 (typical vision) to 1.0 (dichromacy), and the authors publish one matrix for each of protan, deutan and tritan at each step of 0.1.',
          'For a severity between two table entries, OptiFlip linearly interpolates between the two nearest matrices, as the authors recommend. The intermediate matrices are not a simple blend of the identity and the severity 1.0 matrix, so the slider uses the table rather than a shortcut.',
        ],
      },
      {
        heading: 'Dichromacy blend and achromatopsia',
        paragraphs: [
          'For the dichromacy modes the slider is different: it blends the full severity 1.0 result with the original image, so 0% is the original and 100% is the full simulation. This is a visual blend, not a model of partial deficiency; use the anomalous modes for that.',
          'Achromatopsia is approximated by copying relative luminance, computed in linear light with Rec. 709 weights (0.2126, 0.7152, 0.0722), into all three channels. It is not a validated model, and it does not reproduce light sensitivity, reduced acuity or the way rods respond to brightness.',
        ],
      },
      {
        heading: 'Why tritan is the weaker simulation',
        paragraphs: [
          'The tritan modes use the same published family of tables, but OptiFlip documents them as having less supporting validation than the red-green ones, and descriptions of how tritan vision looks vary more between sources. The interface marks them as rare and especially approximate.',
        ],
      },
      {
        heading: 'Why blue cone monochromacy is not offered',
        paragraphs: [
          'Blue cone monochromacy involves vision based on S cones and rods. A matrix on display colors cannot represent that, because rod behavior, low acuity and light sensitivity are central to the condition. This build has no verified source to implement it from, so offering a picture would imply knowledge that it does not have.',
        ],
      },
      {
        heading: 'Camera and display caveats',
        paragraphs: [],
        bullets: [
          'Cameras apply automatic white balance, exposure and compression before OptiFlip sees a frame.',
          'The pipeline assumes sRGB input and a display that behaves roughly like sRGB. Wide-gamut or heavily tinted screens change what you see.',
          'Night modes, lighting and your own adaptation change how colors look on a screen.',
          'Severity is a model parameter. It is not a clinical grade, and it does not map to a diagnosis.',
        ],
      },
    ],
    sources: [MACHADO_2009, VIENOT_1999],
  },
  {
    slug: 'designing-for-colour-vision-differences',
    title: 'Designing for colour vision differences',
    summary: 'Practical rules: never use color alone, add labels, patterns and shapes, and understand why contrast is not the same as distinguishability.',
    category: 'Design',
    readMinutes: 4,
    keywords: ['design', 'accessibility', 'okabe-ito', 'palette', 'labels', 'patterns', 'charts'],
    sections: [
      {
        heading: 'Rule one: do not rely on color alone',
        paragraphs: [
          'If color is the only thing that tells two items apart, anyone who cannot separate those two colors loses the information. WCAG 2.2 states this as a requirement (Use of Color). The fix is almost always to add a second cue.',
        ],
        bullets: [
          'Label directly: write the category name next to the item instead of using a separate legend.',
          'Use shape or marker: circles, squares and triangles in a chart.',
          'Use pattern or texture: hatching in bars and map regions.',
          'Use position and order: place related items consistently.',
          'Add text to status colors: "Error", "Success", not just red and green.',
        ],
      },
      {
        heading: 'Contrast is not the same as distinguishability',
        paragraphs: [
          'A contrast ratio compares the lightness of two colors. Two colors with high lightness contrast stay distinguishable for nearly everyone, whatever their hue. Two colors with similar lightness, such as a mid red and a mid green, can have a low contrast ratio and also be hard to tell apart for red-green differences. Conversely, a pair can pass a contrast check and still be confused if lightness is the only thing separating them in a legend.',
          'The practical tactic is to vary lightness as well as hue. Check your design under the Human Vision Lab modes and in grayscale.',
        ],
      },
      {
        heading: 'Choose a palette designed for this',
        paragraphs: [
          'Okabe and Ito (2008) published a set of eight colors chosen to remain distinguishable across common types of color vision difference, and it is widely used in scientific figures. It is available in the Palette Explorer. A good palette helps, but it does not replace labels: even these colors can be confused at small sizes, thin lines or low lightness differences.',
        ],
      },
      {
        heading: 'Common situations',
        paragraphs: [
          'Charts: label lines at their ends rather than in a legend, and vary line style as well as color. For bars, use direct value labels or hatching. For maps, use a sequential palette that changes in lightness, not a rainbow.',
          'Status and forms: pair color with an icon and a word. A red border on an invalid field is invisible to some users unless an error message appears in text as well.',
          'Links in body text: underline them or give them another cue, because a color change between link and surrounding text is often too small to notice. The WCAG guidance on Use of Color describes underlining, or sufficient contrast against the surrounding text, as ways to keep in-text links distinguishable.',
          'Games and interfaces: avoid asking people to match or sort by hue alone. Give each item a symbol or number.',
        ],
      },
      {
        heading: 'Check, then test with people',
        paragraphs: [
          'Use the Accessibility page to check pairs and images under every simulation and see which pairs are flagged as confusable. The check is a heuristic based on a modelled simulation. It cannot replace testing with people who have color vision differences.',
        ],
      },
      {
        heading: 'Limits',
        paragraphs: [
          'The advice here is general. Different audiences, media and lighting conditions need their own checks, and no simulation covers every person or every screen.',
        ],
      },
    ],
    sources: [WCAG_22, OKABE_ITO_2008, VIENOT_1999],
  },
  {
    slug: 'wcag-contrast-explained',
    title: 'WCAG contrast, explained',
    summary: 'Relative luminance, the 4.5:1, 3:1 and 7:1 thresholds, what counts as large text and how UI components are treated in WCAG 2.2.',
    category: 'Design',
    readMinutes: 4,
    keywords: ['wcag', 'contrast', 'luminance', '4.5', '7', 'aa', 'aaa', 'large text', 'ui components'],
    sections: [
      {
        heading: 'What the ratio measures',
        paragraphs: [
          'WCAG measures contrast as the ratio of the relative luminance of the lighter color to that of the darker color, each offset by 0.05: (L1 + 0.05) / (L2 + 0.05). The ratio runs from 1:1 (identical) to 21:1 (black on white).',
        ],
      },
      {
        heading: 'Relative luminance',
        paragraphs: [
          'Relative luminance is a measure of how bright a color is, from 0 (black) to 1 (white). Each sRGB channel is first converted to linear light, then combined as 0.2126 R + 0.7152 G + 0.0722 B. Green contributes most because our eyes are most sensitive to it.',
          'WCAG text writes the sRGB linearisation threshold as 0.03928, while the sRGB standard value is 0.04045. OptiFlip uses 0.04045. For ordinary 8-bit colors no channel value lies between the two thresholds, so the results are identical.',
        ],
      },
      {
        heading: 'The thresholds',
        paragraphs: [],
        bullets: [
          'AA, normal text: at least 4.5:1.',
          'AA, large text: at least 3:1.',
          'AAA, normal text: at least 7:1.',
          'AAA, large text: at least 4.5:1.',
          'AA, user interface components and meaningful graphics (Non-text Contrast): at least 3:1 against adjacent colors.',
        ],
      },
      {
        heading: 'What counts as large text',
        paragraphs: [
          'Large text is at least 18 point (about 24 CSS pixels) regular weight, or at least 14 point (about 18.66 CSS pixels) bold. OptiFlip compares ratios unrounded: a ratio of 4.49 does not pass 4.5.',
        ],
      },
      {
        heading: 'Worked example',
        paragraphs: [
          'Black text on a white background has relative luminances of 0 and 1, so the ratio is (1 + 0.05) / (0 + 0.05) = 21. A mid-gray such as #777777 on white comes to about 4.48, just under the AA limit for normal text, while #767676 comes to about 4.54 and passes. This is why light gray placeholder text is a common failure.',
          'Contrast is measured between the actual rendered foreground and background colors. Text over an image or gradient needs the check against the worst part of the background it covers, not an average.',
        ],
      },
      {
        heading: 'Related WCAG 2.2 criteria',
        paragraphs: [],
        bullets: [
          'Contrast (Minimum): the 4.5:1 and 3:1 text thresholds above.',
          'Contrast (Enhanced): the stricter 7:1 and 4.5:1 level.',
          'Non-text Contrast: 3:1 for the visual information needed to identify controls and their states, and for graphics needed to understand content.',
          'Use of Color: color must not be the only way of conveying information. Contrast ratios do not satisfy this on their own.',
        ],
      },
      {
        heading: 'What the ratio does not tell you',
        paragraphs: [
          'A ratio says nothing about color-vision differences, text weight, font, anti-aliasing, glare or the user’s display. It is one required check, not a full accessibility review. Some designs pass the numbers and still read poorly, and some readers need more than the minimum.',
        ],
      },
      {
        heading: 'Try it',
        paragraphs: [
          'The Colour & Contrast page computes these ratios for any pair and suggests adjustments that reach a chosen level. The suggestion is a starting point; judge the result by eye and in context.',
        ],
      },
    ],
    sources: [WCAG_22],
  },
  {
    slug: 'how-animals-see',
    title: 'How animals see',
    summary: 'Receptor peaks, evidence tiers A, B and C, why a screen cannot show ultraviolet, and why every animal view here is a model.',
    category: 'Basics',
    readMinutes: 5,
    keywords: ['animals', 'dog', 'bird', 'uv', 'oil droplets', 'tapetum', 'acuity', 'tiers', 'lambda max'],
    sections: [
      {
        heading: 'Peaks, not pictures',
        paragraphs: [
          'Science can measure which wavelength each photoreceptor class absorbs best, its peak (lambda-max), and sometimes how many types an animal has. It cannot measure what an animal experiences. The Animal Vision Lab therefore shows what an animal’s receptors can and cannot tell apart, using the best published peaks, and labels everything as a model.',
        ],
      },
      {
        heading: 'Evidence tiers',
        paragraphs: ['Each species is given a tier that states how much of the picture is backed by a source.'],
        bullets: [
          'Tier A, model-based: every cone peak used is backed by a cited source, so a receptor-catch model can be computed.',
          'Tier B, conceptual: only some values are sourced, or they are behavioural or category-level. Shown as an indicative illustration, not a measured model.',
          'Tier C, profile only: no verified spectral data in this catalogue yet. A text profile only; no image transform is offered.',
        ],
      },
      {
        heading: 'Why a screen cannot show ultraviolet',
        paragraphs: [
          'A screen emits red, green and blue light and no ultraviolet. Many insects, birds and fish have receptors sensitive to UV, but a screen cannot stimulate them, and showing UV as an invented color would be misleading. The lab says in words that UV sensitivity exists and does not draw it. Humans see little UV because the lens and other ocular media absorb most of it.',
        ],
      },
      {
        heading: 'Beyond the peak: things the model leaves out',
        paragraphs: [],
        bullets: [
          'Oil droplets: colored droplets in the cones of birds and some other animals filter light before it reaches the pigment and narrow the effective sensitivity. They are not modelled.',
          'Tapetum: a reflective layer behind the retina in many nocturnal animals, including dogs and cats, that gives receptors a second chance to catch light. It helps in dim light and does not change which colors can be told apart.',
          'Acuity: sharpness differs widely between species. A color model does not blur the image.',
          'Rods, noise and brain processing: how receptor signals are combined is largely unknown for most species.',
          'Number of receptors: many birds have four cone types, some insects have three, and a few crustaceans have many more. Only the two-receptor case has an image preview here.',
        ],
      },
      {
        heading: 'Why this is a model, not an experience',
        paragraphs: [
          'Knowing that a dog has two cone types tells us which colors a dog’s receptors can separate, and so which pairs are likely to look alike. It does not tell us what it is like to be a dog. Behavioural tests can support or challenge the inference. The words used throughout the lab are "may", "can tell apart" and "model", and that is deliberate.',
        ],
      },
      {
        heading: 'Where the data come from',
        paragraphs: [
          'Every species page lists its sources, and the Evidence & Science article lists them all. Where two values from one source disagree, the entry stays at Tier B and says so.',
        ],
      },
    ],
    sources: [
      {
        authors: 'Jacobs GH',
        year: 2009,
        title: 'Evolution of colour vision in mammals',
        venue: 'Philosophical Transactions of the Royal Society B 364(1531):2957–2967',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2781854',
      },
      {
        authors: 'Hart NS, Hunt DM',
        year: 2007,
        title: 'Avian visual pigments: characteristics, spectral tuning, and evolution',
        venue: 'The American Naturalist 169(S1):S7–S26',
        url: 'https://core.ac.uk/download/15034086.pdf',
      },
      {
        authors: 'Hunt DM, Carvalho LS, Cowing JA, Davies WL',
        year: 2009,
        title: 'Evolution and spectral tuning of visual pigments in birds and mammals',
        venue: 'Philosophical Transactions of the Royal Society B 364(1531):2941–2955',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2781856',
      },
    ],
  },
  {
    slug: 'evidence-and-science',
    title: 'Evidence & Science',
    summary: 'The methods behind every simulation, what is verified, what is approximated, and what is still unverified.',
    category: 'Evidence & Science',
    readMinutes: 6,
    keywords: ['evidence', 'science', 'sources', 'govardovskii', 'brettel', 'machado', 'verification', 'limitations', 'tiers'],
    sections: [
      {
        heading: 'How to read this page',
        paragraphs: [
          'OptiFlip is an educational tool. This page lists the methods in use, the source for each, and what the tools do not do. "Implemented from a published method" means the code follows the cited method. It does not mean the output is a clinically validated reproduction of anything.',
          'The table below lists each simulation or model with its source and limitation.',
        ],
      },
      {
        heading: 'Human color vision: what is verified',
        paragraphs: [
          'The severity tables in the code are those of Machado, Oliveira and Fernandes (2009), entered at 0.1 steps for protan, deutan and tritan, with linear interpolation between entries. The matrices are applied to linear RGB. The Brettel and Viénot lineage of dichromat simulation (Brettel, Viénot and Mollon 1997; Viénot, Brettel and Mollon 1999) is the background for the full dichromacy case. The WCAG contrast math follows the WCAG 2.2 definitions.',
        ],
      },
      {
        heading: 'What is approximated',
        paragraphs: [],
        bullets: [
          'Achromatopsia is a luminance copy, not a validated model.',
          'The dichromacy blend slider is a visual device.',
          'Tritan modes have less supporting validation than red-green.',
          'Camera frames are processed as if they were sRGB; real cameras and displays differ.',
          'ΔE (CIE76) and confusable-pair detection are heuristics.',
        ],
      },
      {
        heading: 'Animal vision: the template',
        paragraphs: [
          'For each receptor, the lab draws a relative sensitivity curve from its peak using the Govardovskii et al. (2000) template for A1-based visual pigments, which has an alpha band and a smaller beta band. The constants used in the code are those as restated in Stavenga (2010).',
          'Verification note: the constants were cross-checked through Stavenga (2010) and were not re-read from the original Govardovskii et al. paper in this build.',
        ],
      },
      {
        heading: 'Animal vision: the dichromat projection',
        paragraphs: [
          'For a species with two sourced cone peaks, the lab computes how strongly each receptor responds to each display primary, normalised so white gives every receptor the same response. It then draws each pixel as the color in a plane spanned by white and pure blue that would produce the same two responses. This is a Brettel-style projection onto the blue-yellow plane. The original dichromat method is Brettel, Viénot and Mollon (1997).',
        ],
      },
      {
        heading: 'The display-primary assumption',
        paragraphs: [
          'The model treats the three display primaries as narrow Gaussian emitters at 610 nm (width 14 nm), 540 nm (18 nm) and 450 nm (12 nm). These are typical-LCD assumptions, not a measurement of any screen. A real display changes the numbers, though not the overall pattern.',
        ],
      },
      {
        heading: 'Known unverified items',
        paragraphs: [],
        bullets: [
          'Tiger, eagle and other raptors, bumblebee, dragonfly, and sharks and octopuses: no verified spectral data in this catalogue. Text profiles only (Tier C); tiger and bumblebee are offered at most through a clearly labelled relative.',
          'Domestic cat and honeybee are Tier B. The cat preview uses behavioural sensitivity peaks, not measured pigment peaks. The honeybee green value is 544 nm in the text of its source and 556 nm in a figure caption of the same paper, and the preview omits the UV receptor.',
          'Dog peaks are reported as approximate in papers that may trace back to earlier measurements that were not opened here.',
          'Human peaks: the source publishes several slightly different sets; one is used for reference curves.',
          'No acuity, oil-droplet, rod, ocular-media or UV modelling exists in any animal preview.',
        ],
      },
      {
        heading: 'What would change this page',
        paragraphs: [
          'If a value can be checked against its original paper, its entry can move up a tier. If a source is wrong, the entry should be corrected rather than defended. The sources used for the animal data are listed below.',
        ],
      },
    ],
    sources: [MACHADO_2009, VIENOT_1999, BRETTEL_1997, GOVARDOVSKII_2000, STAVENGA_2010, WCAG_22, ...ANIMAL_SOURCES],
  },
];

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export const GLOSSARY: readonly GlossaryTerm[] = [
  { term: 'Achromatopsia', definition: 'Little or no cone function, so vision relies mainly on lightness. OptiFlip only approximates it by removing color.' },
  { term: 'Anomalous trichromacy', definition: 'All three cone types are present, but one has a shifted sensitivity. Named protanomaly, deuteranomaly or tritanomaly.' },
  { term: 'Cone', definition: 'A photoreceptor that works in brighter light and supports color vision. Humans typically have L, M and S cones.' },
  { term: 'Confusable pair', definition: 'Two colors that a given simulation renders as too similar to tell apart reliably. OptiFlip flags them with a heuristic.' },
  { term: 'Contrast ratio', definition: 'The WCAG measure (L1 + 0.05) / (L2 + 0.05) comparing the relative luminance of two colors, from 1:1 to 21:1.' },
  { term: 'Delta E', definition: 'A number for how different two colors look. OptiFlip uses CIE76 (ΔE76), the straight-line distance between two colors in CIELAB space; values below about 2 are hard to notice and larger values are easier to see.' },
  { term: 'Deuteranopia', definition: 'Dichromacy from absent M (medium-wavelength) cone function. Greens and reds move closer together.' },
  { term: 'Dichromacy', definition: 'Color vision based on two cone types because one is missing. Named protanopia, deuteranopia or tritanopia.' },
  { term: 'Display primaries', definition: 'The red, green and blue light a screen emits. The animal model assumes simple Gaussian shapes for them.' },
  { term: 'Gamma', definition: 'The nonlinear encoding of image values, so that stored numbers are not proportional to light. Simulations convert to linear light first.' },
  { term: 'L, M and S cones', definition: 'Cones sensitive to long, medium and short wavelengths, roughly red-yellow, green and blue-violet.' },
  { term: 'Lab (CIE L*a*b*)', definition: 'A color space designed so that distances roughly track perceived differences. Used for ΔE.' },
  { term: 'Lambda-max', definition: 'The wavelength at which a photopigment or receptor is most sensitive; its spectral peak.' },
  { term: 'Evidence tier', definition: 'OptiFlip\'s label for how well an animal\'s vision is supported by cited data: A (model-based), B (conceptual or partly sourced) or C (profile only).' },
  { term: 'Linear RGB', definition: 'RGB values proportional to light intensity, obtained by undoing the sRGB gamma encoding. Matrices are applied here.' },
  { term: 'Metamers', definition: 'Different light spectra that produce the same cone responses and so look the same.' },
  { term: 'Oil droplet', definition: 'A colored droplet in the cones of birds and some other animals that filters light and narrows the sensitivity. Not modelled in OptiFlip.' },
  { term: 'Protanopia', definition: 'Dichromacy from absent L (long-wavelength) cone function. Reds look darker and are confused with greens and browns.' },
  { term: 'Relative luminance', definition: 'A measure of brightness from 0 to 1, computed from linear RGB as 0.2126 R + 0.7152 G + 0.0722 B.' },
  { term: 'Rod', definition: 'A photoreceptor that is very sensitive and works in dim light. With one rod type, rods alone do not signal color.' },
  { term: 'Severity', definition: 'In the Machado model, a parameter from 0 to 1 that shifts a cone’s sensitivity. It is a model parameter, not a clinical grade.' },
  { term: 'Spectral sensitivity', definition: 'How strongly a receptor responds to each wavelength of light.' },
  { term: 'Tapetum', definition: 'A reflective layer behind the retina in many nocturnal animals that sends light back through the receptors. Does not change color discrimination.' },
  { term: 'Template (visual pigment)', definition: 'A formula that draws a pigment’s sensitivity curve from its peak. The lab uses the Govardovskii et al. (2000) A1 template.' },
  { term: 'Trichromacy', definition: 'Color vision based on three receptor types, so any light reduces to three numbers.' },
  { term: 'Tritanopia', definition: 'Dichromacy from absent S (short-wavelength) cone function. Blues and greens, and yellows and pinks, can be confused.' },
  { term: 'ΔE (delta E)', definition: 'A number for the difference between two colors in Lab space. OptiFlip uses the simple CIE76 version, a rough measure.' },
];
