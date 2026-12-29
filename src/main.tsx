import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ProfileProvider } from './context/ProfileProvider';
import { UserDataProvider } from './context/UserDataProvider';
import '@fontsource/tajawal/400.css';
import '@fontsource/tajawal/500.css';
import '@fontsource/tajawal/700.css';
import '@fontsource/tajawal/800.css';
import './styles/global.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root was not found');

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter basename="/ahdaf-2027">
      <ProfileProvider>
        <UserDataProvider>
          <App />
        </UserDataProvider>
      </ProfileProvider>
    </BrowserRouter>
  </StrictMode>,
);