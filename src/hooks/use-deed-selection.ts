import { useState } from 'react';
import { Deed } from '@/types/deed';

/** Which of the deeds on screen are selected. A deed that leaves the screen is never acted on. */
export function useDeedSelection(shown: Deed[]) {
  const [ids, setIds] = useState<string[]>([]);
  const selected = shown.filter((d) => ids.includes(d.id));

  return {
    shown,
    selected,
    isSelected: (deed: Deed) => ids.includes(deed.id),
    toggle: (deed: Deed) =>
      setIds((now) => (now.includes(deed.id) ? now.filter((id) => id !== deed.id) : [...now, deed.id])),
    selectAll: () => setIds(shown.map((d) => d.id)),
    clear: () => setIds([]),
  };
}

export type DeedSelection = ReturnType<typeof useDeedSelection>;
