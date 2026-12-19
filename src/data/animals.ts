import type { Tier } from '../components/ui/TierBadge';

export type AnimalGroup = 'Mammal' | 'Bird' | 'Insect' | 'Fish' | 'Other invertebrate';

export interface Receptor {
  label: string;
  /** Peak wavelength in nm, or null where the source gives only a category. */
  peakNm: number | null;
  /** True when the number is not a pigment peak (for example a behavioural sensitivity peak). */
  indicative?: boolean;
}

export interface Source {
  authors: string;
  year: number;
  title: string;
  venue: string;
  url: string;
}

export interface Animal {
  id: string;
  name: string;
  scientific: string;
  group: AnimalGroup;
  tier: Tier;
  summary: string;
  receptors: Receptor[];
  /**
   * Peaks (nm) used for the image preview, or null when no preview is offered.
   * Exactly two visible-range peaks are needed by the model.
   */
  preview: { peaksNm: [number, number]; note: string } | null;
  uv: string;
  acuityAndLight: string;
  uncertainty: string;
  /** For profile-only entries: the closest catalogued relative, offered only as a clearly labelled proxy. */
  proxyId?: string;
  sources: Source[];
}

const JACOBS_2009: Source = {
  authors: 'Jacobs GH',
  year: 2009,
  title: 'Evolution of colour vision in mammals',
  venue: 'Philosophical Transactions of the Royal Society B 364(1531):2957–2967',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2781854',
};
const HART_HUNT_2007: Source = {
  authors: 'Hart NS, Hunt DM',
  year: 2007,
  title: 'Avian visual pigments: characteristics, spectral tuning, and evolution',
  venue: 'The American Naturalist 169(S1):S7–S26',
  url: 'https://core.ac.uk/download/15034086.pdf',
};
const HUNT_2009: Source = {
  authors: 'Hunt DM, Carvalho LS, Cowing JA, Davies WL',
  year: 2009,
  title: 'Evolution and spectral tuning of visual pigments in birds and mammals',
  venue: 'Philosophical Transactions of the Royal Society B 364(1531):2941–2955',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2781856',
};

export const ANIMAL_GROUPS: readonly AnimalGroup[] = ['Mammal', 'Bird', 'Insect', 'Fish', 'Other invertebrate'];

