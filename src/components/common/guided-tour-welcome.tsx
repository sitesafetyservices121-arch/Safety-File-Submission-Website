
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
import { Bot, LayoutDashboard, FolderKanban, Users, ShieldAlert, AlertTriangle as IncidentIcon, Sparkles, Bell, MessageSquare, DatabaseZap, BookCheck, BarChart3, Settings2, Zap, SearchCheck, Building } from 'lucide-react';
import type { UserRole } from '@/types';

interface GuidedTourWelcomeProps {
  isOpen: boolean;
  onDismiss: () => void;
  userRole: UserRole;
}

export function GuidedTourWelcome({ isOpen, onDismiss, userRole }: GuidedTourWelcomeProps) {
  const contractorFeatures = [
    { icon: LayoutDashboard, title: "Your Dashboard", text: "Quickly see what needs your attention, check approved files, and get an overview of your safety compliance." },
    { icon: Building, title: "Departmental Views (for larger companies)", text: "If you're part of a larger team, your dashboard and safety file lists are tailored to your specific department, keeping your focus sharp and relevant!" },
    { icon: FolderKanban, title: "Safety Files Management", text: "View files assigned to you or your department, upload required documents, and easily track their progress from start to finish." },
    { icon: Users, title: "Employee Compliance", text: "Keep your team safe and compliant. Easily manage employee details and track important expiries like medicals and inductions." },
    { icon: IncidentIcon, title: "Smart Incident Reporting", text: "Report any safety incidents easily. Our smart AI helps suggest the right type and severity, making your reports accurate and consistent." },
    { icon: ShieldAlert, title: "Expiry Tracking", text: "Never miss an important date! Track all upcoming expiries for your team's certifications and safety documents in one place." },
    { icon: Bell, title: "Instant Notifications", text: "Stay instantly updated on your safety file progress with real-time alerts for approvals, rejections, and messages from your auditor." },
    { icon: MessageSquare, title: "Direct Auditor Chat", text: "Need to ask your auditor a question? Use the live chat within each safety file for quick and clear communication." },
    { icon: BookCheck, title: "Document Versioning", text: "Keep track of different versions of your uploaded documents.", isComingSoon: true },
    { icon: DatabaseZap, title: "Offline Access", text: "Access key safety information even when you're offline.", isComingSoon: true },
  ];

  const auditorFeatures = [
    { icon: LayoutDashboard, title: "Auditor Dashboard", text: "Your command center! Instantly see which files need your review, track overdue items, and manage overall contractor progress efficiently." },
    { icon: FolderKanban, title: "Comprehensive File Management", text: "Easily create new safety files, review contractor submissions, approve or reject individual documents, and manage the overall approval of entire files with clear status tracking." },
    { icon: Sparkles, title: "AI-Powered Audits", text: "Let our smart AI do the heavy lifting! It quickly audits safety files, gives you a clear compliance score, points out issues like missing or expired documents, and even suggests helpful actions for both you and the contractor." },
    { icon: SearchCheck, title: "AI Document Analysis", text: "Save time reviewing documents! Our AI dives deep to pull out the document's purpose, key details (like dates and regulations), potential compliance issues, and a quick summary, making your job easier." },
    { icon: IncidentIcon, title: "Incident Oversight", text: "Monitor all reported incidents, see how AI helped classify them, and add your notes for investigation and follow-up." },
    { icon: ShieldAlert, title: "Centralized Expiry Tracking", text: "Keep an eye on all expiring documents and certifications across all projects and contractors from one convenient place." },
    { icon: Users, title: "Contractor Employee Records", text: "View employee compliance records (like medicals and inductions) for all contractors you manage." },
    { icon: Bell, title: "Real-Time Notification System", text: "Get instantly notified about new submissions from contractors, overdue items, and any messages requiring your attention." },
    { icon: MessageSquare, title: "Direct Contractor Chat", text: "Chat live with contractors directly within each safety file to resolve queries quickly and keep projects moving." },
    { icon: Zap, title: "Bulk Actions", text: "Perform actions on multiple documents or files at once, saving you even more time.", isComingSoon: true },
    { icon: BarChart3, title: "Advanced Reporting", text: "Look forward to detailed compliance reports and analytics to track safety performance across projects.", isComingSoon: true },
    { icon: Settings2, title: "Configurable Workflows", text: "Customize review and approval steps for different types of projects or document sets.", isComingSoon: true },
    { icon: Sparkles, title: "AI Risk Prediction", text: "Imagine AI helping predict potential safety risks based on data and trends! That's on our radar.", isComingSoon: true },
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
            Hello! I'm your AI assistant from RAK-Safety Support Services, here to give you a quick tour of RAK-efile.online. This platform is packed with tools to make safety management simpler and smarter for you. Let's see what you can do:
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="my-4 max-h-[50vh] overflow-y-auto pr-2 space-y-3">
          {features.map(feature => (
            <div key={feature.title} className="flex items-start p-3 rounded-md bg-muted/50">
              <feature.icon className="h-5 w-5 text-primary mr-3 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-foreground">{feature.title}
                  {feature.isComingSoon && <span className="text-xs font-normal text-primary/80 ml-1">(Coming Soon!)</span>}
                </h4>
                <p className="text-sm text-muted-foreground">{feature.text}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground text-center px-6 pb-2">
          We're always working to make your safety management easier and more powerful. We hope you find these tools helpful and enjoy using the platform!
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
