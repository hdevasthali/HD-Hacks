# Quick Reference - OpenGov Component Detection

Fast lookup table for component detection decisions.

## Quick Reference Table

| If Figma Design Has...         | Use This Package                            | Confidence Indicator                   |
| ------------------------------ | ------------------------------------------- | -------------------------------------- |
| Page title + breadcrumbs       | `@opengov/components-page-header`           | Title at top + breadcrumb trail        |
| Top navigation bar             | `@opengov/components-nav-bar`               | Horizontal menu at top of app          |
| Side panel that slides in      | `@opengov/components-drawer`                | Panel from left/right edge             |
| Centered dialog/popup          | `@opengov/components-modal`                 | Overlay with centered content          |
| Search + filters above content | `@opengov/components-toolbar`               | Horizontal bar with search/filters     |
| Page navigation controls       | `@opengov/components-pagination`            | Prev/Next + page numbers               |
| Empty/error state screen       | `@opengov/components-result`                | Icon + message + action button         |
| AI chat or prompt input        | `@opengov/components-ai-patterns`           | Chat bubbles or prompt textarea        |
| Key-value data display         | `@opengov/components-label-value-pair`      | Label: Value pairs or chips            |
| File upload/attachments        | `@opengov/components-file-management`       | Upload button + file list              |
| Complex data table             | `@opengov/components-og-grid-table`         | Table with sorting/filtering/selection |
| Account number input           | `@opengov/components-account-number-input`  | Formatted account number field         |
| Project/account picker         | `@opengov/components-project-account-input` | Autocomplete or dropdown for accounts  |
| Dynamic inquiry form           | `@opengov/components-flexible-inquiry`      | Form with dynamic fields               |

## Version Information

All packages use semantic versioning (MAJOR.MINOR.PATCH). Check NPM for latest versions:

```bash
npm info @opengov/components-page-header version
```

Or view all OpenGov packages:

```bash
npm search @opengov/components-
```
