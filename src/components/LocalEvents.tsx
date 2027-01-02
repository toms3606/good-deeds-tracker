import React, { useState } from 'react';
import { ExternalLink, Loader2, Search } from 'lucide-react';
import AddFromLink from '@/components/AddFromLink';
import OpportunityCard from '@/components/OpportunityCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cleanZip, eventSites, findTown, getSavedZip, isZip, saveZip, webSearches, type Town } from '@/utils/localEvents';
import { fetchOpportunities, FROM_HOME, MAX_MILES, nearby, type NearbyOpportunity } from '@/utils/opportunities';

const EventLink: React.FC<{ href: string; about?: string; children: React.ReactNode }> = ({ href, about, children }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="flex h-full min-h-12 items-center justify-between gap-3 rounded-lg border px-4 py-2 font-medium text-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    <span>
      {children}
      {about && <span className="block text-sm font-normal text-muted-foreground">{about}</span>}
    </span>
    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
    <span className="sr-only">(opens in a new tab)</span>
  </a>
);

/** Enter a zip code to get opportunities to pick from, plus event sites and searches for that area. */
const LocalEvents: React.FC = () => {
  const [zip, setZip] = useState(getSavedZip);
  const [found, setFound] = useState<{ zip: string; town: Town | null } | null>(null);
  /** Null while loading, or when the list can't be loaded. */
  const [near, setNear] = useState<NearbyOpportunity[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const search = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    if (!isZip(zip)) {
      setError(true);
      setFound(null);
      document.getElementById('zip')?.focus();
      return;
    }
    saveZip(zip);
    setLoading(true);
    setNear(null);
    const list = fetchOpportunities();
    const town = await findTown(zip);
    setFound({ zip, town });
    setLoading(false);
    // The event sites show straight away. The list joins them when it's ready.
    const all = await list;
    if (town && all && getSavedZip() === zip) setNear(nearby(all, town));
  };

  return (
    <section aria-labelledby="local-events" className="rounded-xl border bg-card p-4 shadow-sm md:p-6">
      <h2 id="local-events" className="text-lg font-semibold">Find local events</h2>
      <form onSubmit={search} noValidate className="mt-2">
        <Label htmlFor="zip">Zip code</Label>
        <div className="mt-2 flex gap-2 sm:max-w-sm">
          <Input
            id="zip"
            value={zip}
            onChange={(e) => { setZip(cleanZip(e.target.value)); setError(false); }}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="5 digits"
            readOnly={loading}
            aria-invalid={error}
            aria-describedby={error ? 'zip-error' : undefined}
            className="h-11 min-w-0 flex-1 text-base md:text-base"
          />
          <Button type="submit" className="h-11 shrink-0">
            {loading ? <Loader2 className="animate-spin" /> : <Search />} Search
          </Button>
        </div>
        {error && (
          <p id="zip-error" role="alert" className="mt-2 text-sm text-destructive">
            Enter a 5-digit zip code.
          </p>
        )}
      </form>

      <div aria-live="polite">
        {found && (
          <div className="mt-5">
            <h3 className="font-medium">
              Near {found.town ? `${found.town.name}, ${found.town.state} ${found.zip}` : found.zip}
            </h3>
            {near && near.length > 0 && (
              <>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {near.map((o) => <OpportunityCard key={o.id} opportunity={o} />)}
                </ul>
                <p className="mt-2 text-sm text-muted-foreground">Events from the National Park Service.</p>
              </>
            )}
            {near?.length === 0 && (
              <p className="mt-2 text-sm text-muted-foreground">No national park volunteer events are listed within {MAX_MILES} miles right now.</p>
            )}
            <p className="mt-4 text-sm text-muted-foreground">
              {near?.length ? 'Find more' : 'Find events'} on these sites. Each one opens in a new tab.
            </p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {eventSites(found.zip, found.town).map(({ label, about, url }) => (
                <li key={label}><EventLink href={url} about={about}>{label}</EventLink></li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted-foreground">Or search Google for:</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {webSearches(found.zip).map(({ label, url }) => (
                <li key={label}><EventLink href={url}>{label}</EventLink></li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <AddFromLink />
      <div className="mt-5 border-t pt-4">
        <h3 className="font-medium">Help from home</h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {FROM_HOME.map((o) => <OpportunityCard key={o.id} opportunity={o} />)}
        </ul>
      </div>
    </section>
  );
};

export default LocalEvents;
