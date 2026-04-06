# Anti-Patterns - What NOT to Do

Common mistakes when choosing between MUI and OpenGov components, with examples of what to avoid and what to do instead.

## Why Anti-Patterns Matter

These mistakes lead to:

- ❌ Wasted development time
- ❌ Inconsistent UI/UX
- ❌ Duplicate maintenance burden
- ❌ Accessibility issues
- ❌ Theme incompatibilities

---

## Anti-Patterns (DON'T DO THIS)

### ❌ Don't Build Custom Buttons

```tsx
// ❌ WRONG - Custom button component
const CustomButton = styled('button')(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(1, 2),
  borderRadius: theme.shape.borderRadius
  // ... lots of custom styles
}));

// ✅ RIGHT - Use MUI Button
<Button variant="contained" color="primary">
  Click Me
</Button>;
```

### ❌ Don't Build Custom Text Fields

```tsx
// ❌ WRONG - Custom input
<input
  type="text"
  placeholder="Enter name"
  style={{ padding: '8px', border: '1px solid #ccc' }}
/>

// ✅ RIGHT - Use MUI TextField
<TextField label="Name" fullWidth />
```

### ❌ Don't Use HTML Typography

```tsx
// ❌ WRONG - HTML elements
<h1 style={{ fontSize: '32px', fontWeight: 'bold' }}>Title</h1>
<p style={{ fontSize: '16px', color: '#666' }}>Body text</p>

// ✅ RIGHT - MUI Typography
<Typography variant="h3">Title</Typography>
<Typography variant="body1" color="text.secondary">Body text</Typography>
```

### ❌ Don't Build Custom Page Headers

```tsx
// ❌ WRONG - Custom header with lots of MUI primitives
<Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
  <Box>
    <Breadcrumbs>...</Breadcrumbs>
    <Typography variant="h3">Page Title</Typography>
    <Typography variant="body2">Description</Typography>
  </Box>
  <Stack direction="row" spacing={2}>
    <Button>Action 1</Button>
    <Button>Action 2</Button>
  </Stack>
</Box>

// ✅ RIGHT - Use OpenGov PageHeader
<PageHeader
  title="Page Title"
  description="Description"
  breadcrumbs={[...]}
  actions={[...]}
/>
```

### ❌ Don't Build Custom Empty States

```tsx
// ❌ WRONG - Custom empty state
<Box sx={{ textAlign: 'center', py: 8 }}>
  <NoDataIcon sx={{ fontSize: 120, color: 'text.disabled' }} />
  <Typography variant="h6" sx={{ mt: 2 }}>No data found</Typography>
  <Typography variant="body2" color="text.secondary">
    Try adjusting your filters
  </Typography>
  <Button variant="contained" sx={{ mt: 3 }}>
    Clear Filters
  </Button>
</Box>

// ✅ RIGHT - Use OpenGov Result
<Result
  type="empty"
  icon={<NoDataIcon />}
  title="No data found"
  description="Try adjusting your filters"
  action={<Button variant="contained">Clear Filters</Button>}
/>
```

---
