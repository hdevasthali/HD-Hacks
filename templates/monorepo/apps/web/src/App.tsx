import { Route, Routes } from 'react-router';

import { AuthCallbackPage } from './AuthCallbackPage';
import { Layout } from './Layout';
import { TodoFormPage } from './pages/TodoFormPage';
import { TodoListPage } from './pages/TodoListPage';

export function App() {
  return (
    <Routes>
      <Route path="/template-monorepo/:entitySlug" element={<Layout />}>
        <Route path="todos">
          <Route index element={<TodoListPage />} />
          <Route path="new" element={<TodoFormPage />} />
          <Route path=":id/edit" element={<TodoFormPage />} />
        </Route>
      </Route>
      <Route path="/admin/auth-callback" element={<AuthCallbackPage />} />
    </Routes>
  );
}
