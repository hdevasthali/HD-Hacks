---
name: code-mui-theme-guide
description: Guide developers on using Capital MUI Theme (capitalMuiTheme) for styling MUI React components. Use when users ask about theme.palette, theme.spacing(), sx prop, ThemeProvider, or styling MUI components like Button, Box, Typography. For CSS files, use code-mui-design-tokens-guide instead.
license: PROPRIETARY
metadata:
  author: OpenGov Platform Shared Components Team
  version: '3.1.0'
---

# MUI Theme Guide - Using Capital MUI Theme in React Components

Guide developers on using the Capital MUI Theme (`capitalMuiTheme`) for styling MUI React components.

## When to Invoke

This skill is automatically triggered when:

- User asks about styling MUI components (Button, Box, Typography, etc.)
- User asks "what theme variable should I use?"
- User mentions `theme.palette`, `theme.spacing()`, or other theme properties
- User is working with React/MUI components and needs styling guidance
- Questions about `sx` prop usage

## Overview

The Capital MUI Theme (`capitalMuiTheme`) is a MUI-compatible theme object that provides:

- **Color palette** via `theme.palette.*`
- **Spacing system** via `theme.spacing()`
- **Typography** via `theme.typography.*`
- **Breakpoints** for responsive design
- **Component-specific overrides**

**Use this approach when**: Building React components with MUI (Material-UI)

## Import Pattern

```tsx
import { ThemeProvider } from '@mui/material';
import { capitalMuiTheme } from '@opengov/capital-mui-theme';

// Wrap your app
<ThemeProvider theme={capitalMuiTheme}>
  <App />
</ThemeProvider>;

// Access theme in components
import { useTheme } from '@mui/material';

function MyComponent() {
  const theme = useTheme();

  return (
    <Box
      sx={{
        bgcolor: theme.palette.primary.main,
        padding: theme.spacing(2)
      }}
    >
      Content
    </Box>
  );
}
```

## Critical Rule: MUI Props vs Custom Styling

### MUI Component Props (String Enums OK)

When passing props to MUI components, use **string enum values**:

```tsx
// ✅ CORRECT - MUI semantic props
<Button variant="contained" color="primary" size="medium" />
<Alert severity="error" />
<Chip color="secondary" size="small" />
<Badge color="error" badgeContent={4} />
<TextField variant="outlined" color="primary" />
```

### Custom Styling via `sx` (Theme Tokens Required)

When using `sx` prop or custom styling, use **theme object references**:

```tsx
// ✅ CORRECT - Theme object references
<Box sx={{
  bgcolor: theme => theme.palette.primary.main,      // Real theme reference
  color: theme => theme.palette.text.primary,        // Real theme reference
  padding: theme => theme.spacing(2),                // Real function call
  margin: theme => theme.spacing(3),                 // Real function call
}}>
```

```tsx
// ❌ INCORRECT - Never hardcode or use strings
<Box sx={{
  bgcolor: '#4B3FFF',                // Hardcoded hex - NEVER!
  color: 'primary.main',             // String path - NOT a real theme reference!
  padding: '16px',                   // Hardcoded pixels - NEVER!
}}>
```

## Color Palette (`theme.palette.*`)

### Primary Colors

| Theme Path                           | Hex Value            | Usage                                |
| ------------------------------------ | -------------------- | ------------------------------------ |
| `theme.palette.primary.main`         | #4B3FFF (blurple700) | Primary brand color, main actions    |
| `theme.palette.primary.dark`         | #3829CC (blurple900) | Hover states, emphasis               |
| `theme.palette.primary.light`        | #F2F0FB (blurple100) | Light backgrounds, subtle highlights |
| `theme.palette.primary.contrastText` | #FFFFFF              | Text on primary backgrounds          |

### Secondary Colors

| Theme Path                             | Hex Value          | Usage                         |
| -------------------------------------- | ------------------ | ----------------------------- |
| `theme.palette.secondary.main`         | #546574 (slate700) | Secondary actions             |
| `theme.palette.secondary.dark`         | #2B343D (slate900) | Secondary emphasis            |
| `theme.palette.secondary.light`        | #F0F2F4 (slate100) | Secondary backgrounds         |
| `theme.palette.secondary.contrastText` | #FFFFFF            | Text on secondary backgrounds |

### Semantic Colors

| Theme Path                    | Hex Value           | Usage                       |
| ----------------------------- | ------------------- | --------------------------- |
| `theme.palette.error.main`    | #D33423 (red600)    | Errors, destructive actions |
| `theme.palette.error.dark`    | #B12525 (red700)    | Error emphasis              |
| `theme.palette.error.light`   | #FCF7F7 (red50)     | Error backgrounds           |
| `theme.palette.warning.main`  | #C68700 (yellow500) | Warnings                    |
| `theme.palette.warning.light` | #FDF8F1 (yellow50)  | Warning backgrounds         |
| `theme.palette.success.main`  | #08A847 (green500)  | Success states              |
| `theme.palette.success.light` | #F3FEF6 (green50)   | Success backgrounds         |
| `theme.palette.info.main`     | #0B7AB8 (sky600)    | Informational messages      |
| `theme.palette.info.light`    | #F4FAFD (sky50)     | Info backgrounds            |

