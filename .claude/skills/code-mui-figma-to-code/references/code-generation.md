# Code Generation Templates

Code templates and patterns for generating Capital Design System compliant components.

## Standard File Structure

```
ComponentName/
├── ComponentNameContext.tsx        # Context provider with shared state
├── ComponentNameComposable.tsx     # Composable API (fine-grained components)
├── ComponentNameConfigurable.tsx   # Configurable API (simple props)
├── types.ts                        # TypeScript interfaces
├── index.ts                        # Barrel exports
└── __tests__/
    └── ComponentName.test.tsx      # Test scaffolding
```

## Code Templates

See [../../code-mui-component-patterns/SKILL.md](../../code-mui-component-patterns/SKILL.md) for complete component architecture patterns including:

- Context provider pattern
- Composable API structure
- Configurable API wrapper
- TypeScript type definitions
- Test scaffolding

## Import Requirements

All generated files must import from:

- `@mui/material` for UI primitives
- `@opengov/capital-mui-theme` for theme
- `@opengov/react-capital-assets` for icons (when needed)
- Published `@opengov/components-*` packages (when detected)

## Code Quality Checklist

- [ ] No hardcoded colors (use `theme.palette.*`)
- [ ] No hardcoded spacing (use `theme.spacing()`)
- [ ] Theme provider wrapper included
- [ ] TypeScript types with JSDoc
- [ ] Named exports only
- [ ] Accessible markup (ARIA labels)
- [ ] Responsive breakpoints
- [ ] Loading/error states handled
