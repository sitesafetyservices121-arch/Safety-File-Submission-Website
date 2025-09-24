
"use client";
import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';

export function LiveClock() {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    // Set initial time on client-side to avoid hydration mismatch
    setCurrentTime(new Date());

    const timerId = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      clearInterval(timerId);
    };
  }, []); // Empty dependency array ensures this runs once on mount

  if (!currentTime) {
    // Render a placeholder on the server and during initial client render
    return <div className="hidden sm:block h-5 w-48 bg-muted/50 rounded-md animate-pulse"></div>;
  }

  // Render the actual clock only on the client after mount
  return (
    <div className="hidden sm:flex items-center text-sm text-muted-foreground transition-opacity duration-500">
      <span>{format(currentTime, 'eeee, d MMMM yyyy, HH:mm:ss')}</span>
    </div>
  );
}
