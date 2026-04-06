# Figma to Code - Reference Guide

## Figma URL Format

Figma URLs come in different formats. Extract the `fileKey` and `nodeId` correctly:

### Design Files

```
https://figma.com/design/{fileKey}/{fileName}?node-id={int1}-{int2}

Example:
https://figma.com/design/abc123def/MyDesign?node-id=1-2

Extract:
- fileKey: "abc123def"
- nodeId: "1:2" (replace hyphen with colon)
```

### Board Files (FigJam)

```
https://figma.com/board/{fileKey}/{fileName}?node-id={int1}-{int2}

Note: Use mcp__figma__get_figjam for board files
```

## Available OpenGov Component Packages

Check these packages before generating custom components:

| Package                                     | Description                                                                        | Detection Pattern                  | Figma Indicators                                                      |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------- | --------------------------------------------------------------------- |
| `@opengov/components-page-header`           | Standardized page headers with breadcrumbs, title, description, actions, and stats | Page header layout                 | Layer names: "Title", "Breadcrumb", "Actions", "Stats", "Description" |
| `@opengov/components-nav-bar`               | Navigation bar component                                                           | Top navigation bar                 | Layer names: "Nav", "Navigation", "Menu", "Logo"                      |
| `@opengov/components-modal`                 | Modal dialogs                                                                      | Dialog overlay with close button   | Root layer: "Modal", "Dialog"                                         |
| `@opengov/components-drawer`                | Slide-out panels                                                                   | Side panel with content sections   | Root layer: "Drawer", "Panel", "Sidebar"                              |
| `@opengov/components-toolbar`               | Search bars, filters, and action toolbars                                          | Horizontal bar with search/filters | Layer names: "Search", "Filter", "Toolbar"                            |
| `@opengov/components-pagination`            | Pagination controls                                                                | Page navigation controls           | Layer names: "Pagination", "Page", "Next", "Previous"                 |
| `@opengov/components-result`                | Empty states and error feedback                                                    | Empty state or error message       | Layer names: "Empty", "Error", "No Results"                           |
| `@opengov/components-ai-patterns`           | AI prompt inputs                                                                   | AI prompt input components         | Layer names: "Prompt", "AI Input", "Chat"                             |
| `@opengov/components-label-value-pair`      | Key-value displays with chip support                                               | Key-value pair display             | Layer names: "Label", "Value"                                         |
| `@opengov/components-file-management`       | File management UIs                                                                | File upload, list, preview         | Layer names: "File", "Upload", "Download", "Attachment"               |
| `@opengov/components-account-number-input`  | Account number input fields                                                        | Masked account number input        | Layer names: "Account", "Account Number"                              |
| `@opengov/components-project-account-input` | Project account input fields                                                       | Project account selection          | Layer names: "Project", "Account", "Project Account"                  |
| `@opengov/components-og-grid-table`         | AgGrid implementation for OpenGov                                                  | Data grid/table with AgGrid        | Layer names: "Table", "Grid", "Data Grid"                             |

## Component Architecture Template

### Minimal Component (Single Element)

```tsx
// For simple components with no sub-components
import { Box } from '@mui/material';
import { ThemeProvider } from '@mui/material';
import { capitalMuiTheme } from '@opengov/capital-mui-theme';

export function SimpleComponent({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={capitalMuiTheme}>
      <Box sx={{ padding: (theme) => theme.spacing(2) }}>{children}</Box>
    </ThemeProvider>
  );
}
```

### Standard Component (With Sub-Components)

Use the full Context + Composable + Configurable pattern shown in SKILL.md.

### Complex Component (Multiple Variants)

```tsx
// Context with variant-specific logic
interface ComponentContextValue {
  variant: 'default' | 'compact' | 'detailed';
  size: 'small' | 'medium' | 'large';
  // More shared state
}

// Composables that adapt to context
export function ComponentTitle({ children }: { children: ReactNode }) {
  const { variant, size } = useComponentContext();

  const typographyVariant = variant === 'compact' ? 'h6' : size === 'large' ? 'h3' : 'h4';

  return <Typography variant={typographyVariant}>{children}</Typography>;
}
```

## MUI Component Props vs Custom Styling

### MUI Components with Semantic Props

These MUI components accept **string enum props** - use them directly:

```tsx
// Buttons
<Button variant="contained" color="primary" size="medium" />
<Button variant="outlined" color="secondary" size="small" />
<Button variant="text" color="error" />

// Alerts
<Alert severity="success" variant="filled" />
<Alert severity="error" variant="outlined" />
<Alert severity="warning" variant="standard" />
<Alert severity="info" />

// Chips
<Chip color="primary" size="small" variant="filled" />
<Chip color="secondary" size="medium" variant="outlined" />

// Badges
<Badge color="error" badgeContent={4} />
<Badge color="primary" variant="dot" />

// Avatar
<Avatar variant="circular" />
<Avatar variant="rounded" />
<Avatar variant="square" />

// TextField
<TextField variant="outlined" color="primary" size="small" />
<TextField variant="filled" color="secondary" size="medium" />

// CircularProgress / LinearProgress
<CircularProgress color="primary" size="small" />
<LinearProgress color="secondary" variant="determinate" value={50} />
```

