import { Auth0Provider, useAuth0 } from '@auth0/auth0-react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router';

import { capitalMuiTheme } from '@opengov/capital-mui-theme';

import { AppRuntime } from './api/app-runtime';
import { apiRuntime, ApiRuntimeProvider } from './api/runtime';
import { App } from './App';

interface PspMountOptions {
  readonly baseRouterPath?: string;
  readonly auth0Config?: {
    readonly domain: string;
    readonly clientId: string;
    readonly redirectUri: string;
    readonly audience?: string;
    readonly token?: string;
  };
  readonly activeEntity?: {
    readonly friendlyId: string;
    readonly entityId: number;
    readonly name: string;
    readonly displayName: string;
  };
  readonly hostingEnvironment?: string;
  readonly registryConfig?: Record<string, unknown>;
}

let root: Root | null = null;
let queryClient: QueryClient | null = null;

/**
 * Inner wrapper that uses Auth0 context to push token into AppRuntime.
 */
function MountedApp({ initialPath }: { readonly initialPath?: string }) {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();

  useEffect(() => {
    if (isAuthenticated) {
      void apiRuntime.runPromise(
        AppRuntime.use((rt) => rt.bearerToken.set(getAccessTokenSilently)),
      );
    }
  }, [getAccessTokenSilently, isAuthenticated]);

  return (
    <ApiRuntimeProvider runtime={apiRuntime}>
      <MemoryRouter initialEntries={initialPath ? [initialPath] : ['/']}>
        <App />
      </MemoryRouter>
    </ApiRuntimeProvider>
  );
}

export default {
  mount(container: HTMLElement, options: PspMountOptions = {}) {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { staleTime: 1000 * 60, retry: 1, refetchOnWindowFocus: false },
      },
    });

    const auth0 = options.auth0Config;

    root = createRoot(container);
    root.render(
      <Auth0Provider
        domain={auth0?.domain ?? ''}
        clientId={auth0?.clientId ?? ''}
        authorizationParams={{
          redirect_uri: auth0?.redirectUri ?? window.location.origin,
          audience: auth0?.audience,
        }}
      >
        <QueryClientProvider client={queryClient}>
          <ThemeProvider theme={capitalMuiTheme}>
            <CssBaseline />
            <MountedApp initialPath={options.baseRouterPath || '/template-monorepo'} />
          </ThemeProvider>
        </QueryClientProvider>
      </Auth0Provider>,
    );
  },

  unmount() {
    if (root) {
      root.unmount();
      root = null;
    }
    if (queryClient) {
      queryClient.clear();
      queryClient = null;
    }
  },
};
