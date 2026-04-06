---
name: code-mui-token-mapper
description: Map Figma design values (colors, spacing, typography) to Capital Design System tokens. Use when analyzing Figma designs, converting hardcoded values, or when users ask "what token should I use for [color/value]?". Prevents hardcoded values that break design system consistency.
license: PROPRIETARY
metadata:
  author: OpenGov Platform Shared Components Team
  version: '3.1.0'
---

# Token Mapper - Map Design Values to Capital Design System Tokens

Map Figma design values (colors, spacing, typography) to Capital Design System tokens, ensuring no hardcoded values in generated code.

## When to Invoke

This skill is automatically triggered when:

- Analyzing Figma designs for token usage
- Converting hardcoded values to design tokens
- Ensuring Capital Design System consistency
- Validating component token compliance
- User asks about token mapping
- User asks "what token should I use for [color/value]?"
- User needs to know how to access design tokens in different contexts

## Overview

The Capital Design System uses design tokens as the single source of truth for all design values. This skill maps Figma design values to the correct tokens, preventing hardcoded values that break design system consistency.

---

## Token Location

**Source**: `packages/capital-mui-theme/src/CapitalMuiTheme/Theme/capital_design_tokens.ts`

**Complete token catalog**: See [references/token-catalog.md](references/token-catalog.md) for all 17 color palettes and spacing values.

---

## Three Ways to Access Tokens

### 1. MUI Theme Object (React Components)

**Use for**: MUI/React components, `sx` prop, styled components

```tsx
<Box sx={{
  bgcolor: theme.palette.primary.main,
  color: theme.palette.text.primary,
  padding: theme.spacing(2),
  marginTop: theme.spacing(3)
}}>
```

**Access via**:

- `theme.palette.*` for colors
- `theme.spacing(N)` for spacing
- `theme.typography.*` for typography

### 2. Raw Design Tokens (CSS/Non-React)

**Use for**: CSS files, SCSS, non-MUI components

```tsx
import { capitalDesignTokens } from '@opengov/capital-mui-theme';

const color = capitalDesignTokens.color.blurple[700];
const spacing = capitalDesignTokens.spacing[2]; // '16px'
```

### 3. MUI Component Props (String Enums)

**Use for**: MUI component color/variant props

```tsx
<Button color="primary" variant="contained" />
<Alert severity="error" />
<Chip color="secondary" />
```

**These are semantic names, not theme references!**

---

## Token Categories

For complete token catalog with all values, see [references/token-catalog.md](references/token-catalog.md).

### Quick Reference

**Colors**:

- Primary: `theme.palette.primary.*`
- Secondary: `theme.palette.secondary.*`
- Error/Warning/Info/Success: `theme.palette.error.*`
- Text: `theme.palette.text.*`
- Background: `theme.palette.background.*`

**Spacing**:

- `theme.spacing(1)` = 8px
- `theme.spacing(2)` = 16px (default)
- `theme.spacing(3)` = 24px
- `theme.spacing(4)` = 32px

**Typography**:

- h1, h2, h3, h4, h5, h6
- body1, body2
- subtitle1, subtitle2
- caption, overline

---

## Mapping Process

### Step 1: Extract Values from Figma

```typescript
// Colors
const colors = extractAllColors(figmaNode);
// e.g., ['#4B3FFF', '#FFFFFF', '#1A1A1A']

// Spacing
const spacing = extractAllSpacing(figmaNode);
// e.g., ['8px', '16px', '24px', '32px']

// Typography
const typography = extractAllTextStyles(figmaNode);
// e.g., [{ size: '28px', weight: 700 }, { size: '16px', weight: 400 }]
```

### Step 2: Match to Tokens

For each value:

1. Find closest token match
2. Determine context (React/CSS)
3. Select access method
4. Document mapping

**Color mapping**:

```typescript
#4B3FFF → theme.palette.primary.main (React)
       → capitalDesignTokens.color.blurple[700] (CSS)
```

**Spacing mapping**:

```typescript
16px → theme.spacing(2) (React)
     → capitalDesignTokens.spacing[2] (CSS)
```

**Typography mapping**:

```typescript
28px bold → theme.typography.h2 (React)
          → MUI Typography variant="h2"
```

### Step 3: Flag Unmapped Values

If no exact token match:

- Find closest token
- Document deviation
- Flag for design team review

