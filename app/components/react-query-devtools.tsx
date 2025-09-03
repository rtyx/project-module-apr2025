'use client';

import dynamic from 'next/dynamic';

// Dynamically import ReactQueryDevtools to prevent SSR issues
const ReactQueryDevtools = dynamic(
  () =>
    import('@tanstack/react-query-devtools').then(
      mod => mod.ReactQueryDevtools
    ),
  {
    ssr: false,
    loading: () => null,
  }
);

export function ReactQueryDevtoolsProvider() {
  if (process.env.NODE_ENV === 'development') {
    return <ReactQueryDevtools initialIsOpen={false} />;
  }
  return null;
}
