## Validation Report Template

When generating validation reports, use this comprehensive template:

````markdown
## Capital Design System Validation Report

### Component: {ComponentName}

### Status: ✅ PASS | ⚠️ WARNINGS | ❌ FAIL

---

### ✅ Token Usage (PASS)

- No hardcoded hex colors found
- All spacing uses theme.spacing()
- Typography uses MUI variants
- Theme tokens properly accessed

### ✅ Component Architecture (PASS)

- Context provider: ✅ ComponentContext.tsx
- Composable API: ✅ ComponentComposable.tsx
- Configurable API: ✅ ComponentConfigurable.tsx
- Theme provider wrapper: ✅ Present

### ⚠️ Dependencies (WARNINGS)

- ✅ @opengov/capital-mui-theme: ^37.8.0
- ✅ @mui/material: ^6.4.6
- ⚠️ @opengov/react-capital-assets: Missing (recommended if using icons)

### ✅ TypeScript Types (PASS)

- All props have interfaces
- types.ts exists with exports
- No `any` types found

### ✅ Exports (PASS)

- Named exports only
- No default exports
- Barrel exports in index.ts

### ❌ Styling Rules (FAIL)

Issues found:

1. Line 42: `sx` prop used on Button (not allowed)
   ```tsx
   <Button sx={{ padding: theme => theme.spacing(3) }}>
   ```
````

Fix: Use MUI size prop or wrap in Box

2. Line 58: Hardcoded color found
   ```tsx
   <Box sx={{ borderColor: '#E0E0E0' }}>
   ```
   Fix: Use `theme.palette.divider` or `theme.palette.grey[200]`

### ✅ Icon Usage (PASS)

- Capital Assets icons properly wrapped in SvgIcon
- inheritViewBox prop present

### ⚠️ Accessibility (WARNINGS)

- ✅ Keyboard navigation implemented
- ✅ ARIA attributes present
- ⚠️ Missing focus indicators on custom interactive elements
- ⚠️ Color contrast not verified (manual check needed)

### ⚠️ Testing (WARNINGS)

- ✅ Test file exists
- ✅ Theme provider wrapper in tests
- ⚠️ Test coverage low (45%) - recommend 80%+
- ⚠️ No accessibility tests found (consider jest-axe)

### ✅ Documentation (PASS)

- JSDoc comments present
- Props documented
- Usage examples included

---

## Issues to Fix

### Critical (❌)

1. Remove `sx` prop from Button component (line 42)
2. Replace hardcoded color #E0E0E0 with theme token (line 58)

### Recommendations (⚠️)

1. Add @opengov/react-capital-assets to dependencies
2. Add focus indicators to custom interactive elements
3. Increase test coverage to 80%+
4. Add accessibility tests with jest-axe
5. Verify color contrast manually or with tools

## Next Steps

1. Fix critical issues above
2. Re-run validation
3. Add Storybook stories
4. Perform manual accessibility audit
5. Deploy to production

---

## Validation Summary

- **Total Checks**: 10
- **Passed**: 7
- **Warnings**: 2
- **Failed**: 1

**Overall Status**: ⚠️ Fix critical issues before production

```

## Report Status Levels

**✅ PASS**: All criteria met, no issues found

**⚠️ WARNINGS**: Minor issues or recommendations, not blocking

**❌ FAIL**: Critical issues that must be fixed before production

## Customizing Reports

Adjust the template based on:

- Component complexity (simple components may skip some sections)
- Team requirements (add custom checks)
- Project stage (stricter for production, lenient for prototypes)
```
