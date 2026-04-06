---
name: code-mui-validate-capital
description: Validate components for Capital Design System compliance including token usage, architecture patterns, accessibility standards (WCAG 2.1 AA), TypeScript types, and testing. Use after component generation, before production deployment, or when users request validation/compliance checks.
license: PROPRIETARY
metadata:
  author: OpenGov Platform Shared Components Team
  version: '3.1.0'
---

# Validate Capital - Capital Design System Compliance Validation

Validate components for Capital Design System compliance, ensuring token usage, architecture patterns, and accessibility standards are met.

## When to Invoke

This skill is automatically triggered when:

- After component generation
- User asks to validate a component
- User requests compliance check
- Before deployment/production
- Reviewing existing components

## Overview

This skill performs comprehensive validation against Capital Design System standards, checking:

- **Design token usage** - No hardcoded values (colors, spacing, typography)
- **Component architecture** - Composable + Configurable API patterns
- **Theme provider** - Proper wrapping with capitalMuiTheme
- **TypeScript types** - Full type coverage, no `any` types
- **Accessibility** - WCAG 2.1 AA compliance
- **Testing** - Tests exist with proper coverage
- **File structure** - Naming conventions and organization
- **Dependencies** - Required packages and versions
- **Exports** - Named exports only (no default exports)
- **Documentation** - JSDoc comments and usage examples

## Validation Categories

### 1. Token Usage ✅

Verify all visual properties use theme tokens:

- **Colors**: Must use `theme.palette.*` (not hex codes)
- **Spacing**: Must use `theme.spacing()` (not pixel values)
- **Typography**: Must use MUI variants or `theme.typography.*`
- **Exception**: Border pixels OK (`border: 1`)

**Common violations**:

```tsx
// ❌ FAIL
<Box sx={{ bgcolor: '#4B3FFF', padding: '16px' }}>

// ✅ PASS
<Box sx={{
  bgcolor: theme => theme.palette.primary.main,
  padding: theme => theme.spacing(2)
}}>
```

