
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
import { Bot, LayoutDashboard, FolderKanban, Users, ShieldAlert, AlertTriangle as IncidentIcon, Sparkles, Bell, MessageSquare, DatabaseZap, BookCheck, BarChart3, Settings2, Zap, SearchCheck } from 'lucide-react';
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
    { icon: IncidentIcon, title: "Incident Reporting", text: "Report safety incidents with AI-powered classification suggestions to ensure accuracy." },
    { icon: ShieldAlert, title: "Expiry Tracking", text: "Get a central view of all expiring items for your employees and documents." },
    { icon: Bell, title: "Notifications", text: "Receive real-time updates for document approvals, rejections, and messages." },
    { icon: MessageSquare, title: "Direct Communication", text: "Use live chat within safety files to instantly communicate with your auditor." },
    { icon: BookCheck, title: "Document Versioning (Future)", text: "Keep track of different versions of your uploaded documents." },
    { icon: DatabaseZap, title: "Offline Access (Future)", text: "Access key safety information even when offline." },
  ];

  const auditorFeatures = [
    { icon: LayoutDashboard, title: "Dashboard", text: "See files needing review, overdue items, and manage contractor activity." },
    { icon: FolderKanban, title: "Safety Files", text: "Create new files, review contractor submissions, approve/reject individual documents, and manage overall file approval." },
    { icon: Sparkles, title: "AI Audits", text: "Leverage AI to auto-audit safety files, get a comprehensive compliance score, identify issues, and receive actionable suggestions." },
    { icon: SearchCheck, title: "AI Document Analysis", text: "Perform in-depth AI analysis on individual documents to extract purpose, key entities, potential compliance issues, and a concise summary, speeding up your review process." },
    { icon: IncidentIcon, title: "Incident Reporting", text: "Monitor all reported incidents, view AI-assisted classification details, and add your remarks for investigation." },
    { icon: ShieldAlert, title: "Expiry Tracking", text: "Oversee all expiring documents and certifications across projects." },
    { icon: Users, title: "Employees", text: "View employee compliance records across all contractors." },
    { icon: Bell, title: "Notification System", text: "Get notified about new submissions, overdue items, and contractor messages." },
    { icon: MessageSquare, title: "Direct Communication", text: "Engage in live chat with contractors on specific safety files." },
    { icon: Zap, title: "Bulk Actions (Future)", text: "Perform actions on multiple documents or files simultaneously to save time." },
    { icon: BarChart3, title: "Advanced Reporting (Future)", text: "Generate comprehensive compliance reports and analytics." },
    { icon: Settings2, title: "Configurable Workflows (Future)", text: "Customize review and approval processes for different project types." },
    { icon: Sparkles, title: "AI Risk Prediction (Future)", text: "Utilize AI to predict potential safety risks based on historical data and trends." },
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
            Welcome to RAK-efile.online, powered by RAK-Safety Support Services! I'm your AI assistant, here to guide you. Explore these powerful features (and get a sneak peek at what's coming!):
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
        <p className="text-sm text-muted-foreground text-center px-6 pb-2">
          We're constantly innovating to make your safety management easier and more effective. Enjoy exploring!
        </p>

        <AlertDialogFooter>
          <AlertDialogAction onClick={onDismiss} className="w-full sm:w-auto">
            Got it, let's explore!
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
