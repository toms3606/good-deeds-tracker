import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import DeedForm from '@/components/DeedForm';
import { Deed } from '@/types/deed';

type NewDeedValues = Partial<Omit<Deed, 'id'>>;

interface DeedFormContextType {
  /** Open the form for a new deed, optionally with some fields filled in and a note shown at the top. */
  addDeed: (values?: NewDeedValues, note?: string) => void;
  /** Open the form for a deed that is already saved. */
  editDeed: (deed: Deed) => void;
}

const DeedFormContext = createContext<DeedFormContextType | undefined>(undefined);

export const useDeedForm = () => {
  const context = useContext(DeedFormContext);
  if (!context) {
    throw new Error('useDeedForm must be used within a DeedFormProvider');
  }
  return context;
};

/** Holds the one add/edit form, so every page can open it. */
export const DeedFormProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<NewDeedValues>({});
  const [editing, setEditing] = useState<Deed | null>(null);
  const [note, setNote] = useState('');

  const addDeed = useCallback((newValues: NewDeedValues = {}, newNote = '') => {
    toast.dismiss(); // a message left on screen would cover the top of the form
    setEditing(null);
    setValues(newValues);
    setNote(newNote);
    setOpen(true);
  }, []);

  const editDeed = useCallback((deed: Deed) => {
    toast.dismiss();
    setEditing(deed);
    setValues(deed);
    setNote('');
    setOpen(true);
  }, []);

  const api = useMemo(() => ({ addDeed, editDeed }), [addDeed, editDeed]);

  return (
    <DeedFormContext.Provider value={api}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        {/* Full screen on a phone, a normal dialog on larger screens. Scrolls when the form is taller. */}
        <DialogContent
          className="block h-[100dvh] max-h-[100dvh] overflow-y-auto border-0 p-0 sm:h-auto sm:max-h-[90vh] sm:max-w-[500px] sm:border"
          // Opening the keyboard straight away would hide most of the form on a phone.
          onOpenAutoFocus={(e) => {
            if (window.matchMedia('(pointer: coarse)').matches) {
              e.preventDefault();
              (e.currentTarget as HTMLElement).focus();
            }
          }}
        >
          <DialogHeader className="px-5 pb-1 pt-5 text-left">
            <DialogTitle className="text-xl">{editing ? 'Edit deed' : 'Add a good deed'}</DialogTitle>
            <DialogDescription className={note ? undefined : 'sr-only'}>
              {note || 'Only the first question is required.'}
            </DialogDescription>
          </DialogHeader>
          <DeedForm values={values} editing={editing} onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </DeedFormContext.Provider>
  );
};
