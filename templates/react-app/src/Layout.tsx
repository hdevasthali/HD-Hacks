import { Box, useTheme } from '@mui/material';
import React from 'react';
import { Outlet, Link, useLocation } from 'react-router';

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
  const location = useLocation();
  const theme = useTheme();

  const isActive = (path: string): boolean =>
    path === '/' ? location.pathname === path : location.pathname.startsWith(path);

  const menuOptions: IMenuOption[] = [
    {
      id: 'home',
      label: 'Home',
      url: '/',
      linkComponent: NavBarLink,
      isActive: isActive('/'),
    },
  ];

  const navBarOptions: INavBarOptions = {
    appName: 'template-react-app',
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
