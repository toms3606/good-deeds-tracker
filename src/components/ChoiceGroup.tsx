import React from 'react';
import * as RadioGroup from '@radix-ui/react-radio-group';
import { cn } from '@/lib/utils';

interface ChoiceGroupProps<T extends string> {
  label: string;
  hideLabel?: boolean;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Equal widths in one row, for two or three short options. */
  fill?: boolean;
}

/** Pick one option from a row of large buttons. Easier to tap than a dropdown or small radio dots. */
function ChoiceGroup<T extends string>({ label, hideLabel, options, value, onChange, fill }: ChoiceGroupProps<T>) {
  const id = React.useId();
  return (
    <div className="space-y-2">
      <p id={id} className={hideLabel ? 'sr-only' : 'text-sm font-medium'}>{label}</p>
      <RadioGroup.Root
        aria-labelledby={id}
        value={value}
        onValueChange={(v) => onChange(v as T)}
        className={cn('flex gap-2', !fill && 'flex-wrap')}
      >
        {options.map((option) => (
          <RadioGroup.Item
            key={option.value}
            value={option.value}
            className={cn(
              'min-h-11 rounded-full border border-input bg-card px-4 text-sm font-medium transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              'data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground',
              fill && 'flex-1 px-2'
            )}
          >
            {option.label}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}

export default ChoiceGroup;