### Step 4: Generate Token Report

See [references/response-template.md](references/response-template.md) for complete output template.

---

## Critical Rules

### Rule 1: Never Allow Hardcoded Values

❌ **Wrong**:

```tsx
<Box sx={{ color: '#4B3FFF', padding: '16px' }}>
```

✅ **Correct**:

```tsx
<Box sx={{ color: theme.palette.primary.main, padding: 2 }}>
```

### Rule 2: Match Context to Access Method

**For React/MUI components**:

- Use `theme.palette.*`
- Use `theme.spacing()`
- Use MUI Typography variants

**For CSS files**:

- Use `capitalDesignTokens.color.*`
- Use `capitalDesignTokens.spacing.*`

### Rule 3: MUI Props vs Custom Styling

**MUI component props** (string enums OK):

```tsx
<Button color="primary" /> // ✅ Semantic name
```

**Custom styling** (theme tokens required):

```tsx
<Box sx={{ bgcolor: theme.palette.primary.main }}> // ✅ Theme token
```

---

## Validation Checklist

Before returning token mapping:

- [ ] No hex colors (`#...`)
- [ ] No RGB values (`rgb(...)`)
- [ ] No pixel values in spacing (`16px` → `theme.spacing(2)`)
- [ ] All colors mapped to tokens
- [ ] All spacing uses `theme.spacing()`
- [ ] Typography uses MUI variants
- [ ] Documented any unmapped values

---

## Common Patterns

See [references/common-patterns.md](references/common-patterns.md) for complete pattern library.

### Quick Patterns

**Pattern 1: Primary button**

```tsx
<Button
  variant="contained"     // MUI prop: string enum OK
  color="primary"         // MUI prop: string enum OK
  sx={{
    padding: theme.spacing(1, 2),        // Custom: use theme
    backgroundColor: theme.palette.primary.dark  // Custom: use theme (override)
  }}
>
```

**Pattern 2: Card with custom colors**

```tsx
<Card sx={{
  bgcolor: theme.palette.background.paper,
  borderColor: theme.palette.divider,
  padding: theme.spacing(2)
}}>
```

**Pattern 3: Text with multiple colors**

```tsx
<Typography
  variant="body1"         // MUI variant: string OK
  color="text.primary"    // MUI shorthand: string OK
  sx={{
    color: theme.palette.text.secondary  // Override: use theme
  }}
>
```

---

## Output Format

Always return token mappings in this format:

```markdown
## 🎨 Token Mapping Results

**Context**: [React/CSS]

### Colors Mapped

| Figma Value | Token       | Access Method                    |
| ----------- | ----------- | -------------------------------- |
| #4B3FFF     | blurple-700 | `theme.palette.primary.main`     |
| #FFFFFF     | neutral-0   | `theme.palette.background.paper` |

### Spacing Mapped

| Figma Value | Token     | Access Method      |
| ----------- | --------- | ------------------ |
| 16px        | spacing-2 | `theme.spacing(2)` |
| 24px        | spacing-3 | `theme.spacing(3)` |

### Typography Mapped

| Figma Style  | MUI Variant | Usage                          |
| ------------ | ----------- | ------------------------------ |
| 28px bold    | h2          | `<Typography variant="h2">`    |
| 16px regular | body1       | `<Typography variant="body1">` |

### Unmapped Values ⚠️

- #FF5733 (no exact match) → Closest: `theme.palette.error.main`
  - Recommendation: Use error.main or flag for design team

---

For complete response template, see [references/response-template.md](references/response-template.md).
```

---

## Related Skills

- **[mui-theme-guide](../code-mui-theme-guide/SKILL.md)** - MUI theme usage in React
- **[design-tokens-guide](../code-mui-design-tokens-guide/SKILL.md)** - Raw token values for CSS
- **[figma-to-code](../code-mui-figma-to-code/SKILL.md)** - Generate components with tokens
- **[validate-capital](../code-mui-validate-capital/SKILL.md)** - Validate token usage

---

## Documentation

- **[Token Catalog](references/token-catalog.md)** - Complete list of all tokens
- **[Complete Token Reference](references/complete-token-reference.md)** - Comprehensive token mapping guide with all palettes and usage examples
- **[Common Patterns](references/common-patterns.md)** - Pattern library with examples
- **[Response Template](references/response-template.md)** - Standard output format