export const ANIMALS: readonly Animal[] = [
  {
    id: 'human',
    name: 'Human (reference)',
    scientific: 'Homo sapiens',
    group: 'Mammal',
    tier: 'A',
    summary: 'The reference case: three cone types sensitive to long, middle and short wavelengths. The Human Vision Lab covers variations within human colour vision.',
    receptors: [
      { label: 'S cone', peakNm: 416.9 },
      { label: 'M cone', peakNm: 529.8 },
      { label: 'L cone', peakNm: 551.9 },
    ],
    preview: null,
    uv: 'The lens and other ocular media absorb most ultraviolet light.',
    acuityAndLight: 'Not summarised here; see the sources.',
    uncertainty:
      'The source publishes several slightly different peak sets, depending on the template, the L-cone ser180/ala180 variant and whether a number is a pigment peak or a corneal spectral-sensitivity peak. The values shown are one of those sets and are used only for the reference curves.',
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
    id: 'dog',
    name: 'Dog',
    scientific: 'Canis lupus familiaris',
    group: 'Mammal',
    tier: 'A',
    summary: 'Dogs have two cone types: one most sensitive to blue-violet light near 429 nm and one near 555 nm. Blues and yellows stay distinct, while reds and greens tend to merge.',
    receptors: [
      { label: 'S cone', peakNm: 429 },
      { label: 'L/M cone', peakNm: 555 },
    ],
    preview: { peaksNm: [429, 555], note: 'Two-cone model from the two sourced peaks.' },
    uv: 'The short-wavelength cone is in the blue-violet range (listed as S, not UV, in the review).',
    acuityAndLight:
      'One study states that the measured cone density supports estimates of acuity up to about 20/65. No cycles-per-degree value was verified. Rods dominate in dim light, and the retina has a tapetum.',
    uncertainty:
      'The two peaks are reported as approximate in papers that likely trace back to the same earlier measurements, which were not opened here. Rod peak, field of view and a cycles-per-degree acuity were not verified.',
    sources: [
      {
        authors: 'Mowat FM, Petersen-Jones SM, Williamson H, et al.',
        year: 2008,
        title: 'Topographical characterization of cone photoreceptors and the area centralis of the canine retina',
        venue: 'Molecular Vision 14:2518–2527',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2610288',
      },
      {
        authors: 'Kasparson AA, Badridze J, Maximov VV',
        year: 2013,
        title: 'Colour cues proved to be more informative for dogs than brightness',
        venue: 'Proceedings of the Royal Society B 280(1766):20131356',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3730601',
      },
      JACOBS_2009,
    ],
  },
  {
    id: 'cat',
    name: 'Domestic cat',
    scientific: 'Felis catus',
    group: 'Mammal',
    tier: 'B',
    summary: 'Cats appear to use blue-sensitive and green-yellow-sensitive cones in bright light and a rod-based mechanism in dim light.',
    receptors: [
      { label: 'Blue-sensitive mechanism (behavioural peak)', peakNm: 454, indicative: true },
      { label: 'Green-sensitive mechanism (behavioural peak)', peakNm: 561, indicative: true },
      { label: 'Rod-mediated mechanism (dim light)', peakNm: 497, indicative: true },
    ],
    preview: { peaksNm: [454, 561], note: 'Indicative only: these are behavioural sensitivity peaks, not measured pigment peaks.' },
    uv: 'Listed in the S (not UV) category in the review.',
    acuityAndLight: 'A rod-based mechanism near 497 nm dominates on dim backgrounds. Acuity was not verified.',
    uncertainty:
      'The values are psychophysical sensitivity maxima that depend on the background, not microspectrophotometry pigment peaks. For that reason this entry stays Tier B, and the preview is an illustration only.',
    sources: [
      {
        authors: 'Loop MS, Millican CL, Thomas SR',
        year: 1987,
        title: 'Photopic spectral sensitivity of the cat',
        venue: 'Journal of Physiology 382:537–553',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1183040',
      },
      JACOBS_2009,
    ],
  },
  {
    id: 'tiger',
    name: 'Tiger',
    scientific: 'Panthera tigris',
    group: 'Mammal',
    tier: 'C',
    summary: 'No verified spectral data for tigers were found for this catalogue. The domestic cat is the closest catalogued relative and can be viewed as a clearly labelled proxy.',
    receptors: [],
    preview: null,
    proxyId: 'cat',
    uv: 'Not verified.',
    acuityAndLight: 'Not verified.',
    uncertainty:
      'The mammal review used here has no tiger entry. Treating a domestic cat as a tiger would be an assumption, so the proxy is labelled as such and kept separate.',
    sources: [JACOBS_2009],
  },
  {
    id: 'deer',
    name: 'White-tailed deer',
    scientific: 'Odocoileus virginianus',
    group: 'Mammal',
    tier: 'B',
    summary: 'A mammal review lists white-tailed deer with a short-wavelength (violet-blue) cone and a middle-wavelength cone, which means two cone types.',
    receptors: [
      { label: 'S cone (category only, 400–450 nm)', peakNm: null },
      { label: 'M cone (category only, 510–540 nm)', peakNm: null },
    ],
    preview: null,
    uv: 'Listed as S, not UV.',
    acuityAndLight: 'Not verified.',
    uncertainty: 'Only category-level data were verified, with no exact peaks, so no numerical model or preview is offered. A 1994 electrophysiology paper exists but was not opened, so it is not cited.',
    sources: [JACOBS_2009],
  },
  {
    id: 'horse',
    name: 'Horse',
    scientific: 'Equus ferus caballus',
    group: 'Mammal',
    tier: 'A',
    summary: 'Horses have two cone types, near 428 nm (violet-blue) and 539 nm (green-yellow), consistent with dichromatic colour vision.',
    receptors: [
      { label: 'S cone', peakNm: 428 },
      { label: 'M/L cone', peakNm: 539 },
    ],
    preview: { peaksNm: [428, 539], note: 'Two-cone model from the two sourced peaks.' },
    uv: 'Listed as S, not UV, in the review.',
    acuityAndLight: 'Not verified.',
    uncertainty: 'The values come from electroretinogram flicker photometry of cone mechanisms rather than microspectrophotometry, and were read from a journal-page summary. Treat them as approximate.',
    sources: [
      {
        authors: 'Carroll J, Murphy CJ, Neitz M, Hoeve JN, Neitz J',
        year: 2001,
        title: 'Photopigment basis for dichromatic color vision in the horse',
        venue: 'Journal of Vision 1(2):80–87',
        url: 'https://pubmed.ncbi.nlm.nih.gov/12678603/',
      },
      JACOBS_2009,
    ],
  },
  {
    id: 'cattle',
    name: 'Cattle',
    scientific: 'Bos taurus',
    group: 'Mammal',
    tier: 'B',
    summary: 'Electroretinogram work found the photopigment basis for dichromatic colour vision in cattle, goats and sheep.',
    receptors: [
      { label: 'S cone (category only)', peakNm: null },
      { label: 'L cone (category only)', peakNm: null },
    ],
    preview: null,
    uv: 'Listed as S, not UV.',
    acuityAndLight: 'Not verified.',
    uncertainty: 'Only a summary of the 1998 abstract was available, so peak values were not verified.',
    sources: [
      {
        authors: 'Jacobs GH, Deegan JF II, Neitz J',
        year: 1998,
        title: 'Photopigment basis for dichromatic color vision in cows, goats, and sheep',
        venue: 'Visual Neuroscience 15:581–584',
        url: 'https://hilo.hawaii.edu/maunakea/library/ref/1802',
      },
      JACOBS_2009,
    ],
  },
  {
    id: 'rabbit',
    name: 'Rabbit',
    scientific: 'Oryctolagus cuniculus',
    group: 'Mammal',
    tier: 'B',
    summary: 'A mammal review lists rabbits with a short-wavelength and a middle-wavelength cone opsin.',
    receptors: [
      { label: 'S cone (category only)', peakNm: null },
      { label: 'M cone (category only)', peakNm: null },
    ],
    preview: null,
    uv: 'Listed as S, not UV.',
    acuityAndLight: 'Not verified.',
    uncertainty: 'No peak wavelength was verified, and no rabbit-specific primary source was opened.',
    sources: [JACOBS_2009],
  },
  {
    id: 'mouse',
    name: 'House mouse',
    scientific: 'Mus musculus',
    group: 'Mammal',
    tier: 'A',
    summary: 'Mice have a cone peaking in the ultraviolet near 360 nm and one in the green near 508 nm, plus rods near 498 nm.',
    receptors: [
      { label: 'S cone (UV)', peakNm: 360 },
      { label: 'M cone', peakNm: 508 },
      { label: 'Rod', peakNm: 498 },
    ],
    preview: null,
    uv: 'Yes: the short-wavelength cone peaks in the ultraviolet. A screen emits no UV, so it cannot be shown here.',
    acuityAndLight: 'Not verified.',
    uncertainty:
      'Mouse cones co-express both opsins to varying degrees, so the two classes are not cleanly separated across the retina. Ocular-media UV transmission was not verified. No image preview is offered because one of the two cones is UV-driven.',
    sources: [
      {
        authors: 'Nikonov SS, Kholodenko R, Lem J, Pugh EN Jr',
        year: 2006,
        title: 'Physiological features of the S- and M-cone photoreceptors of wild-type mice from single-cell recordings',
        venue: 'Journal of General Physiology 127(4):359–374',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2151510',
      },
      HUNT_2009,
    ],
  },
  {
    id: 'rat',
    name: 'Rat',
    scientific: 'Rattus norvegicus',
    group: 'Mammal',
    tier: 'B',
    summary: 'Rats have an ultraviolet-sensitive cone and a middle-wavelength cone, and a retina that is overwhelmingly rods (about 1% cones).',
    receptors: [
      { label: 'UV cone (category only, below 400 nm)', peakNm: null },
      { label: 'M cone (category only, 510–540 nm)', peakNm: null },
    ],
    preview: null,
    uv: 'Yes: the short-wavelength pigment is in the UV class.',
    acuityAndLight: 'Roughly 1% of retinal photoreceptors are cones (rod-dominated).',
    uncertainty: 'No numerical peak was verified for the rat.',
    sources: [JACOBS_2009],
  },
  {
    id: 'squirrel',
    name: 'Ground squirrel',
    scientific: 'Spermophilus sp. (species not specified in the source)',
    group: 'Mammal',
    tier: 'B',
    summary: 'Ground squirrels have two cone types and an unusually cone-rich retina (about 86% cones).',
    receptors: [
      { label: 'S cone (category only)', peakNm: null },
      { label: 'M cone (category only)', peakNm: null },
    ],
    preview: null,
    uv: 'Listed as S, not UV.',
    acuityAndLight: 'A cone-rich, daytime retina (about 86% cones).',
    uncertainty: 'No peak wavelength was verified. The review labels this row Spermophilus; tree squirrels differ.',
    sources: [JACOBS_2009],
  },
  {
    id: 'honeybee',
    name: 'Honeybee',
    scientific: 'Apis mellifera',
    group: 'Insect',
    tier: 'B',
    summary: 'Honeybees have three photoreceptor types: ultraviolet (about 344 nm), blue (about 436 nm) and green (about 544 nm). Small targets are detected mainly through the green receptor.',
    receptors: [
      { label: 'UV receptor', peakNm: 344 },
      { label: 'Blue receptor', peakNm: 436 },
      { label: 'Green receptor', peakNm: 544 },
    ],
    preview: {
      peaksNm: [436, 544],
      note: 'Shows only the blue and green receptors. The UV receptor, which a screen cannot stimulate, is left out.',
    },
    uv: 'Yes: an ultraviolet receptor near 344 nm. A screen emits no UV, so it is not shown.',
    acuityAndLight:
      'Interommatidial angles in the frontal eye are about 0.9° (horizontal) and 1.6° (vertical). Behavioural detection thresholds are about 5° (achromatic) and about 15° (chromatic).',
    uncertainty:
      'The green-receptor value is 544 nm in the text of the source but 556 nm in a figure caption of the same paper, so this entry stays Tier B until that is resolved.',
    sources: [
      {
        authors: 'Hempel de Ibarra N, Vorobyev M, Menzel R',
        year: 2014,
        title: 'Mechanisms, functions and ecology of colour vision in the honeybee',
        venue: 'Journal of Comparative Physiology A 200(6):411–433',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4035557',
      },
    ],
  },
  {
    id: 'bumblebee',
    name: 'Bumblebee',
    scientific: 'Bombus sp.',
    group: 'Insect',
    tier: 'C',
    summary: 'No verified bumblebee spectral data were obtained for this catalogue. Honeybee values are not substituted.',
    receptors: [],
    preview: null,
    proxyId: 'honeybee',
    uv: 'Not verified.',
    acuityAndLight: 'Not verified.',
    uncertainty: 'The honeybee review mentions bumblebee studies but gives no peak values, and copying honeybee numbers would be a guess.',
    sources: [],
  },
  {
    id: 'butterfly',
    name: 'Japanese yellow swallowtail',
    scientific: 'Papilio xuthus',
    group: 'Insect',
    tier: 'B',
    summary: 'This butterfly has six classes of spectral receptor spanning ultraviolet to red, in three types of ommatidia scattered at random across the retina.',
    receptors: [
      { label: 'UV, violet, blue, green, red and broadband classes (peaks not verified)', peakNm: null },
    ],
    preview: null,
    uv: 'Yes: a UV receptor class is described.',
    acuityAndLight: 'Not verified.',
    uncertainty: 'Peak wavelengths were not in the abstract page that was read. Screening pigments and a fluorescent pigment shape the actual sensitivities, so pigment peaks alone would be misleading.',
    sources: [
      {
        authors: 'Arikawa K',
        year: 2003,
        title: 'Spectral organization of the eye of a butterfly, Papilio',
        venue: 'Journal of Comparative Physiology A 189:791–800',
        url: 'https://link.springer.com/doi/10.1007/s00359-003-0454-7',
      },
    ],
  },
  {
    id: 'dragonfly',
    name: 'Dragonfly',
    scientific: 'Odonata',
    group: 'Insect',
    tier: 'C',
    summary: 'No verified spectral data were obtained for dragonflies in this catalogue.',
    receptors: [],
    preview: null,
    uv: 'Not verified.',
    acuityAndLight: 'Not verified.',
    uncertainty: 'No source was opened for this entry. It is listed so that the gap is visible rather than hidden.',
    sources: [],
  },
  {
    id: 'jumping-spider',
    name: 'Jumping spider',
    scientific: 'Hasarius adansoni',
    group: 'Other invertebrate',
    tier: 'B',
    summary: 'The principal eyes have a layered retina: green-sensitive receptors deepest and UV-sensitive receptors in the layers above, an arrangement used for judging depth.',
    receptors: [
      { label: 'Green-sensitive pigment (peak not verified)', peakNm: null },
      { label: 'UV-sensitive pigment (peak not verified)', peakNm: null },
    ],
    preview: null,
    uv: 'Yes: a UV-sensitive pigment is present in the principal eyes.',
    acuityAndLight: 'The principal-eye lens is described as high acuity, comparable to vertebrate eyes. No number was verified.',
    uncertainty: 'No peak wavelength was verified. Stimulus wavelengths mentioned in the source are lights used in experiments, not pigment peaks.',
    sources: [
      {
        authors: 'Nagata T, Arikawa K, Terakita A',
        year: 2013,
        title: 'Contribution of a visual pigment absorption spectrum to a visual function: depth perception in a jumping spider',
        venue: 'Biophysics 9:85–89',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4629671',
      },
    ],
  },
  {
    id: 'mantis-shrimp',
    name: 'Mantis shrimp',
    scientific: 'Odontodactylus scyllarus / Neogonodactylus oerstedii',
    group: 'Other invertebrate',
    tier: 'B',
    summary: 'Mantis shrimps have about 12 spectral photoreceptor types spanning below 300 nm to above 700 nm, tuned by pigments plus colour filters. That is far more channels than humans have.',
    receptors: [
      { label: 'UV pigment (earlier study)', peakNm: 330, indicative: true },
      { label: 'Row 4 distal violet receptor', peakNm: 429, indicative: true },
      { label: 'Row 3 distal tier (O. scyllarus)', peakNm: 529, indicative: true },
      { label: 'Row 3 proximal tier (O. scyllarus)', peakNm: 546, indicative: true },
    ],
    preview: null,
    uv: 'Yes: several UV classes, with sensitivities peaking between about 310 and 380 nm.',
    acuityAndLight: 'Not verified.',
    uncertainty:
      'These four values are examples, not a complete set. Filters shift the effective sensitivity beyond the pigment peak, and the sources disagree on the count (12 or 16) depending on what is counted. Whether many channels mean more colour discrimination is itself debated.',
    sources: [
      {
        authors: 'Cronin TW, Bok MJ, Marshall NJ, Caldwell RL',
        year: 2014,
        title: 'Filtering and polychromatic vision in mantis shrimps: themes in visible and ultraviolet vision',
        venue: 'Philosophical Transactions of the Royal Society B 369(1636):20130032',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3886321',
      },
      {
        authors: 'Streets A, England H, Marshall J',
        year: 2022,
        title: 'Colour vision in stomatopod crustaceans: more questions than answers',
        venue: 'Journal of Experimental Biology 225(6):jeb243699',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9001920',
      },
    ],
  },
  {
    id: 'goldfish',
    name: 'Goldfish',
    scientific: 'Carassius auratus',
    group: 'Fish',
    tier: 'B',
    summary: 'Goldfish cone pigments measured by microspectrophotometry peak near 455, 530 and 625 nm. They use the vitamin A2 chromophore.',
    receptors: [
      { label: 'S cone', peakNm: 455 },
      { label: 'M cone', peakNm: 530 },
      { label: 'L cone', peakNm: 625 },
    ],
    preview: null,
    uv: 'A fourth, UV, cone is often cited but was not verified here.',
    acuityAndLight: 'Not verified.',
    uncertainty: 'These A2 pigments need a different template from the A1 template used here, so no curves or preview are drawn for this entry.',
    sources: [
      {
        authors: 'Harosi FI, MacNichol EF Jr',
        year: 1974,
        title: 'Visual pigments of goldfish cones: spectral properties and dichroism',
        venue: 'Journal of General Physiology 63(3):279–304',
        url: 'https://rupress.org/jgp/article/63/3/279/12623/Visual-Pigments-of-Goldfish-Cones-Spectral',
      },
    ],
  },
  {
    id: 'zebrafish',
    name: 'Zebrafish',
    scientific: 'Danio rerio',
    group: 'Fish',
    tier: 'A',
    summary: 'Zebrafish have eight cone opsins, from ultraviolet (355 nm) to red (558 nm), grouped into UV, blue, green and red cone types, plus a rod pigment near 501 nm.',
    receptors: [
      { label: 'SWS1 (UV)', peakNm: 355 },
      { label: 'SWS2 (blue)', peakNm: 416 },
      { label: 'RH2-1 (green)', peakNm: 467 },
      { label: 'RH2-2 (green)', peakNm: 476 },
      { label: 'RH2-3 (green)', peakNm: 488 },
      { label: 'RH2-4 (green)', peakNm: 505 },
      { label: 'LWS-2 (red)', peakNm: 548 },
      { label: 'LWS-1 (red)', peakNm: 558 },
      { label: 'Rod (RH1)', peakNm: 501 },
    ],
    preview: null,
    uv: 'Yes: an SWS1 pigment at 355 nm. A screen emits no UV, so no image preview is offered.',
    acuityAndLight: 'Not verified.',
    uncertainty:
      'Values are from reconstituted pigments with the A1 chromophore and may differ from in-eye peaks (zebrafish may mix A1 and A2). Ocular-media filtering is not addressed.',
    sources: [
      {
        authors: 'Chinen A, Hamaoka T, Yamada Y, Kawamura S',
        year: 2003,
        title: 'Gene duplication and spectral diversification of cone visual pigments of zebrafish',
        venue: 'Genetics 163(2):663–675',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1462461',
      },
    ],
  },
  {
    id: 'pigeon',
    name: 'Pigeon (rock dove)',
    scientific: 'Columba livia',
    group: 'Bird',
    tier: 'A',
    summary: 'Pigeons have four single-cone pigments peaking near 404, 452, 506 and 566 nm. The shortest-wavelength one is violet-sensitive rather than UV-sensitive.',
    receptors: [
      { label: 'SWS1 (violet)', peakNm: 404 },
      { label: 'SWS2', peakNm: 452 },
      { label: 'RH2 (middle)', peakNm: 506 },
      { label: 'LWS (long)', peakNm: 566 },
    ],
    preview: null,
    uv: 'The shortest-wavelength pigment is violet-sensitive. Some literature describes pigeon UV sensitivity, which was not verified here.',
    acuityAndLight: 'Not verified.',
    uncertainty:
      'One table of the source gives 388/393 nm for the pigeon SWS1 pigment against 404 nm in another, so that peak is uncertain by roughly 10–15 nm. Coloured oil droplets narrow each cone’s real sensitivity and are not included. Four cone classes cannot be reproduced on a three-colour screen, so no image preview is offered.',
    sources: [HART_HUNT_2007, HUNT_2009],
  },
  {
    id: 'chicken',
    name: 'Chicken',
    scientific: 'Gallus gallus domesticus',
    group: 'Bird',
    tier: 'A',
    summary: 'Chickens have four cone pigments peaking near 418, 453, 507 and 571 nm, with coloured oil droplets that narrow each cone’s sensitivity.',
    receptors: [
      { label: 'SWS1 (violet)', peakNm: 418 },
      { label: 'SWS2', peakNm: 453 },
      { label: 'RH2 (middle)', peakNm: 507 },
      { label: 'LWS (long)', peakNm: 571 },
    ],
    preview: null,
    uv: 'The shortest-wavelength cone is violet-sensitive, not UV-sensitive.',
    acuityAndLight: 'Not verified.',
    uncertainty:
      'The SWS1 value differs by 3 nm between tables (418 vs 415). Oil-droplet filtering matters but was not turned into numbers. Four cone classes cannot be reproduced on a three-colour screen, so no image preview is offered.',
    sources: [
      HART_HUNT_2007,
      {
        authors: 'Toomey MB, Lind O, Frederiksen R, et al.',
        year: 2016,
        title: 'Complementary shifts in photoreceptor spectral tuning unlock the full adaptive potential of ultraviolet vision in birds',
        venue: 'eLife 5:e15675',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4947394',
      },
    ],
  },
  {
    id: 'eagle',
    name: 'Eagle and other raptors',
    scientific: 'Accipitridae',
    group: 'Bird',
    tier: 'C',
    summary: 'No verified eagle pigment values were obtained. Birds in general have four single-cone types plus double cones, but that is a general pattern, not an eagle measurement.',
    receptors: [],
    preview: null,
    uv: 'A review infers that birds of prey such as the buzzard probably have violet rather than UV-sensitive pigments, based on sequence data rather than measurement.',
    acuityAndLight: 'Not verified. Raptors are widely described as having very high acuity, which this catalogue does not quantify.',
    uncertainty: 'A search for eagle data returned a paper on a different bird, which was rejected. Nothing here should be read as an eagle measurement.',
    sources: [HART_HUNT_2007],
  },
  {
    id: 'owl',
    name: 'Tawny owl',
    scientific: 'Strix aluco',
    group: 'Bird',
    tier: 'B',
    summary: 'For the tawny owl, three cone pigments are reported near 463, 503 and 555 nm. No value for the shortest-wavelength pigment was available.',
    receptors: [
      { label: 'SWS2', peakNm: 463 },
      { label: 'RH2 (middle)', peakNm: 503 },
      { label: 'LWS (long)', peakNm: 555 },
    ],
    preview: null,
    uv: 'Not verified.',
    acuityAndLight: 'Described as nocturnal in the sources; rod and tapetum details were not verified.',
    uncertainty: 'The shortest-wavelength pigment is missing, so the cone set is incomplete. The values are old microspectrophotometry data cited in reviews.',
    sources: [HART_HUNT_2007, HUNT_2009],
  },
  {
    id: 'shark-octopus',
    name: 'Sharks and octopuses',
    scientific: 'Selachimorpha / Octopoda (not researched individually)',
    group: 'Other invertebrate',
    tier: 'C',
    summary: 'This slot is a placeholder for marine predators. No source was opened for either group, so only a profile is possible.',
    receptors: [],
    preview: null,
    uv: 'Not verified.',
    acuityAndLight: 'Not verified.',
    uncertainty: 'Sharks and octopuses are very different animals, and neither was researched. It is listed so the gap is visible rather than hidden.',
    sources: [],
  },
];

export const ANIMAL_BY_ID: Readonly<Record<string, Animal>> = Object.fromEntries(ANIMALS.map((animal) => [animal.id, animal]));

export function getAnimal(id: string | undefined): Animal | undefined {
  return id ? ANIMAL_BY_ID[id] : undefined;
}

/** Featured experiences for the home page, in display order. */
export const FEATURED_IDS: readonly string[] = ['tiger', 'deer', 'cat', 'honeybee', 'eagle', 'mantis-shrimp'];
