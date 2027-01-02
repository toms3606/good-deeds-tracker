import React from 'react';

/** The Good Deeds Tracker logo, a heart with a check mark. Takes its color from the text color. */
const Logo: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="200 212 624 624" className={className} aria-hidden="true">
    <path
      d="M512 800C300 652 214 540 214 414C214 318 288 248 378 248C434 248 484 276 512 322C540 276 590 248 646 248C736 248 810 318 810 414C810 540 724 652 512 800Z"
      fill="currentColor"
    />
    <path
      d="M386 470L480 566L648 392"
      fill="none"
      stroke="hsl(var(--background))"
      strokeWidth="62"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default Logo;
