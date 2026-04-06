# MUI Components - Complete Catalog

Comprehensive reference for all 60+ Material-UI components with usage guidance and examples.

## When to Use MUI Components

Use MUI components for:

- ✅ Basic UI primitives (buttons, inputs, layout)
- ✅ Single-purpose elements (typography, icons, dividers)
- ✅ Standard feedback (alerts, progress, tooltips)
- ✅ Simple data display (chips, badges, avatars)

Do NOT rebuild these components - they're battle-tested, accessible, and themeable.

---

## MUI Components - Always Use These

### Layout Components

**ALWAYS use MUI for layout. Never build custom layout primitives.**

#### Box

General-purpose container with `sx` prop for styling.

```tsx
<Box
  sx={{
    display: 'flex',
    flexDirection: 'column',
    gap: (theme) => theme.spacing(2),
    padding: (theme) => theme.spacing(3)
  }}
>
  {children}
</Box>
```

**When to use**: Every time you need a container with custom styling.

#### Stack

Vertical or horizontal stacking with automatic spacing.

```tsx
// Vertical stack
<Stack spacing={2}>
  <TextField label="Name" />
  <TextField label="Email" />
  <Button>Submit</Button>
</Stack>

// Horizontal stack
<Stack direction="row" spacing={2} justifyContent="flex-end">
  <Button variant="outlined">Cancel</Button>
  <Button variant="contained">Save</Button>
</Stack>
```

**When to use**: Lists of elements that need consistent spacing.

#### Grid

Responsive 12-column grid system.

```tsx
<Grid container spacing={3}>
  <Grid item xs={12} sm={6} md={4}>
    <Card>...</Card>
  </Grid>
  <Grid item xs={12} sm={6} md={4}>
    <Card>...</Card>
  </Grid>
  <Grid item xs={12} sm={6} md={4}>
    <Card>...</Card>
  </Grid>
</Grid>
```

**When to use**: Responsive layouts, card grids, multi-column forms.

#### Container

Page-level container with max-width breakpoints.

```tsx
<Container maxWidth="lg">
  <PageHeader {...} />
  <Grid container spacing={3}>
    {/* Page content */}
  </Grid>
</Container>
```

**When to use**: Wrapping page-level content, centering with max-width.

#### Paper

Surface with elevation/shadow.

```tsx
<Paper elevation={1} sx={{ padding: (theme) => theme.spacing(3) }}>
  <Typography variant="h6">Card Title</Typography>
  <Typography variant="body2">Card content</Typography>
</Paper>
```

**When to use**: Cards, elevated surfaces, panels.

---

### Typography

**ALWAYS use MUI Typography. Never use raw HTML text elements.**

```tsx
// Headings
<Typography variant="h1">Page Title</Typography>        // 48px, hero titles
<Typography variant="h2">Section Title</Typography>     // 40px, page titles
<Typography variant="h3">Subsection</Typography>        // 32px, major sections
<Typography variant="h4">Card Header</Typography>       // 28px, card headers
<Typography variant="h5">Panel Header</Typography>      // 24px, panel headers
<Typography variant="h6">Component Title</Typography>   // 20px, component titles

// Body text
<Typography variant="body1">Primary body text</Typography>           // 16px
<Typography variant="body2">Secondary body text</Typography>         // 14px

// Utility
<Typography variant="button">BUTTON TEXT</Typography>                // 14px, uppercase
<Typography variant="caption">Caption or helper text</Typography>    // 12px
<Typography variant="overline">OVERLINE TEXT</Typography>            // 12px, uppercase

// With color
<Typography variant="body1" color="text.primary">High emphasis</Typography>
<Typography variant="body2" color="text.secondary">Medium emphasis</Typography>
<Typography variant="caption" color="text.disabled">Low emphasis</Typography>
```

**When to use**: All text content. Typography handles theme tokens automatically.

---

### Form Inputs

**ALWAYS use MUI form components unless OpenGov has a specialized version.**

#### TextField

Text input, textarea, number input.

