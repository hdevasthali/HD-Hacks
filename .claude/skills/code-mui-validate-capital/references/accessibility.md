# Accessibility Standards

OpenGov components must meet **WCAG 2.1 Level AA** compliance standards.

## Requirements

### 1. Keyboard Navigation

**All interactive elements must be keyboard accessible:**

✅ Tab order is logical and follows visual flow
✅ Enter or Space activates buttons/links
✅ Arrow keys navigate within components (lists, menus)
✅ Escape closes modals and dropdowns
✅ Focus is trapped in modals
✅ Focus indicators are clearly visible

**Implementation:**

```tsx
// Button - already accessible
<Button onClick={handleClick}>Click Me</Button>

// Custom interactive element - add keyboard support
<Box
  role="button"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  }}
  onClick={handleClick}
  sx={{
    cursor: 'pointer',
    '&:focus': {
      outline: theme => `2px solid ${theme.palette.primary.main}`,
      outlineOffset: 2,
    },
  }}
>
  Custom Button
</Box>
```

### 2. Color Contrast

**WCAG 2.1 AA Contrast Requirements:**

- Body text (< 18pt regular, < 14pt bold): **4.5:1** minimum
- Large text (≥ 18pt regular, ≥ 14pt bold): **3:1** minimum
- Interactive elements: **3:1** minimum

**Capital Design System tokens meet these requirements:**

```tsx
// ✅ High contrast combinations
<Box sx={{
  bgcolor: theme => theme.palette.background.paper,    // White
  color: theme => theme.palette.text.primary,          // Slate 900 (high contrast)
}}>

<Box sx={{
  bgcolor: theme => theme.palette.primary.main,        // Blurple 700
  color: theme => theme.palette.primary.contrastText,  // White (guaranteed contrast)
}}>

// ⚠️ Check contrast for custom combinations
<Box sx={{
  bgcolor: theme => theme.palette.grey[100],  // Light gray
  color: theme => theme.palette.grey[400],    // May not meet 4.5:1 for body text
}}>
```

**Testing Tools:**

- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
- Chrome DevTools Accessibility Panel
- axe DevTools browser extension

### 3. ARIA Attributes

**Required ARIA patterns:**

#### Buttons

```tsx
// Button with icon only - needs aria-label
<IconButton aria-label="Close dialog">
  <CloseIcon />
</IconButton>

// Button with visible text - no aria-label needed
<Button>Close</Button>

// Expandable button
<Button
  aria-expanded={isOpen}
  aria-controls="menu-id"
  onClick={handleToggle}
>
  Menu
</Button>
```

#### Form Fields

```tsx
// Label association
<TextField
  id="email"
  label="Email Address"
  aria-describedby="email-helper"
  required
  aria-required="true"
/>
<FormHelperText id="email-helper">
  We'll never share your email
</FormHelperText>

// Error states
<TextField
  error
  aria-invalid="true"
  aria-describedby="email-error"
/>
<FormHelperText id="email-error" error>
  Invalid email format
</FormHelperText>
```

#### Live Regions

```tsx
// Loading state
<Box role="status" aria-live="polite" aria-busy={isLoading}>
  {isLoading ? 'Loading...' : content}
</Box>

// Error alert
<Alert severity="error" role="alert" aria-live="assertive">
  An error occurred. Please try again.
</Alert>

// Success message
<Snackbar
  open={showSuccess}
  message="Settings saved successfully"
  role="status"
  aria-live="polite"
/>
```

#### Dialogs/Modals

```tsx
<Dialog open={isOpen} onClose={handleClose} aria-labelledby="dialog-title" aria-describedby="dialog-description">
  <DialogTitle id="dialog-title">Confirm Action</DialogTitle>
  <DialogContent>
    <Typography id="dialog-description">Are you sure you want to proceed?</Typography>
  </DialogContent>
  <DialogActions>
    <Button onClick={handleClose}>Cancel</Button>
    <Button onClick={handleConfirm} autoFocus>
      Confirm
    </Button>
  </DialogActions>
</Dialog>
```

### 4. Semantic HTML

**Use semantic elements:**

```tsx
// ✅ Good - semantic HTML
<nav>
  <ul>
    <li><a href="/home">Home</a></li>
    <li><a href="/about">About</a></li>
  </ul>
</nav>

<main>
  <article>
    <h1>Page Title</h1>
    <p>Content</p>
  </article>
</main>

<button onClick={handleClick}>Submit</button>

// ❌ Bad - divs for everything
<div onClick={handleClick}>Submit</div>  // Use <button>
<div>
  <span>Link</span>  // Use <a> or <button>
</div>
```

