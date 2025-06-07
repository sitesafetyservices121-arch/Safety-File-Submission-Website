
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
    const departmentId = localStorage.getItem('userDepartmentId');
    const departmentName = localStorage.getItem('userDepartmentName');
    setUserRole(role);

    if (role) {
      const baseUser: Pick<User, 'id' | 'name' | 'email' | 'role' | 'avatarUrl'> = {
        id: '', name: '', email: '', role, avatarUrl: `https://placehold.co/100x100.png`,
      };

      if (role === 'contractor') {
        baseUser.id = departmentId === 'DEPT_B' ? 'contractor02-deptB' : 'contractor01-deptA';
        baseUser.email = departmentId === 'DEPT_B' ? 'contractor-deptB@example.com' : 'contractor@example.com';
        baseUser.name = departmentId === 'DEPT_B' ? 'Alice (Mech Dept)' : 'John (Civils Dept)';
        setCurrentUser({
          ...baseUser,
          departmentId: departmentId || undefined,
          departmentName: departmentName || undefined,
        });
      } else if (role === 'auditor') {
        setCurrentUser({
          ...baseUser,
          id: 'auditor01',
          name: 'Jane Smith (Auditor)',
          email: 'auditor@example.com',
        });
      } else { // Fallback for other roles or generic user
         setCurrentUser({ 
          ...baseUser,
          id: 'admin00',
          name: 'Admin User',
          email: 'admin@example.com',
        });
      }
    }
  }, []);

  if (!userRole || !currentUser) {
    // This check might be too brief; consider a more robust loading state if actual async data fetching occurs.
    // For now, with localStorage, it's usually very fast.
    return <div className="flex min-h-screen items-center justify-center"><p>Loading user data...</p></div>;
  }

  return (
    <SidebarProvider defaultOpen>
      <Sidebar collapsible="icon">
        <SidebarHeader className="p-2 flex items-center justify-between">
          <Logo className="group-data-[collapsible=icon]:hidden" />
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