### Custom Styling - Theme Tokens Required

For custom styling via `sx` prop or `styled`, ALWAYS use theme tokens:

```tsx
<Box
  sx={{
    // Colors - theme.palette
    bgcolor: theme => theme.palette.primary.main,
    color: theme => theme.palette.text.primary,
    borderColor: theme => theme.palette.divider,

    // Spacing - theme.spacing()
    padding: theme => theme.spacing(2),
    margin: theme => theme.spacing(3),
    gap: theme => theme.spacing(1.5),

    // Typography - theme.typography
    ...theme.typography.body1,
    fontSize: theme => theme.typography.h4.fontSize,

    // Borders
    border: 1,
    borderRadius: theme => theme.shape.borderRadius,

    // Shadows
    boxShadow: theme => theme.shadows[2],

    // Transitions
    transition: theme => theme.transitions.create(['background-color', 'box-shadow']),

    // Responsive
    width: {
      xs: '100%',
      sm: '50%',
      md: '33%',
    },

    // Hover states
    '&:hover': {
      bgcolor: theme => theme.palette.action.hover,
    },
  }}
>
```

## Icon Handling

### Capital Assets Icons (Preferred)

```tsx
import { ArrowRight } from '@opengov/react-capital-assets/icons';
import { SvgIcon } from '@mui/material';

<SvgIcon inheritViewBox fontSize="small" sx={{ color: (theme) => theme.palette.primary.main }}>
  {ArrowRight}
</SvgIcon>;
```

### MUI Icons (Fallback)

```tsx
import { ArrowForward } from '@mui/icons-material';

<ArrowForward fontSize="small" color="primary" />;
```

### Common Capital Assets Icons

- `ArrowRight`, `ArrowLeft`, `ArrowUp`, `ArrowDown`
- `Check`, `Close`, `Add`, `Remove`
- `Search`, `Filter`, `Menu`
- `Edit`, `Delete`, `Download`, `Upload`
- `Info`, `Warning`, `Error`, `Success`

Check the full list: `@opengov/react-capital-assets/icons`

## Typography Mapping

| Figma Text Style | MUI Variant | Font Size | Usage              |
| ---------------- | ----------- | --------- | ------------------ |
| Display Large    | `h1`        | 3rem      | Hero titles        |
| Display Medium   | `h2`        | 2.5rem    | Page titles        |
| Display Small    | `h3`        | 2rem      | Section titles     |
| Headline Large   | `h4`        | 1.75rem   | Card headers       |
| Headline Medium  | `h5`        | 1.5rem    | Subsection headers |
| Headline Small   | `h6`        | 1.25rem   | Component titles   |
| Body Large       | `body1`     | 1rem      | Primary text       |
| Body Medium      | `body2`     | 0.875rem  | Secondary text     |
| Label Large      | `button`    | 0.875rem  | Button labels      |
| Label Small      | `caption`   | 0.75rem   | Captions, hints    |
| Overline         | `overline`  | 0.75rem   | Category labels    |

## Common Layout Patterns

### Stack (Vertical/Horizontal)

```tsx
import { Stack } from '@mui/material';

// Vertical stack
<Stack spacing={2} direction="column">
  <Item />
  <Item />
</Stack>

// Horizontal stack
<Stack spacing={2} direction="row" alignItems="center">
  <Item />
  <Item />
</Stack>

// Responsive direction
<Stack
  spacing={2}
  direction={{ xs: 'column', sm: 'row' }}
>
  <Item />
  <Item />
</Stack>
```

### Grid

```tsx
import { Grid } from '@mui/material';

<Grid container spacing={2}>
  <Grid item xs={12} sm={6} md={4}>
    <Item />
  </Grid>
  <Grid item xs={12} sm={6} md={4}>
    <Item />
  </Grid>
</Grid>;
```

### Flexbox with Box

```tsx
<Box
  sx={{
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: (theme) => theme.spacing(2)
  }}
>
  <Box sx={{ flex: 1 }}>Item 1</Box>
  <Box>Item 2</Box>
</Box>
```

## Accessibility Requirements

### Keyboard Navigation

```tsx
// Make custom interactive elements keyboard accessible
<Box
  role="button"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  }}
  onClick={handleClick}
  sx={{
    cursor: 'pointer',
    '&:focus': {
      outline: (theme) => `2px solid ${theme.palette.primary.main}`,
      outlineOffset: 2
    }
  }}
>
  Click me
</Box>
```

### ARIA Attributes