### Text Colors

| Theme Path                     | Value               | Usage                  |
| ------------------------------ | ------------------- | ---------------------- |
| `theme.palette.text.primary`   | rgba(0, 0, 0, 0.87) | Primary text content   |
| `theme.palette.text.secondary` | rgba(0, 0, 0, 0.6)  | Secondary text content |
| `theme.palette.text.disabled`  | rgba(0, 0, 0, 0.38) | Disabled text          |

### Background Colors

| Theme Path                         | Value   | Usage                   |
| ---------------------------------- | ------- | ----------------------- |
| `theme.palette.background.default` | #FFFFFF | Default page background |
| `theme.palette.background.paper`   | #FFFFFF | Card/paper surfaces     |

### Divider & Action Colors

| Theme Path                      | Value               | Usage             |
| ------------------------------- | ------------------- | ----------------- |
| `theme.palette.divider`         | rgba(0, 0, 0, 0.12) | Dividing lines    |
| `theme.palette.action.hover`    | rgba(0, 0, 0, 0.04) | Hover overlay     |
| `theme.palette.action.selected` | rgba(0, 0, 0, 0.08) | Selected state    |
| `theme.palette.action.disabled` | rgba(0, 0, 0, 0.38) | Disabled elements |

### Custom Chip Colors

| Theme Path                      | Hex Value               | Usage              |
| ------------------------------- | ----------------------- | ------------------ |
| `theme.palette.inProgress.main` | #A627FF (purple600)     | In-progress status |
| `theme.palette.indigo.main`     | #6100AB (indigo800)     | Indigo chips       |
| `theme.palette.periwinkle.main` | #5A80FF (periwinkle600) | Periwinkle chips   |
| `theme.palette.jade.main`       | #05967E (jade600)       | Jade chips         |
| `theme.palette.port.main`       | #BA4545 (port600)       | Port chips         |
| `theme.palette.rose.main`       | #DC038F (rose600)       | Rose chips         |
| `theme.palette.magenta.main`    | #CA00CA (magenta600)    | Magenta chips      |
| `theme.palette.orange.main`     | #CD4F09 (orange600)     | Orange chips       |
| `theme.palette.terracotta.main` | #DF461B (terracotta600) | Terracotta chips   |

## Spacing System (`theme.spacing()`)

The spacing system is based on **8px units**:

| Function Call        | Pixels | Usage                        |
| -------------------- | ------ | ---------------------------- |
| `theme.spacing(0.5)` | 4px    | Extra small gaps             |
| `theme.spacing(1)`   | 8px    | Small spacing                |
| `theme.spacing(2)`   | 16px   | Medium spacing (most common) |
| `theme.spacing(3)`   | 24px   | Large spacing                |
| `theme.spacing(4)`   | 32px   | Extra large spacing          |
| `theme.spacing(5)`   | 40px   | XXL spacing                  |
| `theme.spacing(6)`   | 48px   | Section spacing              |
| `theme.spacing(1.5)` | 12px   | In-between values allowed    |

### Spacing Usage Examples

```tsx
<Box sx={{
  padding: theme => theme.spacing(2),           // 16px padding
  margin: theme => theme.spacing(3),            // 24px margin
  gap: theme => theme.spacing(1.5),             // 12px gap
  paddingTop: theme => theme.spacing(4),        // 32px top padding
  marginBottom: theme => theme.spacing(0.5),    // 4px bottom margin
}}>
```

## Typography (`theme.typography.*`)

### Typography Variants

| Variant    | Font Size       | Font Weight | Usage              |
| ---------- | --------------- | ----------- | ------------------ |
| `h1`       | 2rem (32px)     | 400         | Page titles        |
| `h2`       | 1.5rem (24px)   | 400         | Section headers    |
| `h3`       | 1.25rem (20px)  | 400         | Subsection headers |
| `h4`       | 1rem (16px)     | 400         | Card headers       |
| `h5`       | 0.875rem (14px) | 500         | Small headers      |
| `h6`       | 0.75rem (12px)  | 500         | Tiny headers       |
| `body1`    | 1rem (16px)     | 400         | Primary body text  |
| `body2`    | 0.875rem (14px) | 400         | Secondary text     |
| `button`   | 0.875rem (14px) | 600         | Button labels      |
| `caption`  | 0.75rem (12px)  | 400         | Captions, hints    |
| `overline` | 0.75rem (12px)  | 400         | Category labels    |

### Typography Usage

```tsx
// ✅ Using Typography component
<Typography variant="h4">
  Header Text
</Typography>

// ✅ Applying typography styles to Box
<Box sx={{ ...theme.typography.body1 }}>
  Custom element with body1 styles
</Box>

// ✅ Custom font size from theme
<Box sx={{ fontSize: theme => theme.typography.h4.fontSize }}>
  Custom text
</Box>
```

