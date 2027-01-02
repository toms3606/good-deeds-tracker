import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** Start each newly opened page at the top. Going back keeps the browser's own position. */
const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return null;
};

export default ScrollToTop;
