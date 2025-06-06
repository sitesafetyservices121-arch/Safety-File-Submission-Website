
"use client";
import React from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Bot, LayoutDashboard, FolderKanban, Users, ShieldAlert, AlertTriangle as IncidentIcon, Sparkles } from 'lucide-react';
import type { UserRole } from '@/types';

interface GuidedTourWelcomeProps {
  isOpen: boolean;
  onDismiss: () => void;
  userRole: UserRole;
}

export function GuidedTourWelcome({ isOpen, onDismiss, userRole }: GuidedTourWelcomeProps) {
  const contractorFeatures = [
    { icon: LayoutDashboard, title: "Dashboard", text: "Your main hub for pending actions, approved files, and compliance overview." },
    { icon: FolderKanban, title: "Safety Files", text: "View files assigned to you, upload required documents, and track their status." },
    { icon: Users, title: "Employees", text: "Manage your team's compliance, track medical and induction expiries." },
    { icon: IncidentIcon, title: "Incident Reporting", text: "Report any safety incidents quickly and efficiently." },
    { icon: ShieldAlert, title: "Expiry Tracking", text: "Get a central view of all expiring items." },
  ];

  const auditorFeatures = [
    { icon: LayoutDashboard, title: "Dashboard", text: "See files needing review, overdue items, and manage contractor activity." },
    { icon: FolderKanban, title: "Safety Files", text: "Create new files, review contractor submissions, approve or reject documents." },
    { icon: Sparkles, title: "AI Audits", text: "Leverage AI to auto-audit safety files for common issues from the file detail page. The AI Auditing Center shows recent AI activity." },
    { icon: IncidentIcon, title: "Incident Reporting", text: "Monitor all reported incidents." },
    { icon: ShieldAlert, title: "Expiry Tracking", text: "Oversee all expiring documents and certifications across projects." },
    { icon: Users, title: "Employees", text: "View employee compliance records across contractors." },
  ];

  const features = userRole === 'contractor' ? contractorFeatures : auditorFeatures;
  const roleName = userRole.charAt(0).toUpperCase() + userRole.slice(1);

  return (
    <AlertDialog open={isOpen} onOpenChange={onDismiss}>
      <AlertDialogContent className="sm:max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center text-xl">
            <Bot className="mr-3 h-7 w-7 text-primary" />
            Welcome, {roleName}!
          </AlertDialogTitle>
          <AlertDialogDescription className="pt-2 text-base">
            I'm your AI assistant for RAK-Safety Support Services. Here’s a quick overview of what you can do:
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="my-4 max-h-[50vh] overflow-y-auto pr-2 space-y-3">
          {features.map(feature => (
            <div key={feature.title} className="flex items-start p-3 rounded-md bg-muted/50">
              <feature.icon className="h-5 w-5 text-primary mr-3 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-foreground">{feature.title}</h4>
                <p className="text-sm text-muted-foreground">{feature.text}</p>
              </div>
            </div>
          ))}
        </div>

        <AlertDialogFooter>
          <AlertDialogAction onClick={onDismiss} className="w-full sm:w-auto">
            Got it, let's explore!
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
