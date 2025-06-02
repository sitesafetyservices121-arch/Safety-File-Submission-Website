
"use client";
import React, { useState, useEffect } from 'react';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppHeader } from '@/components/common/app-header';
import { SidebarNav } from '@/components/layout/sidebar-nav';
import { Logo } from '@/components/common/logo';
import type { UserRole } from '@/types';
import { UserAvatarDropdown } from '@/components/common/user-avatar-dropdown';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [userName, setUserName] = useState<string>('User'); // Default name

  useEffect(() => {
    // In a real app, fetch user details from context or API
    const role = localStorage.getItem('userRole') as UserRole | null;
    setUserRole(role);
    if (role) {
      setUserName(role.charAt(0).toUpperCase() + role.slice(1)); // e.g. "Auditor"
    }
  }, []);

  if (userRole === null) {
    // Optional: Show a loading spinner or redirect if role isn't determined
    return <div className="flex min-h-screen items-center justify-center"><p>Loading user data...</p></div>;
  }
  
  const mockUser = {
    name: userName,
    email: `${userName.toLowerCase()}@example.com`,
    avatarUrl: `https://placehold.co/100x100.png`, // Placeholder
    role: userRole,
  };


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
          <UserAvatarDropdown user={mockUser} />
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
