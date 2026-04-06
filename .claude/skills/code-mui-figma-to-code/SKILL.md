---
name: code-mui-figma-to-code
description: Generate production-ready React components from Figma designs that comply with OpenGov Capital Design System. Use when users provide Figma URLs, ask to build/generate components from designs, or want to convert Figma to React code.
license: PROPRIETARY
metadata:
  author: OpenGov Platform Shared Components Team
  version: '3.1.0'
compatibility: Requires Figma MCP server and FIGMA_PERSONAL_ACCESS_TOKEN
allowed-tools: mcp__figma__get_design_context mcp__figma__get_variable_defs mcp__figma__get_screenshot
---

# Figma to Code - Generate Capital Design System Components

Generate production-ready React components from Figma designs that comply with OpenGov's Capital Design System standards.

## When to Invoke

This skill is automatically triggered when:

- User provides a Figma design URL
- User asks to create a component from Figma
- User requests to generate UI from a design
- User wants to convert Figma to React code

## Overview

This skill parses Figma designs and generates fully-functional React components that:

- Use Capital Design System tokens (no hardcoded values)
- Consume published `@opengov/*` packages when applicable
- Include proper TypeScript types
- Have theme provider wrapping
- Include test scaffolding

**Detailed technical reference:** See [references/REFERENCE.md](references/REFERENCE.md)

---

## Process

### Step 1: Parse Figma Design

Use Figma MCP tools to extract design information:

```typescript
// Get design context (structure, properties, variants)
mcp__figma__get_design_context({
  fileKey: extractedFileKey,
  nodeId: extractedNodeId,
  clientFrameworks: 'react',
  clientLanguages: 'typescript'
});

// Get variable definitions (for token mapping)
mcp__figma__get_variable_defs({
  fileKey: extractedFileKey,
  nodeId: extractedNodeId
});

// Get screenshot (for visual reference)
mcp__figma__get_screenshot({
  fileKey: extractedFileKey,
  nodeId: extractedNodeId
});
```

**Extract from Figma:**

- Component structure and hierarchy
- All color values used
- All spacing values
- Typography
- Component variants and properties
- Interactive states (hover, focus, disabled)
- Icon usage
- Layout patterns

---

### Step 2: Detect Existing OpenGov Components

**CRITICAL**: Before generating any custom code, check if an existing OpenGov package matches the design.

Invoke the **`code-mui-component-detector` skill** to analyze the Figma design:

```typescript
// The code-mui-component-detector skill will:
// 1. Analyze Figma structure and visual patterns
// 2. Match against 14 OpenGov component packages
// 3. Return confidence scores and recommendations
// 4. Check if packages are installed in package.json
// 5. Suggest Configurable vs Composable API
// 6. Extract props from Figma design
// 7. Generate working code examples
```

**If high-confidence match found (>80%)**:

- Recommend using the existing OpenGov package
- Provide installation command
- Generate usage example with extracted props
- Skip custom code generation

**If no match or low confidence (<70%)**:

- Proceed with custom code generation
- Use MUI components as building blocks
- Apply Capital Design System tokens

See [references/component-detection.md](references/component-detection.md) for complete detection workflow.

---

### Step 3: Map Design Tokens

Invoke the **`code-mui-token-mapper` skill** to convert all design values to Capital Design System tokens:

```typescript
// For each color, spacing, typography value:
// 1. Find closest Capital Design System token
// 2. Determine access method (theme.palette.* or capitalDesignTokens.*)
// 3. Flag unmapped values for review
// 4. Never allow hardcoded values
```

**Token mapping rules:**

- Colors → `theme.palette.*` (React) or `capitalDesignTokens.color.*` (CSS)
- Spacing → `theme.spacing(N)` (React) or `capitalDesignTokens.spacing.*` (CSS)
- Typography → MUI variants (`h1`, `body1`, etc.)

See [references/token-mapping.md](references/token-mapping.md) for complete mapping tables.

---

### Step 4: Choose Component Architecture

Based on component complexity:

**Simple components** (single-purpose):

- Generate single component file
- Use MUI components directly
- No Composable/Configurable split needed

**Complex components** (multi-part patterns):

- Generate Composable + Configurable APIs
- Create Context provider
- Separate concerns (Header, Content, Actions)

See [../code-mui-component-patterns/SKILL.md](../code-mui-component-patterns/SKILL.md) for architecture guidance.

---

### Step 5: Generate Code