See [references/validation-checklist.md](references/validation-checklist.md#1-token-usage-) for detailed criteria.

### 2. Component Architecture ✅

Verify standard file structure:

```
Component/
├── index.ts                      # Barrel exports
├── ComponentContext.tsx          # Context provider
├── ComponentComposable.tsx       # Composable API
├── ComponentConfigurable.tsx     # Configurable API
├── types.ts                      # TypeScript types
└── __tests__/
    └── Component.test.tsx
```

**Required patterns**:

- Context provider wraps composable components
- Configurable uses composable (no code duplication)
- ThemeProvider wraps all components

See [references/validation-checklist.md](references/validation-checklist.md#2-component-architecture-) for details.

### 3. Dependencies ✅

Check `package.json` for required packages:

```json
{
  "dependencies": {
    "@opengov/capital-mui-theme": "^37.x.x", // Required
    "@mui/material": "^6.x.x", // Required
    "@opengov/react-capital-assets": "^37.x.x" // Recommended
  },
  "peerDependencies": {
    "react": ">= 17",
    "react-dom": ">= 17",
    "@emotion/react": ">= 11.11.0",
    "@emotion/styled": ">= 11.11.0"
  }
}
```

See [references/validation-checklist.md](references/validation-checklist.md#3-dependencies-) for full requirements.

### 4. TypeScript Types ✅

Verify type coverage:

- All props have interface definitions
- `types.ts` exists with exported types
- No `any` types used
- ReactNode for children props
- Proper event handler types

```tsx
// ✅ PASS
export interface ComponentProps {
  children: React.ReactNode;
  variant?: 'default' | 'compact';
  onAction?: (id: string) => void;
}
```

See [references/validation-checklist.md](references/validation-checklist.md#4-typescript-types-) for examples.

### 5. Exports ✅

Verify export patterns in `index.ts`:

```tsx
// ✅ Named exports only
export { Component, ComponentTitle } from './ComponentComposable';
export { ComponentConfigurable } from './ComponentConfigurable';
export type { ComponentProps } from './types';

// ❌ No default exports
export default Component; // FAIL
```

See [references/validation-checklist.md](references/validation-checklist.md#5-exports-) for details.

### 6. Styling Rules ✅

Verify `sx` prop usage:

- **Allowed on**: `Box`, `Paper`, `Stack`, `Grid`
- **NOT allowed on**: `Button`, `Typography`, `TextField`, etc.

```tsx
// ❌ FAIL
<Button sx={{ padding: theme => theme.spacing(3) }}>

// ✅ PASS - Wrap in Box
<Box sx={{ padding: theme => theme.spacing(3) }}>
  <Button>Text</Button>
</Box>
```

See [references/validation-checklist.md](references/validation-checklist.md#6-styling-rules-) for alternatives.

### 7. Icon Usage ✅

Verify proper icon implementation:

```tsx
// ✅ PASS - Capital Assets with SvgIcon
import { IconName } from '@opengov/react-capital-assets/icons';
import { SvgIcon } from '@mui/material';

<SvgIcon inheritViewBox>
  {IconName}
</SvgIcon>

// ❌ FAIL - raw SVG
<svg>...</svg>
```

See [references/validation-checklist.md](references/validation-checklist.md#7-icon-usage-) for patterns.

### 8. Accessibility ✅

Verify WCAG 2.1 AA compliance:

**Keyboard Navigation**:

- All interactive elements keyboard accessible
- Logical tab order
- Visible focus indicators

**ARIA Attributes**:

```tsx
<button aria-expanded={isOpen} aria-controls="menu-id">
<input aria-describedby="helper-text" aria-required="true">
<div role="alert" aria-live="assertive">Error message</div>
```

**Color Contrast**:

- Body text: 4.5:1 minimum
- Headings: 3:1 minimum

**Semantic HTML**:

- Use `<button>`, `<nav>`, `<header>` (not divs)
- Proper heading hierarchy (h1 → h2 → h3)
- Form labels programmatically associated

See [references/validation-checklist.md](references/validation-checklist.md#8-accessibility-) for complete criteria.

### 9. Testing ✅

Verify test coverage:

```tsx
// ✅ Test file exists
__tests__ / Component.test.tsx;

// ✅ Theme provider wrapper
const renderWithTheme = (component) => {
  return render(<ThemeProvider theme={capitalMuiTheme}>{component}</ThemeProvider>);
};

// ✅ Basic rendering test
it('renders with required props', () => {
  renderWithTheme(<Component title="Test" />);
  expect(screen.getByText('Test')).toBeInTheDocument();
});

// ✅ Accessibility test (recommended)
it('has no accessibility violations', async () => {
  const { container } = renderWithTheme(<Component />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

See [references/validation-checklist.md](references/validation-checklist.md#9-testing-) for complete patterns.

### 10. Documentation ✅

Verify documentation:

- JSDoc comments on components
- Props documented with JSDoc
- Usage examples in comments or README
- Storybook stories (recommended)

````tsx
/**
 * Component displays a card with title, description, and actions.
 *
 * @example
 * ```tsx
 * <Component title="Hello" description="World" />
 * ```
 */
export function Component({
  /** The title displayed at the top */
  title,
  /** Optional description text */
  description
}: ComponentProps) {
  // ...
}
````

See [references/validation-checklist.md](references/validation-checklist.md#10-documentation-) for requirements.

---

## Generating Validation Reports

When validating a component, generate a comprehensive report using this structure:

```markdown
## Capital Design System Validation Report

### Component: {ComponentName}

### Status: ✅ PASS | ⚠️ WARNINGS | ❌ FAIL

---

### ✅ Token Usage (PASS)

- No hardcoded hex colors found
- All spacing uses theme.spacing()
- Typography uses MUI variants

### ❌ Styling Rules (FAIL)

Issues found:

1. Line 42: `sx` prop used on Button (not allowed)
   Fix: Use MUI size prop or wrap in Box

---

## Issues to Fix

### Critical (❌)

1. Remove `sx` prop from Button component

### Recommendations (⚠️)

1. Increase test coverage to 80%+
2. Add accessibility tests with jest-axe

## Validation Summary

- **Total Checks**: 10
- **Passed**: 7
- **Warnings**: 2
- **Failed**: 1

**Overall Status**: ⚠️ Fix critical issues before production
```

See [references/validation-report-template.md](references/validation-report-template.md) for complete template.

## Report Status Levels

- **✅ PASS**: All criteria met, no issues found
- **⚠️ WARNINGS**: Minor issues or recommendations, not blocking
- **❌ FAIL**: Critical issues that must be fixed before production

---

## Automated Validation

Use automated checks to speed up validation:

### Quick Commands

```bash
# Search for hardcoded hex colors
grep -r "#[0-9A-Fa-f]\{6\}" src/components/

# Check for string theme paths (incorrect usage)
grep -r "'primary\.main'" src/components/

# Verify no default exports
grep "export default" src/components/ # Should return nothing

# Find sx prop misuse
grep -r "<Button.*sx=" src/components/
```

### Run All Checks

```bash
# Token usage
grep -r "#[0-9A-Fa-f]\{6\}" src/ && echo "❌ Hardcoded colors found"

# Theme provider
grep -r "ThemeProvider" src/ || echo "⚠️ No ThemeProvider found"

# Exports
grep -r "export default" src/ && echo "❌ Default exports found"

# Test coverage
yarn test --coverage
```

See [references/automated-checks.md](references/automated-checks.md) for comprehensive automation guide including CI/CD integration.

---

## Validation Workflow

**Step 1: Read Component Files**

- Use Read tool to examine component structure
- Identify all TypeScript files in component package

**Step 2: Check Each Category**

- Run through all 10 validation categories
- Reference detailed checklist for criteria
- Note violations with line numbers

**Step 3: Generate Report**

- Use report template structure
- Categorize issues as PASS/WARNINGS/FAIL
- Provide specific fixes with code examples

**Step 4: Automated Checks**

- Run automated bash commands to verify
- Check test coverage with `yarn test --coverage`
- Validate build succeeds with `yarn build`

**Step 5: Provide Recommendations**

- List critical issues that block production
- Suggest improvements for warnings
- Reference related skills for fixes

---

## Common Issues and Fixes

### Issue: Hardcoded Colors

**Problem**:

```tsx
<Box sx={{ bgcolor: '#4B3FFF' }}>
```

**Fix**:

```tsx
<Box sx={{ bgcolor: theme => theme.palette.primary.main }}>
```

**Reference**: Use `code-mui-token-mapper` skill to find correct token

### Issue: sx Prop on Button

**Problem**:

```tsx
<Button sx={{ padding: theme => theme.spacing(3) }}>
```

**Fix Option 1** (Wrap in Box):

```tsx
<Box sx={{ padding: (theme) => theme.spacing(3) }}>
  <Button>Text</Button>
</Box>
```

**Fix Option 2** (Use MUI props):

```tsx
<Button size="large">Text</Button>
```

### Issue: Missing Architecture

**Problem**: Component lacks Composable/Configurable structure

**Fix**: Use `code-mui-component-patterns` skill to refactor

### Issue: No Tests

**Problem**: Missing `__tests__/Component.test.tsx`

**Fix**: Create test file with theme provider wrapper

---

## Related Skills

- **[token-mapper](../code-mui-token-mapper/SKILL.md)** - Fix token usage issues
- **[component-patterns](../code-mui-component-patterns/SKILL.md)** - Fix architecture issues
- **[figma-to-code](../code-mui-figma-to-code/SKILL.md)** - Regenerate component with corrections
- **[mui-theme-guide](../code-mui-theme-guide/SKILL.md)** - Learn proper theme usage

---

## Additional Resources

- [Complete Validation Checklist](references/validation-checklist.md) - All 10 categories in detail
- [Validation Report Template](references/validation-report-template.md) - Full report structure
- [Automated Checks](references/automated-checks.md) - CI/CD integration and tooling

---

## Additional Reference Documentation

- **[Accessibility Standards](references/accessibility.md)** - WCAG 2.1 AA compliance guide
- **[Complete Token Reference](../code-mui-token-mapper/references/complete-token-reference.md)** - Full token catalog
- **[Architecture Patterns](../code-mui-component-patterns/references/architecture-patterns.md)** - Composable + Configurable deep dive