## Breakpoints (Responsive Design)

| Breakpoint | Value   | Usage                      |
| ---------- | ------- | -------------------------- |
| `xs`       | 0px+    | Extra small (mobile)       |
| `sm`       | 600px+  | Small (tablet portrait)    |
| `md`       | 900px+  | Medium (tablet landscape)  |
| `lg`       | 1200px+ | Large (desktop)            |
| `xl`       | 1536px+ | Extra large (wide desktop) |

### Responsive Styling

```tsx
<Box sx={{
  // Mobile-first responsive padding
  padding: theme => ({
    xs: theme.spacing(1),   // 8px on mobile
    sm: theme.spacing(2),   // 16px on tablet
    md: theme.spacing(3),   // 24px on desktop
  }),

  // Responsive width
  width: {
    xs: '100%',     // Full width on mobile
    sm: '80%',      // 80% on tablet
    md: '600px',    // Fixed width on desktop
  },
}}>
```

## Common Patterns

### Card/Paper Component

```tsx
<Paper
  elevation={2}
  sx={{
    padding: (theme) => theme.spacing(3),
    borderRadius: (theme) => theme.shape.borderRadius,
    bgcolor: (theme) => theme.palette.background.paper
  }}
>
  <Typography variant="h5">Card Title</Typography>
  <Typography variant="body2" sx={{ mt: (theme) => theme.spacing(1) }}>
    Card content
  </Typography>
</Paper>
```

### Button with Custom Styling

```tsx
// ✅ CORRECT - Use MUI props, wrap for spacing
<Box sx={{ padding: theme => theme.spacing(2) }}>
  <Button variant="contained" color="primary" size="medium">
    Click Me
  </Button>
</Box>

// ❌ INCORRECT - Don't use sx on Button
<Button
  sx={{ padding: theme => theme.spacing(3) }}  // Don't do this!
>
  Click Me
</Button>
```

### Hover States

```tsx
<Box sx={{
  bgcolor: theme => theme.palette.background.paper,
  '&:hover': {
    bgcolor: theme => theme.palette.action.hover,
    cursor: 'pointer',
  },
}}>
```

### Conditional Styling

```tsx
<Box sx={{
  bgcolor: theme =>
    isActive
      ? theme.palette.primary.main
      : theme.palette.background.paper,
  color: theme =>
    isActive
      ? theme.palette.primary.contrastText
      : theme.palette.text.primary,
}}>
```

## Quick Reference: #4B3FFF Example

**Question**: "What theme variable should I use for #4B3FFF?"

**Answer**:

```tsx
// ✅ For custom styling (sx prop)
<Box sx={{
  bgcolor: theme => theme.palette.primary.main,  // #4B3FFF
}}>

// ✅ For MUI component props
<Button color="primary">  // Uses #4B3FFF internally
```

## When NOT to Use MUI Theme

Use the **Design Tokens** skill instead if:

- Building non-React components (Vue, Angular, vanilla JS)
- Need raw hex values for CSS files
- Working with design tools or documentation
- Need the actual token names (`capitalDesignTokens.foundations.colors.blurple700`)

## Common Mistakes

### ❌ Wrong: String Paths in `sx`

```tsx
<Box sx={{
  bgcolor: 'primary.main',  // String - NOT a real theme reference!
}}>
```

### ✅ Correct: Theme Function

```tsx
<Box sx={{
  bgcolor: theme => theme.palette.primary.main,  // Real theme reference
}}>
```

### ❌ Wrong: Hardcoded Values

```tsx
<Box sx={{
  padding: '16px',         // Hardcoded - breaks design system
  color: '#4B3FFF',        // Hardcoded hex - breaks design system
}}>
```

### ✅ Correct: Theme Tokens

```tsx
<Box sx={{
  padding: theme => theme.spacing(2),          // 16px from theme
  color: theme => theme.palette.primary.main,  // #4B3FFF from theme
}}>
```

## Testing with Theme

Always wrap components in ThemeProvider for tests:

```tsx
import { render } from '@testing-library/react';
import { ThemeProvider } from '@mui/material';
import { capitalMuiTheme } from '@opengov/capital-mui-theme';

const renderWithTheme = (component: React.ReactElement) => {
  return render(<ThemeProvider theme={capitalMuiTheme}>{component}</ThemeProvider>);
};
```

## Summary

- **MUI components with props** → Use string enums (`color="primary"`)
- **Custom styling with `sx`** → Use theme object references (`theme.palette.primary.main`)
- **Never hardcode** → Always use theme tokens
- **Spacing** → Use `theme.spacing()` function
- **Colors** → Use `theme.palette.*`
- **Typography** → Use `theme.typography.*` or `<Typography variant="..."/>`
- **Responsive** → Use breakpoint objects in `sx`

## Related Skills

- **code-mui-design-tokens-guide** - For raw token values (`capitalDesignTokens.foundations.*`)
- **code-mui-component-patterns** - For component architecture guidance
- **code-mui-validate-capital** - For validating token usage compliance
