
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton, 
  SidebarMenuSub, 
  SidebarMenuSubItem, 
  SidebarMenuSubButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent
} from '@/components/ui/sidebar';
import { 
  LayoutDashboard, 
  FolderKanban, 
  Users, 
  FileText, 
  ShieldAlert, 
  Bot, 
  AlertTriangle as IncidentIcon, 
  BookMarked, 
  BookOpenCheck, 
  PlusCircle,
  Settings,
  Briefcase
} from 'lucide-react';
import type { UserRole } from '@/types';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  roles?: UserRole[]; 
  subItems?: NavItem[];
  segment?: string; 
}

const navGroups: { groupLabel: string; items: NavItem[] }[] = [
  {
    groupLabel: "Management",
    items: [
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
    ]
  },
  {
    groupLabel: "Tools & Resources",
    items: [
      { href: '/expiry-tracking', label: 'Expiry Tracking', icon: ShieldAlert, roles: ['auditor', 'contractor'] },
      { href: '/ohs-act', label: 'OHS Act Hub', icon: BookOpenCheck, roles: ['auditor', 'contractor'] },
    ]
  }
];


interface SidebarNavProps {
  userRole: UserRole;
}

export function SidebarNav({ userRole }: SidebarNavProps) {
  const pathname = usePathname();

  const isActive = (href: string, segment?: string) => {
    if (segment) {
      // Use segment for parent-level matching
      return pathname.startsWith(`/${segment}`);
    }
    // Exact match for other items
    return pathname === href;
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
    
    // Always render sub-menu if the parent is active, allows navigating between sub-items without closing the menu.
    const shouldShowSubMenu = active && visibleSubItems && visibleSubItems.length > 0;

    return (
      <SidebarMenuItem key={item.label}>
        <SidebarMenuButton
          asChild
          isActive={active && (!item.subItems || item.href === pathname)} // Button is active if it's an exact match or has no sub-items
          className="justify-start"
          tooltip={item.label}
        >
          <Link href={item.href}>
            <item.icon />
            <span>{item.label}</span>
          </Link>
        </SidebarMenuButton>
        {shouldShowSubMenu && (
          <SidebarMenuSub>
            {visibleSubItems.map(subItem => (
              <SidebarMenuSubItem key={subItem.label}>
                <SidebarMenuSubButton asChild isActive={isSubItemActive(subItem.href)} className="justify-start h-8">
                  <Link href={subItem.href}>
                    <subItem.icon className="h-4 w-4" />
                    <span>{subItem.label}</span>
                  </Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        )}
      </SidebarMenuItem>
    );
  };

  return (
    <SidebarMenu>
      {navGroups.map(group => (
         <SidebarGroup key={group.groupLabel}>
          <SidebarGroupLabel>{group.groupLabel}</SidebarGroupLabel>
          <SidebarGroupContent>
             {group.items.map(renderNavItem)}
          </SidebarGroupContent>
         </SidebarGroup>
      ))}
    </SidebarMenu>
  );
}
