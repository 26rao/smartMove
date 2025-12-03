import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext';
import { CityProvider } from './context/CityContext';
import { AppProvider } from './context/AppContext';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';
import './styles/responsive.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <CityProvider>
          <AppProvider>
            <App />
            <ToastContainer
              position="top-right"
              autoClose={3000}
              hideProgressBar={false}
              newestOnTop
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="dark"
            />
          </AppProvider>
        </CityProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
