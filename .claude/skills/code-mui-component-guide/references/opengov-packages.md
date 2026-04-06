# OpenGov Component Packages - Detailed Reference

Complete reference for all 14 OpenGov component packages with descriptions, usage examples, and when to use each.

## Package Philosophy

OpenGov packages provide:

- ✅ Complex, reusable UI patterns
- ✅ Composable + Configurable APIs
- ✅ Capital Design System compliance
- ✅ Production-ready, battle-tested components

Check these FIRST before building custom or using MUI complex components.

---

## OpenGov Packages - Use for Patterns

### When to Use OpenGov vs MUI

| If Figma Has...                          | First Choice                                | Fallback                               |
| ---------------------------------------- | ------------------------------------------- | -------------------------------------- |
| **Page header with breadcrumbs/actions** | `@opengov/components-page-header`           | MUI Box + Typography + Breadcrumbs     |
| **Top navigation bar**                   | `@opengov/components-nav-bar`               | MUI AppBar + Toolbar                   |
| **Side panel with tabs/actions**         | `@opengov/components-drawer`                | MUI Drawer                             |
| **Simple centered dialog**               | MUI Dialog                                  | `@opengov/components-modal` if complex |
| **Search + filters toolbar**             | `@opengov/components-toolbar`               | MUI Stack + TextField + Autocomplete   |
| **Page navigation**                      | `@opengov/components-pagination`            | MUI Pagination                         |
| **Empty state / error page**             | `@opengov/components-result`                | MUI Box + Typography + Icon            |
| **AI chat interface**                    | `@opengov/components-ai-patterns`           | Custom with MUI TextField              |
| **Key-value metadata display**           | `@opengov/components-label-value-pair`      | MUI Typography pairs                   |
| **File upload/management**               | `@opengov/components-file-management`       | Custom with MUI input                  |
| **Account number input**                 | `@opengov/components-account-number-input`  | MUI TextField with mask                |
| **Project/account selector**             | `@opengov/components-project-account-input` | MUI Select + TextField                 |
| **Complex data table**                   | `@opengov/components-og-grid-table`         | MUI Table (if simple)                  |
| **Dynamic form builder**                 | `@opengov/components-flexible-inquiry`      | Custom form with MUI inputs            |
| **Simple table**                         | MUI Table                                   | N/A                                    |
| **Simple list**                          | MUI List                                    | N/A                                    |
| **Form inputs**                          | MUI TextField/Select/etc                    | N/A                                    |
| **Buttons**                              | MUI Button                                  | N/A                                    |
| **Layout**                               | MUI Box/Stack/Grid                          | N/A                                    |

---
