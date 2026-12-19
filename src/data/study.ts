import { MODES, type ModeInfo, type SimulationMode } from '../types/simulation';
import { TIER_INFO } from './tiers';
import type { Animal } from './animals';
import type { Source } from './learn';

/** One consistent shape for "Study this" content. Articles, glossary and sources are reused from the Learn data, never copied. */
export interface StudyTopic {
  id: string;
  title: string;
  /** 1. What is it? */
  what: string;
  /** 2. How does it work? */
  how: string;
  /** 3. Why does it matter? */
  why: string;
  /** 4. Practical examples. */
  examples: string[];
  /** 5. Scientific or technical explanation. */
  technical: string[];
  /** 6. Limitations and uncertainty. */
  limits: string[];
  /** 7. Further reading: slugs from LEARN_ARTICLES, glossary terms, and any extra sources. */
  articles: string[];
  terms: string[];
  sources?: Source[];
}

const MODE_EXAMPLES: Record<SimulationMode, string[]> = {
  normal: ['Use it as the reference view when you compare other modes.'],
  protanopia: ['A red light and an amber light can look alike; the position of the lit lamp is the cue that still works.', 'Dark red text on a black background can nearly disappear because reds look darker.'],
  protanomaly: ['Reds look weaker and darker, and red-green pairs lose separation, in proportion to the severity chosen.', 'Pink and grey, or orange and green, may be confused at higher severities.'],
  deuteranopia: ['Red and green status dots, green and brown, or pink and grey can merge.', 'A chart that tells two series apart only by red versus green becomes unreadable.'],
  deuteranomaly: ['The most common type of red-green difference: greens shift toward red, and confusable pairs appear gradually as severity rises.', 'Subtle map or heat-map colours may be hard to match to a legend.'],
  tritanopia: ['Blue and green, or yellow and light grey or violet, can merge.', 'A blue-versus-green legend needs a second cue such as shape or a label.'],
  tritanomaly: ['Blue-yellow differences weaken with severity; sky blue and turquoise are an example of a pair that can merge.', 'Less common than red-green differences.'],
  achromatopsia: ['Only brightness differences remain, so a legend that relies on hue alone fails.', 'Greyscale printing is a useful practical stand-in for checking this.'],
};

export function modeStudy(info: ModeInfo): StudyTopic {
  const isRef = info.kind === 'reference';
  return {
    id: `mode-${info.id}`,
    title: info.label,
    what: info.detail,
    how: isRef
      ? 'No transform is applied. The pixels are shown as captured.'
      : info.kind === 'anomalous'
        ? 'Each pixel is converted from sRGB to linear light, multiplied by a 3×3 matrix chosen by the severity slider, clamped to what a screen can show, and converted back to sRGB. Severity moves between the published matrices in steps of 0.1 with linear interpolation.'
        : info.kind === 'dichromacy'
          ? 'Each pixel is converted to linear light and multiplied by the published severity-1.0 matrix for this type, then converted back to sRGB. The slider blends the result with the original image.'
          : 'Each pixel is converted to linear light, its relative luminance (Rec. 709 weights) is copied to all three channels, then converted back to sRGB. The slider blends the result with the original.',
    why: 'Seeing the same image through a model of another type of colour vision shows which designs depend on colour alone, so they can be fixed before they exclude someone.',
    examples: MODE_EXAMPLES[info.id],
    technical: isRef
      ? ['Typical trichromatic vision uses three cone classes (L, M and S).']
      : [`Cone basis: ${info.cone}.`, `What it affects: ${info.affects}`, `Evidence: ${info.evidence}`, 'The matrices are from Machado, Oliveira & Fernandes (2009). Linear-light processing follows the sRGB standard.'],
    limits: [info.limitations, 'A simulation shows an approximation for a typical person with this type. Individual experience varies, and the result depends on your display.'],
    articles: ['types-of-colour-vision-deficiency', 'how-the-simulation-works'],
    terms: isRef ? [] : [info.family === 'protan' ? 'Protanopia' : info.family === 'deutan' ? 'Deuteranopia' : info.family === 'tritan' ? 'Tritanopia' : 'Relative luminance', 'Linear RGB'],
  };
}

