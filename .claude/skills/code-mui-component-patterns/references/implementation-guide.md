## Implementation Guide

### 1. Context Provider

Create a context to share props across component pieces:

```tsx
// ComponentContext.tsx
import { createContext, useContext, ReactNode } from 'react';

// Define what gets shared across composable pieces
interface ComponentContextValue {
  variant?: 'default' | 'compact' | 'detailed';
  size?: 'small' | 'medium' | 'large';
  // Add other shared state
}

const ComponentContext = createContext<ComponentContextValue | undefined>(undefined);

// Custom hook for consuming context
export const useComponentContext = () => {
  const context = useContext(ComponentContext);
  if (context === undefined) {
    throw new Error('useComponentContext must be used within a Component provider');
  }
  return context;
};

// Export provider for use in composable container
export const ComponentProvider = ComponentContext.Provider;
```

### 2. Composable API

Create fine-grained components that give developers full control:

```tsx
// ComponentComposable.tsx
import { Box, Typography, Stack } from '@mui/material';
import { ReactNode } from 'react';
import { ThemeProvider } from '@mui/material';
import { capitalMuiTheme } from '@opengov/capital-mui-theme';
import { useComponentContext, ComponentProvider } from './ComponentContext';

// Main container - sets up context
export function Component({
  children,
  variant = 'default',
  size = 'medium'
}: {
  children: ReactNode;
  variant?: 'default' | 'compact' | 'detailed';
  size?: 'small' | 'medium' | 'large';
}) {
  return (
    <ThemeProvider theme={capitalMuiTheme}>
      <ComponentProvider value={{ variant, size }}>
        <Box
          sx={{
            padding: (theme) => theme.spacing(size === 'small' ? 2 : size === 'large' ? 4 : 3),
            bgcolor: (theme) => theme.palette.background.paper,
            borderRadius: (theme) => theme.shape.borderRadius
          }}
        >
          {children}
        </Box>
      </ComponentProvider>
    </ThemeProvider>
  );
}

// Sub-components that adapt based on context
export function ComponentTitle({ children }: { children: ReactNode }) {
  const { variant, size } = useComponentContext();

  // Adapt typography based on context
  const typographyVariant = variant === 'compact' ? 'h6' : size === 'large' ? 'h3' : 'h4';

  return (
    <Typography
      variant={typographyVariant}
      sx={{ marginBottom: (theme) => theme.spacing(variant === 'compact' ? 1 : 2) }}
    >
      {children}
    </Typography>
  );
}

export function ComponentDescription({ children }: { children: ReactNode }) {
  const { variant } = useComponentContext();

  // Hide description in compact mode
  if (variant === 'compact') {
    return null;
  }

  return (
    <Typography variant="body2" color="text.secondary">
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

**Usage of Composable API:**

```tsx
import {
  Component,
  ComponentTitle,
  ComponentDescription,
  ComponentContent,
  ComponentActions
} from './ComponentComposable';
import { Button } from '@mui/material';

function MyPage() {
  return (
    <Component variant="default" size="medium">
      <ComponentTitle>Welcome</ComponentTitle>
      <ComponentDescription>This is a flexible composable component</ComponentDescription>
      <ComponentContent>
        <p>Custom content with full control</p>
      </ComponentContent>
      <ComponentActions>
        <Button variant="contained">Primary</Button>
        <Button variant="outlined">Secondary</Button>
      </ComponentActions>
    </Component>
  );
}
```

### 3. Configurable API

Create a simple prop-driven interface for common use cases:

```tsx
// ComponentConfigurable.tsx
import { ReactNode } from 'react';
import {
  Component,
  ComponentTitle,
  ComponentDescription,
  ComponentContent,
  ComponentActions
} from './ComponentComposable';
import { Button } from '@mui/material';

export interface ActionConfig {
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
}

export function ComponentConfigurable({
  title,
  description,
  content,
  actions,
  variant = 'default',
  size = 'medium'
}: ComponentConfigurableProps) {
  return (
    <Component variant={variant} size={size}>
      <ComponentTitle>{title}</ComponentTitle>

      {description && <ComponentDescription>{description}</ComponentDescription>}

      <ComponentContent>{content}</ComponentContent>

      {actions && actions.length > 0 && (
        <ComponentActions>
          {actions.map((action, index) => (
            <Button
              key={index}
              variant={action.variant || 'contained'}
              color={action.color || 'primary'}
              onClick={action.onClick}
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

**Usage of Configurable API:**

```tsx
import { ComponentConfigurable } from './ComponentConfigurable';

function MyPage() {
  return (
    <ComponentConfigurable
      title="Welcome"
      description="Simple prop-driven interface"
      content={<p>Easy to use for common cases</p>}
      actions={[
        { label: 'Save', onClick: handleSave, variant: 'contained' },
        { label: 'Cancel', onClick: handleCancel, variant: 'outlined' }
      ]}
      variant="default"
      size="medium"
    />
  );
}
```

### 4. Type Definitions

```tsx
// types.ts
import { ReactNode } from 'react';

export type Variant = 'default' | 'compact' | 'detailed';
export type Size = 'small' | 'medium' | 'large';

export interface ComponentProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
}

export interface ComponentTitleProps {
  children: ReactNode;
}

export interface ComponentDescriptionProps {
  children: ReactNode;
}

export interface ComponentContentProps {
  children: ReactNode;
}

export interface ComponentActionsProps {
  children: ReactNode;
}

export interface ActionConfig {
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
}
```

### 5. Barrel Exports

```tsx
// index.ts
// Context
export { ComponentProvider, useComponentContext } from './ComponentContext';

// Composable API
export {
  Component,
  ComponentTitle,
  ComponentDescription,
  ComponentContent,
  ComponentActions
} from './ComponentComposable';

// Configurable API
export { ComponentConfigurable } from './ComponentConfigurable';

// Types
export type {
  Variant,
  Size,
  ComponentProps,
  ComponentTitleProps,
  ComponentDescriptionProps,
  ComponentContentProps,
  ComponentActionsProps,
  ActionConfig,
  ComponentConfigurableProps
} from './types';
```
