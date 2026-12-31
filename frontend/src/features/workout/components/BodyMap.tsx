import type { TrainedMuscle } from '../data/workoutSummary';

// Regions of the front and back figure, by seeded muscle part.
const regions: Record<string, string> = {
  'Upper chest': 'chest',
  'Mid chest': 'chest',
  'Lower / outer chest': 'chest',
  'Lats — width': 'lats',
  'Lats — lower': 'lats',
  'Mid back — thickness': 'upperBack',
  'Quads — squat pattern': 'quads',
  'Hamstrings — knee flexion': 'hamstrings',
  'Hamstrings — hip hinge': 'hamstrings',
  Glutes: 'glutes',
  Calves: 'calves',
  'Front delts': 'shoulders',
  'Side delts': 'shoulders',
  'Rear delts': 'upperBack',
  Biceps: 'biceps',
  'Brachialis & forearm': 'forearms',
  'Triceps — outer heads': 'triceps',
  'Triceps — long head': 'triceps',
  'Upper abs': 'core',
  'Lower abs': 'core',
};

export default function BodyMap({ muscles }: { muscles: TrainedMuscle[] }) {
  // A region trained as a main muscle stays bright when it also assists.
  const strength = new Map<string, number>();
  for (const { parts, main } of muscles)
    for (const part of parts) {
      const region = regions[part];
      if (region)
        strength.set(
          region,
          Math.max(strength.get(region) ?? 0, main ? 1 : 0.45),
        );
    }
  const part = (region?: string) => {
    const opacity = region && strength.get(region);
    return {
      'data-region': opacity ? region : undefined,
      fill: opacity
        ? 'var(--color-workout-accent)'
        : 'var(--color-workout-border)',
      fillOpacity: opacity || 1,
    };
  };
  const pair = (
    region: string | undefined,
    x: number,
    y: number,
    rx: number,
    ry: number,
  ) => (
    <g {...part(region)}>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} />
      <ellipse cx={100 - x} cy={y} rx={rx} ry={ry} />
    </g>
  );
  return (
    <div aria-hidden className="flex shrink-0 gap-1.5">
      <svg viewBox="0 0 100 220" className="h-43 w-[4.875rem]">
        <circle cx="50" cy="16" r="12" {...part()} />
        <rect x="45" y="27" width="10" height="9" rx="3" {...part()} />
        {pair('shoulders', 27, 50, 9, 8)}
        <g {...part('chest')}>
          <rect x="35" y="42" width="14" height="24" rx="5" />
          <rect x="51" y="42" width="14" height="24" rx="5" />
        </g>
        <rect x="39" y="68" width="22" height="38" rx="6" {...part('core')} />
        {pair('biceps', 21, 74, 6, 14)}
        {pair('forearms', 17, 104, 5, 14)}
        <rect x="36" y="106" width="28" height="12" rx="5" {...part()} />
        {pair('quads', 41, 146, 9, 27)}
        {pair('calves', 41, 194, 6, 19)}
      </svg>
      <svg viewBox="0 0 100 220" className="h-43 w-[4.875rem]">
        <circle cx="50" cy="16" r="12" {...part()} />
        <path d="M38 30 L62 30 L76 46 L24 46 Z" {...part('upperBack')} />
        <g {...part('lats')}>
          <rect x="32" y="46" width="16" height="32" rx="6" />
          <rect x="52" y="46" width="16" height="32" rx="6" />
        </g>
        <rect x="40" y="80" width="20" height="26" rx="5" {...part()} />
        {pair('triceps', 21, 72, 6, 14)}
        {pair('forearms', 17, 102, 5, 14)}
        {pair('glutes', 41, 118, 11, 11)}
        {pair('hamstrings', 41, 155, 9, 24)}
        {pair('calves', 41, 196, 7, 18)}
      </svg>
    </div>
  );
}
