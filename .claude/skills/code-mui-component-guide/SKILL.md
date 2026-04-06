---
name: code-mui-component-guide
description: Decide when to use MUI components versus OpenGov packages. Use when choosing between MUI built-ins (Button, TextField) and OpenGov custom packages (PageHeader, Modal). Provides decision trees, component comparison tables, and integration examples.
license: PROPRIETARY
metadata:
  author: OpenGov Platform Shared Components Team
  version: '3.1.0'
---

# MUI Component Guide - When to Use MUI vs OpenGov Packages

Guide for deciding when to use MUI's built-in components versus OpenGov component packages, and how to combine them effectively.

## When to Invoke

This skill is automatically triggered when:

- The `code-mui-figma-to-code` skill needs to decide between MUI and OpenGov components
- User asks "should I use MUI or an OpenGov package?"
- User asks "when should I use custom components vs MUI?"
- Analyzing Figma designs with basic UI elements

## Overview

MUI provides 60+ built-in components. OpenGov provides 14 specialized packages. This guide helps you choose the right tool for each job, avoiding:

- ❌ Reinventing MUI components (Button, TextField, etc.)
- ❌ Missing OpenGov packages that already exist
- ❌ Building custom when a solution exists

**Golden Rule**: Use MUI for primitives, OpenGov for patterns.

---

## Decision Framework

### The 3-Tier Component Hierarchy

```
Tier 1: MUI Primitives (ALWAYS use MUI)
├── Layout: Box, Stack, Grid, Container, Paper
├── Typography: Typography component with variants
├── Inputs: TextField, Select, Checkbox, Radio, Switch
├── Buttons: Button, IconButton, ToggleButton
├── Feedback: Alert, Snackbar, CircularProgress, LinearProgress
└── Data Display: Chip, Avatar, Badge, Divider, Tooltip

Tier 2: OpenGov Patterns (CHECK FIRST, then MUI)
├── Page-level: PageHeader, NavBar, Toolbar
├── Overlays: Drawer, Modal
├── Data: OgGridTable, Pagination
├── Forms: LabelValuePair, AccountNumberInput, FlexibleInquiry
├── Files: FileManagement
└── AI: AIPatterns

Tier 3: MUI Complex (Use if no OpenGov equivalent)
├── Navigation: Tabs, Breadcrumbs, Menu
├── Data Display: Table, List, Card
└── Overlays: Dialog, Popover
```

### Decision Process

```mermaid
flowchart TD
    A[Figma Component] --> B{Is it a basic UI primitive?}
    B -->|Yes: Button, Input, Box, etc| C[Use MUI]
    B -->|No: Complex pattern| D{Does OpenGov package exist?}
    D -->|Yes| E[Use OpenGov Package]
    D -->|No| F{Is it page-specific?}
    F -->|Yes| G[Build custom with MUI primitives]
    F -->|No| H{Worth generalizing?}
    H -->|Yes| I[Propose new OpenGov package]
    H -->|No| G
```

---

## Quick Decision Tree

**Start here** → Ask these questions in order:

### 1. Is it a basic UI primitive?

(Button, TextField, Select, Checkbox, etc.)
→ **YES:** Use MUI directly
→ **NO:** Continue to #2

### 2. Does an OpenGov package exist?

(PageHeader, Toolbar, Modal, Drawer, etc.)
→ **YES:** Use OpenGov package (see [references/opengov-packages.md](references/opengov-packages.md))
→ **NO:** Continue to #3

### 3. Is the pattern complex and reusable?

→ **YES:** Check MUI complex components (Tabs, Table, Menu)
→ **NO:** Build custom with MUI primitives

---

## Component Categories

### Category 1: MUI Primitives (Always Use)

**When to use:** Single-purpose UI elements, layout building blocks

**Examples:**

- Layout: `<Box>`, `<Stack>`, `<Grid>`
- Inputs: `<TextField>`, `<Select>`, `<Checkbox>`
- Buttons: `<Button>`, `<IconButton>`
- Typography: `<Typography>`
- Feedback: `<Alert>`, `<Snackbar>`, `<CircularProgress>`

**Why MUI?** These are battle-tested, accessible, themeable, and maintained by Google.

**Complete catalog:** See [references/mui-components.md](references/mui-components.md) for all 60+ MUI components with usage guidance.

---

### Category 2: OpenGov Patterns (Check First)

**When to use:** Complex patterns specific to OpenGov applications

**14 available packages:**

1. **components-page-header** - Page headers with breadcrumbs, actions, stats
2. **components-nav-bar** - Top-level navigation
3. **components-drawer** - Side panels with tabs
4. **components-modal** - Centered dialogs
5. **components-toolbar** - Search bars and filters
6. **components-pagination** - Page navigation
7. **components-result** - Empty/error states
8. **components-ai-patterns** - AI chat interfaces
9. **components-label-value-pair** - Key-value displays
10. **components-file-management** - File upload/management
11. **components-account-number-input** - Account number fields
12. **components-project-account-input** - Project selectors
13. **components-og-grid-table** - Advanced data tables (AgGrid)
14. **components-flexible-inquiry** - Dynamic forms

