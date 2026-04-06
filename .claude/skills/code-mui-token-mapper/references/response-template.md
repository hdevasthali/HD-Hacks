## Comprehensive Token Response Template

When a user asks "what token should I use for [hex/value]?", provide a complete answer with all access methods:

### Example: "What token should I use for #4B3FFF?"

**Token Identification**: `#4B3FFF` is the primary brand color (blurple700)

**Access Methods**:

**1. MUI Theme (React Components)**

```typescript
import { useTheme } from '@mui/material';

function MyComponent() {
  const theme = useTheme();

  return <Box sx={{ bgcolor: theme.palette.primary.main }}>Primary color background</Box>;
}
```

**2. Raw Design Tokens (TypeScript/JavaScript)**

```typescript
// For MUI/React teams who need raw values
import { capitalDesignTokens } from '@opengov/capital-mui-theme';

// For non-React teams
import { capitalDesignTokens } from '@opengov/capital-design-tokens';

const primaryColor = capitalDesignTokens.foundations.colors.blurple700; // '#4B3FFF'

// Use in charts, canvas, third-party libraries
const chartConfig = {
  colors: [primaryColor]
  // ...
};
```

**3. CSS/SCSS Variables**

```css
/* CSS Custom Properties */
@import '@opengov/capital-mui-theme/dist/assets/capital_design_tokens.css';

.primary-button {
  background-color: var(--foundations-colors-blurple700); /* #4B3FFF */
}
```

```scss
/* SCSS Variables */
@import '@opengov/capital-mui-theme/dist/assets/capital_design_tokens.scss';

.primary-button {
  background-color: $foundationsColorsBlurple700; // #4B3FFF
}
```

**Related Tokens**:

- Darker variant: `blurple900` (#3829CC) - for hover states
- Lighter variant: `blurple500` (#7C6FFF) - for backgrounds
- Theme access: `theme.palette.primary.dark` / `theme.palette.primary.light`
