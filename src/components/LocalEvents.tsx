import React, { useState } from 'react';
import { ExternalLink, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useDeedForm } from '@/contexts/DeedFormContext';
import { cleanZip, getSavedZip, isZip, justServeUrl, localEventSearches, saveZip } from '@/utils/localEvents';

const EventLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="flex min-h-12 items-center justify-between gap-3 rounded-lg border px-4 py-2 font-medium text-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    {children}
    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
    <span className="sr-only">(opens in a new tab)</span>
  </a>
);

/** Enter a zip code to get searches for local events. */
const LocalEvents: React.FC = () => {
  const { addDeed } = useDeedForm();
  const [zip, setZip] = useState(getSavedZip);
  const [searched, setSearched] = useState('');
  const [error, setError] = useState(false);

  const search = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isZip(zip)) {
      setError(true);
      setSearched('');
      document.getElementById('zip')?.focus();
      return;
    }
    saveZip(zip);
    setSearched(zip);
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
            aria-invalid={error}
            aria-describedby={error ? 'zip-error' : undefined}
            className="h-11 min-w-0 flex-1 text-base md:text-base"
          />
          <Button type="submit" className="h-11 shrink-0"><Search /> Search</Button>
        </div>
        {error && (
          <p id="zip-error" role="alert" className="mt-2 text-sm text-destructive">
            Enter a 5-digit zip code.
          </p>
        )}
      </form>

      <div aria-live="polite">
        {searched && (
          <div className="mt-5">
            <h3 className="font-medium">Near {searched}</h3>
            <p className="text-sm text-muted-foreground">See volunteer projects listed on JustServe.</p>
            <div className="mt-3">
              <EventLink href={justServeUrl(searched)}>Projects on JustServe</EventLink>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Or search Google for:</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {localEventSearches(searched).map(({ label, url }) => (
                <li key={label}>
                  <EventLink href={url}>{label}</EventLink>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="text-sm">Found one you want to go to?</p>
              <Button variant="outline" className="h-11" onClick={() => addDeed({ category: 'Community' })}>
                <Plus /> Add it to my deeds
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default LocalEvents;
