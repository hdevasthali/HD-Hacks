## Automated Validation Commands

Use these bash commands to automate validation checks:

### Search for Hardcoded Values

```bash
# Lint for hardcoded hex colors
grep -r "#[0-9A-Fa-f]\{6\}" src/components/

# Find RGB color values
grep -r "rgb(" src/components/

# Search for hardcoded pixel values in sx props
grep -r "padding.*'[0-9]*px'" src/components/
grep -r "margin.*'[0-9]*px'" src/components/
```

### Check for String Theme Paths

```bash
# Find string-based theme paths (incorrect)
grep -r "'primary\.main'" src/components/
grep -r '"palette\.' src/components/
grep -r "'palette\." src/components/
```

### Verify Theme Provider

```bash
# Check that components wrap in ThemeProvider
grep -r "ThemeProvider" src/components/

# Verify capitalMuiTheme import
grep -r "capitalMuiTheme" src/components/
```

### Check Exports

```bash
# Should return nothing (no default exports allowed)
grep -r "export default" src/components/

# Verify named exports exist
grep -r "export {" src/components/
```

### Find sx Prop Misuse

```bash
# Find sx on Button (not allowed)
grep -r "<Button.*sx=" src/components/

# Find sx on Typography (not allowed)
grep -r "<Typography.*sx=" src/components/

# Find sx on TextField (not allowed)
grep -r "<TextField.*sx=" src/components/
```

### TypeScript Checks

```bash
# Find any types (should avoid)
grep -r ": any" src/components/

# Check for proper type exports
grep -r "export type" src/components/

# Verify interface definitions
grep -r "export interface" src/components/
```

### Accessibility Checks

```bash
# Find interactive divs (should use button)
grep -r 'role="button"' src/components/

# Check for ARIA labels
grep -r "aria-label" src/components/

# Find missing alt text on images
grep -r "<img" src/components/ | grep -v "alt="
```

### Test Coverage

```bash
# Find components without tests
for file in src/components/**/*.tsx; do
  testfile="${file%.tsx}.test.tsx"
  if [ ! -f "$testfile" ]; then
    echo "Missing test: $file"
  fi
done

# Run test coverage report
yarn test --coverage
```

## CI/CD Integration

Add these checks to your CI pipeline:

```yaml
# .github/workflows/validate.yml
name: Capital Design Validation

on: [push, pull_request]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Check for hardcoded values
        run: |
          if grep -r "#[0-9A-Fa-f]\{6\}" src/components/; then
            echo "❌ Hardcoded hex colors found"
            exit 1
          fi

      - name: Check for default exports
        run: |
          if grep -r "export default" src/components/; then
            echo "❌ Default exports found (use named exports)"
            exit 1
          fi

      - name: Run tests with coverage
        run: yarn test --coverage
```

## VSCode Integration

Add to `.vscode/settings.json`:

```json
{
  "eslint.rules.customizations": [
    {
      "rule": "no-restricted-syntax",
      "severity": "error",
      "selector": "Literal[value=/#[0-9A-Fa-f]{6}/]",
      "message": "Use theme.palette tokens instead of hardcoded hex colors"
    }
  ]
}
```
