
import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import GetStartedButton from '@/components/GetStartedButton';
import Logo from '@/components/Logo';
import MobileTabBar from '@/components/MobileTabBar';
import { NAV_ITEMS } from '@/components/navItems';

const Navbar: React.FC = () => {
  const isHome = useLocation().pathname === '/';

  return (
    <>
    <header className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border/40">
      <div className="container flex h-16 items-center px-4 md:px-8">
        <div className="flex-1">
          <Link to="/" className="flex items-center gap-2 group">
            <Logo className="h-6 w-6 text-primary group-hover:animate-float transition-transform" />
            <span className="whitespace-nowrap font-medium text-xl tracking-tight">Good Deeds</span>
          </Link>
        </div>
        
        <nav aria-label="Main" className="hidden md:flex items-center gap-6 justify-center flex-1">
          {NAV_ITEMS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                isActive ? 'font-semibold text-primary' : 'text-foreground/80 hover:text-foreground transition-colors'
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        
        <div className="flex items-center gap-1 sm:gap-4 flex-1 justify-end">
          {isHome && <GetStartedButton className="hidden rounded-full shadow-sm min-[360px]:inline-flex" />}
        </div>
      </div>
    </header>
    <MobileTabBar />
    </>
  );
};

export default Navbar;
