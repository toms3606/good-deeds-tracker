import React, { useState } from 'react';
import { format } from 'date-fns';
import { CalendarPlus, Check, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useDeedForm } from '@/contexts/DeedFormContext';
import { useDeeds } from '@/hooks/use-deeds';
import { addDeed as saveDeed, deleteDeed, fromDateInput } from '@/utils/deedUtils';
import { deedFromOpportunity, isAdded, type NearbyOpportunity, type Opportunity } from '@/utils/opportunities';

/** One opportunity, with a button to plan it here and one to open the page where people sign up. */
const OpportunityCard: React.FC<{ opportunity: Opportunity | NearbyOpportunity }> = ({ opportunity: o }) => {
  const { addDeed } = useDeedForm();
  const [picked, setPicked] = useState('');
  const day = o.dates.includes(picked) ? picked : o.dates[0];
  const added = isAdded(o, useDeeds(), day);

  const add = () => {
    const deed = deedFromOpportunity(o, day);
    if (!o.dates.length) {
      addDeed(deed, 'Pick a day for this, then save.');
      return;
    }
    try {
      const saved = saveDeed(deed);
      toast.success(`Added to your calendar for ${format(deed.date, 'MMMM d')}`, {
        description: o.signUp ? "You still need to sign up on the organizer's page." : undefined,
        action: { label: 'Undo', onClick: () => deleteDeed(saved.id) },
      });
    } catch (error) {
      toast.error("This couldn't be saved. Check that your browser allows this site to store data.");
      console.error(error);
    }
  };

  const dayName = (value: string) => format(fromDateInput(value), 'EEEE, MMMM d');

  return (
    <li className="flex flex-col rounded-lg border p-4">
      <h4 className="break-words font-medium leading-snug">{o.title}</h4>
      <p className="mt-1 text-sm text-muted-foreground">{o.organization}</p>
      {o.dates.length > 1 ? (
        <>
          <select
            value={day}
            onChange={(e) => setPicked(e.target.value)}
            aria-label={`Day for ${o.title}`}
            className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {o.dates.map((d) => <option key={d} value={d}>{dayName(d)}</option>)}
          </select>
          {o.time && <p className="mt-2 text-sm">{o.time}</p>}
        </>
      ) : (
        day && <p className="mt-1 text-sm">{[dayName(day), o.time].filter(Boolean).join(', ')}</p>
      )}
      {'miles' in o && <p className="mt-1 text-sm text-muted-foreground">{o.miles < 1 ? 'Less than 1 mile' : `About ${o.miles} ${o.miles === 1 ? 'mile' : 'miles'}`} away</p>}
      {o.description && <p className="mt-2 line-clamp-3 break-words text-sm">{o.description}</p>}
      <div className="mt-auto flex flex-wrap gap-2 pt-3">
        <Button className="h-11 flex-1 disabled:opacity-80" variant={added ? 'outline' : 'default'} disabled={added} onClick={add} aria-label={`${added ? 'Added to my calendar' : 'Add to my calendar'}: ${o.title}`}>
          {added ? <Check /> : <CalendarPlus />} {added ? 'Added' : 'Add to my calendar'}
        </Button>
        <Button asChild variant="outline" className="h-11 flex-1">
          <a href={o.url} target="_blank" rel="noopener noreferrer">
            {o.signUp ? 'Sign up' : o.dates.length ? 'Event details' : 'Get started'} <ExternalLink aria-hidden="true" />
            <span className="sr-only">for {o.title} (opens in a new tab)</span>
          </a>
        </Button>
      </div>
    </li>
  );
};

export default OpportunityCard;
