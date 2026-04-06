---
name: code-mui-layout-patterns
description: Common layout patterns using MUI Grid, Stack, and Box components with Capital Design System. Use when building responsive layouts, creating page structures, or implementing common UI patterns like headers, sidebars, cards, forms, and dashboards.
license: PROPRIETARY
metadata:
  author: OpenGov Platform Shared Components Team
  version: '3.1.0'
---

# Layout Patterns - Common Layouts with MUI Components

Comprehensive guide to common layout patterns using MUI's Box, Stack, Grid, and Container with Capital Design System spacing tokens.

## When to Invoke

This skill is automatically triggered when:

- The `code-mui-figma-to-code` skill needs to determine layout structure
- User asks "how do I layout this design?"
- User needs guidance on responsive layouts
- Building page structures with MUI components

## Overview

MUI provides 4 core layout components that work together:

1. **Box** - Single-purpose container with sx prop
2. **Stack** - 1D layout (row or column) with automatic spacing
3. **Grid** - 2D responsive grid system (12-column)
4. **Container** - Page-level wrapper with max-width

**Always use Capital Design System spacing**: `theme.spacing(N)` for all spacing values.

---

## Capital Design System Spacing

### Spacing Scale

The Capital Design System uses an 8px spacing scale:

```typescript
theme.spacing(1); // 8px
theme.spacing(2); // 16px
theme.spacing(3); // 24px
theme.spacing(4); // 32px
theme.spacing(5); // 40px
theme.spacing(6); // 48px
// ... continues
```

### Common Spacing Values

| Spacing              | Value | Use Case                             |
| -------------------- | ----- | ------------------------------------ |
| `theme.spacing(0.5)` | 4px   | Tight spacing (chips, badges)        |
| `theme.spacing(1)`   | 8px   | Minimal spacing                      |
| `theme.spacing(2)`   | 16px  | **Default spacing** (most common)    |
| `theme.spacing(3)`   | 24px  | Comfortable spacing                  |
| `theme.spacing(4)`   | 32px  | Large spacing (sections)             |
| `theme.spacing(6)`   | 48px  | Extra large spacing (major sections) |

**Default recommendation**: Use `theme.spacing(2)` (16px) for most layouts.

---

## Layout Component Selection

### When to Use Each Component

**Box** - Use for:

- Single containers with custom styling
- Wrappers with padding/margin
- Semantic HTML elements (section, article, nav)

**Stack** - Use for:

- Lists of items in a row or column
- Automatic, consistent spacing between children
- Simple flex layouts

**Grid** - Use for:

- Responsive layouts with columns
- Dashboard layouts
- Form layouts
- Card grids

**Container** - Use for:

- Page-level content wrapper
- Centering content with max-width

---

## Layout Pattern Library

See [references/pattern-library.md](references/pattern-library.md) for 20+ complete layout patterns including:

### Page Layouts

- App Shell (Header + Sidebar + Content)
- Page with Header and Content
- Split Screen Layout
- Dashboard Grid

### Component Layouts

- Card Grid
- Form Layouts (Single/Two-Column)
- Details Page with Tabs
- List with Filters

### Navigation

- Horizontal Navigation
- Vertical Sidebar
- Breadcrumb Layouts

**Quick preview** - Most common pattern:

```tsx
import { Box, Container, Stack } from '@mui/material';

// Standard page layout
<Container maxWidth="lg">
  <Stack spacing={3} sx={{ py: 3 }}>
    <PageHeader title="Dashboard" />
    <Toolbar />
    <MainContent />
  </Stack>
</Container>;
```

---

## Responsive Design Best Practices

### Breakpoints

Capital Design System uses MUI's default breakpoints:

```typescript
xs: 0px     // Phone
sm: 600px   // Tablet
md: 900px   // Small laptop
lg: 1200px  // Desktop
xl: 1536px  // Large desktop
```

### Responsive Patterns

**Mobile-first approach:**

```tsx
<Grid container spacing={2}>
  <Grid item xs={12} md={6} lg={4}>
    <Card />
  </Grid>
</Grid>
```

**Responsive spacing:**

```tsx
<Stack spacing={{ xs: 2, md: 3, lg: 4 }}>
  {items.map((item) => (
    <Item key={item.id} />
  ))}
</Stack>
```

**Responsive direction:**

```tsx
<Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
  <Sidebar />
  <MainContent />
</Stack>
```

See [references/responsive-patterns.md](references/responsive-patterns.md) for complete responsive design guide.

---

## Common Layout Mistakes

See [references/common-mistakes.md](references/common-mistakes.md) for detailed anti-patterns.

### Quick Anti-Patterns

❌ **Hardcoded spacing**

```tsx
<Box sx={{ padding: '16px' }}> // DON'T
```

✅ **Theme spacing**

```tsx
<Box sx={{ padding: 2 }}> // DO (theme.spacing(2) = 16px)
```

❌ **Manual flex**

```tsx
<Box sx={{ display: 'flex', gap: '16px' }}> // DON'T
```

✅ **Use Stack**

```tsx
<Stack spacing={2}> // DO
```

---

## Quick Layout Selector

| Need             | Use                          | Example              |
| ---------------- | ---------------------------- | -------------------- |
| Vertical list    | `<Stack direction="column">` | List of cards        |
| Horizontal items | `<Stack direction="row">`    | Button group         |
| Responsive grid  | `<Grid container>`           | Dashboard cards      |
| Page wrapper     | `<Container>`                | Page content         |
| Custom container | `<Box>`                      | Section with padding |

---

## Spacing Quick Reference

```tsx
// Padding
<Box sx={{ p: 2 }}>             // All sides: 16px
<Box sx={{ px: 2, py: 3 }}>     // Horizontal: 16px, Vertical: 24px
<Box sx={{ pt: 2 }}>             // Top only: 16px

// Margin
<Box sx={{ m: 2 }}>              // All sides: 16px
<Box sx={{ mx: 'auto' }}>        // Horizontal: auto (centering)
<Box sx={{ mb: 3 }}>             // Bottom: 24px

// Stack spacing
<Stack spacing={2}>              // Gap between children: 16px
<Stack spacing={{ xs: 1, md: 2 }}> // Responsive spacing
```

---

## Reference Documentation

- **[Pattern Library](references/pattern-library.md)** - 20+ complete layout patterns with code
- **[Responsive Patterns](references/responsive-patterns.md)** - Mobile-first responsive design guide
- **[Common Mistakes](references/common-mistakes.md)** - What NOT to do (with fixes)
- **[Templates](references/templates.md)** - Full page templates for common scenarios

---

## Related Skills

- **[component-patterns](../code-mui-component-patterns/SKILL.md)** - Component architecture patterns
- **[mui-theme-guide](../code-mui-theme-guide/SKILL.md)** - Using theme.spacing() and theme tokens
- **[figma-to-code](../code-mui-figma-to-code/SKILL.md)** - Generate layouts from Figma designs
