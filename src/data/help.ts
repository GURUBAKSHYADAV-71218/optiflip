export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
}

export const HELP_FAQ: readonly FaqItem[] = [
  {
    id: 'camera-denied',
    question: 'The camera permission was denied. How do I allow it?',
    answer:
      'The camera only starts after you press Start camera, and your browser then asks for permission. If you chose Block, the browser remembers it. Open the site settings from the icon beside the address bar (a camera, lock or settings icon, depending on the browser), set Camera to Allow for this site, and reload the page. Menu names differ between browsers and versions. Also check that your operating system lets the browser use the camera.',
    keywords: ['camera', 'permission', 'denied', 'blocked', 'allow', 'not allowed'],
  },
  {
    id: 'no-camera',
    question: 'It says no camera was found.',
    answer:
      'The browser could not see a video input. Check that a webcam is plugged in and enabled in your system settings, then press Check again. On a desktop without a webcam you can still use the Image & Video Studio with files from your device.',
    keywords: ['camera', 'no camera', 'webcam', 'not found', 'device'],
  },
  {
    id: 'camera-in-use',
    question: 'It says the camera is unavailable, or the picture froze.',
    answer:
      'Another app or browser tab may be using the camera, or it was disconnected while running. Close video-call apps and other tabs that use the camera, reconnect the device if needed and press Try again. If your device has several cameras, use the switch camera control.',
    keywords: ['camera', 'in use', 'busy', 'unavailable', 'frozen', 'disconnected', 'another app'],
  },
  {
    id: 'https',
    question: 'Why does the camera need HTTPS?',
    answer:
      'Browsers only allow camera access on secure pages: addresses that start with https, and localhost while developing. On an insecure page, or in a browser too old to offer camera access, OptiFlip shows "Camera not available here". Image and video files from your device work either way.',
    keywords: ['https', 'secure', 'insecure', 'camera', 'localhost', 'unsupported'],
  },
  {
    id: 'looks-different',
    question: 'Why does the picture look different on my screen than on another one?',
    answer:
      'Screens differ in brightness, color accuracy, color temperature, night modes and gamut. The simulation assumes ordinary sRGB images and screens, so a tinted or wide-gamut display changes the result. Cameras also apply their own white balance and exposure before OptiFlip sees a frame. Compare using the same screen and similar lighting.',
    keywords: ['display', 'screen', 'colors', 'different', 'calibration', 'srgb', 'white balance'],
  },
  {
    id: 'diagnosis',
    question: 'Is OptiFlip a diagnosis or a test of my vision?',
    answer:
      'No. OptiFlip is an educational tool. Its simulations are approximations of typical cases from published models, and it does not measure your color vision. Only an eye-care professional using calibrated clinical tests can assess color vision. The Screening page is a "Coming soon" placeholder and does not test anything.',
    keywords: ['diagnosis', 'diagnostic', 'test', 'medical', 'screening', 'colour blind test'],
  },
  {
    id: 'severity',
    question: 'What does the severity slider mean?',
    answer:
      'For the "-anomaly" modes (protanomaly, deuteranomaly, tritanomaly), severity is a parameter of the Machado, Oliveira and Fernandes (2009) model that shifts a cone\'s sensitivity: 0% is typical vision and 100% matches the dichromacy simulation. It is not a clinical grade and does not map to a diagnosis. For the dichromacy and achromatopsia modes the slider instead blends the simulation with the original image.',
    keywords: ['severity', 'slider', 'anomaly', 'blend', 'strength', 'machado', 'percent'],
  },
  {
    id: 'tiers',
    question: 'What do evidence tiers A, B and C mean in the Animal Vision Lab?',
    answer:
      'Tier A (model-based): every cone peak used is backed by a cited source, so a receptor-catch model can be computed. Tier B (conceptual): only some values are sourced, or they are behavioural or category-level, so the view is an indicative illustration. Tier C (profile only): no verified spectral data in the catalogue yet, so there is a text profile and no image transform. Even Tier A is a model, not what the animal experiences.',
    keywords: ['tier', 'evidence', 'animal', 'a', 'b', 'c', 'model', 'sources'],
  },
  {
    id: 'animal-uv',
    question: 'Why can\'t the lab show ultraviolet vision?',
    answer:
      'A screen emits red, green and blue light and no ultraviolet, so it cannot stimulate a UV receptor. The lab states in words that an animal has UV sensitivity where the source says so, and leaves it out of the picture rather than inventing a color for it.',
    keywords: ['ultraviolet', 'uv', 'bees', 'birds', 'animals', 'screen'],
  },
  {
    id: 'video-export',
    question: 'Video export is not available in my browser.',
    answer:
      'Export records the simulated picture in real time as WebM using the browser\'s MediaRecorder, so the browser must support recording a canvas as WebM. If it does not, the page says why and preview and playback still work. Try a current desktop version of Chrome, Edge or Firefox. Recording runs at normal playback speed, without audio, at up to 720 px high.',
    keywords: ['video', 'export', 'webm', 'mediarecorder', 'record', 'download', 'safari'],
  },
  {
    id: 'upload-limits',
    question: 'What are the upload limits and supported formats?',
    answer:
      'Images: PNG or JPEG, up to 20 MB. Large images are downscaled so the longest side is at most 2048 pixels for processing. Videos: MP4, WebM or MOV, up to 500 MB, if your browser can decode the codec (MP4 with H.264 and WebM are the safest choices). Files are read in your browser and never uploaded.',
    keywords: ['upload', 'limit', 'size', 'format', 'png', 'jpeg', 'jpg', 'mp4', 'webm', 'mov', 'supported'],
  },
  {
    id: 'mobile',
    question: 'Does OptiFlip work on a phone or tablet?',
    answer:
      'The layout is designed to work from 360 px wide, and the sidebar becomes a menu you open with the menu button. Camera and video features depend on your mobile browser, secure (HTTPS) pages and the device. Live processing is heavier on older phones; see the performance tips.',
    keywords: ['mobile', 'phone', 'tablet', 'ios', 'android', 'responsive', 'touch'],
  },
  {
    id: 'performance',
    question: 'The live view is slow. How can I make it faster?',
    answer:
      'Choose a lower processing resolution in the Live Lab, turn off the side-by-side comparison, close other tabs and apps, and keep the device plugged in. The Performance Lab measures how fast simulations run on your device; its numbers are measured on your machine and will differ from another one.',
    keywords: ['slow', 'performance', 'fps', 'lag', 'resolution', 'speed', 'battery'],
  },
  {
    id: 'privacy',
    question: 'Is anything uploaded or tracked?',
    answer:
      'No. There is no backend: camera frames, images and videos are processed in your browser and are not sent anywhere, and there is no analytics. The camera starts only when you press a button, and its tracks are stopped when you stop or leave. The Privacy & Camera page describes this in detail.',
    keywords: ['privacy', 'upload', 'tracking', 'analytics', 'data', 'camera', 'local', 'safe'],
  },
  {
    id: 'clear-data',
    question: 'How do I clear my saved data (Vision Passport)?',
    answer:
      'Saved palettes, favourites, progress, your theme choice and the optional display name are stored only in this browser, in one local-storage entry named optiflip.passport.v1. Manage or clear it from the Vision Passport page. You can also clear this site\'s data in your browser\'s settings. Clearing site data or using a different browser or device means the Passport starts empty.',
    keywords: ['passport', 'clear', 'delete', 'reset', 'storage', 'saved', 'local storage', 'palettes'],
  },
  {
    id: 'screening',
    question: 'Can I take a color vision test here?',
    answer:
      'Not yet. A guided screening experience is planned but is not available, and the Screening page says so. Nothing on this site tests your vision. If you are concerned about your color vision, an eye-care professional can arrange a proper test.',
    keywords: ['screening', 'test', 'ishihara', 'plates', 'coming soon'],
  },
  {
    id: 'which-mode',
    question: 'Which mode should I choose?',
    answer:
      'Red-green differences are the most common, so protanomaly and deuteranomaly are good starting points. Dichromacy modes show stronger, more extreme cases. The tritan and achromatopsia modes are rarer, and the tritan simulation has less supporting validation, so treat them as especially approximate. None of them is a prediction for any one person.',
    keywords: ['mode', 'choose', 'protan', 'deutan', 'tritan', 'which', 'common'],
  },
  {
    id: 'contrast-vs-cvd',
    question: 'My colors pass the WCAG contrast check. Are they safe for color-blind users?',
    answer:
      'Not necessarily. WCAG contrast compares lightness, and it is a required check, but two colors can pass and still be confused in a legend or chart if lightness is the only difference. Add labels, patterns or shapes, and check the pair in the Accessibility page under each simulation.',
    keywords: ['contrast', 'wcag', 'accessibility', 'passes', 'safe', 'design', 'legend'],
  },
];

