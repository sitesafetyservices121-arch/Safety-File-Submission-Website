"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarMenuSub, SidebarMenuSubItem, SidebarMenuSubButton } from '@/components/ui/sidebar';
import { LayoutDashboard, FolderKanban, Users, FileText, Briefcase, UserCheck, ShieldAlert, Bot } from 'lucide-react';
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
      { href: '/safety-files/create', label: 'Create New', icon: Briefcase, roles: ['auditor'] },
    ]
  },
  { href: '/employees', label: 'Employees', icon: Users, roles: ['contractor', 'auditor'] }, // Auditors might view employee compliance data too
  { href: '/expiry-tracking', label: 'Expiry Tracking', icon: ShieldAlert, roles: ['auditor', 'contractor'] },
  { href: '/ai-audits', label: 'AI Audits', icon: Bot, roles: ['auditor'] },
];

interface SidebarNavProps {
  userRole: UserRole;
}

export function SidebarNav({ userRole }: SidebarNavProps) {
  const pathname = usePathname();

  const isActive = (href: string, segment?: string) => {
    if (segment) return pathname.startsWith(`/${segment}`);
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavItem = (item: NavItem) => {
    if (item.roles && !item.roles.includes(userRole)) {
      return null;
    }

    const active = isActive(item.href, item.segment);

    if (item.subItems && item.subItems.length > 0) {
      const visibleSubItems = item.subItems.filter(sub => !sub.roles || sub.roles.includes(userRole));
      if (visibleSubItems.length === 0 && item.href === '#') return null; // Hide parent if no visible subitems and it's a dummy link

      return (
        <SidebarMenuItem key={item.label}>
          <SidebarMenuButton
            isActive={active}
            asChild={!item.subItems || item.href !== '#'}
            className="justify-start"
            {...(item.href !== '#' ? { asChild: true } : {})}
          >
            {item.href !== '#' ? (
              <Link href={item.href}>
                <item.icon />
                <span>{item.label}</span>
              </Link>
            ) : (
              <>
                <item.icon />
                <span>{item.label}</span>
              </>
            )}
          </SidebarMenuButton>
          {active && visibleSubItems.length > 0 && (
            <SidebarMenuSub>
              {visibleSubItems.map(subItem => (
                <SidebarMenuSubItem key={subItem.label}>
                  <SidebarMenuSubButton asChild isActive={isActive(subItem.href)} className="justify-start">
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
