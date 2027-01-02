import React from 'react';

// Original symbols for the menu, drawn to match the logo: solid shapes, rounded corners,
// and details cut out of them. Each takes its color from the text color.

type IconProps = { className?: string };

const HEART =
  'M512 800C300 652 214 540 214 414C214 318 288 248 378 248C434 248 484 276 512 322C540 276 590 248 646 248C736 248 810 318 810 414C810 540 724 652 512 800Z';

/** The logo's heart, centered on x, y at the given width. */
const Heart = ({ x, y, width, fill }: { x: number; y: number; width: number; fill: string }) => (
  <path d={HEART} fill={fill} transform={`translate(${x} ${y}) scale(${width / 596}) translate(-512 -524)`} />
);

/** Draws children as a solid shape, with cutOut (drawn in black) removed from it. */
const Solid = ({ className, children, cutOut }: IconProps & { children: React.ReactNode; cutOut?: React.ReactNode }) => {
  const id = React.useId();
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff" />
        {cutOut}
      </mask>
      <g mask={`url(#${id})`}>{children}</g>
    </svg>
  );
};

const cutLine = { fill: 'none', stroke: '#000', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** A heart with a check mark, like the logo. */
export const DeedsIcon: React.FC<IconProps> = ({ className }) => (
  <Solid className={className} cutOut={<path {...cutLine} strokeWidth="2.3" d="M7.6 10.9l3.3 3.3 5.7-6" />}>
    <Heart x={12} y={12.2} width={22} fill="currentColor" />
  </Solid>
);

/** A light bulb with a heart inside. */
export const IdeasIcon: React.FC<IconProps> = ({ className }) => (
  <Solid className={className} cutOut={<Heart x={12} y={9.4} width={7.6} fill="#000" />}>
    <path d="M12 1a8.2 8.2 0 0 0-5 14.7c.8.6 1.2 1.2 1.2 2.1 0 .4.3.7.7.7h6.2c.4 0 .7-.3.7-.7 0-.9.4-1.5 1.2-2.1A8.2 8.2 0 0 0 12 1Z" />
    <rect x="8.7" y="20.2" width="6.6" height="2.8" rx="1.4" />
  </Solid>
);

/** A heart with a plus sign. */
export const AddIcon: React.FC<IconProps> = ({ className }) => (
  <Solid className={className} cutOut={<path {...cutLine} strokeWidth="2.3" d="M12 7.4v7.8M8.1 11.3h7.8" />}>
    <Heart x={12} y={12.2} width={23.5} fill="currentColor" />
  </Solid>
);

/** A calendar page with a heart on it. */
export const ScheduleIcon: React.FC<IconProps> = ({ className }) => (
  <Solid
    className={className}
    cutOut={
      <>
        <path {...cutLine} strokeWidth="1.6" strokeLinecap="butt" d="M0 8.6h24" />
        <Heart x={12} y={15.4} width={7.6} fill="#000" />
      </>
    }
  >
    <rect x="2" y="3.6" width="20" height="18.9" rx="4" />
    <rect x="6" y="1" width="2.8" height="5" rx="1.4" />
    <rect x="15.2" y="1" width="2.8" height="5" rx="1.4" />
  </Solid>
);

/** Rising bars with a heart at the top. */
export const ImpactIcon: React.FC<IconProps> = ({ className }) => (
  <Solid className={className}>
    <rect x="1.5" y="15" width="5.6" height="7.5" rx="1.8" />
    <rect x="9.2" y="10.5" width="5.6" height="12" rx="1.8" />
    <rect x="16.9" y="10.5" width="5.6" height="12" rx="1.8" />
    <Heart x={19.2} y={4.9} width={8.4} fill="currentColor" />
  </Solid>
);
