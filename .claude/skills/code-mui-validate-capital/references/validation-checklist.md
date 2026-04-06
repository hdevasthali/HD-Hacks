## Complete Validation Checklist

### 1. Token Usage ✅

**Check for:**

```bash
# Search for hardcoded values
❌ Hex colors: /#[0-9A-Fa-f]{6}/
❌ RGB colors: /rgb\(/
❌ Pixel spacing in sx: /padding.*'[0-9]+px'/
❌ Pixel margins in sx: /margin.*'[0-9]+px'/
❌ String theme paths: /'primary\.main'/ or /'palette\.primary'/
```

**✅ PASS Criteria:**

- All colors use `theme.palette.*` or `capitalDesignTokens.color.*`
- All spacing uses `theme.spacing()`
- All typography uses MUI variants
- MUI component props use string enums correctly (`color="primary"`)
- Custom styling uses theme tokens (`theme.palette.primary.main`)
- Border pixels OK: `border: 1` is acceptable

**❌ FAIL Examples:**

```tsx
// Hardcoded color
<Box sx={{ bgcolor: '#4B3FFF' }}>

// Hardcoded spacing
<Box sx={{ padding: '16px' }}>

// String path (not real theme reference)
<Box sx={{ bgcolor: 'primary.main' }}>

// Wrong usage on Button
<Button sx={{ padding: theme => theme.spacing(3) }}> // sx not allowed on Button
```

**✅ PASS Examples:**

```tsx
// Correct token usage
<Box sx={{ bgcolor: theme => theme.palette.primary.main }}>
<Box sx={{ padding: theme => theme.spacing(2) }}>

// Correct MUI props
<Button color="primary" size="medium">

// Theme-aware styling
<Paper sx={{
  bgcolor: theme => theme.palette.background.paper,
  color: theme => theme.palette.text.primary,
}}>
```

### 2. Component Architecture ✅

**Check for:**

- ✅ Context provider exists (`{Component}Context.tsx`)
- ✅ Composable API implemented (`{Component}Composable.tsx`)
- ✅ Configurable API implemented (`{Component}Configurable.tsx`)
- ✅ Context is used by composable components
- ✅ Configurable wraps composable (no code duplication)
- ✅ Theme provider wrapper present

**File Structure:**

```
Component/
├── index.ts                      ✅ Barrel exports
├── ComponentContext.tsx          ✅ Context provider
├── ComponentComposable.tsx       ✅ Composable API
├── ComponentConfigurable.tsx     ✅ Configurable API
├── types.ts                      ✅ TypeScript types
└── __tests__/                    ✅ Tests directory
    └── Component.test.tsx
```

**Validate Context:**

```tsx
// Must have
const ComponentContext = createContext<...>(...);
export const useComponentContext = () => { ... };
export const ComponentProvider = ComponentContext.Provider;
```

**Validate Composable:**

```tsx
// Must wrap in ThemeProvider
<ThemeProvider theme={capitalMuiTheme}>
  <ComponentProvider value={...}>
    {children}
  </ComponentProvider>
</ThemeProvider>
```

**Validate Configurable:**

```tsx
// Must use Composable components (no duplication)
export function ComponentConfigurable(props) {
  return (
    <Component {...extractedProps}>
      <ComponentTitle>{props.title}</ComponentTitle>
      // Uses composable pieces
    </Component>
  );
}
```

### 3. Dependencies ✅

**Check package.json:**

```json
{
  "dependencies": {
    "@opengov/capital-mui-theme": "^37.x.x",  ✅ Required
    "@mui/material": "^6.x.x",                ✅ Required
    // If using icons:
    "@opengov/react-capital-assets": "^37.x.x" ✅ Recommended
  },
  "peerDependencies": {
    "react": ">= 17",                         ✅ Required
    "react-dom": ">= 17",                     ✅ Required
    "@emotion/react": ">= 11.11.0",           ✅ Required
    "@emotion/styled": ">= 11.11.0"           ✅ Required
  }
}
```

### 4. TypeScript Types ✅

**Check for:**

- ✅ All props have interface definitions
- ✅ All components have proper type annotations
- ✅ `types.ts` file exists with exported types
- ✅ No `any` types used
- ✅ ReactNode for children props
- ✅ Proper event handler types

