
"use client";
import React from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { usePathname } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link'; // Import Next.js Link

// Basic breadcrumb generation from pathname
function generateBreadcrumbs(pathname: string) {
  const pathSegments = pathname.split('/').filter(segment => segment && !/\[.*?\]/.test(segment)); // Filter out dynamic segments like [id]
  const breadcrumbs = pathSegments.map((segment, index) => {
    const href = '/' + pathSegments.slice(0, index + 1).join('/');
    // Capitalize and replace hyphens, special handling for "Ai Audits"
    let name = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
    if (name.toLowerCase() === 'ai audits') name = 'AI Audits';
    if (name.toLowerCase() === 'safety files') name = 'Safety Files';

    return { name, href };
  });
  // Ensure Dashboard is always the first breadcrumb if not already the only one
  if (breadcrumbs.length === 0 || (breadcrumbs.length > 0 && breadcrumbs[0].name.toLowerCase() !== 'dashboard')) {
     if (pathname === '/dashboard') return [{ name: 'Dashboard', href: '/dashboard' }];
    return [{ name: 'Dashboard', href: '/dashboard' }, ...breadcrumbs.filter(b => b.name.toLowerCase() !== 'dashboard')];
  }
  return breadcrumbs;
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
            <Link href={crumb.href} className={`hover:text-foreground ${index === breadcrumbs.length - 1 ? 'font-medium text-foreground' : ''}`}>
              {crumb.name}
            </Link>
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