export interface Shortcut {
  keys: string;
  action: string;
  where: string;
}

/** Only keyboard behaviour that exists in the code (native browser controls or handlers in this project). */
export const SHORTCUTS: readonly Shortcut[] = [
  { keys: 'Tab / Shift + Tab', action: 'Move focus forward or back through links, buttons and fields', where: 'Everywhere' },
  { keys: 'Enter or Space', action: 'Activate the focused button; open or close a Help answer', where: 'Buttons and Help questions' },
  { keys: 'Arrow keys', action: 'Change a slider by one step', where: 'Strength, severity and other sliders' },
  { keys: 'Home / End', action: 'Jump a slider to its minimum or maximum', where: 'Sliders and the comparison slider' },
  { keys: 'Page Up / Page Down', action: 'Move a slider in larger steps', where: 'Sliders and the comparison slider' },
  { keys: 'Left / Right arrow', action: 'Move the before/after divider', where: 'Comparison slider' },
  { keys: 'Left / Right arrow, Home, End', action: 'Move to the previous, next, first or last tab', where: 'Tab lists (for example in the Human Vision Lab)' },
  { keys: 'Escape', action: 'Close the navigation menu', where: 'Small screens, when the menu is open' },
  { keys: 'Tab, then Enter', action: 'Use the "Skip to content" link that appears on first Tab', where: 'Every page' },
];
