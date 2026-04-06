# Output Examples

Complete examples of generated component outputs.

## Example 1: Simple Component (Button Group)

````markdown
## Component Generated: ButtonGroup

Generated from Figma design with Capital Design System compliance.

### Files Created

- ButtonGroupConfigurable.tsx
- types.ts
- index.ts

### Usage

```tsx
import { ButtonGroupConfigurable } from './components/ButtonGroup';

<ButtonGroupConfigurable
  buttons={[
    { label: 'Save', onClick: handleSave, variant: 'contained' },
    { label: 'Cancel', onClick: handleCancel, variant: 'text' }
  ]}
  spacing={2}
/>;
```
````

## Example 2: Complex Component (Page Header)

````markdown
## Component Generated: PageHeader

### Files Created

- PageHeaderContext.tsx (Context provider)
- PageHeaderComposable.tsx (Composable API)
- PageHeaderConfigurable.tsx (Configurable API)
- types.ts
- index.ts

### Usage - Configurable API

```tsx
<PageHeaderConfigurable
  title="Dashboard"
  breadcrumbs={[...]}
  actions={[...]}
  stats={[...]}
/>
```
````

### Usage - Composable API

```tsx
<PageHeaderComposable>
  <PageHeaderComposable.Header actions={[...]}>
    <PageHeaderComposable.Breadcrumbs breadcrumbs={[...]} />
    <PageHeaderComposable.Title>Dashboard</PageHeaderComposable.Title>
  </PageHeaderComposable.Header>
  <PageHeaderComposable.Stats stats={[...]} />
</PageHeaderComposable>
```

---

For more examples, see the [pattern library](../../code-mui-layout-patterns/references/pattern-library.md).
