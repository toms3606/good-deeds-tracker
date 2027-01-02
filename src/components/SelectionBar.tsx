import React from 'react';
import { Check, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import DeleteDeedsButton from '@/components/DeleteDeedsButton';
import SelectCircle from '@/components/SelectCircle';
import { DeedSelection } from '@/hooks/use-deed-selection';
import { updateDeeds } from '@/utils/deedUtils';

/**
 * Sits above a list of deeds and acts on the selected ones. It is always there, at one height,
 * so the list doesn't jump under a thumb when the first deed is selected.
 */
const SelectionBar: React.FC<{ selection: DeedSelection }> = ({ selection }) => {
  const { shown, selected, selectAll, clear } = selection;
  if (shown.length === 0) return null;

  const all = selected.length === shown.length;
  const toComplete = selected.filter((d) => !d.completed);

  const markCompleted = () => {
    updateDeeds(toComplete.map((d) => ({ ...d, completed: true })));
    clear();
    toast.success(`${toComplete.length === 1 ? '1 deed' : `${toComplete.length} deeds`} completed. Nice work!`, {
      action: { label: 'Undo', onClick: () => updateDeeds(toComplete) },
    });
  };

  return (
    <div
      role="group"
      aria-label="Selected deeds"
      className="sticky top-[4.5rem] z-30 mb-3 flex h-14 items-center rounded-xl border bg-card pr-1.5 shadow-sm"
    >
      <SelectCircle
        checked={all ? true : selected.length > 0 ? 'mixed' : false}
        label={all ? 'Clear selection' : 'Select all deeds'}
        onClick={all ? clear : selectAll}
        className="h-full items-center"
      />
      <span className="mr-auto whitespace-nowrap text-sm font-medium" aria-live="polite">
        {selected.length > 0 ? <>{selected.length}<span className="max-[379px]:sr-only"> selected</span></> : 'Select all'}
      </span>
      {selected.length > 0 && (
        <div className="flex gap-1.5">
          <Button className="h-11 px-3" disabled={toComplete.length === 0} onClick={markCompleted}>
            <Check className="max-lg:hidden" /> Mark Completed
          </Button>
          <DeleteDeedsButton deeds={selected} onDeleted={clear}>
            <Button variant="destructive" className="h-11 px-3">
              <Trash2 className="max-lg:hidden" /> Delete
            </Button>
          </DeleteDeedsButton>
        </div>
      )}
    </div>
  );
};

export default SelectionBar;