```tsx
// Standard text input
<TextField
  label="Email"
  type="email"
  fullWidth
  required
  helperText="We'll never share your email"
/>

// Multiline textarea
<TextField
  label="Description"
  multiline
  rows={4}
  fullWidth
/>

// With validation
<TextField
  label="Name"
  error={!!errors.name}
  helperText={errors.name?.message}
  {...register('name')}
/>
```

**When to use**: All standard text inputs.

**Exception**: Use OpenGov packages for:

- Account numbers → `@opengov/components-account-number-input`
- Project accounts → `@opengov/components-project-account-input`

#### Select

Dropdown selection.

```tsx
<TextField select label="Department" value={department} onChange={(e) => setDepartment(e.target.value)} fullWidth>
  <MenuItem value="engineering">Engineering</MenuItem>
  <MenuItem value="marketing">Marketing</MenuItem>
  <MenuItem value="sales">Sales</MenuItem>
</TextField>
```

**When to use**: Simple dropdown selections.

#### Autocomplete

Searchable dropdown with autocomplete.

```tsx
<Autocomplete
  options={departments}
  getOptionLabel={(option) => option.name}
  value={selectedDept}
  onChange={(_, newValue) => setSelectedDept(newValue)}
  renderInput={(params) => <TextField {...params} label="Department" />}
/>
```

**When to use**: Dropdowns with many options or search needed.

#### Checkbox, Radio, Switch

```tsx
// Checkbox
<FormControlLabel
  control={<Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />}
  label="I agree to terms"
/>

// Radio group
<RadioGroup value={option} onChange={(e) => setOption(e.target.value)}>
  <FormControlLabel value="option1" control={<Radio />} label="Option 1" />
  <FormControlLabel value="option2" control={<Radio />} label="Option 2" />
</RadioGroup>

// Switch
<FormControlLabel
  control={<Switch checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />}
  label="Enable notifications"
/>
```

**When to use**: Boolean selections, multiple choice, toggles.

---

### Buttons

**ALWAYS use MUI buttons. Never build custom button components.**

```tsx
// Primary action
<Button variant="contained" color="primary">
  Save Changes
</Button>

// Secondary action
<Button variant="outlined" color="primary">
  Cancel
</Button>

// Tertiary action
<Button variant="text">
  Learn More
</Button>

// With icon
<Button variant="contained" startIcon={<AddIcon />}>
  Create New
</Button>

// Icon only
<IconButton aria-label="delete">
  <DeleteIcon />
</IconButton>

// Loading state
<Button variant="contained" disabled>
  <CircularProgress size={20} sx={{ mr: 1 }} />
  Saving...
</Button>
```

**When to use**: All button needs.

**Button Variants by Context:**

- **Primary action** (save, submit, create): `variant="contained" color="primary"`
- **Secondary action** (cancel, back): `variant="outlined"`
- **Tertiary action** (learn more, view details): `variant="text"`
- **Destructive action** (delete): `variant="contained" color="error"`

---

### Feedback Components

#### Alert

Inline messages and notifications.

```tsx
<Alert severity="success">Operation completed successfully!</Alert>
<Alert severity="error">An error occurred. Please try again.</Alert>
<Alert severity="warning">This action cannot be undone.</Alert>
<Alert severity="info">Your changes have been saved.</Alert>

// With action
<Alert
  severity="warning"
  action={
    <Button color="inherit" size="small">
      Undo
    </Button>
  }
>
  Item deleted
</Alert>
```

**When to use**: Inline feedback, validation messages, status messages.

**Exception**: Use `@opengov/components-result` for full-page feedback (empty states, error pages, success screens).

#### Snackbar

Toast notifications.

```tsx
<Snackbar
  open={open}
  autoHideDuration={6000}
  onClose={handleClose}
  message="Changes saved"
  action={
    <Button color="inherit" size="small" onClick={handleClose}>
      Dismiss
    </Button>
  }
/>
```

**When to use**: Temporary notifications, success/error toasts.

#### Progress Indicators

```tsx
// Circular (indeterminate)
<CircularProgress />

// Circular (determinate)
<CircularProgress variant="determinate" value={progress} />

// Linear
<LinearProgress />

// Linear (determinate)
<LinearProgress variant="determinate" value={progress} />
```

**When to use**: Loading states, progress indication.

---

### Data Display

#### Chip

