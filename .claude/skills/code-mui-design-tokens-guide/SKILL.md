---
name: code-mui-design-tokens-guide
description: Raw Capital Design System token values for CSS files and non-React contexts. Use when working with CSS stylesheets, SCSS files, or non-MUI components that need direct token values (hex codes, pixel values). For React/MUI components, use code-mui-theme-guide instead.
license: PROPRIETARY
metadata:
  author: OpenGov Platform Shared Components Team
  version: '3.1.0'
---

# Design Tokens Guide - Raw Capital Design Tokens

Guide developers on using raw Capital Design Tokens (`capitalDesignTokens`) for non-MUI contexts, CSS files, design tools, or when you need the actual token values.

## When to Invoke

This skill is automatically triggered when:

- User asks for raw token values or hex codes
- User needs tokens for CSS files (not React components)
- User wants "what is the actual value of [token]?"
- User is working with SCSS, plain CSS, or non-React contexts
- User needs token values for design tools (Figma, Sketch)

**Important**: For React/MUI components, use [mui-theme-guide](../code-mui-theme-guide/SKILL.md) instead.

## Overview

Capital Design Tokens provide raw values for:

- ✅ CSS stylesheets
- ✅ SCSS/SASS files
- ✅ Non-React contexts
- ✅ Design tools (Figma tokens)
- ✅ Documentation
- ✅ When you need actual hex codes or pixel values

**Access method**:

```typescript
import { capitalDesignTokens } from '@opengov/capital-mui-theme';

const primaryColor = capitalDesignTokens.color.blurple[700]; // '#4B3FFF'
const spacing = capitalDesignTokens.spacing[2]; // '16px'
```

---

## Import Patterns - Choose Based on Your Context

### Pattern 1: React/MUI Components (Use MUI Theme Instead)

❌ **Don't use raw tokens**:

```tsx
import { capitalDesignTokens } from '@opengov/capital-mui-theme';

<Box sx={{ color: capitalDesignTokens.color.blurple[700] }}> // WRONG
```

✅ **Use MUI theme**:

```tsx
<Box sx={{ color: theme.palette.primary.main }}> // CORRECT
```

**Why?** MUI theme provides semantic names, dark mode support, and theme overrides.

### Pattern 2: CSS Files (Use Raw Tokens)

✅ **Correct for CSS**:

```typescript
import { capitalDesignTokens } from '@opengov/capital-mui-theme';

const styles = `
  .button {
    background-color: ${capitalDesignTokens.color.blurple[700]};
    padding: ${capitalDesignTokens.spacing[2]};
  }
`;
```

### Pattern 3: CSS Variables (Best for Pure CSS)

✅ **Best for stylesheets**:

```css
/* Define CSS variables from tokens */
:root {
  --color-primary: #4b3fff; /* from capitalDesignTokens */
  --spacing-2: 16px;
}

.button {
  background-color: var(--color-primary);
  padding: var(--spacing-2);
}
```

---

## Token Structure

Complete token catalog: [references/color-tokens.md](references/color-tokens.md)

### Quick Overview

```typescript
capitalDesignTokens = {
  color: {
    blurple: { 50, 100, ..., 900 },
    neutral: { 0, 25, 50, ..., 900 },
    // + 15 more color palettes
  },
  spacing: {
    0: '0px',
    1: '8px',
    2: '16px',
    // ... up to 12
  },
  // Plus: layout, typography, semantic, component tokens
}
```

---

## Foundation Colors

See [references/color-tokens.md](references/color-tokens.md) for complete color catalog with all 17 palettes.

### Most Common Colors

**Blurple (Primary)**:

```typescript
capitalDesignTokens.color.blurple[700]; // '#4B3FFF' - Primary brand
```

**Neutral (Grays)**:

```typescript
capitalDesignTokens.color.neutral[0]; // '#FFFFFF' - White
capitalDesignTokens.color.neutral[900]; // '#1A1A1A' - Black
```

**Semantic Colors**:

```typescript
capitalDesignTokens.color.red[600]; // Error
capitalDesignTokens.color.yellow[600]; // Warning
capitalDesignTokens.color.green[600]; // Success
capitalDesignTokens.color.blue[600]; // Info
```

