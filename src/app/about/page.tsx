
import Link from 'next/link';
import { JSX, SVGProps } from 'react';

export default function AboutUsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="px-4 lg:px-6 h-14 flex items-center bg-card">
        <Link href="/" className="flex items-center justify-center" prefetch={false}>
          <ShieldIcon className="h-6 w-6 text-primary" />
          <span className="sr-only">eSafety Platform</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link href="/login" className="text-sm font-medium hover:underline underline-offset-4" prefetch={false}>
            Login
          </Link>
        </nav>
      </header>
      <main className="flex-1 py-12 md:py-24 lg:py-32">
        <div className="container px-4 md:px-6">
          <div className="prose prose-invert max-w-none">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">About Us</h1>
            <div className="space-y-6 mt-8">
              <p>
                Welcome to eSafety Platform, your trusted partner in creating a safer and more compliant workplace. We are a
                passionate team of safety professionals, software engineers, and industry experts dedicated to revolutionizing
                the way businesses manage their safety programs.
              </p>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Our Mission</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    Our mission is to empower organizations of all sizes to build a strong safety culture, reduce workplace
                    incidents, and ensure compliance with ever-evolving regulations. We believe that every employee deserves to
                    work in a safe environment, and we are committed to providing the tools and resources to make that a
                    reality.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Our Story</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    eSafety Platform was founded in [Year] by a group of individuals who saw a critical need for a more
                    efficient and effective way to manage workplace safety. Frustrated by the limitations of paper-based
                    systems and outdated software, they set out to create a modern, user-friendly platform that would
                    streamline safety processes and provide actionable insights.
                  </p>
                  <p>
                    Since our inception, we have been working tirelessly to develop a comprehensive suite of tools that
                    address the most pressing challenges in safety management. From employee training and certification
                    tracking to incident reporting and safety file management, our platform is designed to be your
                    all-in-one solution for a safer workplace.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Our Team</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    We are a diverse team of dedicated professionals with a shared passion for safety and technology. Our team
                    members bring a wealth of experience from various industries, allowing us to understand the unique
                    challenges that different businesses face. We are committed to providing exceptional customer service and
                    working closely with our clients to ensure their success.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 eSafety Platform. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="/about" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            About Us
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