export function animalStudy(animal: Animal): StudyTopic {
  const peaks = animal.receptors.map((r) => `${r.label}${r.peakNm !== null ? `: ${r.peakNm} nm${r.indicative ? ' (indicative, not a pigment peak)' : ''}` : ': no numeric peak in the sources'}`);
  return {
    id: `animal-${animal.id}`,
    title: animal.name,
    what: animal.summary,
    how: animal.preview
      ? 'The preview computes how strongly each cone type would respond to the red, green and blue primaries of a screen, using the Govardovskii (2000) template at the cited peaks, then projects colours onto what those receptors can separate. It is a receptor-catch model, not a photograph of the animal\'s experience.'
      : 'The page shows either a labelled stand-in from the closest relative, a grey image per sourced receptor class, or no picture at all when nothing sourced can be drawn. The profile lists what the sources report, and the chart (where peaks are known) draws the pigment sensitivity curves.',
    why: 'Animals sample light differently from people. Comparing receptors shows why a colour that stands out to us may not stand out to them, and the reverse.',
    examples: [animal.uv, animal.acuityAndLight],
    technical: [...peaks, `${TIER_INFO[animal.tier].name}: ${TIER_INFO[animal.tier].blurb}`],
    limits: [animal.uncertainty, 'A three-primary screen cannot show ultraviolet, polarisation or more than three receptor classes.'],
    articles: ['how-animals-see', 'evidence-and-science'],
    terms: ['Cone', 'Evidence tier'],
    sources: animal.sources,
  };
}

