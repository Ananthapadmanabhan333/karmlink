'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/auth';

export default function AuthInitializer({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const { isLoading } = useAuthStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary-800">
        <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
