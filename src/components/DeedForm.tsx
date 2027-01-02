import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ExternalLink, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import ChoiceGroup from '@/components/ChoiceGroup';
import { toast } from 'sonner';
import { Deed } from '@/types/deed';
import { findLink } from '@/utils/eventLink';
import { addDeed, updateDeed, deleteDeed, restoreDeed, toDateInput, fromDateInput, DEED_CATEGORIES } from '@/utils/deedUtils';

type FormData = Omit<Deed, 'id' | 'date'> & { date: string };

interface DeedFormProps {
  values: Partial<Omit<Deed, 'id'>>;
  editing: Deed | null;
  onClose: () => void;
}

const STATUS_OPTIONS = [
  { value: 'planned', label: "I'm planning it" },
  { value: 'done', label: 'I did it' },
] as const;

const IMPACT_OPTIONS = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
] as const;

const DeedForm: React.FC<DeedFormProps> = ({ values, editing, onClose }) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<FormData>({
    defaultValues: {
      title: values.title ?? '',
      description: values.description ?? '',
      notes: values.notes ?? '',
      date: toDateInput(values.date ?? new Date()),
      recipient: values.recipient ?? '',
      category: values.category ?? '',
      impact: values.impact ?? 'small',
      completed: values.completed ?? false,
    },
  });

  const completed = watch('completed');
  const category = watch('category');
  const notes = watch('notes');
  const link = /https?:/.test(notes) ? findLink(notes) : null;
  // Keep a category that is no longer on the list, so editing an old deed doesn't lose it.
  const categories = category && !DEED_CATEGORIES.includes(category) ? [...DEED_CATEGORIES, category] : DEED_CATEGORIES;

  const onSubmit = (data: FormData) => {
    const deed = { ...data, title: data.title.trim(), date: fromDateInput(data.date) };
    try {
      if (editing) {
        updateDeed({ ...deed, id: editing.id });
        toast.success('Changes saved');
      } else {
        addDeed(deed);
        toast.success(deed.completed ? 'Good deed saved. Nice work!' : 'Good deed planned');
      }
      onClose();
    } catch (error) {
      toast.error("Your deed couldn't be saved. Check that your browser allows this site to store data.");
      console.error(error);
    }
  };

  const handleDelete = () => {
    if (!editing) return;
    deleteDeed(editing.id);
    onClose();
    toast('Deed deleted', { action: { label: 'Undo', onClick: () => restoreDeed(editing) } });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="space-y-5 px-5 py-4">
        <div className="space-y-2">
          <Label htmlFor="title">What's the good deed?</Label>
          <Input
            id="title"
            placeholder="For example, rake Sam's leaves"
            autoComplete="off"
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? 'title-error' : undefined}
            {...register('title', { validate: (v) => !!v.trim() || 'Write a few words about the deed' })}
          />
          {errors.title && <p id="title-error" className="text-sm text-destructive">{errors.title.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description <Optional /></Label>
          <Textarea id="description" rows={3} placeholder="What is it about?" {...register('description')} />
        </div>

        <ChoiceGroup
          label="Is it done?"
          options={STATUS_OPTIONS}
          value={completed ? 'done' : 'planned'}
          onChange={(v) => setValue('completed', v === 'done')}
          fill
        />

        <div className="space-y-2">
          <Label htmlFor="date">{completed ? 'When did you do it?' : 'When will you do it?'}</Label>
          <Input
            id="date"
            type="date"
            className="appearance-none"
            aria-invalid={!!errors.date}
            aria-describedby={errors.date ? 'date-error' : undefined}
            {...register('date', { required: 'Pick a date' })}
          />
          {errors.date && <p id="date-error" className="text-sm text-destructive">{errors.date.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="recipient">Who is it for? <Optional /></Label>
          <Input id="recipient" autoComplete="off" {...register('recipient')} />
        </div>

        <ChoiceGroup
          label="Category (optional)"
          options={categories.map((c) => ({ value: c, label: c }))}
          value={category}
          onChange={(v) => setValue('category', v)}
        />

        <ChoiceGroup
          label="How big is the impact?"
          options={IMPACT_OPTIONS}
          value={watch('impact')}
          onChange={(v) => setValue('impact', v)}
          fill
        />

        <div className="space-y-2">
          <Label htmlFor="notes">Notes <Optional /></Label>
          <Textarea id="notes" rows={3} {...register('notes')} />
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Open the event page <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </div>

        {editing && (
          confirmingDelete ? (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirm delete">
              <p className="mr-auto text-sm">Delete this deed?</p>
              <Button type="button" variant="outline" onClick={() => setConfirmingDelete(false)}>Keep it</Button>
              <Button type="button" variant="destructive" onClick={handleDelete}>Delete</Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="-ml-4 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setConfirmingDelete(true)}
            >
              <Trash2 /> Delete deed
            </Button>
          )
        )}
      </div>

      <div className="sticky bottom-0 flex gap-3 border-t bg-background px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button variant="outline" type="button" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button type="submit" className="flex-[2]">{editing ? 'Save changes' : 'Save deed'}</Button>
      </div>
    </form>
  );
};

const Optional = () => <span className="font-normal text-muted-foreground">(optional)</span>;

export default DeedForm;
