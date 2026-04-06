import { createContext, useContext, type ReactNode } from 'react';

/**
 * Runtime application configuration, loaded from the server at startup
 * via the /api/template-monorepo/v1/app-config.js script tag in index.html.
 *
 * These are public settings for the browser app. Do not include secrets.
 */
export interface AppConfig {
  readonly auth: {
    readonly clientId: string;
    readonly domain: string;
    readonly audience: string;
  };
}

declare global {
  interface Window {
    opengovConfig?: AppConfig;
  }
}

const ConfigContext = createContext<AppConfig | null>(null);

export function ConfigProvider({ children }: { readonly children: ReactNode }) {
  const config = window.opengovConfig;

  if (!config) {
    return (
      <div style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem', maxWidth: '36rem' }}>
        <h1 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Unable to load application</h1>
        <p>Something went wrong while starting up. Please try refreshing the page.</p>
        {/* <!-- app-config: missing --> */}
      </div>
    );
  }

  return <ConfigContext.Provider value={config}>{children}</ConfigContext.Provider>;
}

export function useConfig(): AppConfig {
  const config = useContext(ConfigContext);
  if (!config) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return config;
}
