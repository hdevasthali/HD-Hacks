# Capital Design System Token Reference

Complete reference for mapping Figma design values to Capital Design System tokens.

## Import

```typescript
import { capitalDesignTokens } from '@opengov/capital-design-tokens';
// or (includes theme)
import { capitalMuiTheme, capitalDesignTokens } from '@opengov/capital-mui-theme';
```

## Usage in Components

```tsx
// Via theme (preferred in components)
<Box sx={{ bgcolor: theme => theme.palette.primary.main }}>

// Direct token access
import { capitalDesignTokens } from '@opengov/capital-design-tokens';
const color = capitalDesignTokens.color.blurple700; // #4B3FFF
```

---

## Color Palettes

All color palettes include 11 shades (50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000) from lightest to darkest.

### Primary Brand Color: Blurple

**Token**: `capitalDesignTokens.color.blurple{shade}`
**Primary Brand Color**: `#4B3FFF` (blurple700)

| Shade   | Hex           | Token            | Common Usage               |
| ------- | ------------- | ---------------- | -------------------------- |
| 50      | `#F7F8FD`     | `blurple50`      | Lightest backgrounds       |
| 100     | `#EEF1FC`     | `blurple100`     | Light backgrounds          |
| 200     | `#D4DDFB`     | `blurple200`     | Subtle backgrounds         |
| 300     | `#B8C6FB`     | `blurple300`     | Disabled states            |
| 400     | `#94A8FF`     | `blurple400`     | Light accents              |
| 500     | `#7589FF`     | `blurple500`     | Medium accents             |
| 600     | `#5A65FF`     | `blurple600`     | Hover states               |
| **700** | **`#4B3FFF`** | **`blurple700`** | **Primary brand color** ⭐ |
| 800     | `#2C01D6`     | `blurple800`     | Active states              |
| 900     | `#19009B`     | `blurple900`     | Dark accents               |
| 1000    | `#09015E`     | `blurple1000`    | Darkest accents            |

**Theme Access**: `theme.palette.primary.main` maps to blurple700

### Neutrals: Slate (Blue-Gray Tones)

| Shade | Hex       | Token       | Common Usage       |
| ----- | --------- | ----------- | ------------------ |
| 50    | `#F7F9FA` | `slate50`   | Page backgrounds   |
| 100   | `#F0F2F4` | `slate100`  | Subtle backgrounds |
| 200   | `#D8DFE5` | `slate200`  | Borders, dividers  |
| 300   | `#BECBD6` | `slate300`  | Dividers           |
| 400   | `#9CB1C3` | `slate400`  | Disabled elements  |
| 500   | `#8099AE` | `slate500`  | Muted elements     |
| 600   | `#758CA0` | `slate600`  | Secondary text     |
| 700   | `#546574` | `slate700`  | Body text          |
| 800   | `#3F4C58` | `slate800`  | Dark text          |
| 900   | `#2B343D` | `slate900`  | Primary text       |
| 1000  | `#161C22` | `slate1000` | Darkest text       |

### Neutrals: Gray

| Shade | Hex       | Token      | Common Usage      |
| ----- | --------- | ---------- | ----------------- |
| 50    | `#F8F8F8` | `gray50`   | Lightest gray     |
| 100   | `#F2F2F2` | `gray100`  | Light backgrounds |
| 200   | `#DDDEDE` | `gray200`  | Borders           |
| 300   | `#C8C9CA` | `gray300`  | Disabled states   |
| 400   | `#ADAFB1` | `gray400`  | Placeholder text  |
| 500   | `#939598` | `gray500`  | Secondary icons   |
| 600   | `#7B7D7F` | `gray600`  | Secondary text    |
| 700   | `#616365` | `gray700`  | Body text         |
| 800   | `#494A4C` | `gray800`  | Headings          |
| 900   | `#323334` | `gray900`  | Primary text      |
| 1000  | `#1B1C1C` | `gray1000` | Darkest text      |

### Semantic Colors

#### Success (Green)

| Shade | Hex       | Token      | Usage               |
| ----- | --------- | ---------- | ------------------- |
| 50    | `#EFFDF1` | `green50`  | Success backgrounds |
| 500   | `#08A847` | `green500` | Success states      |
| 700   | `#037730` | `green700` | Success emphasis    |

**Theme**: `theme.palette.success.main`

#### Error (Red)

| Shade | Hex       | Token    | Usage             |
| ----- | --------- | -------- | ----------------- |
| 50    | `#FCF7F7` | `red50`  | Error backgrounds |
| 500   | `#F35C49` | `red500` | Error states      |
| 700   | `#B12525` | `red700` | Error emphasis    |

