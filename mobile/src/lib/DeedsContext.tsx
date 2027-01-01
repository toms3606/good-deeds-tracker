import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createDeed, editDeed, type Deed, type DeedInput } from './deeds';
import { loadDeeds, removeDeed, saveDeed } from './storage';

type DeedsValue = {
  status: 'loading' | 'ready' | 'error';
  deeds: Deed[];
  reload: () => void;
  // Each of these finishes only after the phone has stored the change, and throws if it could not.
  add: (input: DeedInput) => Promise<void>;
  edit: (deed: Deed, changes: Partial<DeedInput>) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

const DeedsContext = createContext<DeedsValue | null>(null);

export const useDeeds = () => {
  const value = useContext(DeedsContext);
  if (!value) throw new Error('useDeeds must be used inside DeedsProvider');
  return value;
};

export function DeedsProvider({ children }: { children: ReactNode }) {
  const [deeds, setDeeds] = useState<Deed[]>([]);
  const [status, setStatus] = useState<DeedsValue['status']>('loading');

  const reload = useCallback(() => {
    setStatus('loading');
    loadDeeds().then(
      (loaded) => {
        setDeeds(loaded);
        setStatus('ready');
      },
      () => setStatus('error'),
    );
  }, []);

  useEffect(reload, [reload]);

  const value = useMemo<DeedsValue>(
    () => ({
      status,
      deeds,
      reload,
      add: async (input) => {
        const deed = createDeed(input);
        await saveDeed(deed);
        setDeeds((all) => [...all, deed]);
      },
      edit: async (deed, changes) => {
        const next = editDeed(deed, changes);
        await saveDeed(next);
        setDeeds((all) => all.map((d) => (d.id === next.id ? next : d)));
      },
      remove: async (id) => {
        await removeDeed(id);
        setDeeds((all) => all.filter((d) => d.id !== id));
      },
    }),
    [status, deeds, reload],
  );

  return <DeedsContext.Provider value={value}>{children}</DeedsContext.Provider>;
}
