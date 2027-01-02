import React, { useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PageLayout from '@/components/PageLayout';
import ChoiceGroup from '@/components/ChoiceGroup';
import LocalEvents from '@/components/LocalEvents';
import { useDeedForm } from '@/contexts/DeedFormContext';

// Each idea's category is one of DEED_CATEGORIES, so it can be filled in when the idea is added.
const IDEAS: { text: string; category: string }[] = [
  { category: 'Family', text: 'Write a handwritten note of appreciation for a family member' },
  { category: 'Family', text: "Call a family member just to ask how they're doing, and listen" },
  { category: 'Family', text: "Do a chore that's usually someone else's" },
  { category: 'Family', text: 'Cook a favorite meal for someone at home' },
  { category: 'Friends', text: 'Write a thank-you note to a coworker' },
  { category: 'Friends', text: 'Make a care package for someone who is ill or having a hard time' },
  { category: 'Friends', text: 'Offer to babysit for parents who need a break' },
  { category: 'Friends', text: 'Bake cookies or a meal for a friend or coworker' },
  { category: 'Strangers', text: 'Pay for the coffee of the person behind you in line' },
  { category: 'Strangers', text: 'Give a stranger a sincere compliment' },
  { category: 'Strangers', text: 'Share your umbrella with someone on a rainy day' },
  { category: 'Strangers', text: "Return someone's shopping cart for them" },
  { category: 'Strangers', text: 'Send a care package to a military service member' },
  { category: 'Community', text: 'Help an elderly neighbor with groceries or yard work' },
  { category: 'Community', text: 'Donate gently used clothing to a local shelter' },
  { category: 'Community', text: 'Volunteer at a local food bank' },
  { category: 'Community', text: 'Read to children at a library or residents at a nursing home' },
  { category: 'Community', text: 'Donate blood at a local blood drive' },
  { category: 'Environment', text: 'Clean up litter in your neighborhood or local park' },
  { category: 'Environment', text: 'Help out at a community garden' },
  { category: 'Environment', text: 'Plant flowers that bees and butterflies like' },
  { category: 'Animals', text: 'Volunteer at a local animal shelter' },
  { category: 'Animals', text: 'Donate old towels and blankets to an animal shelter' },
  { category: 'Animals', text: "Walk a neighbor's dog when they're busy" },
];

const FILTERS = ['All', ...new Set(IDEAS.map((i) => i.category))].map((c) => ({ value: c, label: c }));
const SHOWN = 5;

const shuffle = () => {
  const list = [...IDEAS];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

const IdeasPage: React.FC = () => {
  const { addDeed } = useDeedForm();
  const [ideas, setIdeas] = useState(shuffle);
  const [start, setStart] = useState(0);
  const [filter, setFilter] = useState('All');

  const matching = filter === 'All' ? ideas : ideas.filter((i) => i.category === filter);
  const shown = matching.slice(start, start + SHOWN);

  const showMore = () => {
    if (start + SHOWN < matching.length) {
      setStart(start + SHOWN);
    } else {
      setIdeas(shuffle());
      setStart(0);
    }
  };

  return (
    <PageLayout title="Ideas" description="Find a kind thing to do, then add it to your deeds.">
      <LocalEvents />

      <h2 className="mb-3 mt-8 text-lg font-semibold">Ideas for anywhere</h2>
      <ChoiceGroup
        label="Who or what do you want to help?"
        options={FILTERS}
        value={filter}
        onChange={(v) => { setFilter(v); setStart(0); }}
      />

      <ul className="mt-6 space-y-3" aria-live="polite">
        {shown.map((idea) => (
          <li key={idea.text} className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-sm">
            <p className="min-w-0 flex-1">{idea.text}</p>
            <Button
              variant="outline"
              className="shrink-0"
              aria-label={`Add: ${idea.text}`}
              onClick={() => addDeed({ title: idea.text, category: idea.category })}
            >
              <Plus /> Add
            </Button>
          </li>
        ))}
      </ul>

      {matching.length > SHOWN && (
        <Button variant="ghost" className="mt-4 w-full text-primary" onClick={showMore}>
          <RefreshCw /> Show different ideas
        </Button>
      )}
    </PageLayout>
  );
};

export default IdeasPage;
