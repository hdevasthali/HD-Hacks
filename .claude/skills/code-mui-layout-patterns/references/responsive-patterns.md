## Responsive Design Best Practices

### Breakpoint Strategy

MUI breakpoints:

- `xs` - Extra small (0px+) - Mobile
- `sm` - Small (600px+) - Large mobile / small tablet
- `md` - Medium (900px+) - Tablet
- `lg` - Large (1200px+) - Desktop
- `xl` - Extra large (1536px+) - Large desktop

### Mobile-First Approach

Always design for mobile first, then enhance for larger screens:

```tsx
<Grid item xs={12} md={6} lg={4}>
  {/* xs={12} = full width on mobile */}
  {/* md={6} = half width on tablets */}
  {/* lg={4} = third width on desktop */}
</Grid>
```

### Container Widths

```tsx
<Container maxWidth="sm">  {/* 600px - Forms */}
<Container maxWidth="md">  {/* 900px - Content pages */}
<Container maxWidth="lg">  {/* 1200px - Wide content */}
<Container maxWidth="xl">  {/* 1536px - Dashboards */}
```

### Responsive Spacing

Use responsive spacing with objects:

```tsx
<Box
  sx={{
    padding: {
      xs: theme => theme.spacing(2),  // 16px on mobile
      md: theme => theme.spacing(3)   // 24px on desktop
    }
  }}
>
```

---
