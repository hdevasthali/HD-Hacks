# Integration Patterns - Combining MUI + OpenGov

Common patterns for integrating MUI components with OpenGov packages effectively.

## Core Principles

1. **Layer correctly**: MUI primitives → OpenGov patterns → Custom layouts
2. **Compose freely**: Use MUI inside OpenGov components
3. **Stack consistently**: Combine multiple OpenGov components
4. **Theme globally**: Wrap everything in Capital MUI Theme

---

## Common Patterns

### Pattern 1: Page Layout

```tsx
import { Container, Box } from '@mui/material';
import { PageHeader } from '@opengov/components-page-header';

function MyPage() {
  return (
    <Container maxWidth="xl">
      {/* OpenGov package for page header */}
      <PageHeader
        title="Dashboard"
        breadcrumbs={[...]}
        actions={[...]}
      />

      {/* MUI layout components */}
      <Box sx={{ marginTop: theme => theme.spacing(3) }}>
        {/* Page content */}
      </Box>
    </Container>
  );
}
```

**Combines**: OpenGov PageHeader + MUI layout primitives.

---

### Pattern 2: Data Table with Toolbar

```tsx
import { Paper, Box } from '@mui/material';
import { ConfigurableToolbar } from '@opengov/components-toolbar';
import { OgGridTable } from '@opengov/components-og-grid-table';
import { Pagination } from '@opengov/components-pagination';

function DataView() {
  return (
    <Paper>
      {/* OpenGov toolbar for search/filters */}
      <ConfigurableToolbar
        search={{...}}
        autocomplete={{...}}
        actions={[...]}
      />

      {/* OpenGov table for complex data */}
      <Box sx={{ padding: theme => theme.spacing(2) }}>
        <OgGridTable
          columns={[...]}
          rows={[...]}
        />
      </Box>

      {/* OpenGov pagination */}
      <Box sx={{ padding: theme => theme.spacing(2), borderTop: 1, borderColor: 'divider' }}>
        <Pagination {...} />
      </Box>
    </Paper>
  );
}
```

**Combines**: OpenGov Toolbar + OgGridTable + Pagination + MUI layout.

---

### Pattern 3: Form with Standard Inputs

```tsx
import { Box, Stack, TextField, Button } from '@mui/material';

function UserForm() {
  return (
    <Box component="form" onSubmit={handleSubmit}>
      {/* MUI form inputs for standard fields */}
      <Stack spacing={2}>
        <TextField label="Name" fullWidth required />
        <TextField label="Email" type="email" fullWidth required />
        <TextField label="Phone" fullWidth />

        {/* MUI buttons for actions */}
        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <Button variant="outlined">Cancel</Button>
          <Button variant="contained" type="submit">
            Save
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
```

**Uses**: MUI primitives only (no OpenGov package needed).

---

### Pattern 4: Empty State

```tsx
import { Result } from '@opengov/components-result';
import { Button } from '@mui/material';
import { NoDataIcon } from '@opengov/react-capital-assets/icons';

function EmptyState() {
  return (
    <Result
      type="empty"
      icon={<NoDataIcon />}
      title="No users found"
      description="Try adjusting your filters or create a new user."
      action={
        <Button variant="contained" onClick={handleCreate}>
          Create User
        </Button>
      }
    />
  );
}
```

**Combines**: OpenGov Result + MUI Button.

---

### Pattern 5: Details Page with Metadata

```tsx
import { Grid, Paper, Typography, Stack } from '@mui/material';
import { LabelValuePair } from '@opengov/components-label-value-pair';

function DetailsPage() {
  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <Paper sx={{ padding: (theme) => theme.spacing(3) }}>
          <Typography variant="h6">Main Content</Typography>
          {/* Main content here */}
        </Paper>
      </Grid>

      <Grid item xs={12} md={4}>
        <Paper sx={{ padding: (theme) => theme.spacing(3) }}>
          <Typography variant="h6" sx={{ marginBottom: 2 }}>
            Details
          </Typography>

          {/* OpenGov LabelValuePair for metadata */}
          <Stack spacing={2}>
            <LabelValuePair label="Status" value="Active" chip />
            <LabelValuePair label="Created" value="2024-01-15" />
            <LabelValuePair label="Owner" value="John Doe" />
          </Stack>
        </Paper>
      </Grid>
    </Grid>
  );
}
```

**Combines**: MUI layout + OpenGov LabelValuePair.

---
