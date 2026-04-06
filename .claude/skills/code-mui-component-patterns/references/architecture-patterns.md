# Component Patterns Guide

Deep dive into OpenGov's Composable + Configurable architecture pattern.

## Pattern Overview

Every OpenGov component provides two APIs:

1. **Composable API** - Fine-grained control, maximum flexibility
2. **Configurable API** - Simple props, common use cases

Both APIs share the same underlying implementation via React Context.

## When to Use Each

### Use Configurable API (80% of cases)

✅ Standard layouts
✅ Quick implementation
✅ Consistent experience
✅ Prop-driven configuration

**Example:**

```tsx
<PageHeaderConfigurable
  title="Dashboard"
  description="Overview of your data"
  actions={[{ label: 'Create', onClick: handleCreate }]}
/>
```

### Use Composable API (20% of cases)

✅ Complex custom layouts
✅ Conditional rendering
✅ Injecting custom components
✅ Fine-grained control

**Example:**

```tsx
<PageHeader>
  <PageHeaderTitle>Dashboard</PageHeaderTitle>
  {showMetrics && <CustomMetrics data={metrics} />}
  <PageHeaderDescription>Overview</PageHeaderDescription>
  <PageHeaderActions>
    <CustomActionButton />
  </PageHeaderActions>
</PageHeader>
```

## Complete Implementation

### File Structure

```
Component/
├── index.ts                       # Barrel exports
├── ComponentContext.tsx           # Context provider
├── ComponentComposable.tsx        # Composable API
├── ComponentConfigurable.tsx      # Configurable API
├── types.ts                       # TypeScript types
└── __tests__/
    ├── ComponentComposable.test.tsx
    └── ComponentConfigurable.test.tsx
```

### 1. Context Provider

**Purpose**: Share state across composable components

```tsx
// ComponentContext.tsx
import { createContext, useContext, ReactNode } from 'react';

export interface ComponentContextValue {
  variant?: 'default' | 'compact' | 'detailed';
  size?: 'small' | 'medium' | 'large';
  onAction?: (actionId: string) => void;
}

const ComponentContext = createContext<ComponentContextValue | undefined>(undefined);

export const useComponentContext = () => {
  const context = useContext(ComponentContext);
  if (context === undefined) {
    throw new Error('useComponentContext must be used within Component');
  }
  return context;
};

export const ComponentProvider = ComponentContext.Provider;
```

### 2. Composable API

**Purpose**: Fine-grained components with context awareness

```tsx
// ComponentComposable.tsx
import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { ThemeProvider } from '@mui/material';
import { capitalMuiTheme } from '@opengov/capital-mui-theme';
import { ComponentProvider, useComponentContext } from './ComponentContext';

// Main container
export function Component({
  children,
  variant = 'default',
  size = 'medium',
  onAction
}: {
  children: ReactNode;
  variant?: 'default' | 'compact' | 'detailed';
  size?: 'small' | 'medium' | 'large';
  onAction?: (actionId: string) => void;
}) {
  const sizeMap = {
    small: 2,
    medium: 3,
    large: 4
  };

  return (
    <ThemeProvider theme={capitalMuiTheme}>
      <ComponentProvider value={{ variant, size, onAction }}>
        <Box
          sx={{
            padding: (theme) => theme.spacing(sizeMap[size]),
            bgcolor: (theme) => theme.palette.background.paper,
            borderRadius: (theme) => theme.shape.borderRadius,
            border: 1,
            borderColor: (theme) => theme.palette.divider
          }}
        >
          {children}
        </Box>
      </ComponentProvider>
    </ThemeProvider>
  );
}

// Sub-components that adapt to context
export function ComponentTitle({ children }: { children: ReactNode }) {
  const { variant, size } = useComponentContext();

  const variantMap = {
    default: size === 'large' ? 'h3' : 'h4',
    compact: 'h6',
    detailed: size === 'small' ? 'h5' : 'h4'
  };

  return (
    <Typography
      variant={variantMap[variant || 'default']}
      sx={{ marginBottom: (theme) => theme.spacing(variant === 'compact' ? 1 : 2) }}
    >
      {children}
    </Typography>
  );
}

export function ComponentDescription({ children }: { children: ReactNode }) {
  const { variant } = useComponentContext();

  if (variant === 'compact') {
    return null; // Hidden in compact mode
  }

  return (
    <Typography variant="body2" color="text.secondary" sx={{ marginBottom: (theme) => theme.spacing(2) }}>
      {children}
    </Typography>
  );
}

export function ComponentContent({ children }: { children: ReactNode }) {
  return <Box sx={{ marginTop: (theme) => theme.spacing(2) }}>{children}</Box>;
}

export function ComponentActions({ children }: { children: ReactNode }) {
  const { size } = useComponentContext();

  return (
    <Stack direction="row" spacing={size === 'small' ? 1 : 2} sx={{ marginTop: (theme) => theme.spacing(2) }}>
      {children}
    </Stack>
  );
}
```

### 3. Configurable API

**Purpose**: Simple prop-driven interface built on composables

