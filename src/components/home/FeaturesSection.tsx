
import React from 'react';
import { Sparkles, HandHeart, BarChart4 } from 'lucide-react';

const features = [
  {
    icon: <Sparkles className="h-10 w-10" />,
    title: "Find an idea",
    description: "Pick from simple acts of kindness for family, friends, neighbors and more.",
  },
  {
    icon: <HandHeart className="h-10 w-10" />,
    title: "Plan it and do it",
    description: "Add a deed, choose a day, and check it off when it's done.",
  },
  {
    icon: <BarChart4 className="h-10 w-10" />,
    title: "See your impact",
    description: "Look back at everything you've done and how it adds up.",
  }
];

const FeaturesSection: React.FC = () => {
  return (
    <section className="relative py-12 md:py-32 bg-gradient-to-r from-green-100 to-blue-100 overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-30 -z-10"></div>
      
      <div className="container px-4 md:px-6 relative z-10">
        <div className="grid gap-6 md:gap-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">Simple. Meaningful. Impactful.</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="bg-white dark:bg-gray-800 backdrop-blur-md rounded-xl border border-primary/20 shadow-sm p-4 md:p-6 flex items-center gap-4 md:flex-col md:text-center hover:shadow-lg transition-shadow animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="p-2 bg-primary/10 rounded-full">
                  {React.cloneElement(feature.icon, { className: "h-7 w-7 md:h-10 md:w-10 text-primary" })}
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-medium">{feature.title}</h3>
                  <p className="mt-1 text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Adding more visible background elements */}
      <div className="absolute top-1/4 left-0 w-64 h-64 rounded-full bg-blue-200/70 blur-3xl -z-10"></div>
      <div className="absolute bottom-1/4 right-0 w-64 h-64 rounded-full bg-green-200/70 blur-3xl -z-10"></div>
    </section>
  );
};

export default FeaturesSection;
