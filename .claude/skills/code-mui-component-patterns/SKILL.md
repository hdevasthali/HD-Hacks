---
name: code-mui-component-patterns
description: OpenGov standard component architecture using Composable + Configurable APIs. Use when building new components, refactoring existing ones, or when users ask about component structure, composable patterns, or configurable APIs.
license: PROPRIETARY
metadata:
  author: OpenGov Platform Shared Components Team
  version: '3.1.0'
---

# Component Patterns - Composable + Configurable Architecture

Guide implementation of OpenGov's standard component architecture pattern: Composable + Configurable APIs.

## When to Invoke

This skill is automatically triggered when:

- User needs guidance on component architecture
- Generating new components
- Refactoring existing components
- User asks about composable or configurable patterns
- Component structure questions

## Overview

OpenGov components follow a consistent architecture pattern that provides two usage modes:

1. **Composable API** - Fine-grained components for maximum flexibility
2. **Configurable API** - Simple prop-driven interface for common use cases

This pattern provides:

- Flexibility for complex use cases (Composable)
- Simplicity for standard use cases (Configurable)
- Consistent developer experience across all components
- Easy maintenance and extension
- Type-safe interfaces

---

## Core Pattern

### Architecture Layers

```
┌─────────────────────────────────────────┐
│   Configurable API (Simple)             │
│   - Prop-driven interface               │
│   - Common use cases                    │
│   - Wraps Composable API                │
└──────────────┬──────────────────────────┘
               │ uses
               ▼
┌─────────────────────────────────────────┐
│   Composable API (Flexible)             │
│   - Fine-grained components             │
│   - Maximum control                     │
│   - Uses Context for prop sharing       │
└──────────────┬──────────────────────────┘
               │ uses
               ▼
┌─────────────────────────────────────────┐
│   Context Provider (State)              │
│   - Shared state management             │
│   - Props distribution                  │
│   - Theme integration                   │
└─────────────────────────────────────────┘
```

### Three-Layer Architecture

**Layer 1: Context Provider**

- Manages shared state
- Distributes props to child components
- Integrates with Capital MUI Theme

**Layer 2: Composable API**

- Fine-grained sub-components
- Maximum flexibility and control
- Consumes Context

**Layer 3: Configurable API**

- Simple prop-driven interface
- Wraps Composable API
- 90% use cases

---

## Implementation Guide

For complete implementation guide with code examples, see [references/implementation-guide.md](references/implementation-guide.md).

### Quick Start

**1. Create Context Provider**

```tsx
// ComponentNameContext.tsx
export const ComponentNameContext = createContext<ComponentNameContextValue | null>(null);
```

**2. Build Composable Components**

```tsx
// ComponentNameComposable.tsx
export const ComponentNameComposable = ({ children }) => {
  // Fine-grained sub-components
  return <div>{children}</div>;
};

ComponentNameComposable.Header = Header;
ComponentNameComposable.Content = Content;
ComponentNameComposable.Actions = Actions;
```

**3. Wrap with Configurable API**

```tsx
// ComponentNameConfigurable.tsx
export const ComponentNameConfigurable = (props) => {
  return (
    <ComponentNameComposable>
      <ComponentNameComposable.Header {...props.header} />
      <ComponentNameComposable.Content>{props.children}</ComponentNameComposable.Content>
    </ComponentNameComposable>
  );
};
```

---

## When to Use Each Pattern

### Use Configurable API When:

- ✅ Standard use case (90% of scenarios)
- ✅ Simple prop-driven interface needed
- ✅ Default layout is acceptable
- ✅ No custom composition required

**Example**: Basic page header with title, actions, and breadcrumbs

### Use Composable API When:

- ✅ Custom layout needed (10% of scenarios)
- ✅ Non-standard content arrangement
- ✅ Complex interactions between parts
- ✅ Maximum flexibility required

**Example**: Page header with custom content between sections

### Decision Tree

