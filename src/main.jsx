import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { toast } from 'react-toastify';
import { toastContainerProps, installToastEnhancer } from './utils/toastConfig';
import { store } from './store/store';
import App from './App';
import { installAudioUnlock, playSound, setSoundEnabled } from './utils/sound';
import './styles/main.scss';
import './styles/responsive.scss';
import './styles/table.scss';
import './styles/rewards.scss';
import './styles/variants.scss';
import './styles/design.scss';
import './styles/themefx.scss';
import './styles/gamechrome.scss';
import './styles/home.scss';
import './styles/neon.scss';
import './styles/auth.scss';
import './styles/onboarding.scss';
import './styles/roundpoints.scss';
import './styles/pair.scss';
import './styles/gameresult.scss';
import './styles/modals.scss';
import './styles/matchend.scss';
import './styles/maintenance.scss';

installAudioUnlock();
// Keep the sound switch in step with Settings -> Sound effects, and click buttons with a soft tap.
setSoundEnabled(store.getState().settings?.sound !== false);
store.subscribe(() => setSoundEnabled(store.getState().settings?.sound !== false));
window.addEventListener('click', (e) => {
  const el = e.target && e.target.closest ? e.target.closest('button, .btn, .auth-btn, [role="tab"]') : null;
  if (el && !el.disabled && !el.closest('.hand')) playSound('tap');
}, { capture: true });

installToastEnhancer(toast);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <ToastContainer {...toastContainerProps} />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);

