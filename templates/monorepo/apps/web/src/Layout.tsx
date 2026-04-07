import { Box, useTheme } from '@mui/material';
import React from 'react';
import { Outlet, Link, useLocation, useParams } from 'react-router';

// In dev mode, entitySlug is a UUID; in production it would be EntitySlug
import { NavBar, type IMenuOption, type INavBarOptions } from '@opengov/components-nav-bar';

import './Layout.css';

/**
 * Adapter: NavBar expects `href`, React Router's Link uses `to`.
 */
const NavBarLink = React.forwardRef<
  HTMLAnchorElement,
  Omit<React.ComponentProps<typeof Link> & { href: string }, 'to'>
>((props, ref) => {
  const { href, ...rest } = props;
  return <Link ref={ref} to={href} {...rest} />;
});
NavBarLink.displayName = 'NavBarLink';

export function Layout() {
  const { entitySlug } = useParams<{ entitySlug: string }>();
  const location = useLocation();
  const theme = useTheme();

  const basePath = `/budget-builder/${entitySlug}`;
  const budgetsPath = `${basePath}/budgets`;

  const menuOptions: IMenuOption[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      url: basePath,
      linkComponent: NavBarLink,
      isActive: location.pathname === basePath || location.pathname === `${basePath}/`,
    },
    {
      id: 'budgets',
      label: 'Budgets',
      url: budgetsPath,
      linkComponent: NavBarLink,
      isActive: location.pathname.startsWith(budgetsPath),
    },
  ];

  const navBarOptions: INavBarOptions = {
    appName: 'Budget Builder 2.0',
    menuOptions,
  };

  return (
    <div className="layout">
      <nav className="nav-bar">
        <NavBar {...navBarOptions} />
      </nav>
      <main className="main">
        <Box className="container" sx={{ bgcolor: theme.palette.background.default }}>
          <Outlet />
        </Box>
      </main>
    </div>
  );
}
