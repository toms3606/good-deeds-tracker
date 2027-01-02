import React from 'react';
import { NavLink } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useDeedForm } from '@/contexts/DeedFormContext';
import { NAV_ITEMS } from '@/components/navItems';
import { cn } from '@/lib/utils';

const TabLink = ({ to, label, icon: Icon }: (typeof NAV_ITEMS)[number]) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      cn(
        'flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
        isActive ? 'text-primary' : 'text-muted-foreground'
      )
    }
  >
    {({ isActive }) => (
      <>
        <span className={cn('rounded-full px-3 py-0.5', isActive && 'bg-primary/15')}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        {label}
      </>
    )}
  </NavLink>
);

/** Main menu on phones, always within reach of a thumb. Larger screens use the links in Navbar. */
const MobileTabBar: React.FC = () => {
  const { addDeed } = useDeedForm();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="flex h-16">
        {NAV_ITEMS.slice(0, 2).map((item) => <TabLink key={item.to} {...item} />)}
        <button
          type="button"
          onClick={() => addDeed()}
          className="flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Plus className="h-5 w-5" aria-hidden />
          </span>
          Add
        </button>
        {NAV_ITEMS.slice(2).map((item) => <TabLink key={item.to} {...item} />)}
      </div>
    </nav>
  );
};

export default MobileTabBar;
