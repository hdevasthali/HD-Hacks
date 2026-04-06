# Common Patterns

Cookbook of common Figma-to-code generation patterns.

## Pattern: Page Header with Actions

**Figma indicators:**

- Large title at top
- Breadcrumbs above title
- Action buttons aligned right

**Generated structure:**

- Use PageHeaderConfigurable if available
- Otherwise generate custom with Box + Stack + Typography

## Pattern: Sidebar with Tabs

**Figma indicators:**

- Panel at viewport edge (left/right)
- Tabs below header
- Close button

**Generated structure:**

- Use DrawerConfigurable if available
- Otherwise use MUI Drawer + Tabs

## Pattern: Data Table

**Figma indicators:**

- Grid layout with headers
- Multiple rows
- Sort/filter indicators

**Generated structure:**

- Use OgGridTable for complex tables (10+ rows, sorting, filtering)
- Use MUI Table for simple tables (<10 rows, no sorting)

## Pattern: Form Layout

**Figma indicators:**

- Vertical stack of input fields
- Labels above/beside inputs
- Submit button at bottom

**Generated structure:**

- Use Stack for vertical layout
- Use Grid for two-column forms
- Use MUI TextField, Select, etc.

---

For complete pattern library, see [../../code-mui-layout-patterns/references/pattern-library.md](../../code-mui-layout-patterns/references/pattern-library.md).