---

## Spacing Units

```typescript
capitalDesignTokens.spacing = {
  0: '0px',
  1: '8px',
  2: '16px', // Most common
  3: '24px',
  4: '32px',
  5: '40px',
  6: '48px'
  // ... up to 12
};
```

**Common usage**:

```css
padding: 16px; /* spacing[2] */
margin: 24px; /* spacing[3] */
gap: 8px; /* spacing[1] */
```

---

## Typography Tokens

Font sizes, weights, line heights:

```typescript
capitalDesignTokens.typography.fontSize.h1; // '34px'
capitalDesignTokens.typography.fontSize.body1; // '16px'
capitalDesignTokens.typography.fontWeight.bold; // 700
```

**CSS usage**:

```css
.heading {
  font-size: 34px; /* h1 */
  font-weight: 700; /* bold */
  line-height: 1.2;
}
```

---

## Usage Examples by Context

See [references/usage-examples.md](references/usage-examples.md) for complete examples in:

- CSS stylesheets
- SCSS/SASS
- Styled-components (non-MUI)
- CSS-in-JS
- CSS Modules

### Quick Example: CSS File

```css
/* styles.css */
.button-primary {
  background-color: #4b3fff; /* blurple-700 */
  color: #ffffff; /* neutral-0 */
  padding: 16px 24px; /* spacing-2 spacing-3 */
  border-radius: 4px;
}

.button-primary:hover {
  background-color: #3d2fcc; /* blurple-800 */
}
```

---

## Quick Reference: #4B3FFF Example

**Question**: "What is #4B3FFF in the design tokens?"

**Answer**:

```typescript
// Token name
capitalDesignTokens.color.blurple[700]

// Actual value
'#4B3FFF'

// Semantic meaning
Primary brand color (Blurple 700)

// MUI theme equivalent (for React)
theme.palette.primary.main
```

---

## Common Patterns

**Pattern 1: CSS file needing token value**

```css
.card {
  background: #ffffff; /* neutral-0 */
  border: 1px solid #e5e5e5; /* neutral-200 */
  padding: 16px; /* spacing-2 */
}
```

**Pattern 2: SCSS with token variables**

```scss
$primary-color: #4b3fff; // blurple-700
$spacing-2: 16px;

.button {
  background: $primary-color;
  padding: $spacing-2;
}
```

**Pattern 3: Documentation**

```markdown
Our primary brand color is #4B3FFF (Blurple 700)
Spacing scale: 8px, 16px, 24px, 32px...
```

---

## When to Use MUI Theme Instead

**Use MUI theme (`theme.palette.*`) when**:

- ✅ Building React components
- ✅ Using MUI components
- ✅ Need semantic color names
- ✅ Need dark mode support
- ✅ Need theme overrides

**Use raw tokens (`capitalDesignTokens`) when**:

- ✅ Writing CSS files
- ✅ Using SCSS/SASS
- ✅ Need actual hex codes
- ✅ Non-React context
- ✅ Documentation

---

## Summary

**When you need**:

- **React/MUI components** → Use `theme.palette.*` (see [mui-theme-guide](../code-mui-theme-guide/SKILL.md))
- **CSS files** → Use raw token values (this guide)
- **"What is #4B3FFF?"** → Answer with token name + value
- **Token catalog** → See [references/color-tokens.md](references/color-tokens.md)

**Access**:

```typescript
import { capitalDesignTokens } from '@opengov/capital-mui-theme';
```

**Location**:
`packages/capital-mui-theme/src/CapitalMuiTheme/Theme/capital_design_tokens.ts`

---

## Related Skills

- **[mui-theme-guide](../code-mui-theme-guide/SKILL.md)** - MUI theme for React components
- **[token-mapper](../code-mui-token-mapper/SKILL.md)** - Map Figma values to tokens
- **[figma-to-code](../code-mui-figma-to-code/SKILL.md)** - Generate components with tokens

---

## Reference Documentation

- **[Color Tokens](references/color-tokens.md)** - Complete color palette catalog
- **[Usage Examples](references/usage-examples.md)** - Context-specific examples
