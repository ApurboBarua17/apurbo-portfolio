import { useEffect } from 'react';
import { Router } from './components/Router';
import { enableAutoTracking } from './utils/supabase/client';
import { measurePerformance } from './utils/performance';

export default function App() {
  useEffect(() => {
    // Enable automatic page view tracking
    enableAutoTracking();
    
    // Initialize performance monitoring
    measurePerformance();
  }, []);

  return <Router />;
}