
"use client";

import Link from 'next/link';
import Image from 'next/image';
import { JSX, SVGProps } from 'react';
import dynamic from 'next/dynamic';

const VantaBackground = dynamic(() => import('@/components/landing/vanta-background'), {
  ssr: false,
});

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="px-4 lg:px-6 h-14 flex items-center bg-card shadow-md z-20">
        <Link href="#" className="flex items-center justify-center" prefetch={false}>
          <ShieldIcon className="h-6 w-6 text-primary" />
          <span className="sr-only">eSafety Platform</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link href="/login" className="text-sm font-medium hover:underline underline-offset-4" prefetch={false}>
            Login
          </Link>
        </nav>
      </header>
      <main className="flex-1">
        <section className="relative w-full py-12 md:py-24 lg:py-32 xl:py-48 text-white">
          <Image
            src="https://iili.io/KudjF6u.jpg"
            alt="Safety compliance background"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative container px-4 md:px-6">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none">
                  Streamline Your Safety Compliance
                </h1>
                <p className="mx-auto max-w-[700px] text-lg md:text-xl text-gray-200">
                  Our eSafety platform provides a comprehensive suite of tools to manage your workplace safety, from
                  employee training to incident reporting.
                </p>
              </div>
              <div className="space-x-4">
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                  prefetch={false}
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        </section>
        <VantaBackground>
          <section id="features" className="w-full py-12 md:py-24 lg:py-32">
            <div className="container px-4 md:px-6">
              <div className="flex flex-col items-center justify-center space-y-4 text-center">
                <div className="space-y-2">
                  <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Key Features</div>
                  <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                    A Comprehensive eSafety Solution
                  </h2>
                  <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                    Our platform is designed to help you manage all aspects of workplace safety, ensuring compliance and
                    reducing risk.
                  </p>
                </div>
              </div>
              <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:gap-16 mt-12">
                <div className="grid gap-1">
                  <h3 className="text-lg font-bold">Employee Management</h3>
                  <p className="text-sm text-muted-foreground">
                    Keep track of all your employees, their roles, and their training status.
                  </p>
                </div>
                <div className="grid gap-1">
                  <h3 className="text-lg font-bold">Expiry Tracking</h3>
                  <p className="text-sm text-muted-foreground">
                    Never miss a certification renewal with our automated expiry tracking and notification system.
                  </p>
                </div>
                <div className="grid gap-1">
                  <h3 className="text-lg font-bold">Incident Reporting</h3>
                  <p className="text-sm text-muted-foreground">
                    Easily report and track workplace incidents, ensuring timely investigation and resolution.
                  </p>
                </div>
                <div className="grid gap-1">
                  <h3 className="text-lg font-bold">OHS Act Compliance</h3>
                  <p className="text-sm text-muted-foreground">
                    Stay compliant with the latest Occupational Health and Safety regulations.
                  </p>
                </div>
                <div className="grid gap-1">
                  <h3 className="text-lg font-bold">Safety File Management</h3>
                  <p className="text-sm text-muted-foreground">
                    Organize and maintain all your safety-related documents in one secure, centralized location.
                  </p>
                </div>
                <div className="grid gap-1">
                  <h3 className="text-lg font-bold">Training Records</h3>
                  <p className="text-sm text-muted-foreground">
                    Maintain a complete record of all employee training, including dates, scores, and certificates.
                  </p>
                </div>
              </div>
            </div>
          </section>
          <section id="benefits" className="w-full py-12 md:py-24 lg:py-32 bg-card/80 backdrop-blur-sm">
            <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
              <div className="space-y-3">
                <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight">
                  Unlock the Benefits of eSafety
                </h2>
                <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Our platform helps you save time, reduce costs, and create a safer workplace for everyone.
                </p>
              </div>
              <div className="mx-auto w-full max-w-5xl grid gap-8 sm:grid-cols-2 lg:grid-cols-3 mt-8">
                <div className="flex flex-col items-center gap-2">
                  <CheckCircleIcon className="w-8 h-8 text-primary" />
                  <h3 className="text-lg font-bold">Improved Efficiency</h3>
                  <p className="text-sm text-muted-foreground text-center">
                    Automate manual tasks and streamline your safety workflows.
                  </p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <CheckCircleIcon className="w-8 h-8 text-primary" />
                  <h3 className="text-lg font-bold">Enhanced Compliance</h3>
                  <p className="text-sm text-muted-foreground text-center">
                    Stay up-to-date with regulations and avoid costly penalties.
                  </p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <CheckCircleIcon className="w-8 h-8 text-primary" />
                  <h3 className="text-lg font-bold">Reduced Risk</h3>
                  <p className="text-sm text-muted-foreground text-center">
                    Proactively identify and mitigate workplace hazards.
                  </p>
                </div>
              </div>
            </div>
          </section>
          <section className="w-full py-12 md:py-24 lg:py-32">
            <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
              <div className="space-y-3">
                <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight">
                  Ready to Transform Your Workplace Safety?
                </h2>
                <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Get started with our eSafety platform today and experience the difference.
                </p>
              </div>
              <div className="mt-6">
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                  prefetch={false}
                >
                  Sign Up Now
                </Link>
              </div>
            </div>
          </section>
        </VantaBackground>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t z-10 bg-card">
        <p className="text-xs text-muted-foreground">&copy; 2024 eSafety Platform. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="/about" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            About
          </Link>
          <Link href="/terms" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Terms of Service
          </Link>
          <Link href="/privacy" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}

function ShieldIcon(props: JSX.IntrinsicAttributes & SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    </svg>
  );
}

function CheckCircleIcon(props: JSX.IntrinsicAttributes & SVGProps<SVGSVGElement>) {
    return (
      <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    );
  }

    