**Theme**: `theme.palette.error.main`

#### Warning (Yellow/Orange)

| Shade | Hex       | Token       | Usage               |
| ----- | --------- | ----------- | ------------------- |
| 50    | `#FDF8F1` | `yellow50`  | Warning backgrounds |
| 500   | `#C68700` | `yellow500` | Warning states      |
| 700   | `#885604` | `yellow700` | Warning emphasis    |

**Theme**: `theme.palette.warning.main`

#### Info (Blue)

| Shade | Hex       | Token     | Usage            |
| ----- | --------- | --------- | ---------------- |
| 50    | `#f5f9fd` | `blue50`  | Info backgrounds |
| 500   | `#0095DA` | `blue500` | Info states      |
| 700   | `#046A9B` | `blue700` | Info emphasis    |

**Theme**: `theme.palette.info.main`

### Extended Color Palettes

All palettes include 50-1000 shades. Reference above for shade meanings.

- **Purple** (`purple50` - `purple1000`)
- **Violet** (`violet50` - `violet1000`)
- **Indigo** (`indigo50` - `indigo1000`)
- **Periwinkle** (`periwinkle50` - `periwinkle1000`)
- **Royal** (`royal50` - `royal1000`)
- **Magenta** (`magenta50` - `magenta1000`)
- **Rose** (`rose50` - `rose1000`)
- **Ruby** (`ruby50` - `ruby1000`)
- **Port** (`port50` - `port1000`) - Warm reds
- **Terracotta** (`terracotta50` - `terracotta1000`) - Warm earth tones
- **Orange** (`orange50` - `orange1000`)
- **Pear** (`pear50` - `pear1000`) - Yellow-green
- **Sage** (`sage50` - `sage1000`) - Muted greens
- **Jade** (`jade50` - `jade1000`) - Bright greens
- **Turquoise** (`turquoise50` - `turquoise1000`)
- **Cerulean** (`cerulean50` - `cerulean1000`) - Sky blues

### Common Colors

```typescript
capitalDesignTokens.color.white; // #FFFFFF
capitalDesignTokens.color.black; // #000000
```

---

## Spacing

### Base Unit: 8px

All spacing uses an 8px base unit system.

| Value | Token                 | Output | Usage            |
| ----- | --------------------- | ------ | ---------------- |
| 2px   | `theme.spacing(0.25)` | 2px    | Micro spacing    |
| 4px   | `theme.spacing(0.5)`  | 4px    | Tight spacing    |
| 8px   | `theme.spacing(1)`    | 8px    | Small gaps       |
| 12px  | `theme.spacing(1.5)`  | 12px   | Compact spacing  |
| 16px  | `theme.spacing(2)`    | 16px   | Standard padding |
| 20px  | `theme.spacing(2.5)`  | 20px   | Medium spacing   |
| 24px  | `theme.spacing(3)`    | 24px   | Card padding     |
| 32px  | `theme.spacing(4)`    | 32px   | Section padding  |
| 40px  | `theme.spacing(5)`    | 40px   | Large gaps       |
| 48px  | `theme.spacing(6)`    | 48px   | Section spacing  |
| 56px  | `theme.spacing(7)`    | 56px   | Large sections   |
| 64px  | `theme.spacing(8)`    | 64px   | Page sections    |
| 72px  | `theme.spacing(9)`    | 72px   | Extra large      |
| 80px  | `theme.spacing(10)`   | 80px   | Extra large      |
| 120px | `theme.spacing(15)`   | 120px  | Huge spacing     |

**Formula**: `pixels ÷ 8 = spacing units`

**Usage**:

```tsx
<Box sx={{
  padding: theme => theme.spacing(2),    // 16px
  margin: theme => theme.spacing(3),     // 24px
  gap: theme => theme.spacing(1.5),      // 12px
  paddingX: theme => theme.spacing(4),   // 32px horizontal
  paddingY: theme => theme.spacing(2),   // 16px vertical
}}>
```

### Named Spacing (Alternative)

```typescript
capitalDesignTokens.layout.space.xsmall; // 4px
capitalDesignTokens.layout.space.small; // 8px
capitalDesignTokens.layout.space.medium; // 16px
capitalDesignTokens.layout.space.large; // 24px
capitalDesignTokens.layout.space.xlarge; // 32px
capitalDesignTokens.layout.space.xxlarge; // 40px
```

---

## Typography

### MUI Variants (Preferred)

