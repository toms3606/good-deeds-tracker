import React from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { Deed } from '@/types/deed';
import { formatDate, updateDeed } from '@/utils/deedUtils';
import { useDeedForm } from '@/contexts/DeedFormContext';
import { cn } from '@/lib/utils';

/** One deed: tap the circle to mark it done or not done, tap the rest to edit it. */
const DeedCard: React.FC<{ deed: Deed }> = ({ deed }) => {
  const { editDeed } = useDeedForm();

  const toggleDone = () => {
    updateDeed({ ...deed, completed: !deed.completed });
    toast.success(deed.completed ? 'Moved back to planned' : 'Marked as done. Nice work!', {
      action: { label: 'Undo', onClick: () => updateDeed(deed) },
    });
  };

  // Links can't be tapped here, so they show only when the deed is opened.
  const notes = (deed.notes ?? '').split('\n').filter((line) => line.trim() && !/^https?:\S+$/.test(line.trim())).join(' · ');

  const details = [
    formatDate(deed.date),
    deed.recipient && `For ${deed.recipient}`,
    deed.category,
    `${deed.impact[0].toUpperCase()}${deed.impact.slice(1)} impact`,
  ].filter(Boolean);

  return (
    <div className="flex items-stretch rounded-xl border bg-card shadow-sm">
      <button
        type="button"
        role="checkbox"
        aria-checked={deed.completed}
        aria-label={`Done: ${deed.title}`}
        onClick={toggleDone}
        className="group flex w-14 shrink-0 justify-center rounded-l-xl pt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          className={cn(
            'flex h-7 w-7 items-center justify-center rounded-full border-2 border-primary transition-colors',
            deed.completed ? 'bg-primary text-primary-foreground' : 'text-transparent group-hover:bg-primary/10'
          )}
        >
          <Check className="h-4 w-4" strokeWidth={3} />
        </span>
      </button>
      <button
        type="button"
        onClick={() => editDeed(deed)}
        className="flex min-w-0 flex-1 items-center gap-2 rounded-r-xl py-4 pr-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="min-w-0 flex-1">
          <span className="block break-words text-base font-medium leading-snug">{deed.title}</span>
          {deed.description && (
            <span className="mt-1 line-clamp-2 block break-words text-sm text-muted-foreground">{deed.description}</span>
          )}
          {notes && <span className="mt-1 line-clamp-2 block break-words text-sm text-muted-foreground">{notes}</span>}
          <span className="mt-1 block break-words text-sm text-muted-foreground">{details.join(' · ')}</span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
        <span className="sr-only">Edit</span>
      </button>
    </div>
  );
};

export default DeedCard;