**Complete catalog:** See [references/opengov-packages.md](references/opengov-packages.md) for detailed package descriptions and usage examples.

---

### Category 3: MUI Complex (Use if No OpenGov Alternative)

**When to use:** Complex patterns without OpenGov equivalents

**Examples:**

- Navigation: `<Tabs>`, `<Breadcrumbs>`, `<Menu>`, `<BottomNavigation>`
- Data Display: `<Table>`, `<List>`, `<DataGrid>`, `<Card>`
- Overlays: `<Dialog>`, `<Popover>`, `<Backdrop>`

**Note:** Check [component-detector](../code-mui-component-detector/SKILL.md) first to ensure no OpenGov equivalent exists.

---

## Integration Patterns

### Pattern 1: MUI Inside OpenGov Components

```tsx
import { PageHeaderConfigurable } from '@opengov/components-page-header';
import { Button, Chip } from '@mui/material';

<PageHeaderConfigurable
  title="Dashboard"
  actions={[<Button variant="contained">Create New</Button>]}
  status={<Chip label="Active" color="success" />}
/>;
```

✅ **Correct:** Use MUI primitives (Button, Chip) inside OpenGov containers.

---

### Pattern 2: OpenGov Components Together

```tsx
import { PageHeaderConfigurable } from '@opengov/components-page-header';
import { ToolbarConfigurable } from '@opengov/components-toolbar';
import { OgGridTable } from '@opengov/components-og-grid-table';

<>
  <PageHeaderConfigurable title="Users" />
  <ToolbarConfigurable searchPlaceholder="Search users..." />
  <OgGridTable columns={columns} rows={rows} />
</>;
```

✅ **Correct:** Stack multiple OpenGov components for complete page layouts.

---

### Pattern 3: Custom Composables

When building custom components, use MUI primitives:

```tsx
import { Box, Stack, Typography, Button } from '@mui/material';

function CustomHeader({ title, onAction }) {
  return (
    <Box sx={{ padding: 2, borderBottom: 1, borderColor: 'divider' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h4">{title}</Typography>
        <Button variant="contained" onClick={onAction}>
          Action
        </Button>
      </Stack>
    </Box>
  );
}
```

✅ **Correct:** Build with MUI primitives when no OpenGov package exists.

---

## Anti-Patterns (Avoid These)

**See [references/anti-patterns.md](references/anti-patterns.md) for complete list.**

### ❌ #1: Reinventing MUI Components

```tsx
// DON'T rebuild Button
function MyButton({ children, onClick }) {
  return (
    <div className="button" onClick={onClick}>
      {children}
    </div>
  );
}

// USE MUI
import { Button } from '@mui/material';
<Button onClick={onClick}>{children}</Button>;
```

### ❌ #2: Missing OpenGov Packages

```tsx
// DON'T build custom when package exists
function CustomPageHeader() {
  /* 200 lines of code */
}

// USE OpenGov Package
import { PageHeaderConfigurable } from '@opengov/components-page-header';
<PageHeaderConfigurable title="Dashboard" />;
```

### ❌ #3: Wrong MUI Component

```tsx
// DON'T use Dialog for side panels
<Dialog open={true} fullScreen>...</Dialog>

// USE Drawer (or OpenGov Drawer package)
<Drawer anchor="right" open={true}>...</Drawer>
```

---

## Summary: The Golden Rules

1. **✅ Use MUI for primitives** (Button, TextField, Box, Typography, etc.)
2. **✅ Check OpenGov packages first** for complex patterns (14 packages available)
3. **✅ Use MUI complex components** if no OpenGov equivalent exists (Tabs, Table, Menu)
4. **✅ Combine them freely** (MUI primitives inside OpenGov components)
5. **❌ Never rebuild MUI components** (Button, TextField, Select, etc.)
6. **❌ Never build custom patterns** without checking OpenGov packages first

---

## Quick Checklist

Before choosing a component:

- [ ] Is it a basic primitive? → Use MUI
- [ ] Does an OpenGov package exist? → Use OpenGov package
- [ ] Is it in MUI complex? → Use MUI
- [ ] Is it page-specific? → Build custom with MUI primitives
- [ ] Should it be generalized? → Propose new OpenGov package

---

## Reference Documentation

- **[MUI Components](references/mui-components.md)** - Complete catalog of 60+ MUI components
- **[OpenGov Packages](references/opengov-packages.md)** - Detailed descriptions of 14 OpenGov packages
- **[Integration Patterns](references/patterns.md)** - Common patterns for combining MUI + OpenGov
- **[Anti-Patterns](references/anti-patterns.md)** - What NOT to do (with examples)

---

## Related Skills

- **[component-detector](../code-mui-component-detector/SKILL.md)** - Detect which OpenGov package matches a Figma design
- **[component-patterns](../code-mui-component-patterns/SKILL.md)** - Learn Composable + Configurable architecture
- **[figma-to-code](../code-mui-figma-to-code/SKILL.md)** - Generate components from Figma designs
