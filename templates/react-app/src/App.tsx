import { Route, Routes } from 'react-router';

import { AuthCallbackPage } from './AuthCallbackPage';
import { Layout } from './Layout';
import { HomePage } from './pages/HomePage';

export function App() {
  return (
    <Routes>
      <Route path="/template-react-app" element={<Layout />}>
        <Route index element={<HomePage />} />
      </Route>
      <Route path="/admin/auth-callback" element={<AuthCallbackPage />} />
    </Routes>
  );
}
