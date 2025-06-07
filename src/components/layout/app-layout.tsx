
"use client";
import React, { useState, useEffect } from 'react';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppHeader } from '@/components/common/app-header';
import { SidebarNav } from '@/components/layout/sidebar-nav';
import { Logo } from '@/components/common/logo';
import type { UserRole, User } from '@/types';
import { UserAvatarDropdown } from '@/components/common/user-avatar-dropdown';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole | null;
    setUserRole(role);

    if (role) {
      if (role === 'contractor') {
        setCurrentUser({
          id: 'contractor01',
          name: 'John Doe', // Matches demo login suggestion more closely
          email: 'contractor@example.com',
          avatarUrl: `https://placehold.co/100x100.png`,
          role: 'contractor',
        });
      } else if (role === 'auditor') {
        setCurrentUser({
          id: 'auditor01',
          name: 'Jane Smith', // Matches demo login suggestion
          email: 'auditor@example.com',
          avatarUrl: `https://placehold.co/100x100.png`,
          role: 'auditor',
        });
      } else {
         setCurrentUser({ // Fallback for other roles or generic user
          id: 'user00',
          name: 'User',
          email: 'user@example.com',
          avatarUrl: `https://placehold.co/100x100.png`,
          role: role || 'admin', // Or some default
        });
      }
    }
  }, []);

  if (!userRole || !currentUser) {
    return <div className="flex min-h-screen items-center justify-center"><p>Loading user data...</p></div>;
  }

  return (
    <SidebarProvider defaultOpen>
      <Sidebar collapsible="icon">
        <SidebarHeader className="p-2 flex items-center justify-between">
          {/* Logo visible when sidebar is expanded */}
          <Logo className="group-data-[collapsible=icon]:hidden" />
          {/* Sidebar trigger for mobile view, hidden on md+ screens or when sidebar is icon-only */}
          <div className="block group-data-[collapsible=icon]:hidden md:hidden">
            <SidebarTrigger />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarNav userRole={userRole} />
        </SidebarContent>
        <SidebarFooter>
          <UserAvatarDropdown user={currentUser} />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <AppHeader />
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
