import React from 'react';
import { Check, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import DeleteDeedsButton from '@/components/DeleteDeedsButton';
import SelectCircle from '@/components/SelectCircle';
import { Deed } from '@/types/deed';
import { formatDate, updateDeed } from '@/utils/deedUtils';
import { useDeedForm } from '@/contexts/DeedFormContext';
import { DeedSelection } from '@/hooks/use-deed-selection';
import { cn } from '@/lib/utils';

interface DeedCardProps {
  deed: Deed;
  /** Adds a circle that selects the deed, for lists with a SelectionBar. */
  selection?: DeedSelection;
}

const ACTION = 'h-11 flex-auto gap-1.5 px-2.5 max-[359px]:px-2 max-[359px]:[&_svg]:hidden md:h-10';
const TEAL = 'border-primary/40 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary';
const RED = 'border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive';

/** One deed, with its buttons at the right end, or below the text where there isn't room. */
const DeedCard: React.FC<DeedCardProps> = ({ deed, selection }) => {
  const { editDeed } = useDeedForm();
  const selected = selection?.isSelected(deed) ?? false;

  const toggleCompleted = () => {
    updateDeed({ ...deed, completed: !deed.completed });
    toast.success(deed.completed ? 'Moved back to planned' : 'Marked as completed. Nice work!', {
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
    <div className={cn('flex flex-wrap items-center rounded-xl border bg-card shadow-sm', selected && 'border-primary ring-1 ring-primary')}>
      {selection && (
        <SelectCircle
          checked={selected}
          label={`Select: ${deed.title}`}
          onClick={() => selection.toggle(deed)}
          className="self-stretch pt-4"
        />
      )}
      {/* Grows far more than the buttons do, so they stay at the right end and fill the row only when they wrap */}
      <button
        type="button"
        onClick={() => editDeed(deed)}
        className={cn(
          'min-w-0 flex-[999_1_12rem] rounded-xl py-4 pr-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          !selection && 'pl-4'
        )}
      >
        <span className="block text-base font-medium leading-snug [overflow-wrap:anywhere]">{deed.title}</span>
        {deed.description && (
          <span className="mt-1 line-clamp-2 text-sm text-muted-foreground [overflow-wrap:anywhere]">{deed.description}</span>
        )}
        {notes && <span className="mt-1 line-clamp-2 text-sm text-muted-foreground [overflow-wrap:anywhere]">{notes}</span>}
        <span className="mt-1 block text-sm text-muted-foreground [overflow-wrap:anywhere]">{details.join(' · ')}</span>
        <span className="sr-only">Edit</span>
      </button>
      <div className="flex flex-auto gap-1.5 px-3 pb-3 pt-0 sm:py-3">
        <Button
          variant="outline"
          className={cn(ACTION, deed.completed ? 'border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground' : TEAL)}
          aria-pressed={deed.completed}
          aria-label={`Completed: ${deed.title}`}
          onClick={toggleCompleted}
        >
          <Check /> Completed
        </Button>
        <Button variant="outline" className={cn(ACTION, TEAL)} aria-label={`Edit: ${deed.title}`} onClick={() => editDeed(deed)}>
          <Pencil /> Edit
        </Button>
        <DeleteDeedsButton deeds={[deed]}>
          <Button variant="outline" className={cn(ACTION, RED)} aria-label={`Delete: ${deed.title}`}>
            <Trash2 /> Delete
          </Button>
        </DeleteDeedsButton>
      </div>
    </div>
  );
};

export default DeedCard;
