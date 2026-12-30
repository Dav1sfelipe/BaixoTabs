import { AudioLines, Church, Disc3, Drum, Flame, Guitar, KeyboardMusic, Leaf, Mic, Music2, Sparkles, Sun, Wheat } from 'lucide-react';

const ICONS = { rock: Guitar, pop: Sparkles, gospel: Church, mpb: Leaf, metal: Flame, reggae: Sun, funk: Disc3, jazz: KeyboardMusic, blues: Mic, sertanejo: Wheat, outros: AudioLines, samba: Drum };
export const genreIcon = (slug) => ICONS[slug] || Music2;
