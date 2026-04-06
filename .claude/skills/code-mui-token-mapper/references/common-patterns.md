## Common Patterns

### Background Colors

```tsx
// Page background
bgcolor: theme => theme.palette.background.default

// Card/surface background
bgcolor: theme => theme.palette.background.paper

// Hover background
'&:hover': {
  bgcolor: theme => theme.palette.action.hover
}

// Selected background
bgcolor: theme => theme.palette.action.selected
```

### Text Colors

```tsx
// Primary text
color: (theme) => theme.palette.text.primary;

// Secondary text
color: (theme) => theme.palette.text.secondary;

// Disabled text
color: (theme) => theme.palette.text.disabled;

// Text on primary color
color: (theme) => theme.palette.primary.contrastText;
```

### Borders

```tsx
border: 1,  // 1px is OK for borders
borderColor: theme => theme.palette.divider,
borderRadius: theme => theme.shape.borderRadius,

// Responsive borders
border: {
  xs: 0,
  sm: 1,
},
borderColor: theme => theme.palette.divider,
```
