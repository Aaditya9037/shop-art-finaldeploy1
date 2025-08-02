'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import LoadingSpinner from './LoadingSpinner';

const PageLoader = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const handleComplete = () => setLoading(false);

    // Simulate a loading time for demonstration purposes
    const timer = setTimeout(() => {
      handleComplete();
    }, 300); 

    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  return loading ? <LoadingSpinner /> : null;
};

export default PageLoader;
