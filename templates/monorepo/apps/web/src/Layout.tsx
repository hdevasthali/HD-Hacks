import { Box, useTheme } from '@mui/material';
import React from 'react';
import { Outlet, Link, useLocation, useParams } from 'react-router';

import type { EntitySlug } from '@opengov/bedrock';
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
  const { entitySlug } = useParams<{ entitySlug: EntitySlug }>();
  const location = useLocation();
  const theme = useTheme();

  const todosPath = `/${entitySlug}/todos`;

  const menuOptions: IMenuOption[] = [
    {
      id: 'todos',
      label: 'Todos',
      url: todosPath,
      linkComponent: NavBarLink,
      isActive: location.pathname.startsWith(todosPath),
    },
  ];

  const navBarOptions: INavBarOptions = {
    appName: 'template-monorepo',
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
