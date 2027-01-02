import React, { useState } from 'react';
import { format, isSameDay, startOfDay } from 'date-fns';
import { Plus } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import DeedCard from '@/components/DeedCard';
import SelectionBar from '@/components/SelectionBar';
import { useDeeds } from '@/hooks/use-deeds';
import { useDeedSelection } from '@/hooks/use-deed-selection';
import { useDeedForm } from '@/contexts/DeedFormContext';

const CalendarView: React.FC = () => {
  const deeds = useDeeds();
  const { addDeed } = useDeedForm();
  const [day, setDay] = useState<Date | undefined>();

  const today = startOfDay(new Date());
  const shown = deeds
    .filter((d) => (day ? isSameDay(d.date, day) : !d.completed && d.date >= today))
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  const selection = useDeedSelection(shown);

  return (
    <div className="grid gap-6 md:grid-cols-[22rem_1fr] md:items-start">
      <Calendar
        mode="single"
        selected={day}
        onSelect={setDay}
        className="min-w-0 rounded-xl border bg-card p-3"
        classNames={{
          month: 'w-full space-y-2',
          caption_label: 'text-base font-semibold',
          nav_button: 'inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted',
          nav_button_previous: 'absolute left-0',
          nav_button_next: 'absolute right-0',
          caption: 'relative flex h-11 items-center justify-center',
          head_cell: 'flex-1 text-xs font-normal text-muted-foreground',
          row: 'flex w-full',
          cell: 'flex flex-1 justify-center p-0',
          day: 'relative h-11 w-full max-w-11 rounded-full text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          day_today: 'font-bold text-primary ring-1 ring-inset ring-primary',
          day_selected: 'bg-primary !text-primary-foreground hover:bg-primary',
          day_outside: 'text-muted-foreground opacity-60',
        }}
        modifiers={{ hasDeeds: deeds.map((d) => d.date) }}
        modifiersClassNames={{
          hasDeeds:
            "after:absolute after:bottom-1.5 after:left-1/2 after:h-1.5 after:w-1.5 after:-translate-x-1/2 after:rounded-full after:bg-current after:content-['']",
        }}
      />

      <section aria-live="polite" className="min-w-0">
        <div className="mb-3 flex min-h-11 items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{day ? format(day, 'EEEE, MMMM d') : 'Coming up'}</h2>
          {day && <Button variant="ghost" className="text-primary" onClick={() => setDay(undefined)}>Show coming up</Button>}
        </div>
        {shown.length === 0 ? (
          <p className="rounded-xl border bg-card p-5 text-center text-muted-foreground">
            {day ? 'No deeds on this day.' : 'Nothing coming up yet.'}
          </p>
        ) : (
          <>
            <SelectionBar selection={selection} />
            <div className="space-y-3">{shown.map((deed) => <DeedCard key={deed.id} deed={deed} selection={selection} />)}</div>
          </>
        )}
        {day && (
          <Button
            variant="outline"
            className="mt-3 w-full"
            onClick={() => addDeed({ date: day, completed: day < today })}
          >
            <Plus /> Add a deed on {format(day, 'MMM d')}
          </Button>
        )}
      </section>
    </div>
  );
};

export default CalendarView;
