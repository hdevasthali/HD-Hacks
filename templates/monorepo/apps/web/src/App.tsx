import { Navigate, Route, Routes } from 'react-router';

import { Layout } from './Layout';
import { BudgetCreatePage } from './pages/BudgetCreatePage';
import { BudgetDetailPage } from './pages/BudgetDetailPage';
import { BudgetListPage } from './pages/BudgetListPage';
import { DashboardPage } from './pages/DashboardPage';

// Default entity UUID for local development (must exist in the entities table)
const DEV_ENTITY_SLUG = '41e88ec4-a27c-445e-8c49-e7355f3c8851';

export function App() {
  return (
    <Routes>
      <Route path="/budget-builder/:entitySlug" element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="budgets" element={<BudgetListPage />} />
        <Route path="budgets/new" element={<BudgetCreatePage />} />
        <Route path="budgets/:id" element={<BudgetDetailPage />} />
      </Route>
      <Route
        path="*"
        element={<Navigate to={`/budget-builder/${DEV_ENTITY_SLUG}`} replace />}
      />
    </Routes>
  );
}