Tags, labels, statuses.

```tsx
<Chip label="Active" color="success" size="small" />
<Chip label="Pending" color="warning" size="small" />
<Chip label="Inactive" color="default" size="small" />

// Deletable
<Chip label="Tag" onDelete={handleDelete} />

// With icon
<Chip icon={<CheckIcon />} label="Completed" color="success" />
```

**When to use**: Tags, statuses, removable items, filters.

**Exception**: For structured label-value displays, use `@opengov/components-label-value-pair`.

#### Avatar

User avatars, icons.

```tsx
// With image
<Avatar src="/avatar.jpg" alt="User Name" />

// With initials
<Avatar>JD</Avatar>

// With icon
<Avatar>
  <PersonIcon />
</Avatar>

// Sizes
<Avatar size="small">S</Avatar>
<Avatar>M</Avatar>
<Avatar size="large">L</Avatar>
```

**When to use**: User profiles, contact lists, icon displays.

#### Badge

Notification badges, counters.

```tsx
<Badge badgeContent={4} color="error">
  <NotificationsIcon />
</Badge>

<Badge badgeContent={99} max={99} color="primary">
  <MailIcon />
</Badge>

// Dot badge
<Badge variant="dot" color="success">
  <NotificationsIcon />
</Badge>
```

**When to use**: Notification counts, status indicators.

#### Tooltip

Hover explanations.

```tsx
<Tooltip title="Delete item" arrow>
  <IconButton>
    <DeleteIcon />
  </IconButton>
</Tooltip>

<Tooltip title="This action is permanent and cannot be undone">
  <Button variant="contained" color="error">
    Delete Account
  </Button>
</Tooltip>
```

**When to use**: Icon button labels, additional context, help text.

#### Divider

Visual separators.

```tsx
// Horizontal
<Divider />

// With text
<Divider>OR</Divider>

// Vertical (in flex/stack)
<Stack direction="row" spacing={2} divider={<Divider orientation="vertical" flexItem />}>
  <span>Item 1</span>
  <span>Item 2</span>
  <span>Item 3</span>
</Stack>
```

**When to use**: Separating sections, grouping content.

---

### Navigation

#### Tabs

In-page tab navigation.

```tsx
<Tabs value={tab} onChange={(_, newValue) => setTab(newValue)}>
  <Tab label="Details" value="details" />
  <Tab label="Settings" value="settings" />
  <Tab label="History" value="history" />
</Tabs>;

{
  tab === 'details' && <DetailsPanel />;
}
{
  tab === 'settings' && <SettingsPanel />;
}
{
  tab === 'history' && <HistoryPanel />;
}
```

**When to use**: In-page navigation, switching between views.

**Note**: OpenGov Drawer and Toolbar components have built-in tab support. Use MUI Tabs for custom implementations.

#### Breadcrumbs

Navigation trail.

```tsx
<Breadcrumbs aria-label="breadcrumb">
  <Link underline="hover" color="inherit" href="/">
    Home
  </Link>
  <Link underline="hover" color="inherit" href="/admin">
    Admin
  </Link>
  <Typography color="text.primary">Users</Typography>
</Breadcrumbs>
```

**When to use**: Navigation trails.

**Exception**: PageHeader component has built-in breadcrumb support. Use that for page headers.

---

### Surfaces

#### Card

Content cards.

```tsx
<Card>
  <CardMedia component="img" height="140" image="/image.jpg" alt="Card image" />
  <CardContent>
    <Typography variant="h5" component="div">
      Card Title
    </Typography>
    <Typography variant="body2" color="text.secondary">
      Card description goes here
    </Typography>
  </CardContent>
  <CardActions>
    <Button size="small">Share</Button>
    <Button size="small">Learn More</Button>
  </CardActions>
</Card>
```

**When to use**: Content cards, info cards, product cards.

#### Accordion

Expandable panels.

```tsx
<Accordion>
  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
    <Typography>Section 1</Typography>
  </AccordionSummary>
  <AccordionDetails>
    <Typography>Section 1 content goes here</Typography>
  </AccordionDetails>
</Accordion>
```

**When to use**: FAQ sections, collapsible content, settings panels.

---