```tsx
// Loading state
<Box role="status" aria-live="polite" aria-busy={isLoading}>
  {isLoading ? 'Loading...' : content}
</Box>

// Error state
<Box role="alert" aria-live="assertive">
  {error}
</Box>

// Hidden content for screen readers
<Box sx={{ position: 'absolute', left: -10000, top: 'auto' }}>
  Additional context for screen readers
</Box>
```

### Color Contrast

- Body text: 4.5:1 contrast ratio minimum
- Headings: 3:1 contrast ratio minimum
- Interactive elements: Clear focus indicators

Use theme tokens - they meet contrast requirements:

```tsx
// Good contrast combinations
<Box sx={{
  bgcolor: theme => theme.palette.background.paper,
  color: theme => theme.palette.text.primary, // High contrast
}}>

<Box sx={{
  bgcolor: theme => theme.palette.primary.main,
  color: theme => theme.palette.primary.contrastText, // Guaranteed contrast
}}>
```

## Testing Patterns

### Setup

```tsx
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material';
import { capitalMuiTheme } from '@opengov/capital-mui-theme';

const renderWithTheme = (component: React.ReactElement) => {
  return render(<ThemeProvider theme={capitalMuiTheme}>{component}</ThemeProvider>);
};
```

### Basic Tests

```tsx
describe('Component', () => {
  it('renders with required props', () => {
    renderWithTheme(<Component title="Test" />);
    expect(screen.getByText('Test')).toBeInTheDocument();
  });

  it('handles click events', () => {
    const handleClick = jest.fn();
    renderWithTheme(<Component onClick={handleClick} />);

    const button = screen.getByRole('button');
    button.click();

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### Accessibility Tests

```tsx
import { axe, toHaveNoViolations } from 'jest-axe';
expect.extend(toHaveNoViolations);

it('has no accessibility violations', async () => {
  const { container } = renderWithTheme(<Component />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

## Common Figma Patterns to Code

### Card

```tsx
<Paper
  elevation={2}
  sx={{
    padding: (theme) => theme.spacing(3),
    borderRadius: (theme) => theme.shape.borderRadius
  }}
>
  <Typography variant="h5">Card Title</Typography>
  <Typography variant="body2" sx={{ mt: (theme) => theme.spacing(1) }}>
    Card content
  </Typography>
</Paper>
```

### List Item

```tsx
<Box
  sx={{
    display: 'flex',
    alignItems: 'center',
    gap: (theme) => theme.spacing(2),
    padding: (theme) => theme.spacing(2),
    '&:hover': {
      bgcolor: (theme) => theme.palette.action.hover
    }
  }}
>
  <Avatar>{icon}</Avatar>
  <Box sx={{ flex: 1 }}>
    <Typography variant="body1">{title}</Typography>
    <Typography variant="body2" color="text.secondary">
      {subtitle}
    </Typography>
  </Box>
</Box>
```

### Button Group

```tsx
<Stack direction="row" spacing={1}>
  <Button variant="contained" color="primary">
    Primary Action
  </Button>
  <Button variant="outlined" color="primary">
    Secondary Action
  </Button>
  <Button variant="text" color="primary">
    Tertiary Action
  </Button>
</Stack>
```

### Input with Label

```tsx
<Box>
  <Typography variant="body2" sx={{ mb: (theme) => theme.spacing(0.5) }}>
    Label
  </Typography>
  <TextField fullWidth variant="outlined" size="small" placeholder="Enter value" />
</Box>
```

## Troubleshooting Guide

### Theme not applying

**Symptoms**: Colors, spacing, or typography not working
**Solution**: Verify ThemeProvider wraps component

```tsx
import { ThemeProvider } from '@mui/material';
import { capitalMuiTheme } from '@opengov/capital-mui-theme';

<ThemeProvider theme={capitalMuiTheme}>{/* Your components */}</ThemeProvider>;
```

### TypeScript errors

**Symptoms**: Type errors on MUI components
**Solution**: Install type definitions

```bash
npm install --save-dev @types/react @types/react-dom
```

### Styling not working on Button

**Symptoms**: `sx` prop not applying on Button or Typography
**Solution**: Only use `sx` on Box, Paper, Stack. For Button styling:

```tsx
// ❌ Wrong
<Button sx={{ padding: theme => theme.spacing(3) }}>

// ✅ Correct - use MUI props
<Button size="large">

// ✅ Correct - wrap in Box if needed
<Box sx={{ padding: theme => theme.spacing(3) }}>
  <Button>Text</Button>
</Box>
```

### Tests failing

**Symptoms**: Tests can't find theme values
**Solution**: Use `renderWithTheme` helper in all tests

### Context not accessible

**Symptoms**: `useContext` returns undefined
**Solution**: Verify component is wrapped in Provider

```tsx
<ComponentProvider value={contextValue}>{/* Children can use useComponentContext */}</ComponentProvider>
```
