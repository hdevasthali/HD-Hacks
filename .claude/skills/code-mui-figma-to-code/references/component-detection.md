# Component Detection Workflow

Detailed workflow for detecting existing OpenGov components before generating custom code.

## Why Detection First?

Avoid reinventing the wheel by:

- Checking 14 existing OpenGov packages
- Using battle-tested, production-ready components
- Maintaining UI consistency across OpenGov apps
- Saving development time

## Detection Process

1. **Invoke code-mui-component-detector skill**

   ```
   The code-mui-component-detector analyzes:
   - Visual indicators (layout, positioning)
   - Structural patterns (component hierarchy)
   - Content patterns (breadcrumbs, search bars, etc.)
   - Naming conventions in Figma layers
   ```

2. **Review confidence scores**

   - 90-100%: Strong match - use immediately
   - 70-89%: Good match - confirm with user
   - 50-69%: Moderate match - present as option
   - <50%: Weak match - proceed with custom generation

3. **Present recommendations**
   - If match found: Installation command + usage example
   - If no match: Proceed with custom code generation

## High-Confidence Match Example

When code-mui-component-detector returns >80% confidence:

````markdown
## 🎯 Component Detection Results

Found 1 high-confidence match:

### Page Header (95% confidence) ✅

Package: @opengov/components-page-header (installed)
API: Configurable

**Usage:**

```tsx
import { PageHeaderConfigurable } from '@opengov/components-page-header';

<PageHeaderConfigurable
  title="User Management"
  breadcrumbs={[...]}
  actions={[...]}
/>
```
````

**Recommendation:** Use this package instead of generating custom code.

````

**Action:** Skip custom code generation, provide package usage.

## No Match Example

When no high-confidence match found:

```markdown
## 🎯 Component Detection Results

No high-confidence OpenGov package matches found.

**Recommendation:** Generate custom component using MUI primitives with Capital Design System tokens.

**Similar patterns:**
- PageHeader (45% confidence) - differs in layout
- Toolbar (38% confidence) - differs in functionality

**Proceeding with custom generation...**
````

**Action:** Continue with custom code generation workflow.

---

For complete component detection criteria, see [../code-mui-component-detector/SKILL.md](../../code-mui-component-detector/SKILL.md).
