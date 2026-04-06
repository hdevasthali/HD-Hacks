# Figma Best Practices for Code Generation

Structure your Figma designs for optimal code generation.

## Design Organization

### 1. Use Components

**✅ Do**: Create Figma components for reusable elements

```
Component: Button
  Variants: Primary, Secondary, Disabled
  Properties: Size (Small, Medium, Large)
```

**❌ Don't**: Use frames without component structure

```
Frame: Button 1
Frame: Button 2
Frame: Button 3
```

### 2. Name Layers Descriptively

**✅ Do**:

```
Header
├── Title
├── Description
├── Actions
│   ├── Primary Button
│   └── Secondary Button
└── Stats
```

**❌ Don't**:

```
Frame 1
├── Text 1
├── Text 2
└── Group 3
```

**Naming Conventions:**

- Use PascalCase: `PageHeader`, `ActionButton`
- Be specific: `UserAvatar` not `Image1`
- Indicate purpose: `CloseButton` not `Button3`

### 3. Use Auto Layout

**✅ Do**: Use Auto Layout for spacing and alignment

- Sets gap values that map to `theme.spacing()`
- Defines padding that becomes CSS padding
- Creates responsive behavior

**❌ Don't**: Manually position elements with absolute coordinates

**Auto Layout Benefits:**

- Spacing values map directly to design tokens
- Easier to maintain consistency
- Responsive by default

### 4. Create Variants

**✅ Do**: Use Figma variants for different states

```
Component: Alert
  Variant: severity (success, error, warning, info)
  Variant: variant (filled, outlined, standard)
```

**Generates**:

```tsx
<AlertConfigurable severity="success" variant="filled" />
```

### 5. Use Design System Colors

**✅ Do**: Use colors from Capital Design System variables

- Blurple 700 (#4B3FFF) for primary
- Slate palette for neutrals
- Semantic colors (green, red, yellow, blue)

**❌ Don't**: Use random hex colors

**Why**: map Figma colors to design tokens. Using Capital Design System colors ensures exact matches.

## Component Structure

### Composable Components

Structure components with clear sub-components:

```
PageHeader (Component)
├── Breadcrumbs (Component)
├── Title (Text)
├── Description (Text)
├── Actions (Frame with Auto Layout)
│   └── Button instances
└── Stats (Frame with Auto Layout)
    └── Stat items
```

**Maps to**:

```tsx
<PageHeader>
  <PageHeaderBreadcrumbs />
  <PageHeaderTitle />
  <PageHeaderDescription />
  <PageHeaderActions>
    <Button />
  </PageHeaderActions>
  <PageHeaderStats />
</PageHeader>
```

### Interactive States

Create variants for all interactive states:

```
Button (Component)
  Property: state
    - default
    - hover
    - focus
    - disabled
    - active/pressed
```

## Design Tokens

### Colors

**Use Variables:**

```
Primary/Main → Blurple 700
Text/Primary → Slate 900
Background/Default → Slate 50
```

**Avoid:**

- One-off colors not in design system
- Opacity/transparency (use solid colors from palette)

### Spacing

**Use 8px Grid:**

- 8px, 16px, 24px, 32px, 40px, 48px
- Avoid: 15px, 22px, 37px (non-standard)

**Auto Layout Gap:**

- Set gap to multiples of 8
- Maps directly to `theme.spacing(n)`

### Typography

**Use Text Styles:**

```
Display Large → h1 (48px, Bold)
Headline Large → h4 (28px, SemiBold)
Body Large → body1 (16px, Regular)
Body Medium → body2 (14px, Regular)
```

**Avoid:**

- Custom font sizes not in design system
- Arbitrary font weights

## Patterns to Avoid

### ❌ Absolute Positioning

```
Element at X: 247, Y: 398
```

**Instead**: Use Auto Layout with proper spacing

### ❌ Flattened Layers

```
Frame
└── Combined shape (everything merged)
```

**Instead**: Keep logical structure with named layers

### ❌ Inconsistent Spacing

```
Gap 1: 15px
Gap 2: 18px
Gap 3: 14px
```

**Instead**: Use 8px multiples (8, 16, 24)

### ❌ Ungrouped Elements

```
Button text
Button background
Button icon
(all separate, ungroup ed)
```

**Instead**: Group into component with Auto Layout

## Annotating for Development

### Add Descriptions

```
Component: PageHeader
Description: "Standard page header with title, breadcrumbs, and actions"
```

### Document Variants

```
Property: variant
- default: "Standard appearance"
- compact: "Reduced padding and smaller text"
- detailed: "Includes description and stats"
```

### Note Interactions

```
Button: "Opens user settings modal"
IconButton: "Toggles navigation menu"
```

## Checking Before Handoff

### Pre-Generation Checklist

- [ ] All components properly named
- [ ] Auto Layout used for spacing
- [ ] Colors from Capital Design System
- [ ] Spacing uses 8px multiples
- [ ] Typography uses design system text styles
- [ ] Interactive states included as variants
- [ ] Logical layer hierarchy
- [ ] No absolute positioning
- [ ] No arbitrary colors or spacing

### Validation

**Run through CDS:**

1. Generate component
2. Check token mapping report
3. Fix any unmapped values in Figma
4. Regenerate

## Example: Well-Structured Component

```
✅ Good Figma Structure:

Alert (Component)
  Properties:
    - severity: success | error | warning | info
    - variant: filled | outlined | standard

  Structure:
  Alert Container (Auto Layout, horizontal, gap: 12px, padding: 16px)
  ├── Icon (Component instance from Icons library)
  ├── Content (Auto Layout, vertical, gap: 4px)
  │   ├── Title (Text, style: Body Large/SemiBold)
  │   └── Description (Text, style: Body Medium/Regular)
  └── Actions (Auto Layout, horizontal, gap: 8px)
      ├── Primary Action (Button component)
      └── Close Button (IconButton component)

  Colors:
  - Background: Semantic color variables (success/100, error/100, etc.)
  - Icon: Semantic color variables (success/700, error/700, etc.)
  - Text: Slate 900 (text/primary)
  - Border: Semantic color variables (when outlined)

  Spacing:
  - Container padding: 16px (theme.spacing(2))
  - Gap between elements: 12px (theme.spacing(1.5))
  - Gap between actions: 8px (theme.spacing(1))
```

**Generates**:

```tsx
<AlertConfigurable
  severity="success"
  variant="filled"
  title="Success!"
  description="Your changes have been saved"
  actions={[{ label: 'View', onClick: handleView }]}
/>
```

## Resources

- [Capital Design System Figma](https://www.figma.com/file/uj0cIdPEMdiOk3HOP0xdrn/CDS-2.0)
- [Figma Auto Layout Guide](https://help.figma.com/hc/en-us/articles/360040451373)
- [Figma Components Best Practices](https://help.figma.com/hc/en-us/articles/360038662654)

## Tips

1. **Start with Design System**: Use existing Capital Design System components when possible
2. **Name Everything**: Clear names = better generated code
3. **Use Auto Layout**: Spacing maps directly to theme tokens
4. **Create Variants**: All states and options as Figma variants
5. **Stick to 8px Grid**: Non-standard spacing = flagged in validation
6. **Use Variables**: Capital Design System color variables ensure exact token matches
7. **Document**: Add descriptions to components
8. **Test Generation**: Run through CDS early, iterate on Figma
