'use client';

import { StoreProvider } from '@/store/store-context';
import StoreApp from '@/components/StoreApp';

export default function Home() {
  return (
    <StoreProvider>
      <StoreApp />
    </StoreProvider>
  );
}
