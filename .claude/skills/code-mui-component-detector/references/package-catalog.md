# OpenGov Component Package Catalog

Complete reference for all 14 OpenGov component packages with detection criteria, visual indicators, usage examples, and confidence scoring.

## Package Overview

| Package                                                             | Status        | Pattern Keywords                                            | Best For                                               |
| ------------------------------------------------------------------- | ------------- | ----------------------------------------------------------- | ------------------------------------------------------ |
| [@opengov/components-page-header](#page-header)                     | ✅ Production | page header, breadcrumbs, page title, header actions, stats | Page-level headers with title, navigation, and actions |
| [@opengov/components-nav-bar](#nav-bar)                             | ✅ Production | navigation, nav bar, top nav, app header                    | Top-level application navigation                       |
| [@opengov/components-drawer](#drawer)                               | ✅ Production | drawer, slide-out, side panel, details panel                | Side panels with content and actions                   |
| [@opengov/components-modal](#modal)                                 | ✅ Production | modal, dialog, popup, overlay                               | Centered dialogs requiring user action                 |
| [@opengov/components-toolbar](#toolbar)                             | ✅ Production | toolbar, search bar, filters, action bar                    | Search, filters, and actions above content             |
| [@opengov/components-pagination](#pagination)                       | ✅ Production | pagination, page numbers, next/previous                     | Navigating through paged content                       |
| [@opengov/components-result](#result)                               | ✅ Production | empty state, error state, no results, feedback              | User feedback screens                                  |
| [@opengov/components-ai-patterns](#ai-patterns)                     | ✅ Production | AI prompt, chat input, AI assistant                         | AI-powered inputs and chat interfaces                  |
| [@opengov/components-label-value-pair](#label-value-pair)           | ✅ Production | key-value, label-value, metadata, details                   | Structured data display                                |
| [@opengov/components-file-management](#file-management)             | ✅ Production | file upload, file list, attachments                         | File upload and management                             |
| [@opengov/components-account-number-input](#account-number-input)   | ✅ Production | account number, account input                               | Account number entry with formatting                   |
| [@opengov/components-project-account-input](#project-account-input) | ✅ Production | project account, account selector                           | Project/account selection                              |
| [@opengov/components-og-grid-table](#og-grid-table)                 | ✅ Production | data table, grid, AgGrid, complex table                     | Advanced data tables with sorting/filtering            |
| [@opengov/components-flexible-inquiry](#flexible-inquiry)           | ✅ Production | inquiry form, flexible form, dynamic form                   | Dynamic inquiry forms                                  |

---

## Package Overview

| Package                                                             | Status        | Pattern Keywords                                            | Best For                                               |
| ------------------------------------------------------------------- | ------------- | ----------------------------------------------------------- | ------------------------------------------------------ |
| [@opengov/components-page-header](#page-header)                     | ✅ Production | page header, breadcrumbs, page title, header actions, stats | Page-level headers with title, navigation, and actions |
| [@opengov/components-nav-bar](#nav-bar)                             | ✅ Production | navigation, nav bar, top nav, app header                    | Top-level application navigation                       |
| [@opengov/components-drawer](#drawer)                               | ✅ Production | drawer, slide-out, side panel, details panel                | Side panels with content and actions                   |
| [@opengov/components-modal](#modal)                                 | ✅ Production | modal, dialog, popup, overlay                               | Centered dialogs requiring user action                 |
| [@opengov/components-toolbar](#toolbar)                             | ✅ Production | toolbar, search bar, filters, action bar                    | Search, filters, and actions above content             |
| [@opengov/components-pagination](#pagination)                       | ✅ Production | pagination, page numbers, next/previous                     | Navigating through paged content                       |
| [@opengov/components-result](#result)                               | ✅ Production | empty state, error state, no results, feedback              | User feedback screens                                  |
| [@opengov/components-ai-patterns](#ai-patterns)                     | ✅ Production | AI prompt, chat input, AI assistant                         | AI-powered inputs and chat interfaces                  |
| [@opengov/components-label-value-pair](#label-value-pair)           | ✅ Production | key-value, label-value, metadata, details                   | Structured data display                                |
| [@opengov/components-file-management](#file-management)             | ✅ Production | file upload, file list, attachments                         | File upload and management                             |
| [@opengov/components-account-number-input](#account-number-input)   | ✅ Production | account number, account input                               | Account number entry with formatting                   |
| [@opengov/components-project-account-input](#project-account-input) | ✅ Production | project account, account selector                           | Project/account selection                              |
| [@opengov/components-og-grid-table](#og-grid-table)                 | ✅ Production | data table, grid, AgGrid, complex table                     | Advanced data tables with sorting/filtering            |
| [@opengov/components-flexible-inquiry](#flexible-inquiry)           | ✅ Production | inquiry form, flexible form, dynamic form                   | Dynamic inquiry forms                                  |

---

## Detailed Component Detection

### Page Header

**Package:** `@opengov/components-page-header`
**NPM:** `npm install @opengov/components-page-header`

#### Visual Indicators

- ✅ Located at top 15-20% of page/viewport
- ✅ Contains large heading text (28px+ / h1-h4 variant)
- ✅ Optional breadcrumb trail above title
- ✅ Action buttons aligned to top-right
- ✅ Optional stats/metrics row below title (3-5 key-value pairs)
- ✅ Optional status chip next to title
- ✅ Optional description text below title

#### Figma Layer Naming Patterns

- "Page Header", "Header", "Page Title"
- "Breadcrumbs", "Breadcrumb Trail", "Navigation"
- "Page Actions", "Header Actions", "Action Buttons"
- "Stats", "Metrics", "Key Metrics"

#### Detection Algorithm

```typescript
function detectPageHeader(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // Position check (top 20% of page)
  if (node.absoluteBoundingBox.y < viewportHeight * 0.2) {
    confidence += 25;
  }

  // Has large heading
  if (hasTextNode(node, { fontSize: '>= 28px' })) {
    confidence += 30;
  }

  // Has breadcrumbs
  if (hasBreadcrumbPattern(node)) {
    confidence += 15;
  }

  // Has action buttons in top-right
  if (hasButtonsAlignedRight(node)) {
    confidence += 15;
  }

  // Has stats row
  if (hasStatsPattern(node)) {
    confidence += 15;
  }

  return {
    pattern: 'PAGE_HEADER',
    confidence: confidence / 100,
    package: '@opengov/components-page-header',
    recommendation: confidence >= 70 ? 'high' : confidence >= 50 ? 'medium' : 'low'
  };
}
```

#### API Selection

**Use Configurable API when:**

- Standard layout (title at top, actions at right)
- Breadcrumbs above title
- Stats below description
- Actions are simple buttons
- **Confidence: 90%+ of use cases**

**Use Composable API when:**

- Custom content between sections
- Non-standard layout
- Custom action components
- Advanced customization needed
- **Confidence: 10% of use cases**

#### Example Usage

**Configurable API (Recommended):**

```tsx
import { PageHeader } from '@opengov/components-page-header';

<PageHeader
  title="User Management"
  description="Manage users and their permissions"
  breadcrumbs={[{ path: '/', title: 'Home' }, { path: '/admin', title: 'Admin' }, { title: 'User Management' }]}
  actions={[
    <Button key="add" variant="contained">
      Add User
    </Button>,
    <Button key="export" variant="outlined">
      Export
    </Button>
  ]}
  stats={[
    { label: 'Total Users', value: '1,234' },
    { label: 'Active', value: '89%' },
    { label: 'Pending', value: '45' }
  ]}
  status={{ label: 'Live', color: 'success' }}
/>;
```

**Composable API (Advanced):**

```tsx
import { PageHeaderComposable } from '@opengov/components-page-header';

<PageHeaderComposable>
  <PageHeaderComposable.Header
    actions={[
      <Button key="add" variant="contained">
        Add User
      </Button>
    ]}
  >
    <PageHeaderComposable.Breadcrumbs breadcrumbs={[{ path: '/', title: 'Home' }, { title: 'Users' }]} />
    <PageHeaderComposable.Title status={{ label: 'Active', color: 'success' }}>
      User Management
    </PageHeaderComposable.Title>
  </PageHeaderComposable.Header>
  <PageHeaderComposable.Description>Manage users and their permissions</PageHeaderComposable.Description>
  {/* Custom content */}
  <CustomComponent />
</PageHeaderComposable>;
```

---

### Nav Bar

**Package:** `@opengov/components-nav-bar`
**NPM:** `npm install @opengov/components-nav-bar`

#### Visual Indicators

- ✅ Horizontal bar spanning full width at very top of page
- ✅ Logo/brand on left side
- ✅ Navigation links in center or left
- ✅ User menu/profile on right
- ✅ Height typically 56-64px
- ✅ Dark or primary color background

#### Figma Layer Naming Patterns

- "Nav Bar", "Navigation Bar", "Top Navigation", "App Header"
- "Logo", "Brand"
- "Nav Links", "Navigation Items", "Menu Items"
- "User Menu", "Profile Menu", "Account Menu"

#### Detection Algorithm

```typescript
function detectNavBar(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // At very top of viewport
  if (node.absoluteBoundingBox.y < 10) {
    confidence += 30;
  }

  // Full width
  if (node.absoluteBoundingBox.width >= viewportWidth * 0.95) {
    confidence += 20;
  }

  // Has logo on left
  if (hasLogoOrBrand(node, 'left')) {
    confidence += 20;
  }

  // Has navigation links
  if (hasNavigationLinks(node)) {
    confidence += 20;
  }

  // Has user menu on right
  if (hasUserMenuPattern(node, 'right')) {
    confidence += 10;
  }

  return {
    pattern: 'NAV_BAR',
    confidence: confidence / 100,
    package: '@opengov/components-nav-bar'
  };
}
```

#### Example Usage

```tsx
import { NavBar } from '@opengov/components-nav-bar';

<NavBar
  logo={<Logo />}
  items={[
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Users', path: '/users' },
    { label: 'Reports', path: '/reports' }
  ]}
  userMenu={<UserMenu userName="John Doe" email="john@opengov.com" />}
/>;
```

---

### Drawer

**Package:** `@opengov/components-drawer`
**NPM:** `npm install @opengov/components-drawer`

#### Visual Indicators

- ✅ Positioned at right or left edge of viewport
- ✅ Width 30-50% of viewport (typically 420-600px)
- ✅ Close button (X) in top-right corner
- ✅ Header with title and optional description
- ✅ Scrollable content area
- ✅ Optional tabs below header
- ✅ Footer with action buttons (primary, secondary, destructive)
- ✅ Overlay/backdrop behind drawer

#### Figma Layer Naming Patterns

- "Drawer", "Side Panel", "Details Panel", "Slide Out"
- "Drawer Header", "Panel Header"
- "Drawer Content", "Panel Content"
- "Drawer Footer", "Panel Actions"
- "Close Button", "Dismiss"

#### Detection Algorithm

```typescript
function detectDrawer(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // Positioned at viewport edge
  const atEdge =
    node.absoluteBoundingBox.x <= 10 ||
    node.absoluteBoundingBox.x >= viewportWidth - node.absoluteBoundingBox.width - 10;

  if (atEdge) {
    confidence += 25;
  }

  // Width 30-50% of viewport
  const widthRatio = node.absoluteBoundingBox.width / viewportWidth;
  if (widthRatio >= 0.3 && widthRatio <= 0.5) {
    confidence += 20;
  }

  // Has close button
  if (hasCloseButton(node)) {
    confidence += 15;
  }

  // Has tabs
  if (hasTabsPattern(node)) {
    confidence += 15;
  }

  // Has footer with actions
  if (hasFooterActions(node)) {
    confidence += 15;
  }

  // Has header with title
  if (hasHeaderWithTitle(node)) {
    confidence += 10;
  }

  return {
    pattern: 'DRAWER',
    confidence: confidence / 100,
    package: '@opengov/components-drawer',
    variant: detectDrawerVariant(node) // temporary, persistent, permanent
  };
}
```

#### API Selection

**Use Configurable API when:**

- Standard drawer layout
- Simple title and description
- Standard tabs
- Standard action buttons

**Use Composable API when:**

- Custom header content
- Complex content layout
- Non-standard action arrangement

#### Example Usage

**Configurable API:**

```tsx
import { Drawer } from '@opengov/components-drawer';

const [open, setOpen] = useState(false);
const [selectedTab, setSelectedTab] = useState('details');

<Drawer
  open={open}
  onClose={() => setOpen(false)}
  title="User Details"
  description="View and edit user information"
  tabs={[
    { label: 'Details', value: 'details' },
    { label: 'Permissions', value: 'permissions' },
    { label: 'Activity', value: 'activity' }
  ]}
  selectedTab={selectedTab}
  onTabChange={setSelectedTab}
  primaryAction={{ label: 'Save', onClick: handleSave }}
  secondaryAction={{ label: 'Cancel', onClick: () => setOpen(false) }}
  destructiveAction={{ label: 'Delete', onClick: handleDelete }}
  variant="temporary"
  width={567}
>
  {/* Drawer content based on selectedTab */}
  {selectedTab === 'details' && <UserDetailsForm />}
  {selectedTab === 'permissions' && <PermissionsEditor />}
  {selectedTab === 'activity' && <ActivityLog />}
</Drawer>;
```

**Composable API:**

```tsx
import { DrawerComposable } from '@opengov/components-drawer';

<DrawerComposable open={open} onClose={() => setOpen(false)} variant="temporary">
  <DrawerComposable.Header
    title="Custom Drawer"
    description="With custom content"
    actions={<DrawerComposable.CloseAction onClick={() => setOpen(false)} />}
  />
  <DrawerComposable.Content>
    <DrawerComposable.Tabs tabs={[{ label: 'Tab 1', value: 'tab1' }]} value={selectedTab} onChange={setSelectedTab} />
    {/* Custom content */}
  </DrawerComposable.Content>
  <DrawerComposable.Actions destructiveAction={<Button color="error">Delete</Button>}>
    <Button>Cancel</Button>
    <Button variant="contained">Save</Button>
  </DrawerComposable.Actions>
</DrawerComposable>;
```

---

### Modal

**Package:** `@opengov/components-modal`
**NPM:** `npm install @opengov/components-modal`

#### Visual Indicators

- ✅ Centered in viewport
- ✅ Backdrop/overlay behind modal
- ✅ Width typically 400-600px (not full width)
- ✅ Title at top
- ✅ Content area in middle
- ✅ Action buttons at bottom
- ✅ Close button (X) in top-right
- ✅ Rounded corners
- ✅ Drop shadow/elevation

#### Figma Layer Naming Patterns

- "Modal", "Dialog", "Popup", "Alert Dialog"
- "Modal Header", "Dialog Title"
- "Modal Content", "Dialog Content"
- "Modal Actions", "Dialog Buttons"

#### Detection Algorithm

```typescript
function detectModal(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // Centered in viewport
  const centerX = node.absoluteBoundingBox.x + node.absoluteBoundingBox.width / 2;
  const viewportCenterX = viewportWidth / 2;

  if (Math.abs(centerX - viewportCenterX) < 100) {
    confidence += 25;
  }

  // Width 400-600px (not full width)
  if (node.absoluteBoundingBox.width >= 400 && node.absoluteBoundingBox.width <= 600) {
    confidence += 20;
  }

  // Has title
  if (hasTitle(node)) {
    confidence += 15;
  }

  // Has close button
  if (hasCloseButton(node)) {
    confidence += 15;
  }

  // Has action buttons at bottom
  if (hasFooterActions(node)) {
    confidence += 15;
  }

  // Has elevation/shadow
  if (hasElevation(node)) {
    confidence += 10;
  }

  return {
    pattern: 'MODAL',
    confidence: confidence / 100,
    package: '@opengov/components-modal'
  };
}
```

#### Example Usage

```tsx
import { Modal } from '@opengov/components-modal';

const [open, setOpen] = useState(false);

<Modal
  open={open}
  onClose={() => setOpen(false)}
  title="Delete User"
  size="medium"
  primaryAction={{ label: 'Delete', onClick: handleDelete, color: 'error' }}
  secondaryAction={{ label: 'Cancel', onClick: () => setOpen(false) }}
>
  <Typography>Are you sure you want to delete this user? This action cannot be undone.</Typography>
</Modal>;
```

---

### Toolbar

**Package:** `@opengov/components-toolbar`
**NPM:** `npm install @opengov/components-toolbar`

#### Visual Indicators

- ✅ Horizontal bar above content area
- ✅ Search input field (typically left or left-center)
- ✅ Filter controls (autocomplete, select, toggle group)
- ✅ Action buttons on right
- ✅ Height 48-56px
- ✅ Two variants:
  - **Primary**: White background, no border
  - **Secondary**: Gray background with border

#### Figma Layer Naming Patterns

- "Toolbar", "Search Bar", "Filter Bar", "Action Bar"
- "Search", "Search Input", "Search Field"
- "Filters", "Filter Controls"
- "Actions", "Action Buttons"
- "Toggle Group", "Filter Tabs"

#### Detection Algorithm

```typescript
function detectToolbar(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // Horizontal layout
  if (isHorizontalLayout(node)) {
    confidence += 20;
  }

  // Has search field
  if (hasSearchField(node)) {
    confidence += 25;
  }

  // Has filter controls (autocomplete, select, toggle)
  if (hasFilterControls(node)) {
    confidence += 20;
  }

  // Has action buttons
  if (hasActionButtons(node)) {
    confidence += 15;
  }

  // Above content area
  if (isAboveContentArea(node)) {
    confidence += 10;
  }

  // Standard height (48-56px)
  if (node.absoluteBoundingBox.height >= 48 && node.absoluteBoundingBox.height <= 56) {
    confidence += 10;
  }

  return {
    pattern: 'TOOLBAR',
    confidence: confidence / 100,
    package: '@opengov/components-toolbar',
    variant: detectToolbarVariant(node), // primary or secondary
    suggestedAPI: hasCustomContent(node) ? 'Composable' : 'Configurable'
  };
}
```

#### API Selection

**Use ConfigurableToolbar when:**

- Standard controls only (search, autocomplete, toggleGroup, actions)
- No custom content
- **90% of use cases**

**Use Toolbar (Composable) when:**

- Need custom components
- Non-standard layout
- Complex interactions
- **10% of use cases**

#### Example Usage

**Configurable API (Recommended):**

```tsx
import { ConfigurableToolbar } from '@opengov/components-toolbar';

const [searchValue, setSearchValue] = useState('');
const [department, setDepartment] = useState('');
const [filter, setFilter] = useState('all');

<ConfigurableToolbar
  variant="primary"
  search={{
    placeholder: 'Search users...',
    value: searchValue,
    onChange: setSearchValue,
    width: 288
  }}
  autocomplete={{
    options: ['Engineering', 'Marketing', 'Sales'],
    value: department,
    onChange: setDepartment,
    placeholder: 'Department',
    width: 139
  }}
  toggleGroup={{
    options: [
      { value: 'all', label: 'All' },
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Inactive' }
    ],
    value: filter,
    onChange: setFilter
  }}
  actions={[
    {
      label: 'Import',
      icon: <FileUpload />,
      onClick: handleImport,
      variant: 'text'
    },
    {
      label: 'Export',
      icon: <FileDownload />,
      onClick: handleExport,
      variant: 'text'
    }
  ]}
/>;
```

**Composable API (Advanced):**

```tsx
import { Toolbar } from '@opengov/components-toolbar';

<Toolbar variant="primary">
  <Toolbar.Container>
    <Toolbar.Search placeholder="Search..." value={search} onChange={setSearch} />
    <Toolbar.Autocomplete options={depts} placeholder="Department" />
    <Toolbar.ToggleGroup options={[...]} value={filter} onChange={setFilter} />
    {/* Custom component */}
    <CustomFilterComponent />
  </Toolbar.Container>

  <Toolbar.Actions>
    <Toolbar.Button icon={<FileUpload />}>Import</Toolbar.Button>
    <Toolbar.Button icon={<FileDownload />}>Export</Toolbar.Button>
    <Toolbar.IconButton icon={<Menu />} onClick={handleMenu} />
  </Toolbar.Actions>
</Toolbar>
```

---

### Pagination

**Package:** `@opengov/components-pagination`
**NPM:** `npm install @opengov/components-pagination`

#### Visual Indicators

- ✅ Located at bottom of table/list
- ✅ Page numbers (1, 2, 3...)
- ✅ Previous/Next buttons or arrows
- ✅ Optional "Rows per page" selector
- ✅ Optional total count display
- ✅ Centered or right-aligned

#### Figma Layer Naming Patterns

- "Pagination", "Page Navigation", "Pager"
- "Page Numbers", "Pages"
- "Previous", "Next", "Prev", "Next Page"

#### Detection Algorithm

```typescript
function detectPagination(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // At bottom of list/table
  if (isAtBottomOfContainer(node)) {
    confidence += 30;
  }

  // Has page numbers
  if (hasPageNumbers(node)) {
    confidence += 30;
  }

  // Has prev/next buttons
  if (hasPrevNextButtons(node)) {
    confidence += 25;
  }

  // Has rows per page selector
  if (hasRowsPerPageSelector(node)) {
    confidence += 15;
  }

  return {
    pattern: 'PAGINATION',
    confidence: confidence / 100,
    package: '@opengov/components-pagination'
  };
}
```

#### Example Usage

```tsx
import { Pagination } from '@opengov/components-pagination';

const [page, setPage] = useState(1);
const [rowsPerPage, setRowsPerPage] = useState(10);

<Pagination
  count={100}
  page={page}
  onPageChange={setPage}
  rowsPerPage={rowsPerPage}
  onRowsPerPageChange={setRowsPerPage}
  rowsPerPageOptions={[10, 25, 50, 100]}
/>;
```

---

### Result

**Package:** `@opengov/components-result`
**NPM:** `npm install @opengov/components-result`

#### Visual Indicators

- ✅ Large centered icon or illustration (100px+ size)
- ✅ Prominent heading text
- ✅ Optional description/body text
- ✅ Optional call-to-action button
- ✅ Centered layout with significant whitespace
- ✅ Minimal content (not a full page)
- ✅ Common types:
  - Empty state (no data)
  - Error state (something went wrong)
  - Success state (action completed)

#### Figma Layer Naming Patterns

- "Empty State", "No Results", "No Data"
- "Error State", "Error", "404"
- "Success State", "Success", "Complete"
- "Result", "Feedback", "Status"

#### Detection Algorithm

```typescript
function detectResult(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // Centered layout
  if (isCenteredInContainer(node)) {
    confidence += 25;
  }

  // Has large icon/illustration
  if (hasLargeIcon(node, { minSize: 100 })) {
    confidence += 30;
  }

  // Has heading + description pattern
  if (hasHeadingAndDescription(node)) {
    confidence += 20;
  }

  // Minimal content
  if (hasMinimalContent(node)) {
    confidence += 15;
  }

  // Has CTA button
  if (hasCTAButton(node)) {
    confidence += 10;
  }

  return {
    pattern: 'RESULT',
    confidence: confidence / 100,
    package: '@opengov/components-result',
    resultType: detectResultType(node) // empty, error, success
  };
}
```

#### Example Usage

```tsx
import { Result } from '@opengov/components-result';

// Empty State
<Result
  type="empty"
  icon={<NoDataIcon />}
  title="No users found"
  description="Try adjusting your filters or create a new user to get started."
  action={
    <Button variant="contained" onClick={handleCreateUser}>
      Create User
    </Button>
  }
/>

// Error State
<Result
  type="error"
  icon={<ErrorIcon />}
  title="Something went wrong"
  description="We encountered an error loading this page. Please try again."
  action={
    <Button variant="contained" onClick={handleRetry}>
      Retry
    </Button>
  }
/>

// Success State
<Result
  type="success"
  icon={<SuccessIcon />}
  title="User created successfully"
  description="The new user has been added to your organization."
  action={
    <Button variant="contained" onClick={handleViewUser}>
      View User
    </Button>
  }
/>
```

---

### AI Patterns

**Package:** `@opengov/components-ai-patterns`
**NPM:** `npm install @opengov/components-ai-patterns`

#### Visual Indicators

- ✅ Input field with AI-specific styling (gradient, glow effects)
- ✅ Send/submit button with AI icon
- ✅ Optional prompt suggestions/chips
- ✅ Chat bubble layout for responses
- ✅ Two layouts:
  - **Chat**: Vertical chat interface
  - **Inline**: Horizontal prompt bar

#### Figma Layer Naming Patterns

- "AI Input", "AI Prompt", "AI Assistant"
- "Chat Input", "Chat Interface"
- "Prompt", "AI Chat", "Assistant"

#### Detection Algorithm

```typescript
function detectAIPattern(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // Has "AI" in layer name
  if (node.name.toLowerCase().includes('ai')) {
    confidence += 30;
  }

  // Has gradient or special styling
  if (hasGradientOrGlow(node)) {
    confidence += 20;
  }

  // Has send button with AI icon
  if (hasSendButtonWithIcon(node)) {
    confidence += 20;
  }

  // Has chat bubble pattern
  if (hasChatBubblePattern(node)) {
    confidence += 20;
  }

  // Has prompt suggestions
  if (hasPromptSuggestions(node)) {
    confidence += 10;
  }

  return {
    pattern: 'AI_PATTERN',
    confidence: confidence / 100,
    package: '@opengov/components-ai-patterns',
    layout: detectAILayout(node) // chat or inline
  };
}
```

#### Example Usage

```tsx
import { AIPromptInput } from '@opengov/components-ai-patterns';

// Inline Layout
<AIPromptInput
  layout="inline"
  placeholder="Ask AI a question..."
  value={prompt}
  onChange={setPrompt}
  onSubmit={handleSubmit}
  suggestions={[
    'Summarize this document',
    'Generate a report',
    'Analyze trends'
  ]}
/>

// Chat Layout
<AIPromptInput
  layout="chat"
  placeholder="Type your message..."
  value={message}
  onChange={setMessage}
  onSubmit={handleSendMessage}
  messages={chatHistory}
/>
```

---

### Label Value Pair

**Package:** `@opengov/components-label-value-pair`
**NPM:** `npm install @opengov/components-label-value-pair`

#### Visual Indicators

- ✅ Label on left, value on right (or stacked vertically)
- ✅ Multiple pairs in a list/grid
- ✅ Optional chip display for values
- ✅ Consistent spacing between pairs
- ✅ Common on details/profile pages
- ✅ Two layouts:
  - **Inline**: Label and value side-by-side
  - **Stacked**: Label above value

#### Figma Layer Naming Patterns

- "Label Value", "Key Value", "Metadata", "Details"
- "Property", "Field", "Attribute"
- "Info Grid", "Details Grid"

#### Detection Algorithm

```typescript
function detectLabelValuePair(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // Has label-value pattern (text-text pairs)
  if (hasLabelValuePattern(node)) {
    confidence += 40;
  }

  // Multiple pairs in list/grid
  if (hasMultiplePairs(node)) {
    confidence += 25;
  }

  // Consistent spacing
  if (hasConsistentSpacing(node)) {
    confidence += 15;
  }

  // Has chip display
  if (hasChipDisplay(node)) {
    confidence += 10;
  }

  // In details/profile context
  if (isInDetailsContext(node)) {
    confidence += 10;
  }

  return {
    pattern: 'LABEL_VALUE_PAIR',
    confidence: confidence / 100,
    package: '@opengov/components-label-value-pair',
    layout: detectLayout(node) // inline or stacked
  };
}
```

#### Example Usage

```tsx
import { LabelValuePair } from '@opengov/components-label-value-pair';

// Single Pair
<LabelValuePair
  label="Status"
  value="Active"
  layout="inline"
  chip
/>

// Multiple Pairs
<Stack spacing={2}>
  <LabelValuePair label="Name" value="John Doe" layout="inline" />
  <LabelValuePair label="Email" value="john@example.com" layout="inline" />
  <LabelValuePair label="Department" value="Engineering" layout="inline" chip />
  <LabelValuePair label="Status" value="Active" layout="inline" chip />
</Stack>
```

---

### File Management

**Package:** `@opengov/components-file-management`
**NPM:** `npm install @opengov/components-file-management`

#### Visual Indicators

- ✅ File upload dropzone with dashed border
- ✅ List of uploaded files with cards/rows
- ✅ File icons based on type
- ✅ File size and metadata display
- ✅ Download/delete actions per file
- ✅ Progress indicators during upload

#### Figma Layer Naming Patterns

- "File Upload", "File Uploader", "Dropzone"
- "File List", "Uploaded Files", "Attachments"
- "File Card", "File Item"

#### Detection Algorithm

```typescript
function detectFileManagement(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // Has upload area with dashed border
  if (hasUploadDropzone(node)) {
    confidence += 30;
  }

  // Has file list/cards
  if (hasFileList(node)) {
    confidence += 30;
  }

  // Has file metadata (name, size, type)
  if (hasFileMetadata(node)) {
    confidence += 20;
  }

  // Has file actions (download, delete)
  if (hasFileActions(node)) {
    confidence += 20;
  }

  return {
    pattern: 'FILE_MANAGEMENT',
    confidence: confidence / 100,
    package: '@opengov/components-file-management'
  };
}
```

#### Example Usage

```tsx
import { FileUpload, FileList } from '@opengov/components-file-management';

const [files, setFiles] = useState([]);

<>
  <FileUpload
    onUpload={handleUpload}
    acceptedFileTypes={['.pdf', '.doc', '.docx']}
    maxSize={10} // MB
  />

  <FileList files={files} onDownload={handleDownload} onDelete={handleDelete} />
</>;
```

---

### Account Number Input

**Package:** `@opengov/components-account-number-input`
**NPM:** `npm install @opengov/components-account-number-input`

#### Visual Indicators

- ✅ Text input with special formatting
- ✅ Label indicates "Account Number"
- ✅ Mask/format pattern (e.g., XXX-XXX-XXXX)
- ✅ Validation feedback

#### Figma Layer Naming Patterns

- "Account Number", "Account Input"
- "Account Number Field"

#### Detection Algorithm

```typescript
function detectAccountNumberInput(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // Label contains "account number"
  if (hasLabel(node, /account number/i)) {
    confidence += 60;
  }

  // Has formatting/masking pattern
  if (hasFormattingPattern(node)) {
    confidence += 20;
  }

  // Is a text input field
  if (isTextInput(node)) {
    confidence += 20;
  }

  return {
    pattern: 'ACCOUNT_NUMBER_INPUT',
    confidence: confidence / 100,
    package: '@opengov/components-account-number-input'
  };
}
```

#### Example Usage

```tsx
import { AccountNumberInput } from '@opengov/components-account-number-input';

<AccountNumberInput
  label="Account Number"
  value={accountNumber}
  onChange={setAccountNumber}
  format="###-###-####"
  required
/>;
```

---

### Project Account Input

**Package:** `@opengov/components-project-account-input`
**NPM:** `npm install @opengov/components-project-account-input`

#### Visual Indicators

- ✅ Combination of dropdown + text input
- ✅ Label indicates "Project" or "Account"
- ✅ Hierarchical selection (project → account)

#### Figma Layer Naming Patterns

- "Project Account", "Project Selector"
- "Project Account Input"

#### Detection Algorithm

```typescript
function detectProjectAccountInput(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // Label contains "project" or "account"
  if (hasLabel(node, /project|account/i)) {
    confidence += 40;
  }

  // Has dropdown + input combination
  if (hasDropdownAndInput(node)) {
    confidence += 40;
  }

  // Has hierarchical structure
  if (hasHierarchicalPattern(node)) {
    confidence += 20;
  }

  return {
    pattern: 'PROJECT_ACCOUNT_INPUT',
    confidence: confidence / 100,
    package: '@opengov/components-project-account-input'
  };
}
```

#### Example Usage

```tsx
import { ProjectAccountInput } from '@opengov/components-project-account-input';

<ProjectAccountInput
  label="Project Account"
  projects={projectList}
  value={selectedAccount}
  onChange={setSelectedAccount}
  required
/>;
```

---

### OG Grid Table

**Package:** `@opengov/components-og-grid-table`
**NPM:** `npm install @opengov/components-og-grid-table`

#### Visual Indicators

- ✅ Multi-column data table
- ✅ Header row with column names
- ✅ Sortable columns (arrows in header)
- ✅ Filterable columns
- ✅ Row selection checkboxes
- ✅ Pagination at bottom
- ✅ Large number of rows (10+)
- ✅ Complex interactions (edit, delete, etc.)

#### Figma Layer Naming Patterns

- "Data Table", "Table", "Grid", "Data Grid"
- "Column Headers", "Table Headers"
- "Table Rows", "Data Rows"

#### Detection Algorithm

```typescript
function detectOgGridTable(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // Has grid/table structure
  if (hasGridLayout(node)) {
    confidence += 20;
  }

  // Has header row
  if (hasHeaderRow(node)) {
    confidence += 20;
  }

  // Has multiple rows (10+)
  if (getRowCount(node) >= 10) {
    confidence += 15;
  }

  // Has sort indicators
  if (hasSortableColumns(node)) {
    confidence += 15;
  }

  // Has row selection
  if (hasRowSelection(node)) {
    confidence += 10;
  }

  // Has pagination
  if (hasPagination(node)) {
    confidence += 10;
  }

  // Has complex interactions
  if (hasComplexInteractions(node)) {
    confidence += 10;
  }

  return {
    pattern: 'OG_GRID_TABLE',
    confidence: confidence / 100,
    package: '@opengov/components-og-grid-table',
    alternative: confidence < 60 ? 'MUI Table for simpler tables' : null
  };
}
```

#### Example Usage

```tsx
import { OgGridTable } from '@opengov/components-og-grid-table';

<OgGridTable
  columns={[
    { field: 'id', headerName: 'ID', width: 90 },
    { field: 'name', headerName: 'Name', width: 150, sortable: true },
    { field: 'email', headerName: 'Email', width: 200, sortable: true },
    { field: 'department', headerName: 'Department', width: 150, filterable: true },
    { field: 'status', headerName: 'Status', width: 120 }
  ]}
  rows={userData}
  pagination
  pageSize={25}
  rowSelection
  onRowSelectionChange={handleSelectionChange}
  checkboxSelection
/>;
```

**Alternative for Simple Tables:**

```tsx
import { Table, TableHead, TableBody, TableRow, TableCell } from '@mui/material';

<Table>
  <TableHead>
    <TableRow>
      <TableCell>Name</TableCell>
      <TableCell>Email</TableCell>
    </TableRow>
  </TableHead>
  <TableBody>
    {data.map((row) => (
      <TableRow key={row.id}>
        <TableCell>{row.name}</TableCell>
        <TableCell>{row.email}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>;
```

---

### Flexible Inquiry

**Package:** `@opengov/components-flexible-inquiry`
**NPM:** `npm install @opengov/components-flexible-inquiry`

#### Visual Indicators

- ✅ Dynamic form with conditional fields
- ✅ Multiple sections/steps
- ✅ Form builder-like interface
- ✅ Drag-and-drop or configurable fields

#### Figma Layer Naming Patterns

- "Inquiry", "Flexible Form", "Dynamic Form"
- "Form Builder", "Form Sections"

#### Detection Algorithm

```typescript
function detectFlexibleInquiry(node: FigmaNode): DetectionResult {
  let confidence = 0;

  // Has multiple form sections
  if (hasMultipleSections(node)) {
    confidence += 30;
  }

  // Has conditional fields
  if (hasConditionalFields(node)) {
    confidence += 30;
  }

  // Has form builder UI
  if (hasFormBuilderUI(node)) {
    confidence += 40;
  }

  return {
    pattern: 'FLEXIBLE_INQUIRY',
    confidence: confidence / 100,
    package: '@opengov/components-flexible-inquiry'
  };
}
```

#### Example Usage

```tsx
import { FlexibleInquiry } from '@opengov/components-flexible-inquiry';

<FlexibleInquiry
  sections={[
    {
      title: 'Personal Information',
      fields: [
        { type: 'text', label: 'Name', required: true },
        { type: 'email', label: 'Email', required: true }
      ]
    },
    {
      title: 'Additional Details',
      fields: [
        { type: 'select', label: 'Department', options: [...] },
        { type: 'textarea', label: 'Comments' }
      ]
    }
  ]}
  onSubmit={handleSubmit}
/>
```

---
