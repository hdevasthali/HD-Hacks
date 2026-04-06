## Testing Both APIs

```tsx
// ComponentComposable.test.tsx
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material';
import { capitalMuiTheme } from '@opengov/capital-mui-theme';
import { Component, ComponentTitle } from '../index';

const renderWithTheme = (component: React.ReactElement) => {
  return render(<ThemeProvider theme={capitalMuiTheme}>{component}</ThemeProvider>);
};

describe('Composable API', () => {
  it('renders title', () => {
    renderWithTheme(
      <Component>
        <ComponentTitle>Test Title</ComponentTitle>
      </Component>
    );

    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });

  it('adapts to compact variant', () => {
    renderWithTheme(
      <Component variant="compact">
        <ComponentTitle>Title</ComponentTitle>
      </Component>
    );

    const title = screen.getByText('Title');
    expect(title).toHaveClass('MuiTypography-h6'); // h6 for compact
  });
});

// ComponentConfigurable.test.tsx
describe('Configurable API', () => {
  it('renders with all props', () => {
    const handleClick = jest.fn();

    renderWithTheme(
      <ComponentConfigurable
        title="Test"
        description="Description"
        content={<div>Content</div>}
        actions={[{ label: 'Action', onClick: handleClick }]}
      />
    );

    expect(screen.getByText('Test')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.getByText('Action')).toBeInTheDocument();
  });
});
```
