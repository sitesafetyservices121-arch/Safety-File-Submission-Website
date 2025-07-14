
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarMenuSub, SidebarMenuSubItem, SidebarMenuSubButton } from '@/components/ui/sidebar';
import { LayoutDashboard, FolderKanban, Users, FileText, Briefcase, UserCheck, ShieldAlert, Bot, AlertTriangle as IncidentIcon, BookMarked, BookOpenCheck, PlusCircle } from 'lucide-react';
import type { UserRole } from '@/types';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  roles?: UserRole[]; // Roles that can see this item
  subItems?: NavItem[];
  segment?: string; // For active state matching on parent of subitems
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['auditor', 'contractor'] },
  { 
    href: '/safety-files', 
    label: 'Safety Files', 
    icon: FolderKanban, 
    roles: ['auditor', 'contractor'],
    segment: 'safety-files',
    subItems: [
      { href: '/safety-files', label: 'All Files', icon: FileText, roles: ['auditor', 'contractor'] },
      { href: '/safety-files/create', label: 'Create New', icon: PlusCircle, roles: ['auditor'] },
    ]
  },
  { href: '/employees', label: 'Employees', icon: Users, roles: ['contractor', 'auditor'] },
  { href: '/training-records', label: 'Training Records', icon: BookMarked, roles: ['auditor', 'contractor'] },
  { href: '/incident-reporting', label: 'Incident Reporting', icon: IncidentIcon, roles: ['auditor', 'contractor'] },
  { href: '/expiry-tracking', label: 'Expiry Tracking', icon: ShieldAlert, roles: ['auditor', 'contractor'] },
  { href: '/ohs-act', label: 'OHS Act', icon: BookOpenCheck, roles: ['auditor', 'contractor'] },
];

interface SidebarNavProps {
  userRole: UserRole;
}

export function SidebarNav({ userRole }: SidebarNavProps) {
  const pathname = usePathname();

  const isActive = (href: string, segment?: string) => {
    if (segment) {
        // More specific check for parent segment
        if (pathname === `/${segment}`) return true;
        return pathname.startsWith(`/${segment}/`);
    }
    // For exact matches or parent routes like /dashboard, /employees
    if (href === pathname) return true;

    // Special case to prevent /safety-files from being active on /safety-files/create
    if (href === '/safety-files' && pathname !== '/safety-files/create') {
        return pathname.startsWith('/safety-files');
    }
    
    return false;
  };
  
  const isSubItemActive = (href: string) => {
    return pathname === href;
  }

  const renderNavItem = (item: NavItem) => {
    if (item.roles && !item.roles.includes(userRole)) {
      return null;
    }

    const active = isActive(item.href, item.segment);
    const visibleSubItems = item.subItems?.filter(sub => !sub.roles || sub.roles.includes(userRole));

    if (visibleSubItems && visibleSubItems.length > 0) {
      return (
        <SidebarMenuItem key={item.label}>
          <SidebarMenuButton
            isActive={active}
            asChild
            className="justify-start"
          >
            <Link href={item.href}>
              <item.icon />
              <span>{item.label}</span>
            </Link>
          </SidebarMenuButton>
          {active && (
            <SidebarMenuSub>
              {visibleSubItems.map(subItem => (
                <SidebarMenuSubItem key={subItem.label}>
                  <SidebarMenuSubButton asChild isActive={isSubItemActive(subItem.href)} className="justify-start">
                    <Link href={subItem.href}>
                      <subItem.icon className="h-3.5 w-3.5" />
                      <span>{subItem.label}</span>
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              ))}
            </SidebarMenuSub>
          )}
        </SidebarMenuItem>
      );
    }

    return (
      <SidebarMenuItem key={item.label}>
        <SidebarMenuButton asChild isActive={active} className="justify-start">
          <Link href={item.href}>
            <item.icon />
            <span>{item.label}</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  return (
    <SidebarMenu>
      {navItems.map(renderNavItem)}
    </SidebarMenu>
  );
}
