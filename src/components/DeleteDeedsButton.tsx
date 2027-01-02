import React from 'react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { buttonVariants } from '@/components/ui/button';
import { Deed } from '@/types/deed';
import { deleteDeeds, restoreDeeds } from '@/utils/deedUtils';
import { cn } from '@/lib/utils';

interface DeleteDeedsButtonProps {
  deeds: Deed[];
  onDeleted?: () => void;
  /** The button that opens the question. */
  children: React.ReactElement;
}

/** Deletes in two steps: the button asks first, and only the second Delete removes anything. */
const DeleteDeedsButton: React.FC<DeleteDeedsButtonProps> = ({ deeds, onDeleted, children }) => {
  const one = deeds.length === 1;

  const remove = () => {
    deleteDeeds(deeds);
    onDeleted?.();
    toast(one ? 'Deed deleted' : `${deeds.length} deeds deleted`, {
      action: { label: 'Undo', onClick: () => restoreDeeds(deeds) },
    });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-xl">
        <AlertDialogHeader>
          <AlertDialogTitle>{one ? 'Delete this deed?' : `Delete ${deeds.length} deeds?`}</AlertDialogTitle>
          <AlertDialogDescription className="break-words [overflow-wrap:anywhere]">
            {one
              ? `"${deeds[0].title}" will be removed from your deeds and your schedule.`
              : 'They will be removed from your deeds and your schedule.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{one ? 'Keep it' : 'Keep them'}</AlertDialogCancel>
          <AlertDialogAction className={cn(buttonVariants({ variant: 'destructive' }))} onClick={remove}>
            {one ? 'Yes, delete' : `Yes, delete ${deeds.length}`}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteDeedsButton;
