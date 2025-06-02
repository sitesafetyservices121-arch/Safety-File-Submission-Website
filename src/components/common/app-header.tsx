"use client";
import React from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { usePathname } from 'next/navigation';
import { ChevronRight } from 'lucide-react';

// Basic breadcrumb generation from pathname
function generateBreadcrumbs(pathname: string) {
  const pathSegments = pathname.split('/').filter(segment => segment);
  const breadcrumbs = pathSegments.map((segment, index) => {
    const href = '/' + pathSegments.slice(0, index + 1).join('/');
    const name = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
    return { name, href };
  });
  return [{ name: 'Dashboard', href: '/dashboard' }, ...breadcrumbs.filter(b => b.name.toLowerCase() !== 'dashboard')];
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
            <a href={crumb.href} className={`hover:text-foreground ${index === breadcrumbs.length -1 ? 'font-medium text-foreground' : ''}`}>
              {crumb.name}
            </a>
            {index < breadcrumbs.length - 1 && <ChevronRight size={16} className="mx-1" />}
          </React.Fragment>
        ))}
      </nav>
      <div className="ml-auto">
        {/* User menu or other actions can go here */}
      </div>
    </header>
  );
}
