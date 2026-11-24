import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ToastProvider } from './context/ToastContext';
import { CatalogProvider } from './context/CatalogContext';
import { AuthProvider } from './context/AuthContext';
import { UserScopedAppProvider } from './context/AppContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <CatalogProvider>
          <AuthProvider>
            <UserScopedAppProvider>
              <App />
            </UserScopedAppProvider>
          </AuthProvider>
        </CatalogProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
