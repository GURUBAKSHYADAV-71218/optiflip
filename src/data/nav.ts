import type { IconName } from '../components/ui/Icon';

export interface NavItem {
  path: string;
  label: string;
  icon: IconName;
  /** One line used by Explore search and the home page. */
  blurb: string;
  badge?: string;
}

/** The sixteen sidebar destinations, in display order. */
export const NAV_ITEMS: readonly NavItem[] = [
  { path: '/', label: 'Home', icon: 'home', blurb: 'Start here: the platform at a glance.' },
  { path: '/explore', label: 'Explore', icon: 'compass', blurb: 'Search every tool, species and article in one place.' },
  { path: '/human-vision', label: 'Human Vision Lab', icon: 'eye', blurb: 'See the world as people with different color vision may see it.' },
  { path: '/animal-vision', label: 'Animal Vision Lab', icon: 'paw', blurb: 'Explore how 24 species see, with evidence tiers and sources.' },
  { path: '/live', label: 'Live Lab', icon: 'camera', badge: 'New', blurb: 'Run a simulation on your own camera, locally in the browser.' },
  { path: '/studio', label: 'Image & Video Studio', icon: 'image', blurb: 'Simulate your own images and videos, then export the result.' },
  { path: '/vision-quest', label: 'Vision Quest', icon: 'trophy', badge: 'New', blurb: 'Short challenges that teach how color vision works.' },
  { path: '/accessibility', label: 'Accessibility', icon: 'shield', blurb: 'Check color pairs and images for color-vision problems.' },
  { path: '/palette', label: 'Palette Explorer', icon: 'palette', blurb: 'Test, extract and save palettes under every simulation.' },
  { path: '/contrast', label: 'Colour & Contrast', icon: 'contrast', blurb: 'WCAG contrast ratios, with suggested fixes.' },
  { path: '/learn', label: 'Learn', icon: 'book', blurb: 'Plain-language guides, a glossary and the evidence behind the tools.' },
  { path: '/passport', label: 'Vision Passport', icon: 'idcard', blurb: 'Your saved palettes, favourites and progress, stored only on this device.' },
  { path: '/performance', label: 'Performance Lab', icon: 'gauge', blurb: 'Measure how fast simulations run on your device.' },
  { path: '/about', label: 'About', icon: 'info', blurb: 'What OptiFlip is, and what it is not.' },
  { path: '/privacy', label: 'Privacy & Camera', icon: 'lock', blurb: 'Exactly what stays on your device, and how the camera is used.' },
  { path: '/help', label: 'Help', icon: 'help', blurb: 'Answers, troubleshooting and keyboard shortcuts.' },
];

export const BRAND = {
  name: 'OptiFlip',
  line: 'See Beyond',
  tagline: 'One World. Different Eyes.',
  support: 'Same World. Different Colors.',
} as const;
