---
name: code-mui-storybook-local
description: Generate Storybook stories for component documentation. Use when users ask to create stories, document components in Storybook, or after generating new components. Creates CSF 3.0 stories with interactive controls, actions logging, and theme provider wrapping.
license: PROPRIETARY
metadata:
  author: OpenGov Platform Shared Components Team
  version: '3.1.0'
---

# Storybook Local - Generate Storybook Stories

Generate Storybook stories for component documentation in your local Storybook instance.

## When to Invoke

This skill is automatically triggered when:

- User asks to create Storybook stories
- User wants to document a component
- After component generation (as a next step)
- User asks about component documentation
- User mentions "storybook" or "stories"

## Overview

This skill generates comprehensive Storybook stories following CSF 3.0 format, including:

- **Main Stories** - Default and variant stories with interactive controls
- **Composable Stories** - Examples showing fine-grained component usage
- **MDX Documentation** - Optional detailed documentation with usage guidelines

---

## What Gets Generated

### Story Files

**1. Main Stories** (`ComponentName.stories.tsx`)

- Default story showing basic usage
- Variant stories for each component variant
- Stories with actions logging
- Interactive playground with controls

**2. Composable Stories** (`ComponentNameComposable.stories.tsx`)

- Basic composable usage patterns
- Advanced composable examples
- Conditional rendering patterns

**3. MDX Documentation** (`ComponentName.mdx`) - Optional

- Component overview and description
- Usage guidelines and best practices
- API reference with prop tables
- Code examples

---

## Story Features

Generated stories include:

- **Interactive Controls** - Adjust props in Storybook UI
- **Actions Logging** - Log callback events for debugging
- **Theme Provider** - Properly wrapped with Capital MUI Theme
- **Variants** - All component variants documented
- **Auto-generated Docs** - Props tables from TypeScript

---

## Generation Process

### Step 1: Analyze Component

Read component files to understand:

- Props interface and types
- Available variants
- Callback functions
- Composable sub-components
- Default values

### Step 2: Determine Story Location

Check existing Storybook structure:

```
applications/storybook-mui/src/stories/
├── ogPackages/           # OpenGov component packages
│   ├── PageHeader/
│   ├── Modal/
│   └── [ComponentName]/  # New stories go here
└── components/           # Local components
```

### Step 3: Generate Stories

Create CSF 3.0 format stories:

```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { ThemeProvider } from '@mui/material';
import { capitalMuiTheme } from '@opengov/capital-mui-theme';
import { ComponentNameConfigurable } from '@opengov/components-component-name';

const meta: Meta<typeof ComponentNameConfigurable> = {
  title: 'Components/ComponentName',
  component: ComponentNameConfigurable,
  decorators: [
    (Story) => (
      <ThemeProvider theme={capitalMuiTheme}>
        <Story />
      </ThemeProvider>
    )
  ],
  parameters: {
    layout: 'centered'
  },
  tags: ['autodocs']
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Example Title',
    description: 'Example description'
  }
};

export const WithActions: Story = {
  args: {
    title: 'With Actions',
    actions: [
      { label: 'Primary', onClick: () => console.log('Primary clicked') },
      { label: 'Secondary', onClick: () => console.log('Secondary clicked'), variant: 'outlined' }
    ]
  }
};
```

### Step 4: Add to Storybook Config

If needed, update `applications/storybook-mui/package.json` to include the component package as a dependency.

---

## Output Format

````markdown
## Stories Generated: {ComponentName}

### Files Created

```
applications/storybook-mui/src/stories/ogPackages/{ComponentName}/
├── {ComponentName}.stories.tsx
├── {ComponentName}Composable.stories.tsx
└── {ComponentName}.mdx (optional)
```

### View Stories

```bash
cd applications/storybook-mui
yarn start
```

Navigate to: **Components/{ComponentName}**

### Stories Include

- **Default** - Basic usage with required props
- **WithActions** - Action buttons and callbacks
- **Variants** - All visual variants
- **Composable** - Fine-grained API examples
- **Interactive** - Playground with controls

### Next Steps

1. Review generated stories
2. Add custom stories for edge cases
3. Update MDX with additional documentation
4. Run `yarn build` to verify Storybook builds
````

---

## Story Patterns

### Pattern 1: Configurable API Stories

```tsx
export const Default: Story = {
  args: {
    title: 'Dashboard',
    description: 'Welcome to your dashboard'
  }
};

export const Compact: Story = {
  args: {
    ...Default.args,
    variant: 'compact'
  }
};

export const WithAllFeatures: Story = {
  args: {
    title: 'Full Featured',
    description: 'Shows all available features',
    breadcrumbs: [...],
    actions: [...],
    stats: [...]
  }
};
```

### Pattern 2: Composable API Stories

```tsx
export const ComposableBasic: Story = {
  render: () => (
    <ComponentNameComposable>
      <ComponentNameComposable.Header>
        <ComponentNameComposable.Title>Custom Title</ComponentNameComposable.Title>
      </ComponentNameComposable.Header>
      <ComponentNameComposable.Content>Custom content here</ComponentNameComposable.Content>
    </ComponentNameComposable>
  )
};

export const ComposableWithCustomContent: Story = {
  render: () => (
    <ComponentNameComposable>
      <ComponentNameComposable.Header>
        <ComponentNameComposable.Title>Dashboard</ComponentNameComposable.Title>
        <CustomBadge label="Beta" />
      </ComponentNameComposable.Header>
    </ComponentNameComposable>
  )
};
```

### Pattern 3: Interactive Stories

```tsx
export const Interactive: Story = {
  args: {
    title: 'Interactive Example'
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'compact', 'detailed']
    },
    size: {
      control: 'radio',
      options: ['small', 'medium', 'large']
    }
  }
};
```

---

## Customization

Stories are generated following existing patterns in the codebase:

- **Story location** - Matches existing directory structure
- **File naming** - Follows established conventions
- **Decorators** - Uses project decorators
- **CSF version** - Uses CSF 3.0 format

---

## Validation

Before returning stories:

- [ ] Theme provider wraps all stories
- [ ] Props match component interface
- [ ] All variants have stories
- [ ] Composable patterns documented
- [ ] Actions use proper logging
- [ ] Story titles follow hierarchy

---

## Related Skills

- **[figma-to-code](../code-mui-figma-to-code/SKILL.md)** - Generate components first
- **[component-patterns](../code-mui-component-patterns/SKILL.md)** - Understand component architecture
- **[validate-capital](../code-mui-validate-capital/SKILL.md)** - Validate component compliance
