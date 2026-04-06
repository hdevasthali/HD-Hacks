## Common Layout Mistakes

### ❌ Don't Use Inline Styles

```tsx
// WRONG
<div style={{ marginTop: '24px', padding: '16px' }}>

// RIGHT
<Box sx={{ marginTop: theme => theme.spacing(3), padding: theme => theme.spacing(2) }}>
```

### ❌ Don't Hardcode Spacing

```tsx
// WRONG
<Box sx={{ padding: '20px', marginTop: '30px' }}>

// RIGHT
<Box sx={{ padding: theme => theme.spacing(2.5), marginTop: theme => theme.spacing(3.75) }}>
```

### ❌ Don't Use Fixed Widths Without Reason

```tsx
// WRONG - breaks on mobile
<Box sx={{ width: 800 }}>

// RIGHT - responsive max width
<Container maxWidth="md">
```

### ❌ Don't Forget Mobile Responsiveness

```tsx
// WRONG - always 3 columns, breaks on mobile
<Grid item xs={4}>

// RIGHT - responsive columns
<Grid item xs={12} sm={6} md={4}>
```

---
