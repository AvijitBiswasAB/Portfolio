// Mounts the design switcher on the Classic page in its own root,
// so the original app in src/ doesn't need to change.
import { createRoot } from 'react-dom/client';
import Switcher from './Switcher.jsx';

const el = document.createElement('div');
document.body.appendChild(el);
createRoot(el).render(<Switcher current="Classic" />);
