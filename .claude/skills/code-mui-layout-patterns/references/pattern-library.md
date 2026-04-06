## Layout Pattern Library

### Pattern 1: Standard Page Layout

**Use for**: Most pages with header and content

```tsx
import { Container, Box } from '@mui/material';
import { PageHeader } from '@opengov/components-page-header';

function StandardPage() {
  return (
    <Container maxWidth="xl">
      {/* Page header */}
      <PageHeader
        title="Page Title"
        breadcrumbs={[{ title: 'Home', path: '/' }, { title: 'Current' }]}
        actions={[<Button key="action">Action</Button>]}
      />

      {/* Main content with top spacing */}
      <Box sx={{ marginTop: (theme) => theme.spacing(3) }}>{/* Your content here */}</Box>
    </Container>
  );
}
```

**Key Points**:

- `Container maxWidth="xl"` for page-level wrapper (1536px max)
- PageHeader at top
- `marginTop: theme.spacing(3)` (24px) between header and content

---

### Pattern 2: Two-Column Layout (Main + Sidebar)

**Use for**: Details pages, dashboards with sidebar

```tsx
import { Container, Grid, Paper } from '@mui/material';

function TwoColumnLayout() {
  return (
    <Container maxWidth="xl">
      <PageHeader title="Details" />

      <Grid container spacing={3} sx={{ marginTop: (theme) => theme.spacing(3) }}>
        {/* Main content (8 columns on desktop, full width on mobile) */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ padding: (theme) => theme.spacing(3) }}>
            <Typography variant="h6">Main Content</Typography>
            {/* Main content here */}
          </Paper>
        </Grid>

        {/* Sidebar (4 columns on desktop, full width on mobile) */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ padding: (theme) => theme.spacing(3) }}>
            <Typography variant="h6">Sidebar</Typography>
            {/* Sidebar content here */}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
```

**Responsive Breakpoints**:

- `xs={12}` - Full width on mobile (< 600px)
- `md={8}` / `md={4}` - Split 67%/33% on desktop (≥ 900px)
- `spacing={3}` - 24px gap between columns

**Common Ratios**:

- 8/4 (67%/33%) - Main content + sidebar
- 9/3 (75%/25%) - Wide content + narrow sidebar
- 6/6 (50%/50%) - Equal columns

---

### Pattern 3: Three-Column Layout

**Use for**: Dashboards, admin panels with multiple sections

```tsx
import { Container, Grid, Paper } from '@mui/material';

function ThreeColumnLayout() {
  return (
    <Container maxWidth="xl">
      <PageHeader title="Dashboard" />

      <Grid container spacing={3} sx={{ marginTop: (theme) => theme.spacing(3) }}>
        {/* Left column */}
        <Grid item xs={12} md={4} lg={3}>
          <Paper sx={{ padding: (theme) => theme.spacing(3) }}>
            <Typography variant="h6">Navigation</Typography>
            {/* Left sidebar content */}
          </Paper>
        </Grid>

        {/* Center column */}
        <Grid item xs={12} md={8} lg={6}>
          <Paper sx={{ padding: (theme) => theme.spacing(3) }}>
            <Typography variant="h6">Main Content</Typography>
            {/* Main content */}
          </Paper>
        </Grid>

        {/* Right column */}
        <Grid item xs={12} lg={3}>
          <Paper sx={{ padding: (theme) => theme.spacing(3) }}>
            <Typography variant="h6">Info Panel</Typography>
            {/* Right sidebar content */}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
```

**Responsive Breakpoints**:

- Mobile (`xs`): All stacked (12/12/12)
- Tablet (`md`): Left sidebar + main (4/8), right sidebar below
- Desktop (`lg`): Three columns (3/6/3)

---

### Pattern 4: Card Grid (Responsive)

**Use for**: Dashboards, product listings, card collections

```tsx
import { Container, Grid, Card, CardContent, CardActions } from '@mui/material';

function CardGrid() {
  return (
    <Container maxWidth="xl">
      <PageHeader title="Dashboard" />

      <Grid container spacing={3} sx={{ marginTop: (theme) => theme.spacing(3) }}>
        {/* Cards automatically wrap and resize */}
        {items.map((item) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{item.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.description}
                </Typography>
              </CardContent>
              <CardActions>
                <Button size="small">View</Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}
```

**Responsive Breakpoints**:

- Mobile (`xs={12}`): 1 card per row
- Small (`sm={6}`): 2 cards per row (≥ 600px)
- Medium (`md={4}`): 3 cards per row (≥ 900px)
- Large (`lg={3}`): 4 cards per row (≥ 1200px)

**Common Card Sizes**:

- `xs={12} sm={6} md={4} lg={3}` - 1→2→3→4 columns
- `xs={12} sm={6} md={4}` - 1→2→3 columns
- `xs={12} sm={6}` - 1→2 columns

---

### Pattern 5: Vertical Form Layout

**Use for**: Forms, settings pages, data entry

```tsx
import { Box, Stack, TextField, Button } from '@mui/material';

function VerticalForm() {
  return (
    <Container maxWidth="sm">
      <PageHeader title="Create User" />

      <Box component="form" onSubmit={handleSubmit} sx={{ marginTop: (theme) => theme.spacing(3) }}>
        {/* Vertical stack with consistent spacing */}
        <Stack spacing={3}>
          {/* Form fields */}
          <TextField label="Name" fullWidth required />
          <TextField label="Email" type="email" fullWidth required />
          <TextField label="Phone" fullWidth />
          <TextField label="Bio" multiline rows={4} fullWidth />

          {/* Form actions */}
          <Stack direction="row" spacing={2} justifyContent="flex-end">
            <Button variant="outlined">Cancel</Button>
            <Button variant="contained" type="submit">
              Create User
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Container>
  );
}
```

**Key Points**:

- `Container maxWidth="sm"` (600px) for narrow form
- `Stack spacing={3}` (24px) between form fields
- Horizontal `Stack direction="row"` for action buttons
- `justifyContent="flex-end"` to align buttons right

**Form Container Sizes**:

- `maxWidth="sm"` (600px) - Standard forms
- `maxWidth="md"` (900px) - Wide forms
- `maxWidth="lg"` (1200px) - Extra wide forms

---

### Pattern 6: Horizontal Form Layout (Inline)

**Use for**: Filters, search forms, compact forms

```tsx
import { Stack, TextField, Button, Autocomplete } from '@mui/material';

function HorizontalForm() {
  return (
    <Container maxWidth="xl">
      <PageHeader title="Search" />

      <Stack
        direction="row"
        spacing={2}
        sx={{
          marginTop: (theme) => theme.spacing(3),
          alignItems: 'center'
        }}
      >
        <TextField label="Search" placeholder="Search users..." sx={{ width: 300 }} />

        <Autocomplete
          options={departments}
          sx={{ width: 200 }}
          renderInput={(params) => <TextField {...params} label="Department" />}
        />

        <Button variant="contained">Search</Button>
        <Button variant="text">Clear</Button>
      </Stack>
    </Container>
  );
}
```

**Key Points**:

- `Stack direction="row"` for horizontal layout
- `spacing={2}` (16px) between elements
- `alignItems="center"` to vertically center items
- Fixed widths on inputs for consistent sizing

---

### Pattern 7: List with Items

**Use for**: Activity feeds, notifications, file lists

```tsx
import {
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton,
  Divider
} from '@mui/material';

function ListLayout() {
  return (
    <Container maxWidth="md">
      <PageHeader title="Activity" />

      <Paper sx={{ marginTop: (theme) => theme.spacing(3) }}>
        <List>
          {items.map((item, index) => (
            <React.Fragment key={item.id}>
              <ListItem>
                <ListItemIcon>
                  <NotificationIcon />
                </ListItemIcon>
                <ListItemText primary={item.title} secondary={item.description} />
                <ListItemSecondaryAction>
                  <IconButton edge="end" aria-label="delete">
                    <DeleteIcon />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
              {index < items.length - 1 && <Divider />}
            </React.Fragment>
          ))}
        </List>
      </Paper>
    </Container>
  );
}
```

**Key Points**:

- `Paper` wrapper for elevated surface
- `List` with `ListItem` components
- `Divider` between items (except last)
- `ListItemSecondaryAction` for actions on right

---

### Pattern 8: Tabbed Layout

**Use for**: Multi-section pages, settings with categories

```tsx
import { Container, Box, Tabs, Tab, Paper } from '@mui/material';

function TabbedLayout() {
  const [tab, setTab] = useState('details');

  return (
    <Container maxWidth="lg">
      <PageHeader title="User Settings" />

      <Paper sx={{ marginTop: (theme) => theme.spacing(3) }}>
        {/* Tabs */}
        <Tabs
          value={tab}
          onChange={(_, newValue) => setTab(newValue)}
          sx={{
            borderBottom: 1,
            borderColor: (theme) => theme.palette.divider
          }}
        >
          <Tab label="Details" value="details" />
          <Tab label="Security" value="security" />
          <Tab label="Notifications" value="notifications" />
        </Tabs>

        {/* Tab content with padding */}
        <Box sx={{ padding: (theme) => theme.spacing(3) }}>
          {tab === 'details' && <DetailsPanel />}
          {tab === 'security' && <SecurityPanel />}
          {tab === 'notifications' && <NotificationsPanel />}
        </Box>
      </Paper>
    </Container>
  );
}
```

