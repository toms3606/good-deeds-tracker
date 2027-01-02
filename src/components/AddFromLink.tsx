import React, { useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useDeedForm } from '@/contexts/DeedFormContext';
import { deedFromEvent, fetchEvent, findLink } from '@/utils/eventLink';

/** Paste an event's link, from any website, to get a deed with the details filled in. */
const AddFromLink: React.FC = () => {
  const { addDeed } = useDeedForm();
  const [text, setText] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const add = async (value: string) => {
    if (loading) return;
    const link = findLink(value);
    setError(!link);
    if (!link) return;
    setLoading(true);
    const { values, note } = deedFromEvent(link, await fetchEvent(link));
    setLoading(false);
    setText('');
    addDeed(values, note);
  };

  return (
    <form
      noValidate
      className="mt-5 border-t pt-4"
      onSubmit={(e) => { e.preventDefault(); add(text); }}
    >
      <Label htmlFor="event-link" className="text-base">Found an event? Paste its link</Label>
      <p id="event-link-help" className="mt-1 text-sm text-muted-foreground">We'll fill in the details for you.</p>
      <div className="mt-2 flex gap-2 sm:max-w-lg">
        <Input
          id="event-link"
          type="url"
          value={text}
          onChange={(e) => { setText(e.target.value); setError(false); }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData('text');
            if (!text && findLink(pasted)) {
              e.preventDefault();
              setText(pasted);
              add(pasted);
            }
          }}
          readOnly={loading}
          autoComplete="off"
          placeholder="https://"
          aria-invalid={error}
          aria-describedby={error ? 'event-link-error' : 'event-link-help'}
          className="h-11 min-w-0 flex-1 text-base md:text-base"
        />
        <Button type="submit" variant="outline" className="h-11 shrink-0" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <Plus />} {loading ? 'Reading' : 'Add'}
        </Button>
      </div>
      {error && (
        <p id="event-link-error" role="alert" className="mt-2 text-sm text-destructive">
          Paste the web address of the event page.
        </p>
      )}
    </form>
  );
};

export default AddFromLink;
