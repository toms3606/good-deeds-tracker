
import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Logo from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import MobileTabBar from '@/components/MobileTabBar';
import { NAV_ITEMS } from '@/components/navItems';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    logout();
    navigate('/');
  };
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };
  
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
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative rounded-full h-11 w-11 p-0" aria-label="Your account">
                  <Avatar>
                    <AvatarFallback>{user.name ? getInitials(user.name) : 'U'}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuLabel className="font-normal text-xs text-muted-foreground">
                  {user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="min-h-11 cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button asChild variant="ghost" className="px-3">
                <Link to="/login">Sign In</Link>
              </Button>
              <Button asChild className="hidden rounded-full shadow-sm min-[360px]:inline-flex">
                <Link to="/register">Get Started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
    {user && <MobileTabBar />}
    </>
  );
};

export default Navbar;
