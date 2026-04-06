import { useAuth0 } from '@auth0/auth0-react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';

import { capitalMuiTheme } from '@opengov/capital-mui-theme';

import { AppRuntime } from './api/app-runtime';
import { apiRuntime, ApiRuntimeProvider } from './api/runtime';
import { App } from './App';
import { Auth0ProviderWithNavigate } from './Auth0ProviderWithNavigate';
import { ConfigProvider } from './contexts/ConfigContext';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minute
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Inner app wrapper that has access to Auth0 context.
 * Pushes the current token getter into AppRuntime ref when authenticated.
 */
function AuthenticatedApp() {
  const { getAccessTokenSilently, isAuthenticated, isLoading, loginWithRedirect } = useAuth0();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      void loginWithRedirect();
    }
  }, [isLoading, isAuthenticated, loginWithRedirect]);

  useEffect(() => {
    if (isAuthenticated) {
      void apiRuntime.runPromise(
        AppRuntime.use((rt) => rt.bearerToken.set(getAccessTokenSilently)),
      );
    }
  }, [getAccessTokenSilently, isAuthenticated]);

  if (isLoading || !isAuthenticated) {
    return <div>Loading...</div>;
  }

  return (
    <ApiRuntimeProvider runtime={apiRuntime}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ApiRuntimeProvider>
  );
}

/**
 * Root component that reads runtime config and configures Auth0.
 * Config is loaded from /api/template-monorepo/v1/app-config.js via a script tag in index.html.
 */
function Root() {
  return (
    <Auth0ProviderWithNavigate>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={capitalMuiTheme}>
          <CssBaseline />
          <AuthenticatedApp />
        </ThemeProvider>
      </QueryClientProvider>
    </Auth0ProviderWithNavigate>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

createRoot(root).render(
  <StrictMode>
    <ConfigProvider>
      <Root />
    </ConfigProvider>
  </StrictMode>,
);
