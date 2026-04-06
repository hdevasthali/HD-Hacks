# Token Mapping Reference

Complete guide to mapping Figma design values to Capital Design System tokens.

## Token Access Methods

### For React/MUI Components

Use `theme.*` references:

```tsx
<Box sx={{
  bgcolor: theme.palette.primary.main,
  color: theme.palette.text.primary,
  padding: theme.spacing(2)
}}>
```

### For CSS Files

Use `capitalDesignTokens.*`:

```css
.button {
  background-color: var(--color-blurple-700);
  padding: 16px; /* or use CSS calc with spacing tokens */
}
```

## Color Mapping

See [../../code-mui-token-mapper/SKILL.md](../../code-mui-token-mapper/SKILL.md) for complete color mapping tables.

Quick reference:

- Primary colors → `theme.palette.primary.*`
- Secondary colors → `theme.palette.secondary.*`
- Text colors → `theme.palette.text.*`
- Background colors → `theme.palette.background.*`

## Spacing Mapping

Capital Design System uses 8px grid:

| Figma Value | Token       | Access in React      |
| ----------- | ----------- | -------------------- |
| 4px         | spacing 0.5 | `theme.spacing(0.5)` |
| 8px         | spacing 1   | `theme.spacing(1)`   |
| 16px        | spacing 2   | `theme.spacing(2)`   |
| 24px        | spacing 3   | `theme.spacing(3)`   |
| 32px        | spacing 4   | `theme.spacing(4)`   |

## Typography Mapping

Map Figma text styles to MUI variants:

| Figma Style  | MUI Variant | Usage              |
| ------------ | ----------- | ------------------ |
| 34px bold    | `h1`        | Page titles        |
| 28px bold    | `h2`        | Section headers    |
| 24px bold    | `h3`        | Subsection headers |
| 16px regular | `body1`     | Body text          |
| 14px regular | `body2`     | Secondary text     |
| 12px regular | `caption`   | Labels, hints      |

---

For detailed token mapping workflow, invoke the [token-mapper](../../code-mui-token-mapper/SKILL.md) skill.
