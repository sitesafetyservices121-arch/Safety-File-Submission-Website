import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'RAK-Safety Support Services',
  description: 'Manage and audit safety files efficiently with RAK-Safety Support Services.',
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
