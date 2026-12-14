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
import './styles/main.scss';
import './styles/responsive.scss';
import './styles/table.scss';
import './styles/rewards.scss';
import './styles/variants.scss';
import './styles/design.scss';
import './styles/gamechrome.scss';
import './styles/home.scss';
import './styles/neon.scss';
import './styles/auth.scss';
import './styles/onboarding.scss';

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

