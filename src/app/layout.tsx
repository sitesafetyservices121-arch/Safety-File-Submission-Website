
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'RAK-efile.online - Safety File Management',
  description: 'Efficiently manage and audit site safety files and ensure construction safety compliance with RAK-efile.online. The leading portal for safety officers, managers, and CEOs for OHS Act adherence, document management, and comprehensive health and safety protocols.',
  keywords: [
    'site safety files',
    'CEOs',
    'managers',
    'OHS Act',
    'safety file',
    'construction safety',
    'safety officers',
    'RAK-Safety',
    'RAK-efile.online',
    'document management',
    'auditing',
    'compliance',
    'health and safety',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* System fonts Arial/Helvetica will be used via Tailwind config, no Google Font link needed unless specifically 'Arial' from Google Fonts is required. Assuming system fonts. */}
      </head>
      <body className="font-body antialiased min-h-screen bg-background text-foreground">
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