```
Need standard layout?
├─ Yes → Use Configurable API
└─ No → Need custom composition?
    ├─ Yes → Use Composable API
    └─ No → Consider if component is needed
```

---

## Real-World Examples

See [references/examples.md](references/examples.md) for complete real-world examples including:

- PageHeader with both APIs
- Modal with dynamic content
- Toolbar with custom filters
- Drawer with tabs

### Quick Example: PageHeader

**Configurable (90% use cases)**:

```tsx
<PageHeaderConfigurable
  title="Dashboard"
  breadcrumbs={[...]}
  actions={[...]}
/>
```

**Composable (10% use cases)**:

```tsx
<PageHeaderComposable>
  <PageHeaderComposable.Header>
    <PageHeaderComposable.Title>Dashboard</PageHeaderComposable.Title>
    <CustomComponent /> {/* Custom insertion */}
  </PageHeaderComposable.Header>
</PageHeaderComposable>
```

---

## Best Practices

### 1. Default to Configurable

Start with Configurable API. Only use Composable when needed.

### 2. Named Exports Only

```tsx
// ✅ Correct
export const PageHeaderConfigurable = ...

// ❌ Wrong
export default PageHeaderConfigurable
```

### 3. Consistent Naming

- Context: `ComponentNameContext`
- Composable: `ComponentNameComposable`
- Configurable: `ComponentNameConfigurable`
- Types: `ComponentNameProps`

### 4. Type Everything

```tsx
interface ComponentNameConfigurableProps {
  /** Title text displayed in header */
  title: string;
  /** Optional description below title */
  description?: string;
}
```

### 5. Wrap in Theme Provider

```tsx
<ThemeProvider theme={capitalMuiTheme}>
  <ComponentNameConfigurable />
</ThemeProvider>
```

---

## Testing Both APIs

See [references/testing.md](references/testing.md) for complete testing guide.

### Quick Testing Pattern

```tsx
describe('ComponentName', () => {
  describe('Configurable API', () => {
    it('renders with required props', () => {
      render(<ComponentNameConfigurable title="Test" />);
      expect(screen.getByText('Test')).toBeInTheDocument();
    });
  });

  describe('Composable API', () => {
    it('renders custom composition', () => {
      render(
        <ComponentNameComposable>
          <ComponentNameComposable.Header>Custom</ComponentNameComposable.Header>
        </ComponentNameComposable>
      );
    });
  });
});
```

---

## Common Patterns

### Pattern 1: Context + Composable + Configurable

**95% of OpenGov components**

Use when building complex, reusable components.

### Pattern 2: Simple Wrapper (No Context)

**5% of OpenGov components**

Use for simple wrappers around MUI components.

```tsx
export const SimpleButton = ({ label, ...props }) => {
  return <Button {...props}>{label}</Button>;
};
```

### Pattern 3: Pure Configurable (No Composable)

**Rare**

Use only when flexibility is never needed.

---

## File Structure

Standard component directory:

```
ComponentName/
├── ComponentNameContext.tsx        # Context provider
├── ComponentNameComposable.tsx     # Composable API
├── ComponentNameConfigurable.tsx   # Configurable API
├── types.ts                        # TypeScript interfaces
├── index.ts                        # Barrel exports
└── __tests__/
    └── ComponentName.test.tsx      # Tests
```

---

## Reference Documentation

- **[Implementation Guide](references/implementation-guide.md)** - Complete step-by-step implementation
- **[Architecture Patterns](references/architecture-patterns.md)** - Deep dive into Composable + Configurable pattern
- **[Examples](references/examples.md)** - Real-world component examples
- **[Testing Guide](references/testing.md)** - Testing patterns for both APIs
- **[Migration Guide](references/migration.md)** - Refactoring existing components

---

## Related Skills

- **[figma-to-code](../code-mui-figma-to-code/SKILL.md)** - Generate components from Figma
- **[validate-capital](../code-mui-validate-capital/SKILL.md)** - Validate component architecture
- **[mui-theme-guide](../code-mui-theme-guide/SKILL.md)** - Theme integration
