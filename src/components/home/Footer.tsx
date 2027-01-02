
import React from 'react';
import Logo from '@/components/Logo';

const Footer: React.FC = () => {
  return (
    <footer className="border-t bg-white pt-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-6">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Logo className="h-5 w-5 text-primary" />
            <span className="font-medium">Good Deeds</span>
          </div>
          <div className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Good Deeds. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
