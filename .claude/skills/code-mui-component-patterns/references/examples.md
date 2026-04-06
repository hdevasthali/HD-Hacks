## Real-World Example: PageHeader

The `@opengov/components-page-header` package is the gold standard implementation:

### Composable API

```tsx
import {
  PageHeader,
  PageHeaderBreadcrumbs,
  PageHeaderTitle,
  PageHeaderDescription,
  PageHeaderActions,
  PageHeaderStats
} from '@opengov/components-page-header';
import { Button } from '@mui/material';

<PageHeader variant="detailed">
  <PageHeaderBreadcrumbs
    breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Settings', href: '/settings' }, { label: 'Profile' }]}
  />

  <PageHeaderTitle>User Profile</PageHeaderTitle>

  <PageHeaderDescription>Manage your account settings and preferences</PageHeaderDescription>

  <PageHeaderActions>
    <Button variant="contained">Save Changes</Button>
    <Button variant="outlined">Cancel</Button>
  </PageHeaderActions>

  <PageHeaderStats
    stats={[
      { label: 'Total Posts', value: '1,234' },
      { label: 'Followers', value: '567' },
      { label: 'Following', value: '89' }
    ]}
  />
</PageHeader>;
```

### Configurable API

```tsx
import { PageHeaderConfigurable } from '@opengov/components-page-header';

<PageHeaderConfigurable
  breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Settings', href: '/settings' }, { label: 'Profile' }]}
  title="User Profile"
  description="Manage your account settings and preferences"
  actions={[
    { label: 'Save Changes', onClick: handleSave, variant: 'contained' },
    { label: 'Cancel', onClick: handleCancel, variant: 'outlined' }
  ]}
  stats={[
    { label: 'Total Posts', value: '1,234' },
    { label: 'Followers', value: '567' },
    { label: 'Following', value: '89' }
  ]}
  variant="detailed"
/>;
```
