import { useEffect, useState } from 'react';
import { Deed } from '@/types/deed';
import { DEEDS_CHANGED, getDeeds } from '@/utils/deedUtils';

/** The saved deeds, kept up to date when they change in this tab or another one. */
export function useDeeds(): Deed[] {
  const [deeds, setDeeds] = useState<Deed[]>(getDeeds);

  useEffect(() => {
    const load = () => setDeeds(getDeeds());
    window.addEventListener(DEEDS_CHANGED, load);
    window.addEventListener('storage', load);
    return () => {
      window.removeEventListener(DEEDS_CHANGED, load);
      window.removeEventListener('storage', load);
    };
  }, []);

  return deeds;
}
