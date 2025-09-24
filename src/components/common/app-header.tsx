
"use client";
import React from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { usePathname } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { LiveClock } from '@/components/common/live-clock';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { cn } from '@/lib/utils';

// Basic breadcrumb generation from pathname
function generateBreadcrumbs(pathname: string) {
  const pathSegments = pathname.split('/').filter(segment => segment);
  const breadcrumbs = pathSegments.map((segment, index) => {
    const href = '/' + pathSegments.slice(0, index + 1).join('/');
    
    // Check if the segment is a dynamic route parameter like '[id]'
    // For this app, we know safety-files/[id] is the main dynamic route
    let name = segment;
    if (pathSegments[index - 1] === 'safety-files' && segment.startsWith('sf')) {
       // In a real app, you'd fetch the file name by its ID. Here we'll just show 'File Details'.
       name = 'File Details';
    } else {
       // Capitalize and replace hyphens
       name = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
    }

    return { name, href, isDynamic: name === 'File Details' };
  });

  if (pathname === '/dashboard') {
    return [{ name: 'Dashboard', href: '/dashboard', isDynamic: false }];
  }

  // Always start with Dashboard
  return [{ name: 'Dashboard', href: '/dashboard', isDynamic: false }, ...breadcrumbs];
}


export function AppHeader() {
  const pathname = usePathname();
  const breadcrumbs = generateBreadcrumbs(pathname);

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur md:px-6">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <nav className="hidden md:flex items-center text-sm text-muted-foreground">
        {breadcrumbs.map((crumb, index) => (
          <React.Fragment key={crumb.href}>
            <Link 
                href={crumb.isDynamic ? '#' : crumb.href} 
                className={cn(
                    "hover:text-foreground", 
                    index === breadcrumbs.length - 1 ? 'font-medium text-foreground' : '',
                    crumb.isDynamic ? 'pointer-events-none' : ''
                )}
                aria-disabled={crumb.isDynamic}
                tabIndex={crumb.isDynamic ? -1 : undefined}
            >
              {crumb.name}
            </Link>
            {index < breadcrumbs.length - 1 && <ChevronRight size={16} className="mx-1" />}
          </React.Fragment>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-4">
        <LiveClock />
        <ThemeToggle />
      </div>
    </header>
  );
}
