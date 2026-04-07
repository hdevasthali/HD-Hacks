import { ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';

import { capitalMuiTheme } from '@opengov/capital-mui-theme';

import { AppRuntime } from './api/app-runtime';
import { ApiRuntimeProvider, apiRuntime } from './api/runtime';
import { App } from './App';

// In dev mode (no Auth0), set a dummy token getter so the API client doesn't fail
void apiRuntime.runPromise(
  AppRuntime.use((rt) => rt.bearerToken.set(() => Promise.resolve('dev-bypass-token'))),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Root() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={capitalMuiTheme}>
        <CssBaseline />
        <ApiRuntimeProvider runtime={apiRuntime}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </ApiRuntimeProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

createRoot(root).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