### 5. Heading Hierarchy

**Maintain logical heading order:**

```tsx
// ✅ Good - logical hierarchy
<Box>
  <Typography variant="h1">Page Title</Typography>  {/* h1 */}

  <Typography variant="h2">Section 1</Typography>  {/* h2 */}
  <Typography variant="body1">Content...</Typography>

  <Typography variant="h3">Subsection 1.1</Typography>  {/* h3 */}
  <Typography variant="body1">Content...</Typography>

  <Typography variant="h2">Section 2</Typography>  {/* h2 */}
  <Typography variant="body1">Content...</Typography>
</Box>

// ❌ Bad - skipping levels
<Box>
  <Typography variant="h1">Page Title</Typography>
  <Typography variant="h4">Section</Typography>  {/* Skipped h2, h3 */}
</Box>
```

### 6. Focus Management

**Modal Focus Trapping:**

```tsx
import { Dialog } from '@mui/material';

// MUI Dialog handles focus trapping automatically
<Dialog open={isOpen} onClose={handleClose}>
  <DialogTitle>Title</DialogTitle>
  <DialogContent>
    <TextField autoFocus /> {/* Focus first field */}
  </DialogContent>
  <DialogActions>
    <Button onClick={handleClose}>Close</Button>
  </DialogActions>
</Dialog>;
```

**Programmatic Focus:**

```tsx
import { useRef, useEffect } from 'react';

function MyComponent() {
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus first input when component mounts
    firstInputRef.current?.focus();
  }, []);

  return <TextField inputRef={firstInputRef} label="First Name" />;
}
```

### 7. Images and Media

```tsx
// Decorative image
<img src="decoration.png" alt="" role="presentation" />

// Meaningful image
<img src="chart.png" alt="Sales increased 25% in Q4 2023" />

// Icon with meaning
<SvgIcon aria-label="Warning">
  <WarningIcon />
</SvgIcon>

// Icon in button (button has label, icon is decorative)
<Button>
  <SaveIcon aria-hidden="true" />
  Save
</Button>
```

## Testing

### Automated Testing

```tsx
import { axe, toHaveNoViolations } from 'jest-axe';
import { render } from '@testing-library/react';

expect.extend(toHaveNoViolations);

it('has no accessibility violations', async () => {
  const { container } = render(<MyComponent />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

**Install jest-axe:**

```bash
npm install --save-dev jest-axe @axe-core/react
```

### Manual Testing

1. **Keyboard Only Navigation**

   - Unplug mouse
   - Navigate entire app with keyboard
   - All functionality accessible?

2. **Screen Reader Testing**

   - macOS: VoiceOver (Cmd + F5)
   - Windows: NVDA (free) or JAWS
   - Test all interactive elements
   - Verify announcements make sense

3. **Zoom Testing**

   - Zoom to 200%
   - All content visible?
   - No horizontal scrolling?

4. **Color Contrast**
   - Use browser DevTools
   - Check all text/background combinations
   - Verify 4.5:1 for body text, 3:1 for large text

## Tools

- **axe DevTools** - Browser extension for accessibility audits
- **Lighthouse** - Built into Chrome DevTools
- **WAVE** - Web accessibility evaluation tool
- **Color Contrast Analyzer** - Desktop app for contrast checking
- **Screen Readers**:
  - VoiceOver (macOS/iOS) - Built-in
  - NVDA (Windows) - Free
  - JAWS (Windows) - Commercial

## Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [MDN Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)
- [MUI Accessibility Guide](https://mui.com/material-ui/guides/accessibility/)
- [WebAIM](https://webaim.org/)
- [A11y Project](https://www.a11yproject.com/)

## Quick Checklist

Before deploying:

- [ ] All interactive elements keyboard accessible
- [ ] Tab order is logical
- [ ] Focus indicators visible
- [ ] Color contrast meets 4.5:1 (body) / 3:1 (large text)
- [ ] ARIA labels on icon-only buttons
- [ ] Form fields have associated labels
- [ ] Error messages programmatically associated
- [ ] Modals trap focus
- [ ] Heading hierarchy is logical (no skipped levels)
- [ ] Semantic HTML used (button, nav, main, etc.)
- [ ] Images have alt text (or alt="" if decorative)
- [ ] Tested with keyboard only
- [ ] Tested with screen reader
- [ ] Tested at 200% zoom
- [ ] Automated tests pass (jest-axe)
