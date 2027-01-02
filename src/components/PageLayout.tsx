import React from 'react';
import { Plus } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { useDeedForm } from '@/contexts/DeedFormContext';

interface PageLayoutProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

/** The frame shared by every signed-in page: header, title, and room for the phone menu at the bottom. */
const PageLayout: React.FC<PageLayoutProps> = ({ title, description, children }) => {
  const { addDeed } = useDeedForm();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container max-w-5xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-20 md:px-6 md:pb-16 md:pt-24">
        <div className="mb-6 flex items-start justify-between gap-4 md:mb-8">
          <div>
            <h1 className="text-2xl font-bold md:text-4xl">{title}</h1>
            {description && <p className="mt-1 text-muted-foreground">{description}</p>}
          </div>
          {/* Phones have Add in the bottom menu */}
          <Button className="hidden md:inline-flex" onClick={() => addDeed()}>
            <Plus /> Add deed
          </Button>
        </div>
        {children}
      </main>
    </div>
  );
};

export default PageLayout;
