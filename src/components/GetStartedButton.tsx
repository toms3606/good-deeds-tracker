import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, ButtonProps } from '@/components/ui/button';
import { useDeedForm } from '@/contexts/DeedFormContext';
import { useDeeds } from '@/hooks/use-deeds';

/** Opens the form for a first deed, or goes to the list for someone who already has deeds. */
const GetStartedButton: React.FC<Pick<ButtonProps, 'size' | 'className'>> = (props) => {
  const hasDeeds = useDeeds().length > 0;
  const { addDeed } = useDeedForm();
  const navigate = useNavigate();

  if (hasDeeds) {
    return <Button asChild {...props}><Link to="/deeds">Go to your deeds</Link></Button>;
  }

  const start = () => {
    navigate('/deeds');
    addDeed();
  };
  return <Button onClick={start} {...props}>Get Started</Button>;
};

export default GetStartedButton;
