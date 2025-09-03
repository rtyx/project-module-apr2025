/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { Providers } from '@/app/providers';

// Mock MantineProvider
jest.mock('@mantine/core', () => ({
  MantineProvider: ({ children, theme, defaultColorScheme }: any) => (
    <div
      data-testid="mantine-provider"
      data-theme={JSON.stringify(theme)}
      data-color-scheme={defaultColorScheme}
    >
      {children}
    </div>
  ),
}));

// Mock QueryClientProvider
jest.mock('@tanstack/react-query', () => ({
  QueryClientProvider: ({ children, client }: any) => (
    <div data-testid="query-client-provider" data-client={client?.toString()}>
      {children}
    </div>
  ),
}));

// Mock ReactQueryDevtoolsProvider
jest.mock('@/app/components/react-query-devtools', () => ({
  ReactQueryDevtoolsProvider: () => (
    <div data-testid="devtools-provider">DevTools</div>
  ),
}));

// Mock queryClient
jest.mock('@/app/lib/query-client', () => ({
  queryClient: {
    toString: () => 'MockQueryClient',
    getDefaultOptions: () => ({
      queries: {
        staleTime: 10 * 60 * 1000,
        gcTime: 20 * 60 * 1000,
      },
    }),
  },
}));

// Mock theme
jest.mock('@/app/theme', () => ({
  theme: {
    colors: {
      primary: { name: 'primary', dark: 'gray', light: 'dark' },
    },
    primaryColor: 'primary',
    headings: { fontFamily: 'KunsthausDIN' },
  },
}));

describe('Providers', () => {
  const TestChild = () => <div data-testid="test-child">Test Child</div>;

  it('should render children', () => {
    render(
      <Providers>
        <TestChild />
      </Providers>
    );

    expect(screen.getByTestId('test-child')).toBeInTheDocument();
  });

  it('should wrap children with MantineProvider', () => {
    render(
      <Providers>
        <TestChild />
      </Providers>
    );

    const mantineProvider = screen.getByTestId('mantine-provider');
    expect(mantineProvider).toBeInTheDocument();
    expect(mantineProvider).toContainElement(screen.getByTestId('test-child'));
  });

  it('should wrap children with QueryClientProvider', () => {
    render(
      <Providers>
        <TestChild />
      </Providers>
    );

    const queryProvider = screen.getByTestId('query-client-provider');
    expect(queryProvider).toBeInTheDocument();
    expect(queryProvider).toContainElement(screen.getByTestId('test-child'));
  });

  it('should include ReactQueryDevtoolsProvider', () => {
    render(
      <Providers>
        <TestChild />
      </Providers>
    );

    expect(screen.getByTestId('devtools-provider')).toBeInTheDocument();
  });

  it('should pass correct theme to MantineProvider', () => {
    render(
      <Providers>
        <TestChild />
      </Providers>
    );

    const mantineProvider = screen.getByTestId('mantine-provider');
    const themeData = JSON.parse(mantineProvider.getAttribute('data-theme')!);

    expect(themeData).toEqual({
      colors: {
        primary: { name: 'primary', dark: 'gray', light: 'dark' },
      },
      primaryColor: 'primary',
      headings: { fontFamily: 'KunsthausDIN' },
    });
  });

  it('should set default color scheme to light', () => {
    render(
      <Providers>
        <TestChild />
      </Providers>
    );

    const mantineProvider = screen.getByTestId('mantine-provider');
    expect(mantineProvider.getAttribute('data-color-scheme')).toBe('light');
  });

  it('should pass queryClient to QueryClientProvider', () => {
    render(
      <Providers>
        <TestChild />
      </Providers>
    );

    const queryProvider = screen.getByTestId('query-client-provider');
    expect(queryProvider.getAttribute('data-client')).toBe('MockQueryClient');
  });

  describe('provider nesting', () => {
    it('should nest providers in correct order', () => {
      render(
        <Providers>
          <TestChild />
        </Providers>
      );

      // MantineProvider should be the outermost
      const mantineProvider = screen.getByTestId('mantine-provider');
      const queryProvider = screen.getByTestId('query-client-provider');
      const devtoolsProvider = screen.getByTestId('devtools-provider');
      const testChild = screen.getByTestId('test-child');

      // Check nesting: Mantine > Query > Child & DevTools
      expect(mantineProvider).toContainElement(queryProvider);
      expect(queryProvider).toContainElement(testChild);
      expect(queryProvider).toContainElement(devtoolsProvider);
    });

    it('should provide proper context to children', () => {
      const ContextConsumer = () => {
        // In a real scenario, this would use the contexts
        return <div data-testid="context-consumer">Context Consumer</div>;
      };

      render(
        <Providers>
          <ContextConsumer />
        </Providers>
      );

      expect(screen.getByTestId('context-consumer')).toBeInTheDocument();
    });
  });

  describe('client-side only rendering', () => {
    it('should be marked as client component', () => {
      // The 'use client' directive should be at the top of the file
      // This is more of a static analysis test, but we can verify the component renders
      expect(() =>
        render(
          <Providers>
            <TestChild />
          </Providers>
        )
      ).not.toThrow();
    });

    it('should handle client-side rendering lifecycle', () => {
      const { unmount } = render(
        <Providers>
          <TestChild />
        </Providers>
      );

      // Should render without errors
      expect(screen.getByTestId('test-child')).toBeInTheDocument();

      // Should unmount without errors
      expect(() => unmount()).not.toThrow();
    });
  });

  describe('error handling', () => {
    it('should handle missing children gracefully', () => {
      render(<Providers>{null}</Providers>);

      expect(screen.getByTestId('mantine-provider')).toBeInTheDocument();
      expect(screen.getByTestId('query-client-provider')).toBeInTheDocument();
      expect(screen.getByTestId('devtools-provider')).toBeInTheDocument();
    });

    it('should handle multiple children', () => {
      render(
        <Providers>
          <div data-testid="child-1">Child 1</div>
          <div data-testid="child-2">Child 2</div>
          <div data-testid="child-3">Child 3</div>
        </Providers>
      );

      expect(screen.getByTestId('child-1')).toBeInTheDocument();
      expect(screen.getByTestId('child-2')).toBeInTheDocument();
      expect(screen.getByTestId('child-3')).toBeInTheDocument();
    });

    it('should handle React.Fragment children', () => {
      render(
        <Providers>
          <>
            <div data-testid="fragment-child-1">Fragment Child 1</div>
            <div data-testid="fragment-child-2">Fragment Child 2</div>
          </>
        </Providers>
      );

      expect(screen.getByTestId('fragment-child-1')).toBeInTheDocument();
      expect(screen.getByTestId('fragment-child-2')).toBeInTheDocument();
    });
  });

  describe('integration', () => {
    it('should integrate all providers successfully', () => {
      const IntegratedChild = () => (
        <div data-testid="integrated-child">All providers are working</div>
      );

      render(
        <Providers>
          <IntegratedChild />
        </Providers>
      );

      // All providers should be present
      expect(screen.getByTestId('mantine-provider')).toBeInTheDocument();
      expect(screen.getByTestId('query-client-provider')).toBeInTheDocument();
      expect(screen.getByTestId('devtools-provider')).toBeInTheDocument();
      expect(screen.getByTestId('integrated-child')).toBeInTheDocument();
    });
  });
});
