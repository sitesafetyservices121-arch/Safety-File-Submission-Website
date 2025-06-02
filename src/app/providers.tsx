"use client";

import React from 'react';

// This component can be expanded to include React Query, Theme providers, etc.
export function Providers({ children }: { children: React.ReactNode }) {
  // For now, it's a simple wrapper.
  // Later, you might add <QueryClientProvider client={queryClient}> or other contexts.
  return <>{children}</>;
}