**Key Points**:

- Tabs at top with border bottom
- Content area with padding (24px)
- Conditional rendering based on selected tab

**Alternative**: Use `@opengov/components-drawer` if tabs are in a side panel.

---

### Pattern 9: Centered Content (Auth, Errors)

**Use for**: Login pages, 404 pages, simple centered content

```tsx
import { Box, Paper, Stack } from '@mui/material';

function CenteredLayout() {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: (theme) => theme.palette.grey[100]
      }}
    >
      <Paper
        sx={{
          padding: (theme) => theme.spacing(4),
          width: '100%',
          maxWidth: 400
        }}
      >
        <Stack spacing={3}>
          <Typography variant="h4" textAlign="center">
            Sign In
          </Typography>

          <TextField label="Email" type="email" fullWidth />
          <TextField label="Password" type="password" fullWidth />

          <Button variant="contained" fullWidth size="large">
            Sign In
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
```

**Key Points**:

- `display: 'flex'` with `justifyContent` and `alignItems` for centering
- `minHeight: '100vh'` for full viewport height
- `Paper` with fixed `maxWidth` for form container
- Background color for page

---

### Pattern 10: Dashboard Grid with Mixed Sizes

**Use for**: Dashboards with widgets of varying sizes

```tsx
import { Container, Grid, Paper, Typography } from '@mui/material';

function DashboardGrid() {
  return (
    <Container maxWidth="xl">
      <PageHeader title="Dashboard" stats={[...]} />

      <Grid container spacing={3} sx={{ marginTop: theme => theme.spacing(3) }}>
        {/* Large chart - full width on mobile, 8 cols on desktop */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ padding: theme => theme.spacing(3), height: 400 }}>
            <Typography variant="h6">Revenue Chart</Typography>
            {/* Chart component */}
          </Paper>
        </Grid>

        {/* Small widgets - full width on mobile, 4 cols on desktop */}
        <Grid item xs={12} md={4}>
          <Stack spacing={3}>
            <Paper sx={{ padding: theme => theme.spacing(3) }}>
              <Typography variant="h6">Active Users</Typography>
              <Typography variant="h3">1,234</Typography>
            </Paper>
            <Paper sx={{ padding: theme => theme.spacing(3) }}>
              <Typography variant="h6">Revenue</Typography>
              <Typography variant="h3">$45K</Typography>
            </Paper>
          </Stack>
        </Grid>

        {/* Recent activity - full width */}
        <Grid item xs={12}>
          <Paper sx={{ padding: theme => theme.spacing(3) }}>
            <Typography variant="h6">Recent Activity</Typography>
            <List>
              {/* Activity items */}
            </List>
          </Paper>
        </Grid>

        {/* Three equal cards */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ padding: theme => theme.spacing(3) }}>
            <Typography variant="h6">Section 1</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ padding: theme => theme.spacing(3) }}>
            <Typography variant="h6">Section 2</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ padding: theme => theme.spacing(3) }}>
            <Typography variant="h6">Section 3</Typography>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
```

**Key Points**:

- Mix of grid sizes: 8/4, 12, 4/4/4
- Stack for vertical widgets in sidebar
- Consistent spacing and padding

---

### Pattern 11: Details Page with Sections

**Use for**: Profile pages, entity details, comprehensive information display

