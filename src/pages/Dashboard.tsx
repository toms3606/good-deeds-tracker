import React from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import PageLayout from '@/components/PageLayout';
import { IdeasIcon } from '@/components/MenuIcons';
import DeedCard from '@/components/DeedCard';
import SelectionBar from '@/components/SelectionBar';
import { Button } from '@/components/ui/button';
import { useDeeds } from '@/hooks/use-deeds';
import { useDeedSelection } from '@/hooks/use-deed-selection';
import { useDeedForm } from '@/contexts/DeedFormContext';

const SavedNote = () => (
  <p className="mt-8 text-center text-sm text-muted-foreground">
    No account needed. Your deeds are saved in this browser, on this device only.
  </p>
);

const Dashboard: React.FC = () => {
  const deeds = useDeeds();
  const { addDeed } = useDeedForm();

  const planned = deeds.filter((d) => !d.completed).sort((a, b) => a.date.getTime() - b.date.getTime());
  const done = deeds.filter((d) => d.completed).sort((a, b) => b.date.getTime() - a.date.getTime());
  const selection = useDeedSelection([...planned, ...done]);

  if (deeds.length === 0) {
    return (
      <PageLayout title="Your Deeds">
        <div className="rounded-xl border bg-card p-6 text-center">
          <h2 className="text-lg font-semibold">Start with one small act of kindness</h2>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            Add something kind you plan to do, or something you've already done.
          </p>
          <div className="mx-auto mt-5 flex max-w-xs flex-col gap-3">
            <Button size="lg" onClick={() => addDeed()}><Plus /> Add your first deed</Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/ideas"><IdeasIcon /> Get ideas</Link>
            </Button>
          </div>
        </div>
        <SavedNote />
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Your Deeds" description="Tap Completed when a deed is done. Tap circles to select several at once.">
      <SelectionBar selection={selection} />
      <div className="space-y-8">
        <section aria-labelledby="planned-heading">
          <h2 id="planned-heading" className="mb-3 text-lg font-semibold">Planned ({planned.length})</h2>
          {planned.length === 0 ? (
            <div className="rounded-xl border bg-card p-5 text-center">
              <p className="text-muted-foreground">Nothing planned right now.</p>
              <Button variant="outline" className="mt-3" asChild>
                <Link to="/ideas"><IdeasIcon /> Get ideas</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">{planned.map((deed) => <DeedCard key={deed.id} deed={deed} selection={selection} />)}</div>
          )}
        </section>

        {done.length > 0 && (
          <section aria-labelledby="done-heading">
            <h2 id="done-heading" className="mb-3 text-lg font-semibold">Completed ({done.length})</h2>
            <div className="space-y-3">{done.map((deed) => <DeedCard key={deed.id} deed={deed} selection={selection} />)}</div>
          </section>
        )}
      </div>
      <SavedNote />
    </PageLayout>
  );
};

export default Dashboard;
