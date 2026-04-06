## Token Categories

### 1. Colors

Capital Design System includes comprehensive color palettes:

#### Primary Colors

| Figma Value | MUI Theme Access              | Raw Token Access                                    | CSS Variable                           | SCSS Variable                  |
| ----------- | ----------------------------- | --------------------------------------------------- | -------------------------------------- | ------------------------------ |
| `#4B3FFF`   | `theme.palette.primary.main`  | `capitalDesignTokens.foundations.colors.blurple700` | `var(--foundations-colors-blurple700)` | `$foundationsColorsBlurple700` |
| `#3829CC`   | `theme.palette.primary.dark`  | `capitalDesignTokens.foundations.colors.blurple900` | `var(--foundations-colors-blurple900)` | `$foundationsColorsBlurple900` |
| `#7C6FFF`   | `theme.palette.primary.light` | `capitalDesignTokens.foundations.colors.blurple500` | `var(--foundations-colors-blurple500)` | `$foundationsColorsBlurple500` |

#### Gray Scale (Neutral Colors)

| Figma Value | Token                                    | Usage                     |
| ----------- | ---------------------------------------- | ------------------------- |
| `#FFFFFF`   | `capitalDesignTokens.color.common.white` | White backgrounds         |
| `#000000`   | `capitalDesignTokens.color.common.black` | Black text                |
| `#F8F8F8`   | `capitalDesignTokens.color.gray50`       | Lightest gray backgrounds |
| `#F2F2F2`   | `capitalDesignTokens.color.gray100`      | Light backgrounds         |
| `#DDDEDE`   | `capitalDesignTokens.color.gray200`      | Borders, dividers         |
| `#C8C9CA`   | `capitalDesignTokens.color.gray300`      | Disabled states           |
| `#ADAFB1`   | `capitalDesignTokens.color.gray400`      | Placeholder text          |
| `#939598`   | `capitalDesignTokens.color.gray500`      | Secondary icons           |
| `#7B7D7F`   | `capitalDesignTokens.color.gray600`      | Secondary text            |
| `#616365`   | `capitalDesignTokens.color.gray700`      | Body text                 |
| `#494A4C`   | `capitalDesignTokens.color.gray800`      | Headings                  |
| `#323334`   | `capitalDesignTokens.color.gray900`      | Primary text              |
| `#1B1C1C`   | `capitalDesignTokens.color.gray1000`     | Darkest text              |

#### Slate Palette (Blue-Gray Tones)

| Figma Value | Token                                 | Usage                     |
| ----------- | ------------------------------------- | ------------------------- |
| `#F7F9FA`   | `capitalDesignTokens.color.slate50`   | Light backgrounds         |
| `#F0F2F4`   | `capitalDesignTokens.color.slate100`  | Subtle backgrounds        |
| `#D8DFE5`   | `capitalDesignTokens.color.slate200`  | Borders                   |
| `#BECBD6`   | `capitalDesignTokens.color.slate300`  | Dividers                  |
| `#9CB1C3`   | `capitalDesignTokens.color.slate400`  | Inactive elements         |
| `#8099AE`   | `capitalDesignTokens.color.slate500`  | Muted elements            |
| `#758CA0`   | `capitalDesignTokens.color.slate600`  | Secondary elements        |
| `#546574`   | `capitalDesignTokens.color.slate700`  | Text on light backgrounds |
| `#3F4C58`   | `capitalDesignTokens.color.slate800`  | Dark text                 |
| `#2B343D`   | `capitalDesignTokens.color.slate900`  | Primary dark text         |
| `#161C22`   | `capitalDesignTokens.color.slate1000` | Darkest slate             |

#### Semantic Colors

| Category    | Main                                  | Light                                 | Dark                                  | Usage                         |
| ----------- | ------------------------------------- | ------------------------------------- | ------------------------------------- | ----------------------------- |
| **Success** | `capitalDesignTokens.color.green500`  | `capitalDesignTokens.color.green100`  | `capitalDesignTokens.color.green700`  | Success states, confirmations |
| **Error**   | `capitalDesignTokens.color.red500`    | `capitalDesignTokens.color.red100`    | `capitalDesignTokens.color.red700`    | Errors, destructive actions   |
| **Warning** | `capitalDesignTokens.color.yellow500` | `capitalDesignTokens.color.yellow100` | `capitalDesignTokens.color.yellow700` | Warnings, cautions            |
| **Info**    | `capitalDesignTokens.color.blue500`   | `capitalDesignTokens.color.blue100`   | `capitalDesignTokens.color.blue700`   | Informational messages        |

#### Extended Color Palettes

The design system includes these full color palettes (50-1000 shades each):

- **Blue** - Primary information colors
- **Purple** - Brand accent colors
- **Violet** - Secondary brand colors
- **Magenta** - Tertiary brand colors
- **Pink** - Alert/notification colors
- **Port** - Warm accent colors
- **Red** - Error colors
- **Terracotta** - Warm neutrals
- **Orange** - Warning colors
- **Yellow** - Caution colors
- **Pear** - Success tints
- **Green** - Success colors
- **Sage** - Natural tones
- **Jade** - Accent greens
- **Turquoise** - Accent cyans
- **Cerulean** - Accent blues