```tsx
import { Container, Grid, Paper, Stack, Divider } from '@mui/material';
import { LabelValuePair } from '@opengov/components-label-value-pair';

function DetailsPage() {
  return (
    <Container maxWidth="lg">
      <PageHeader
        title="John Doe"
        breadcrumbs={[{ title: 'Users', path: '/users' }, { title: 'John Doe' }]}
        actions={[
          <Button key="edit" variant="outlined">
            Edit
          </Button>,
          <Button key="delete" variant="outlined" color="error">
            Delete
          </Button>
        ]}
      />

      <Grid container spacing={3} sx={{ marginTop: (theme) => theme.spacing(3) }}>
        {/* Main content */}
        <Grid item xs={12} md={8}>
          <Stack spacing={3}>
            {/* Basic information */}
            <Paper sx={{ padding: (theme) => theme.spacing(3) }}>
              <Typography variant="h6" sx={{ marginBottom: (theme) => theme.spacing(2) }}>
                Basic Information
              </Typography>
              <Stack spacing={2}>
                <LabelValuePair label="Full Name" value="John Doe" />
                <LabelValuePair label="Email" value="john.doe@example.com" />
                <LabelValuePair label="Phone" value="+1 (555) 123-4567" />
                <LabelValuePair label="Department" value="Engineering" chip />
              </Stack>
            </Paper>

            {/* Additional sections */}
            <Paper sx={{ padding: (theme) => theme.spacing(3) }}>
              <Typography variant="h6" sx={{ marginBottom: (theme) => theme.spacing(2) }}>
                Account Details
              </Typography>
              <Stack spacing={2}>
                <LabelValuePair label="Status" value="Active" chip />
                <LabelValuePair label="Role" value="Admin" chip />
                <LabelValuePair label="Created" value="Jan 15, 2024" />
                <LabelValuePair label="Last Login" value="2 hours ago" />
              </Stack>
            </Paper>
          </Stack>
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          <Stack spacing={3}>
            {/* Quick actions */}
            <Paper sx={{ padding: (theme) => theme.spacing(3) }}>
              <Typography variant="h6" sx={{ marginBottom: (theme) => theme.spacing(2) }}>
                Quick Actions
              </Typography>
              <Stack spacing={1}>
                <Button variant="outlined" fullWidth>
                  Send Message
                </Button>
                <Button variant="outlined" fullWidth>
                  View Activity
                </Button>
                <Button variant="outlined" fullWidth>
                  Generate Report
                </Button>
              </Stack>
            </Paper>

            {/* Related info */}
            <Paper sx={{ padding: (theme) => theme.spacing(3) }}>
              <Typography variant="h6" sx={{ marginBottom: (theme) => theme.spacing(2) }}>
                Related
              </Typography>
              <Stack spacing={1.5} divider={<Divider />}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Reports Created
                  </Typography>
                  <Typography variant="h6">45</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Tasks Completed
                  </Typography>
                  <Typography variant="h6">128</Typography>
                </Box>
              </Stack>
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
}
```

**Key Points**:

- 8/4 grid split (main content / sidebar)
- Multiple `Paper` sections with consistent padding
- `Stack spacing={3}` for vertical section spacing
- OpenGov `LabelValuePair` for metadata
- Dividers between related info items

---

### Pattern 12: Data Table with Actions

**Use for**: Admin panels, data management, CRUD operations

```tsx
import { Container, Paper, Box, Stack, Button } from '@mui/material';
import { ConfigurableToolbar } from '@opengov/components-toolbar';
import { OgGridTable } from '@opengov/components-og-grid-table';
import { Pagination } from '@opengov/components-pagination';

function DataTablePage() {
  return (
    <Container maxWidth="xl">
      <PageHeader
        title="Users"
        actions={[
          <Button key="export" variant="outlined" startIcon={<DownloadIcon />}>
            Export
          </Button>,
          <Button key="create" variant="contained" startIcon={<AddIcon />}>
            Create User
          </Button>
        ]}
      />

      <Paper sx={{ marginTop: (theme) => theme.spacing(3) }}>
        {/* Search and filters */}
        <ConfigurableToolbar
          search={{
            placeholder: 'Search users...',
            value: search,
            onChange: setSearch
          }}
          autocomplete={{
            options: departments,
            value: department,
            onChange: setDepartment,
            placeholder: 'Department'
          }}
          toggleGroup={{
            options: [
              { value: 'all', label: 'All' },
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' }
            ],
            value: filter,
            onChange: setFilter
          }}
        />

        {/* Data table */}
        <Box sx={{ padding: (theme) => theme.spacing(2) }}>
          <OgGridTable
            columns={[
              { field: 'name', headerName: 'Name', width: 200 },
              { field: 'email', headerName: 'Email', width: 250 },
              { field: 'department', headerName: 'Department', width: 150 },
              { field: 'status', headerName: 'Status', width: 120 },
              {
                field: 'actions',
                headerName: 'Actions',
                width: 150,
                renderCell: (params) => (
                  <Stack direction="row" spacing={1}>
                    <IconButton size="small" onClick={() => handleEdit(params.row)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(params.row)}>
                      <DeleteIcon />
                    </IconButton>
                  </Stack>
                )
              }
            ]}
            rows={users}
            checkboxSelection
            onRowSelectionChange={setSelectedUsers}
          />
        </Box>

        {/* Pagination */}
        <Box
          sx={{
            padding: (theme) => theme.spacing(2),
            borderTop: 1,
            borderColor: (theme) => theme.palette.divider
          }}
        >
          <Pagination
            count={totalPages}
            page={page}
            onPageChange={setPage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        </Box>
      </Paper>
    </Container>
  );
}
```

**Key Points**:

- OpenGov Toolbar for search/filters
- OpenGov OgGridTable for data
- OpenGov Pagination at bottom
- All wrapped in `Paper` with consistent padding
- Border between table and pagination

---