**✅ PASS Example:**

```tsx
export interface ComponentProps {
  children: React.ReactNode;
  variant?: 'default' | 'compact';
  onAction?: (id: string) => void;
}

export function Component({ children, variant = 'default', onAction }: ComponentProps): React.ReactElement {
  // ...
}
```

**❌ FAIL Example:**

```tsx
export function Component(props: any) {
  // any type
  // ...
}
```

### 5. Exports ✅

**Check index.ts:**

```tsx
// ✅ Named exports only (no default exports)
export { Component, ComponentTitle } from './ComponentComposable';
export { ComponentConfigurable } from './ComponentConfigurable';
export { useComponentContext } from './ComponentContext';
export type { ComponentProps } from './types';

// ❌ No default exports
export default Component; // FAIL
```

### 6. Styling Rules ✅

**`sx` prop usage:**

- ✅ OK on: `Box`, `Paper`, `Stack`, `Grid`
- ❌ NOT allowed on: `Button`, `Typography`, `TextField`, etc.

**Verify:**

```tsx
// ✅ PASS
<Box sx={{ padding: theme => theme.spacing(2) }}>
<Paper sx={{ bgcolor: theme => theme.palette.background.paper }}>
<Stack sx={{ gap: theme => theme.spacing(1) }}>

// ❌ FAIL
<Button sx={{ padding: theme => theme.spacing(3) }}>
<Typography sx={{ color: theme => theme.palette.primary.main }}>
```

**Alternative for non-Box components:**

```tsx
// Wrap in Box
<Box sx={{ padding: theme => theme.spacing(3) }}>
  <Button>Text</Button>
</Box>

// Or use MUI props
<Button size="large">Text</Button>
```

### 7. Icon Usage ✅

**Check for:**

```tsx
// ✅ PASS - Capital Assets with SvgIcon
import { IconName } from '@opengov/react-capital-assets/icons';
import { SvgIcon } from '@mui/material';

<SvgIcon inheritViewBox>
  {IconName}
</SvgIcon>

// ✅ PASS - MUI icons
import { IconName } from '@mui/icons-material';
<IconName />

// ❌ FAIL - raw SVG without SvgIcon wrapper
<svg>...</svg>
```

### 8. Accessibility ✅

**Keyboard Navigation:**

- ✅ All interactive elements are keyboard accessible
- ✅ Tab order is logical
- ✅ Focus indicators visible
- ✅ Enter/Space activate buttons

**ARIA Attributes:**

```tsx
// ✅ Required ARIA patterns
<div role="button" tabIndex={0} aria-label="Close">

<input aria-describedby="helper-text" aria-required="true">

<div role="alert" aria-live="assertive">Error message</div>

<button aria-expanded={isOpen} aria-controls="menu-id">
```

**Color Contrast:**

- ✅ Body text: 4.5:1 ratio minimum
- ✅ Headings: 3:1 ratio minimum
- ✅ Interactive elements: clear focus indicators

**Semantic HTML:**

- ✅ Use semantic elements (`<button>`, `<nav>`, `<header>`)
- ✅ Proper heading hierarchy (h1 → h2 → h3)
- ✅ Form labels programmatically associated

### 9. Testing ✅

**Check for:**

```tsx
// ✅ Test file exists
__tests__ / Component.test.tsx;

// ✅ Theme provider wrapper
const renderWithTheme = (component) => {
  return render(<ThemeProvider theme={capitalMuiTheme}>{component}</ThemeProvider>);
};

// ✅ Basic rendering tests
it('renders with required props', () => {
  renderWithTheme(<Component title="Test" />);
  expect(screen.getByText('Test')).toBeInTheDocument();
});

// ✅ Interaction tests
it('handles click events', () => {
  const handleClick = jest.fn();
  renderWithTheme(<Component onClick={handleClick} />);
  screen.getByRole('button').click();
  expect(handleClick).toHaveBeenCalled();
});

// ✅ Accessibility tests (recommended)
it('has no accessibility violations', async () => {
  const { container } = renderWithTheme(<Component />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

### 10. Documentation ✅

**Check for:**

- ✅ Component has JSDoc comments
- ✅ Props are documented
- ✅ Usage examples in comments or README
- ✅ Storybook stories (recommended)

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