| Variant    | Font Size       | Line Height | Weight | Usage              |
| ---------- | --------------- | ----------- | ------ | ------------------ |
| `h1`       | 3rem (48px)     | 1.2         | 700    | Hero titles        |
| `h2`       | 2.5rem (40px)   | 1.2         | 700    | Page titles        |
| `h3`       | 2rem (32px)     | 1.3         | 700    | Section titles     |
| `h4`       | 1.75rem (28px)  | 1.4         | 600    | Card headers       |
| `h5`       | 1.5rem (24px)   | 1.4         | 600    | Subsections        |
| `h6`       | 1.25rem (20px)  | 1.5         | 600    | Component titles   |
| `body1`    | 1rem (16px)     | 1.5         | 400    | Body text          |
| `body2`    | 0.875rem (14px) | 1.5         | 400    | Secondary text     |
| `button`   | 0.875rem (14px) | 1.75        | 500    | Button labels      |
| `caption`  | 0.75rem (12px)  | 1.66        | 400    | Helper text        |
| `overline` | 0.75rem (12px)  | 2.66        | 400    | Labels (uppercase) |

**Usage**:

```tsx
<Typography variant="h4">Section Title</Typography>
<Typography variant="body1">Primary text</Typography>
<Typography variant="body2" color="text.secondary">
  Secondary text
</Typography>
```

---

## Theme Palette Access

### Preferred for Components

```tsx
// Backgrounds
theme.palette.background.default; // Page background
theme.palette.background.paper; // Card/surface

// Text
theme.palette.text.primary; // Primary text
theme.palette.text.secondary; // Secondary text
theme.palette.text.disabled; // Disabled text

// Primary colors
theme.palette.primary.main; // Primary brand (#4B3FFF)
theme.palette.primary.dark; // Darker shade
theme.palette.primary.light; // Lighter shade
theme.palette.primary.contrastText; // Text on primary color

// Semantic
theme.palette.success.main;
theme.palette.error.main;
theme.palette.warning.main;
theme.palette.info.main;

// Actions
theme.palette.action.hover; // Hover background
theme.palette.action.selected; // Selected background
theme.palette.action.disabled; // Disabled state
theme.palette.divider; // Dividers, borders
```

---

## Quick Reference: Common Mappings

### Figma → Token

| Figma Value | Token                                  | Theme Access                       |
| ----------- | -------------------------------------- | ---------------------------------- |
| `#4B3FFF`   | `capitalDesignTokens.color.blurple700` | `theme.palette.primary.main`       |
| `#F7F9FA`   | `capitalDesignTokens.color.slate50`    | `theme.palette.background.default` |
| `#2B343D`   | `capitalDesignTokens.color.slate900`   | `theme.palette.text.primary`       |
| `#FFFFFF`   | `capitalDesignTokens.color.white`      | `theme.palette.common.white`       |
| `#000000`   | `capitalDesignTokens.color.black`      | `theme.palette.common.black`       |
| `16px`      | —                                      | `theme.spacing(2)`                 |
| `24px`      | —                                      | `theme.spacing(3)`                 |
| `8px`       | —                                      | `theme.spacing(1)`                 |

---

## Critical Rules

### ✅ Correct Usage

```tsx
// MUI component props - string enums OK
<Button color="primary" variant="contained" />
<Alert severity="error" />

// Custom styling - theme tokens required
<Box sx={{
  bgcolor: theme => theme.palette.primary.main,
  padding: theme => theme.spacing(2),
}}>
```

### ❌ Incorrect Usage

```tsx
// Never hardcode
<Box sx={{ bgcolor: '#4B3FFF' }}>         // ❌
<Box sx={{ padding: '16px' }}>            // ❌
<Box sx={{ bgcolor: 'primary.main' }}>   // ❌ String path (not real reference!)
```

---

## Finding Tokens

### For Colors

1. Copy hex value from Figma
2. Search this document for the hex
3. Use the token path or theme access

**Example**: Figma shows `#4B3FFF`

- Token: `capitalDesignTokens.color.blurple700`
- Theme: `theme.palette.primary.main`

### For Spacing

1. Note pixel value from Figma
2. Divide by 8
3. Use `theme.spacing(result)`

**Example**: Figma shows `24px`

- 24 ÷ 8 = 3
- Use: `theme.spacing(3)`

### For Typography

1. Note font size and weight from Figma
2. Match to MUI variant table above
3. Use Typography component with variant

**Example**: Figma shows 28px, weight 600

- Matches: `h4`
- Use: `<Typography variant="h4">`

---

## Reference

- **Figma**: [Capital Design System 2.0](https://www.figma.com/file/uj0cIdPEMdiOk3HOP0xdrn/CDS-2.0)
- **Package**: `@opengov/capital-design-tokens`
- **Re-exported from**: `@opengov/capital-mui-theme`
