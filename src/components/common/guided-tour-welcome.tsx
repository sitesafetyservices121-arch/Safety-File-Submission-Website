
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
import { Bot, LayoutDashboard, FolderKanban, Users, ShieldAlert, AlertTriangle as IncidentIcon, Sparkles, Bell, MessageSquare, DatabaseZap, BookCheck, BarChart3, Settings2, Zap, SearchCheck, Building, Network, PieChart, CalendarClock, Smartphone, Languages, KeyRound, Gamepad2, BrainCircuit } from 'lucide-react';
import type { UserRole } from '@/types';

interface GuidedTourWelcomeProps {
  isOpen: boolean;
  onDismiss: () => void;
  userRole: UserRole;
}

export function GuidedTourWelcome({ isOpen, onDismiss, userRole }: GuidedTourWelcomeProps) {
  const contractorFeatures = [
    { icon: LayoutDashboard, title: "Your Dashboard", text: "Quickly see what needs your attention, check approved files, and get an overview of your safety compliance. I can help you understand any item here!" },
    { icon: Building, title: "Departmental Views (for larger companies)", text: "If you're part of a larger team, your dashboard and safety file lists are tailored to your specific department, keeping your focus sharp and relevant!" },
    { icon: FolderKanban, title: "Safety Files Management", text: "View files for your department, upload documents, and track progress. Later, we could add features like AI-powered document pre-filling or automatic reminders I can send you." },
    { icon: Users, title: "Employee Compliance", text: "Keep your team safe and compliant. Easily manage employee details and track important expiries like medicals and inductions. Imagine me helping you bulk-upload employee data or auto-flagging upcoming training needs!" },
    { icon: IncidentIcon, title: "Smart Incident Reporting", text: "Report safety incidents with AI-powered classification suggestions to ensure accuracy. I can also help you draft initial reports or find similar past incidents." },
    { icon: ShieldAlert, title: "Expiry Tracking", text: "Never miss an important date! Track all upcoming expiries for your team's certifications and safety documents in one place." },
    { icon: Bell, title: "Instant Notifications", text: "Stay instantly updated on your safety file progress with real-time alerts for approvals, rejections, and messages from your auditor." },
    { icon: MessageSquare, title: "Direct Auditor Chat", text: "Need to ask your auditor a question? Use the live chat within each safety file for quick and clear communication." },
    { icon: BookCheck, title: "Document Versioning (Coming Soon!)", text: "Keep track of different versions of your uploaded documents.", isComingSoon: true },
    { icon: DatabaseZap, title: "Offline Access (Coming Soon!)", text: "Access key safety information even when you're offline.", isComingSoon: true },
  ];

  const auditorFeatures = [
    { icon: LayoutDashboard, title: "Auditor Dashboard", text: "Your command center! Instantly see which files need your review, track overdue items, and manage overall contractor progress efficiently. Ask me for a summary of any contractor's status!" },
    { icon: FolderKanban, title: "Comprehensive File Management", text: "Easily create new safety files, review contractor submissions, approve or reject individual documents, and manage the overall approval of entire files with clear status tracking. I can learn your approval patterns to suggest actions or flag deviations!" },
    { icon: Sparkles, title: "AI-Powered Audits", text: "Let our smart AI do the heavy lifting! It quickly audits safety files, gives you a clear compliance score, points out issues like missing or expired documents, and even suggests helpful actions for both you and the contractor. This is where I really shine, helping you focus on critical areas." },
    { icon: SearchCheck, title: "AI Document Analysis", text: "Save time reviewing documents! Our AI dives deep to pull out the document's purpose, key details (like dates and regulations), potential compliance issues, and a quick summary, making your job easier. This makes your review process much faster." },
    { icon: IncidentIcon, title: "Incident Oversight", text: "Monitor all reported incidents, see how AI helped classify them, and add your notes for investigation and follow-up. I can help correlate incidents across projects for trend analysis." },
    { icon: ShieldAlert, title: "Centralized Expiry Tracking", text: "Keep an eye on all expiring documents and certifications across all projects and contractors from one convenient place." },
    { icon: Users, title: "Contractor Employee Records", text: "View employee compliance records (like medicals and inductions) for all contractors you manage." },
    { icon: Bell, title: "Real-Time Notification System", text: "Get instantly notified about new submissions from contractors, overdue items, and any messages requiring your attention." },
    { icon: MessageSquare, title: "Direct Contractor Chat", text: "Chat live with contractors directly within each safety file to resolve queries quickly and keep projects moving." },
    { icon: Zap, title: "Bulk Actions (Coming Soon!)", text: "Perform actions on multiple documents or files at once, saving you even more time.", isComingSoon: true },
    { icon: BarChart3, title: "Advanced Reporting (Coming Soon!)", text: "Look forward to detailed compliance reports and analytics to track safety performance across projects.", isComingSoon: true },
    { icon: Settings2, title: "Configurable Workflows (Coming Soon!)", text: "Customize review and approval steps for different types of projects or document sets.", isComingSoon: true },
    { icon: Sparkles, title: "AI Risk Prediction (Coming Soon!)", text: "Imagine AI helping predict potential safety risks based on data and trends! That's on our radar.", isComingSoon: true },
  ];

  const addOnFeatures = [
    { icon: Network, title: "Deeper System Integrations", text: "Connect seamlessly with your existing HR systems, ERPs, procurement tools, and other enterprise software." },
    { icon: PieChart, title: "Custom Analytics Dashboards", text: "Get tailored business intelligence with custom reports and dashboards that give you the exact insights you need." },
    { icon: CalendarClock, title: "Automated Compliance Workflows", text: "Set up intelligent workflows for proactive reminders, document renewals, and automated training assignments." },
    { icon: Smartphone, title: "Dedicated Mobile Field Apps", text: "Empower your on-site personnel with specialized mobile applications for easy access and real-time updates in the field." },
    { icon: Languages, title: "Multi-Language Support", text: "Cater to diverse workforces with a platform available in multiple languages." },
    { icon: KeyRound, title: "Advanced User Permission Tiers", text: "Implement granular control over data access and feature availability with highly customizable user roles and permissions." },
    { icon: Gamepad2, title: "Gamified Safety Training Modules", text: "Boost engagement and knowledge retention with interactive and gamified safety training content." },
    { icon: BrainCircuit, title: "Predictive Resource Allocation", text: "Utilize AI to forecast equipment, personnel, and other resource needs based on project pipelines and historical data." },
  ];


  const features = userRole === 'contractor' ? contractorFeatures : auditorFeatures;
  const roleName = userRole.charAt(0).toUpperCase() + userRole.slice(1);

  return (
    <AlertDialog open={isOpen} onOpenChange={onDismiss}>
      <AlertDialogContent className="sm:max-w-lg md:max-w-xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center text-xl">
            <Bot className="mr-3 h-7 w-7 text-primary" />
            Welcome, {roleName}!
          </AlertDialogTitle>
          <AlertDialogDescription className="pt-2 text-base">
            Hello! I'm your AI assistant from Site Safety Services Support, here to give you a quick tour of Site Safety Services (sitesafetyservices.online). I'll guide you through how our platform, packed with smart tools, makes safety management simpler for you. Let's see what you can do:
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="my-4 max-h-[45vh] overflow-y-auto pr-2 space-y-3">
          {features.map(feature => (
            <div key={feature.title} className="flex items-start p-3 rounded-md bg-muted/50">
              <feature.icon className="h-5 w-5 text-primary mr-3 mt-1 flex-shrink-0" />
              <div>
                <h4 className={`font-semibold text-foreground ${feature.isComingSoon ? 'italic' : ''}`}>{feature.title}</h4>
                <p className="text-sm text-muted-foreground">{feature.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="my-4 pt-3 border-t border-border">
            <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center">
                <Sparkles className="mr-2 h-5 w-5 text-primary" />
                Beyond the Tour: Tailoring Site Safety Services For You!
            </h3>
            <p className="text-sm text-muted-foreground mb-3">
                This platform is highly customizable. Here are some advanced features and add-ons we can incorporate based on your specific needs:
            </p>
            <div className="max-h-[25vh] overflow-y-auto pr-2 space-y-3">
                {addOnFeatures.map(feature => (
                <div key={feature.title} className="flex items-start p-3 rounded-md bg-muted/50">
                    <feature.icon className="h-5 w-5 text-primary mr-3 mt-1 flex-shrink-0" />
                    <div>
                    <h4 className="font-semibold text-foreground">{feature.title}</h4>
                    <p className="text-sm text-muted-foreground">{feature.text}</p>
                    </div>
                </div>
                ))}
            </div>
        </div>

        <p className="text-sm text-muted-foreground text-center px-6 pb-2">
          We're always working to make your safety management easier and more powerful. I hope you find these tools helpful and enjoy using the platform!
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

    