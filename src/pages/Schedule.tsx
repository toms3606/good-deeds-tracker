import React from 'react';
import PageLayout from '@/components/PageLayout';
import CalendarView from '@/components/CalendarView';

const Schedule: React.FC = () => (
  <PageLayout title="Schedule" description="Tap a day to see its deeds. Days with deeds have a dot.">
    <CalendarView />
  </PageLayout>
);

export default Schedule;
