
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
    { icon: LayoutDashboard, title: "Dashboard", text: "Your go-to dashboard! Quickly see what needs your attention, check approved files, and get an overview of your safety compliance." },
    { icon: FolderKanban, title: "Safety Files", text: "View files assigned to you, upload required documents, and easily track their progress." },
    { icon: Users, title: "Employees", text: "Keep your team safe and compliant. Easily manage employee details and track important expiries like medicals and inductions." },
    { icon: IncidentIcon, title: "Incident Reporting", text: "Report any safety incidents easily. Our smart AI helps suggest the right type and severity, making your reports accurate." },
    { icon: ShieldAlert, title: "Expiry Tracking", text: "Never miss an important date! Track all upcoming expiries for your team's certifications and safety documents in one place." },
    { icon: Bell, title: "Notifications", text: "Stay instantly updated on your safety file progress with real-time alerts for approvals, rejections, and messages." },
    { icon: MessageSquare, title: "Direct Communication", text: "Need to ask your auditor a question? Use the live chat within each safety file for instant communication." },
    { icon: BookCheck, title: "Document Versioning (Coming Soon!)", text: "Soon, you'll be able to keep track of different versions of your uploaded documents." },
    { icon: DatabaseZap, title: "Offline Access (Coming Soon!)", text: "Soon, you'll be able to access key safety information even when you're offline." },
  ];

  const auditorFeatures = [
    { icon: LayoutDashboard, title: "Dashboard", text: "Your command center! Instantly see which files need your review, track overdue items, and manage overall contractor progress." },
    { icon: FolderKanban, title: "Safety Files", text: "Easily create new safety files, review contractor submissions, approve or reject individual documents, and manage the overall approval of entire files." },
    { icon: Sparkles, title: "AI Audits", text: "Let our smart AI do the heavy lifting! It quickly audits safety files, gives you a clear compliance score, points out issues, and even suggests helpful actions." },
    { icon: SearchCheck, title: "AI Document Analysis", text: "Save time reviewing documents! Our AI dives deep to pull out the document's purpose, key details, potential issues, and a quick summary, making your job easier." },
    { icon: IncidentIcon, title: "Incident Reporting", text: "Monitor all reported incidents, see how AI helped classify them, and add your notes for investigation." },
    { icon: ShieldAlert, title: "Expiry Tracking", text: "Keep an eye on all expiring documents and certifications across all projects and contractors." },
    { icon: Users, title: "Employees", text: "View employee compliance records for all contractors you manage." },
    { icon: Bell, title: "Notification System", text: "Get instantly notified about new submissions from contractors, overdue items, and any messages." },
    { icon: MessageSquare, title: "Direct Communication", text: "Chat live with contractors directly within each safety file to resolve queries quickly." },
    { icon: Zap, title: "Bulk Actions (Coming Soon!)", text: "Soon, you'll be able to perform actions on multiple documents or files at once, saving you even more time." },
    { icon: BarChart3, title: "Advanced Reporting (Coming Soon!)", text: "Look forward to detailed compliance reports and analytics to track safety performance." },
    { icon: Settings2, title: "Configurable Workflows (Coming Soon!)", text: "Soon, you'll be able to customize review and approval steps for different types of projects." },
    { icon: Sparkles, title: "AI Risk Prediction (Coming Soon!)", text: "Imagine AI helping predict potential safety risks based on data and trends! That's on our radar." },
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
            Welcome to RAK-efile.online from RAK-Safety Support Services! I'm your friendly AI assistant, ready to show you around. Let's explore all the great ways this platform can help you (plus, a little look at future goodies!):
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="my-4 max-h-[50vh] overflow-y-auto pr-2 space-y-3">
          {features.map(feature => (
            <div key={feature.title} className="flex items-start p-3 rounded-md bg-muted/50">
              <feature.icon className="h-5 w-5 text-primary mr-3 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-foreground">{feature.title.replace(" (Coming Soon!)", "")} 
                  {feature.title.includes("(Coming Soon!)") && <span className="text-xs font-normal text-primary/80 ml-1">(Coming Soon!)</span>}
                </h4>
                <p className="text-sm text-muted-foreground">{feature.text}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground text-center px-6 pb-2">
          We're always working to make your safety management simpler and more powerful. Have fun exploring, and we hope you love it!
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