```tsx
// ComponentConfigurable.tsx
import {
  Component,
  ComponentTitle,
  ComponentDescription,
  ComponentContent,
  ComponentActions
} from './ComponentComposable';
import { Button } from '@mui/material';
import { ReactNode } from 'react';

export interface ActionConfig {
  id?: string;
  label: string;
  onClick: () => void;
  variant?: 'contained' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'error';
  disabled?: boolean;
}

export interface ComponentConfigurableProps {
  title: string;
  description?: string;
  content: ReactNode;
  actions?: ActionConfig[];
  variant?: 'default' | 'compact' | 'detailed';
  size?: 'small' | 'medium' | 'large';
  onAction?: (actionId: string) => void;
}

export function ComponentConfigurable({
  title,
  description,
  content,
  actions,
  variant = 'default',
  size = 'medium',
  onAction
}: ComponentConfigurableProps) {
  const handleActionClick = (action: ActionConfig) => {
    action.onClick();
    if (action.id && onAction) {
      onAction(action.id);
    }
  };

  return (
    <Component variant={variant} size={size} onAction={onAction}>
      <ComponentTitle>{title}</ComponentTitle>

      {description && <ComponentDescription>{description}</ComponentDescription>}

      <ComponentContent>{content}</ComponentContent>

      {actions && actions.length > 0 && (
        <ComponentActions>
          {actions.map((action, index) => (
            <Button
              key={action.id || index}
              variant={action.variant || 'contained'}
              color={action.color || 'primary'}
              onClick={() => handleActionClick(action)}
              disabled={action.disabled}
            >
              {action.label}
            </Button>
          ))}
        </ComponentActions>
      )}
    </Component>
  );
}
```

### 4. Types

```tsx
// types.ts
import { ReactNode } from 'react';

export type Variant = 'default' | 'compact' | 'detailed';
export type Size = 'small' | 'medium' | 'large';

export interface ComponentContextValue {
  variant?: Variant;
  size?: Size;
  onAction?: (actionId: string) => void;
}

export interface ComponentProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  onAction?: (actionId: string) => void;
}

export interface ActionConfig {
  id?: string;
  label: string;
  onClick: () => void;
  variant?: 'contained' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'error';
  disabled?: boolean;
}

export interface ComponentConfigurableProps {
  title: string;
  description?: string;
  content: ReactNode;
  actions?: ActionConfig[];
  variant?: Variant;
  size?: Size;
  onAction?: (actionId: string) => void;
}
```

### 5. Barrel Exports

```tsx
// index.ts
export { ComponentProvider, useComponentContext } from './ComponentContext';
export {
  Component,
  ComponentTitle,
  ComponentDescription,
  ComponentContent,
  ComponentActions
} from './ComponentComposable';
export { ComponentConfigurable } from './ComponentConfigurable';
export type {
  Variant,
  Size,
  ComponentContextValue,
  ComponentProps,
  ActionConfig,
  ComponentConfigurableProps
} from './types';
```

## Testing Patterns

### Test Composable API

```tsx
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material';
import { capitalMuiTheme } from '@opengov/capital-mui-theme';
import { Component, ComponentTitle } from '../index';

const renderWithTheme = (component: React.ReactElement) => {
  return render(<ThemeProvider theme={capitalMuiTheme}>{component}</ThemeProvider>);
};

describe('Composable API', () => {
  it('renders title', () => {
    renderWithTheme(
      <Component>
        <ComponentTitle>Test Title</ComponentTitle>
      </Component>
    );

    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });

  it('hides description in compact mode', () => {
    renderWithTheme(
      <Component variant="compact">
        <ComponentTitle>Title</ComponentTitle>
        <ComponentDescription>Description</ComponentDescription>
      </Component>
    );

    expect(screen.queryByText('Description')).not.toBeInTheDocument();
  });
});
```

### Test Configurable API

```tsx
describe('Configurable API', () => {
  it('renders all props', () => {
    const handleClick = jest.fn();

    renderWithTheme(
      <ComponentConfigurable
        title="Test"
        description="Description"
        content={<div>Content</div>}
        actions={[{ label: 'Action', onClick: handleClick }]}
      />
    );

    expect(screen.getByText('Test')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('calls onAction callback', () => {
    const handleAction = jest.fn();
    const handleClick = jest.fn();

    renderWithTheme(
      <ComponentConfigurable
        title="Test"
        content={<div>Content</div>}
        actions={[{ id: 'save', label: 'Save', onClick: handleClick }]}
        onAction={handleAction}
      />
    );

    screen.getByText('Save').click();

    expect(handleClick).toHaveBeenCalled();
    expect(handleAction).toHaveBeenCalledWith('save');
  });
});
```

## Real-World Example

See `@opengov/components-page-header` for a complete, production implementation:

```bash
npm view @opengov/components-page-header
```

## Resources

- [Token Catalog](../code-mui-token-mapper/references/token-catalog.md)
- [Accessibility Standards](../code-mui-validate-capital/references/accessibility.md)
