import React from 'react';
import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SelectCircleProps {
  checked: boolean | 'mixed';
  label: string;
  onClick: () => void;
  className?: string;
}

/** A round checkbox with a tap area larger than the circle. */
const SelectCircle: React.FC<SelectCircleProps> = ({ checked, label, onClick, className }) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={checked}
    aria-label={label}
    onClick={onClick}
    className={cn(
      'group flex w-14 shrink-0 justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      className
    )}
  >
    <span
      className={cn(
        'flex h-7 w-7 items-center justify-center rounded-full border-2 border-primary transition-colors',
        checked ? 'bg-primary text-primary-foreground' : 'text-transparent group-hover:bg-primary/10'
      )}
    >
      {checked === 'mixed' ? <Minus className="h-4 w-4" strokeWidth={3} /> : <Check className="h-4 w-4" strokeWidth={3} />}
    </span>
  </button>
);

export default SelectCircle;