export const STUDY: Record<'contrast' | 'accessibility' | 'palette' | 'performance' | 'live' | 'studio' | 'quest', StudyTopic> = {
  contrast: {
    id: 'contrast',
    title: 'WCAG contrast ratios',
    what: 'A contrast ratio compares the brightness of two colours on a scale from 1:1 (identical) to 21:1 (black on white).',
    how: 'Each colour is converted to linear light and weighted by how sensitive the eye is to red, green and blue to get its relative luminance L = 0.2126 R + 0.7152 G + 0.0722 B. The ratio is (L lighter + 0.05) ÷ (L darker + 0.05).',
    why: 'Text and interface parts with too little contrast are hard to read for many people, including those with low vision, and in glare or on dim screens.',
    examples: ['#767676 on white is about 4.54:1, which just passes AA for normal text.', '#999999 on white is about 2.85:1 and fails AA.', 'Dark forest green on ivory comfortably passes AAA.'],
    technical: ['WCAG 2.x normal text: 4.5:1 for AA, 7:1 for AAA. Large text and interface components: 3:1 for AA.', 'The suggested fix searches for the smallest change in lightness, first on the foreground and then on the background, that reaches the target ratio.'],
    limits: ['The ratio measures brightness contrast only. It does not model hue, font weight, font size beyond the large-text threshold, or polarity, and other models such as APCA are not used here.', 'Passing a ratio does not by itself make a design accessible.'],
    articles: ['wcag-contrast-explained', 'designing-for-colour-vision-differences'],
    terms: ['Relative luminance', 'Contrast ratio'],
  },
  accessibility: {
    id: 'accessibility',
    title: 'Why a colour pair fails',
    what: 'A pair can fail in two ways: not enough brightness contrast, or two colours that look different to most people but become nearly the same under a colour-vision type.',
    how: 'Both colours are passed through every simulation. The tool measures the CIE76 colour difference (ΔE) before and after. A pair is flagged if the simulated difference is below 10, or if a clear original difference shrinks to 30% or less of what it was.',
    why: 'Information carried by colour alone (a red and a green status dot, a two-colour chart legend) is lost for people who cannot separate those colours.',
    examples: ['Red and green status dots flagged under protanopia and deuteranopia.', 'A suggested fix changes lightness until the contrast target is met, or points to using shape, text or pattern as an extra cue.'],
    technical: ['ΔE76 is the straight-line distance in CIELAB space. The 10-unit and 30% thresholds are practical rules of thumb chosen for this tool, not published standards.', 'Contrast fixes use the same lightness search as the Colour & Contrast page.'],
    limits: ['The check estimates distinguishability. It is not a WCAG compliance certificate or a medical test.', 'ΔE76 is a simple measure; newer formulas such as ΔE2000 are more accurate but are not used.'],
    articles: ['designing-for-colour-vision-differences', 'how-the-simulation-works'],
    terms: ['Delta E', 'Relative luminance'],
  },
  palette: {
    id: 'palette',
    title: 'Palette relationships and variations',
    what: 'A palette is a set of colours used together. Colour relationships describe how colours sit on the hue wheel.',
    how: 'Variations rotate the base colour\'s hue in HSL space: complementary 180°, analogous ±30°, triadic 120° and 240°, split-complementary 150° and 210°. Tints and shades change lightness. Extraction from an image uses median-cut with an Otsu-style split to find dominant colours.',
    why: 'Harmonious palettes are only useful if their colours stay distinguishable. Testing each colour under every simulation catches pairs that merge.',
    examples: ['A complementary pair such as orange and blue usually stays separable for red-green types.', 'Two analogous greens may merge under deuteranopia; check the flagged pairs.'],
    technical: ['HSL hue rotation is a convenient, not perceptually uniform, colour wheel.', 'Confusable pairs use the same ΔE rule as the Accessibility analyzer.'],
    limits: ['Generated variations are suggestions based on geometry, not a guarantee of good design.', 'Extraction runs on a downscaled copy and can miss small but important colours.'],
    articles: ['designing-for-colour-vision-differences'],
    terms: ['Delta E'],
  },
  performance: {
    id: 'performance',
    title: 'Performance metrics and method',
    what: 'The Performance Lab measures how long this device takes to apply a colour-vision transform to one frame.',
    how: 'On your click, it fills a synthetic frame with pseudo-random pixels, runs a warm-up pass, then times several passes of the same transform used by the Live Lab and Studio. The average is milliseconds per frame, and 1000 ÷ ms gives an upper bound on frames per second.',
    why: 'Real-time simulation needs a few milliseconds per frame. The numbers show whether your device can keep up at a given resolution.',
    examples: ['If 720p takes 9 ms, the upper bound is about 111 frames per second for the transform alone.', 'Camera frame rate, drawing and page work make real Live Lab rates lower.'],
    technical: ['Only the pixel transform is timed. Camera capture, canvas upload and display are not included.', 'Browsers round timer values, and background load changes results between runs.'],
    limits: ['Results describe this browser on this device at this moment. They are not a benchmark to compare across devices.', 'No result is stored or uploaded unless you copy or download it yourself.'],
    articles: ['how-the-simulation-works'],
    terms: [],
  },
  live: {
    id: 'live',
    title: 'How the Live Lab processes video',
    what: 'The Live Lab applies a colour-vision transform to frames from your camera, entirely in your browser.',
    how: 'After you press Start and allow the camera, each video frame is drawn to a canvas, read as pixels, converted to linear light, multiplied by the mode\'s 3×3 matrix, clamped, converted back to sRGB and drawn to the output canvas. Pressing Stop ends the camera tracks.',
    why: 'Seeing a real scene, such as a room or a product, through a simulation shows problems that a static test image would miss.',
    examples: ['Point the camera at a coloured legend or a screen to see whether its colours stay distinguishable.', 'Use side-by-side view to compare the original and the simulated image.'],
    technical: ['Processing is on the CPU using lookup tables for the sRGB conversions. Frames are never sent anywhere.', 'Resolution is limited by the camera and by the resolution selector.'],
    limits: ['The camera\'s automatic exposure and white balance change colours before the simulation runs, and your display changes them afterwards.', 'Camera access needs HTTPS (or localhost) and your permission. Frame rate depends on the device.'],
    articles: ['how-the-simulation-works', 'evidence-and-science'],
    terms: ['Linear RGB'],
  },
  studio: {
    id: 'studio',
    title: 'How the Studio processes images and video',
    what: 'The Studio applies the same simulation to an image or video file you choose, locally in your browser.',
    how: 'Images are decoded, drawn to a canvas, transformed pixel by pixel and shown with the original. Videos play in a hidden element and each frame is transformed live. Export records the processed canvas in real time as a WebM file, where the browser supports it.',
    why: 'You can check a screenshot, a design, or a recorded video for colour-vision problems without sending it to a server.',
    examples: ['Drop a screenshot of a dashboard to see which series merge.', 'Record a short simulated clip to share in a design review.'],
    technical: ['Large images are scaled down for processing and the page says when this happens.', 'Video export uses the browser\'s MediaRecorder at real-time speed and has no audio.'],
    limits: ['Supported formats depend on your browser. Video export is unavailable in some browsers and the page says so.', 'Colour-managed or wide-gamut files are treated as sRGB.'],
    articles: ['how-the-simulation-works'],
    terms: ['Linear RGB'],
  },
  quest: {
    id: 'quest',
    title: 'How Vision Quest answers are decided',
    what: 'Vision Quest is a set of short challenges. After every round it explains why the answer is right.',
    how: '"Which pair disappears?" uses the same ΔE rule as the Accessibility analyzer on simulated colours. Contrast rounds use the WCAG ratio. Palette rounds count similar pairs. Knowledge rounds are checked against the app\'s own data.',
    why: 'Practising on examples builds an intuition for which colour choices fail for which type of colour vision.',
    examples: ['A round might show four colour pairs and ask which one becomes hardest to separate under deuteranopia.'],
    technical: ['Answers are computed or checked by code, not just typed in, and the tests verify each round has exactly one correct answer.'],
    limits: ['Vision Quest is educational. It is not a colour vision test and cannot tell you what you see.'],
    articles: ['types-of-colour-vision-deficiency', 'wcag-contrast-explained'],
    terms: [],
  },
};

export function modeStudyById(id: SimulationMode): StudyTopic {
  const info = MODES.find((m) => m.id === id) ?? MODES[0];
  return modeStudy(info);
}
