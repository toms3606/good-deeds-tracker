import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// The old stand-in sign-in kept a name and email in the browser. Nothing uses them now.
localStorage.removeItem('user');

createRoot(document.getElementById("root")!).render(<App />);
