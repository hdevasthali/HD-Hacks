---
name: code-mui-component-detector
description: Detect which OpenGov component packages (@opengov/components-*) match Figma designs. Use when analyzing Figma designs, checking for existing components, or determining if a custom component should be built. Returns confidence scores, package names, API recommendations, and code examples.
license: PROPRIETARY
metadata:
  author: OpenGov Platform Shared Components Team
  version: '3.1.0'
compatibility: Requires access to package.json and node_modules to verify installed packages
---

# Component Detector - Detect OpenGov Component Packages

Analyze Figma designs and detect which OpenGov component packages match the design patterns.

## When to Invoke

This skill is automatically triggered when:

- The `code-mui-figma-to-code` skill is analyzing a Figma design
- User asks "what component package should I use?"
- User asks "does an OpenGov component exist for this design?"
- User wants to know if they should use an existing package vs. building custom

## Overview

This skill analyzes Figma designs and matches them against 14 OpenGov component packages using visual pattern recognition, structural analysis, and confidence scoring. It helps developers:

- Avoid reinventing the wheel by identifying existing packages
- Choose between Configurable vs Composable APIs
- Know whether packages are installed or need installation
- Get working code examples immediately

**Complete package catalog:** See [references/package-catalog.md](references/package-catalog.md) for detailed detection criteria for all 14 packages.

**Quick lookup:** See [references/quick-reference.md](references/quick-reference.md) for a fast decision table.

---

## Detection Workflow

### Step 1: Analyze Figma Design

Extract from Figma:

- Component location (header, sidebar, main content, overlay)
- Visual hierarchy (heading sizes, spacing patterns)
- Interactive elements (buttons, inputs, navigation)
- Content patterns (breadcrumbs, search bars, data tables)
- State variations (empty, error, loading)

### Step 2: Match Against Patterns

For each of the 14 OpenGov packages:

1. **Check visual indicators** (layout, typography, spacing)
2. **Identify structural patterns** (component hierarchy)
3. **Score confidence** (0-100%) based on matched criteria
4. **Extract props** from Figma properties

Refer to [package-catalog.md](references/package-catalog.md) for complete pattern matching criteria.

### Step 3: Check Installation Status

```bash
# Check if package exists in package.json
grep "@opengov/components-page-header" package.json

# Verify in node_modules
ls node_modules/@opengov/components-page-header
```

### Step 4: Generate Detection Results

Return findings in the standard format below.

---

## Output Format

Always return detection results in this format:

````markdown
## 🎯 Component Detection Results

Found [N] high-confidence matches:

### 1. [Pattern Name] ([confidence]% confidence) [✅ installed | ⚠️ not installed]

**Package:** `@opengov/[package-name]`
**API:** [Configurable | Composable]
**Reason:** [Why this was detected]

**Install command** (if not installed):

```bash
npm install @opengov/[package-name]
```

**Usage:**

```tsx
[code example with extracted props from Figma]
```

**Alternative:** [MUI or custom approach if applicable]

---

[Repeat for each detected pattern]

## Summary

- ✅ [N] packages already installed
- ⚠️ [N] packages need installation
- 📦 Estimated implementation time: [X] minutes

**Next steps:**

1. [Action items based on detection results]
````

---

## Detection Confidence Levels

| Confidence    | Recommendation Action                                                         |
| ------------- | ----------------------------------------------------------------------------- |
| **90-100%**   | Strong recommendation - Generate code immediately with this package           |
| **70-89%**    | Good recommendation - Ask user to confirm before generating                   |
| **50-69%**    | Moderate match - Present as option along with alternatives                    |
| **Below 50%** | Weak match - Don't recommend, suggest custom implementation or MUI components |

---

## Multi-Pattern Detection

When multiple patterns are detected in a single Figma design:

1. **Sort by confidence** (highest first)
2. **Check for parent-child relationships** (e.g., PageHeader contains Breadcrumbs)
3. **Combine recommendations** for complete implementation
4. **Highlight dependencies** (e.g., "Install 3 packages for full implementation")

**Example Output:**

```markdown
## 🎯 Pattern Detection Results

Found 3 high-confidence component matches:

### 1. Page Header (95% confidence) ✅

Package: @opengov/components-page-header (installed)

### 2. Toolbar (88% confidence) ⚠️

Package: @opengov/components-toolbar (not installed)
Install: `npm install @opengov/components-toolbar`

### 3. Data Table (85% confidence) ✅

Package: @opengov/components-og-grid-table (installed)

**Implementation Plan:**

1. Install @opengov/components-toolbar
2. Generate PageHeader + Toolbar + OgGridTable
3. Estimated time: 20 minutes
```

---

## Package Installation Check

Before recommending a package, verify installation status:

### Check package.json

```bash
# Single package
grep "components-page-header" package.json

# All OpenGov packages
grep "@opengov/components-" package.json
```

### Check node_modules

```bash
# Verify installation
ls node_modules/@opengov/ | grep components-
```

### Installation commands

**Individual package:**

```bash
npm install @opengov/components-page-header
```

**Multiple packages:**

```bash
npm install \
  @opengov/components-page-header \
  @opengov/components-toolbar \
  @opengov/components-modal
```

**With yarn:**

```bash
yarn add @opengov/components-page-header
```

---

## Best Practices

### 1. Prefer existing packages over custom components

- Faster implementation
- Consistent UI/UX across OpenGov apps
- Maintained by Platform Shared Components team
- Battle-tested in production

### 2. Consider package complexity

- Simple patterns (button, input) → Use MUI directly
- Complex patterns (page headers, toolbars) → Use OpenGov packages

### 3. Check for multiple matches

- Figma designs often contain multiple component patterns
- Detect all high-confidence matches (>70%)
- Provide complete implementation plan

### 4. Respect confidence thresholds

- **>90%**: Recommend immediately
- **70-89%**: Ask for confirmation
- **50-69%**: Show as option with alternatives
- **<50%**: Don't recommend

### 5. Provide alternatives

- Always mention MUI or custom alternatives
- Help developers make informed decisions

---

## Reference Documentation

- **[Package Catalog](references/package-catalog.md)** - Complete detection criteria for all 14 packages
- **[Quick Reference](references/quick-reference.md)** - Fast lookup table for quick decisions

---

## Example Usage

**User request:**

> "Check if there's an OpenGov component for this Figma design"

**Detection process:**

1. Analyze Figma design structure
2. Match against 14 package patterns
3. Calculate confidence scores
4. Check installation status
5. Return formatted results with recommendations

**Output:**

> Found 2 high-confidence matches: PageHeader (95%), Toolbar (82%)
> Recommendation: Use both packages for complete implementation