Generate the following files:

```
ComponentName/
├── ComponentNameContext.tsx        # Context provider
├── ComponentNameComposable.tsx     # Fine-grained API
├── ComponentNameConfigurable.tsx   # Simple prop-driven API
├── types.ts                        # TypeScript interfaces
├── index.ts                        # Barrel exports
└── __tests__/
    └── ComponentName.test.tsx      # Test scaffolding
```

**Code generation checklist:**

- ✅ All imports from `@mui/material` or `@opengov/*`
- ✅ No hardcoded colors or spacing
- ✅ Theme provider wrapper
- ✅ TypeScript types with JSDoc comments
- ✅ Named exports only (no default exports)
- ✅ Accessible markup (ARIA labels, keyboard navigation)

See [references/code-generation.md](references/code-generation.md) for complete code templates.

---

### Step 6: Validate Component

Invoke the **`code-mui-validate-capital` skill** to check compliance:

```typescript
// Validation checks:
// - No hardcoded values
// - Proper token usage
// - Accessibility standards
// - TypeScript coverage
// - Theme provider present
```

Fix any issues before returning to user.

---

## Output Format

Always return generated components in this format:

````markdown
## Component Generated: {ComponentName}

Generated from Figma design with Capital Design System compliance.

### Files Created

```
src/components/{ComponentName}/
├── {ComponentName}Context.tsx
├── {ComponentName}Composable.tsx
├── {ComponentName}Configurable.tsx
├── types.ts
└── index.ts
```

### Installation

Required packages:

```bash
npm install @opengov/capital-mui-theme @mui/material
```

### Usage

**Configurable API (Recommended)**:

```tsx
import { {ComponentName}Configurable } from './components/{ComponentName}';

<{ComponentName}Configurable
  prop1="value1"
  prop2="value2"
/>
```

**Composable API (Advanced)**:

```tsx
import { {ComponentName}Composable } from './components/{ComponentName}';

<{ComponentName}Composable>
  <{ComponentName}Composable.Header>...</>
  <{ComponentName}Composable.Content>...</>
</{ComponentName}Composable>
```

### Next Steps

1. Review generated code
2. Run `npm test` to verify
3. Generate Storybook stories: `/code-mui-storybook-local`
4. Validate compliance: `/code-mui-validate-capital`
````

See [references/output-examples.md](references/output-examples.md) for complete examples.

---

## Common Patterns

See [references/common-patterns.md](references/common-patterns.md) for detailed patterns including:

- Page headers with actions
- Sidebars with tabs
- Modal dialogs
- Toolbars with search/filters
- Data tables
- Form layouts
- Card grids

---

## Troubleshooting

### Figma URL not working

- Verify Figma MCP server is running
- Check `FIGMA_PERSONAL_ACCESS_TOKEN` is set
- Ensure token has read access to the file

### No OpenGov component detected

- Component may be custom (proceed with generation)
- Design may not match existing patterns
- Consider proposing new OpenGov package if pattern is reusable

### Token mapping failures

- Some Figma values may not have exact token matches
- Use closest token and document deviation
- Flag for design team review

### Generated code has errors

- Check MUI version compatibility (v6+)
- Verify all @opengov packages are installed
- Ensure Capital MUI Theme is wrapped around app

See [references/REFERENCE.md](references/REFERENCE.md) for extended troubleshooting guide.

---

## Related Skills

- **[component-detector](../code-mui-component-detector/SKILL.md)** - Detect existing OpenGov packages
- **[token-mapper](../code-mui-token-mapper/SKILL.md)** - Map design values to tokens
- **[component-patterns](../code-mui-component-patterns/SKILL.md)** - Component architecture patterns
- **[validate-capital](../code-mui-validate-capital/SKILL.md)** - Validate compliance
- **[storybook-local](../code-mui-storybook-local/SKILL.md)** - Generate Storybook stories

---

## Documentation

- **[REFERENCE.md](references/REFERENCE.md)** - Extended technical reference
- **[Figma Best Practices](references/figma-best-practices.md)** - Structure Figma designs for optimal code generation
- **[Component Detection](references/component-detection.md)** - Detection workflow details
- **[Token Mapping](references/token-mapping.md)** - Complete token mapping tables
- **[Code Generation](references/code-generation.md)** - Code templates and patterns
- **[Output Examples](references/output-examples.md)** - Complete output examples
- **[Common Patterns](references/common-patterns.md)** - Pattern cookbook