See [Complete Token Reference](./complete-token-reference.md) for complete color listings.

#### Theme Palette Access (Preferred in Components)

```tsx
// Use theme.palette for MUI integration
<Box
  sx={{
    // Backgrounds
    bgcolor: theme => theme.palette.background.default,  // Page background
    bgcolor: theme => theme.palette.background.paper,    // Card/surface background

    // Text colors
    color: theme => theme.palette.text.primary,      // Primary text
    color: theme => theme.palette.text.secondary,    // Secondary text
    color: theme => theme.palette.text.disabled,     // Disabled text

    // Primary colors
    color: theme => theme.palette.primary.main,
    color: theme => theme.palette.primary.dark,
    color: theme => theme.palette.primary.light,
    color: theme => theme.palette.primary.contrastText,  // Text on primary color

    // Semantic colors
    bgcolor: theme => theme.palette.success.main,
    bgcolor: theme => theme.palette.error.main,
    bgcolor: theme => theme.palette.warning.main,
    bgcolor: theme => theme.palette.info.main,

    // Action colors
    bgcolor: theme => theme.palette.action.hover,        // Hover background
    bgcolor: theme => theme.palette.action.selected,     // Selected background
    bgcolor: theme => theme.palette.action.disabled,     // Disabled background
    borderColor: theme => theme.palette.action.disabledBackground,

    // Dividers
    borderColor: theme => theme.palette.divider,
  }}
>
```

### 2. Spacing

Capital Design System uses an 8px base unit for spacing:

| Figma Value | Token                 | Output | Common Usage                  |
| ----------- | --------------------- | ------ | ----------------------------- |
| `2px`       | `theme.spacing(0.25)` | 2px    | Micro spacing                 |
| `4px`       | `theme.spacing(0.5)`  | 4px    | Tight spacing, chips          |
| `6px`       | `theme.spacing(0.75)` | 6px    | Small gaps                    |
| `8px`       | `theme.spacing(1)`    | 8px    | Small gaps, icon padding      |
| `12px`      | `theme.spacing(1.5)`  | 12px   | Compact spacing               |
| `16px`      | `theme.spacing(2)`    | 16px   | Standard padding, gaps        |
| `20px`      | `theme.spacing(2.5)`  | 20px   | Medium spacing                |
| `24px`      | `theme.spacing(3)`    | 24px   | Card padding, section spacing |
| `32px`      | `theme.spacing(4)`    | 32px   | Large gaps, section padding   |
| `40px`      | `theme.spacing(5)`    | 40px   | Extra large spacing           |
| `48px`      | `theme.spacing(6)`    | 48px   | Page section spacing          |
| `56px`      | `theme.spacing(7)`    | 56px   | Large layout spacing          |
| `64px`      | `theme.spacing(8)`    | 64px   | Extra large layout spacing    |

**Formula**: `pixels / 8 = spacing units`

**Usage:**

```tsx
<Box
  sx={{
    padding: theme => theme.spacing(2),       // 16px
    margin: theme => theme.spacing(3),        // 24px
    gap: theme => theme.spacing(1.5),         // 12px
    paddingX: theme => theme.spacing(4),      // 32px horizontal
    paddingY: theme => theme.spacing(2),      // 16px vertical
    paddingTop: theme => theme.spacing(1),    // 8px top
    paddingBottom: theme => theme.spacing(1), // 8px bottom
  }}
>
```

### 3. Typography

| Figma Text Style | MUI Variant | Font Size       | Line Height | Weight | Usage                        |
| ---------------- | ----------- | --------------- | ----------- | ------ | ---------------------------- |
| Display Large    | `h1`        | 3rem (48px)     | 1.2         | 700    | Hero titles, landing pages   |
| Display Medium   | `h2`        | 2.5rem (40px)   | 1.2         | 700    | Page titles                  |
| Display Small    | `h3`        | 2rem (32px)     | 1.3         | 700    | Section titles               |
| Headline Large   | `h4`        | 1.75rem (28px)  | 1.4         | 600    | Card headers, modal titles   |
| Headline Medium  | `h5`        | 1.5rem (24px)   | 1.4         | 600    | Subsection headers           |
| Headline Small   | `h6`        | 1.25rem (20px)  | 1.5         | 600    | Component titles             |
| Body Large       | `body1`     | 1rem (16px)     | 1.5         | 400    | Primary body text            |
| Body Medium      | `body2`     | 0.875rem (14px) | 1.5         | 400    | Secondary text, descriptions |
| Label Large      | `button`    | 0.875rem (14px) | 1.75        | 500    | Button labels                |
| Label Small      | `caption`   | 0.75rem (12px)  | 1.66        | 400    | Captions, helper text        |
| Overline         | `overline`  | 0.75rem (12px)  | 2.66        | 400    | Category labels (uppercase)  |

**Usage:**

```tsx
import { Typography } from '@mui/material';

<Typography variant="h4">Section Title</Typography>
<Typography variant="body1">Primary body text</Typography>
<Typography variant="body2" color="text.secondary">
  Secondary text
</Typography>
<Typography variant="caption">Helper text</Typography>
```
