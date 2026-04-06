## Usage Examples by Context

### Option 1: MUI/React Teams Using Raw Tokens

```typescript
// Import from capital-mui-theme
import { capitalDesignTokens } from '@opengov/capital-mui-theme';

// Use in third-party charting library (not MUI)
const chartOptions = {
  colors: [
    capitalDesignTokens.foundations.colors.blurple700, // #4B3FFF
    capitalDesignTokens.foundations.colors.slate700, // #546574
    capitalDesignTokens.foundations.colors.green500 // #08A847
  ],
  padding: capitalDesignTokens.foundations.units.unit2 // 16
};

// Use in Canvas/D3.js
const ctx = canvas.getContext('2d');
ctx.fillStyle = capitalDesignTokens.foundations.colors.blurple700;
ctx.font = `${capitalDesignTokens.foundations.typography.fontWeight.semiBold} ${capitalDesignTokens.foundations.typography.fontSize.bodyDefault}`;
```

### Option 2: Non-React Teams (Vue, Angular, Vanilla JS)

```typescript
// Import from capital-design-tokens
import { capitalDesignTokens } from '@opengov/capital-design-tokens';

// Vue
export default {
  data() {
    return {
      primaryColor: capitalDesignTokens.foundations.colors.blurple700, // '#4B3FFF'
      spacing: capitalDesignTokens.foundations.units.unit2 // 16
    };
  }
};

// Angular
export class MyComponent {
  primaryColor = capitalDesignTokens.foundations.colors.blurple700;
  spacing = capitalDesignTokens.foundations.units.unit2;
}

// Vanilla JS
element.style.backgroundColor = capitalDesignTokens.foundations.colors.blurple700;
element.style.padding = `${capitalDesignTokens.foundations.units.unit2}px`;
```

### Option 3: CSS/SCSS Files (Generated Variables)

#### Using CSS Custom Properties

```css
/* Import CSS variables */
@import '@opengov/capital-mui-theme/dist/assets/capital_design_tokens.css';

.primary-button {
  background-color: var(--foundations-colors-blurple700); /* #4B3FFF */
  padding: var(--foundations-units-unit2); /* 16px */
  color: var(--foundations-colors-white);
  font-weight: var(--foundations-typography-fontWeight-semiBold); /* 600 */
}

.error-message {
  color: var(--foundations-colors-red600); /* #D33423 */
  background-color: var(--foundations-colors-red50); /* #FCF7F7 */
  padding: var(--foundations-units-unit1); /* 8px */
  border: 1px solid var(--foundations-colors-red600);
}
```

#### Using SCSS Variables

```scss
// Import SCSS variables
@import '@opengov/capital-mui-theme/dist/assets/capital_design_tokens.scss';

.primary-button {
  background-color: $foundationsColorsBlurple700; // #4B3FFF
  padding: $foundationsUnitsUnit2; // 16px
  color: $foundationsColorsWhite;
  font-weight: $foundationsTypographyFontWeightSemiBold; // 600
}

.error-message {
  color: $foundationsColorsRed600; // #D33423
  background-color: $foundationsColorsRed50; // #FCF7F7
  padding: $foundationsUnitsUnit1; // 8px
  border: 1px solid $foundationsColorsRed600;
}
```
