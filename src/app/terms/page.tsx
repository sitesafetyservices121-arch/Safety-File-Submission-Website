
import Link from 'next/link';
import { JSX, SVGProps } from 'react';

export default function TermsOfServicePage() {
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
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">Terms of Service</h1>
            <div className="space-y-6 mt-8">
              <p>
                Please read these Terms of Service ("Terms", "Terms of Service") carefully before using the eSafety
                Platform (the "Service") operated by eSafety Platform ("us", "we", or "our").
              </p>
              <p>
                Your access to and use of the Service is conditioned on your acceptance of and compliance with these
                Terms. These Terms apply to all visitors, users, and others who access or use the Service.
              </p>
              <p>
                By accessing or using the Service you agree to be bound by these Terms. If you disagree with any part of
                the terms then you may not access the Service.
              </p>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">1. Accounts</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    When you create an account with us, you must provide us with information that is accurate, complete, and
                    current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate
                    termination of your account on our Service.
                  </p>
                  <p>
                    You are responsible for safeguarding the password that you use to access the Service and for any activities
                    or actions under your password, whether your password is with our Service or a third-party service.
                  </p>
                  <p>
                    You agree not to disclose your password to any third party. You must notify us immediately upon becoming
                    aware of any breach of security or unauthorized use of your account.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">2. Intellectual Property</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    The Service and its original content, features, and functionality are and will remain the exclusive
                    property of eSafety Platform and its licensors. The Service is protected by copyright, trademark, and other
                    laws of both the United States and foreign countries.
                  </p>
                  <p>
                    Our trademarks and trade dress may not be used in connection with any product or service without the
                    prior written consent of eSafety Platform.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">3. Links To Other Web Sites</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    Our Service may contain links to third-party web sites or services that are not owned or controlled by
                    eSafety Platform.
                  </p>
                  <p>
                    eSafety Platform has no control over, and assumes no responsibility for, the content, privacy policies,
                    or practices of any third-party web sites or services. You further acknowledge and agree that eSafety
                    Platform shall not be responsible or liable, directly or indirectly, for any damage or loss caused or
                    alleged to be caused by or in connection with use of or reliance on any such content, goods or services
                    available on or through any such web sites or services.
                  </p>
                  <p>
                    We strongly advise you to read the terms and conditions and privacy policies of any third-party web sites
                    or services that you visit.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">4. Termination</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    We may terminate or suspend your account immediately, without prior notice or liability, for any reason
                    whatsoever, including without limitation if you breach the Terms.
                  </p>
                  <p>
                    Upon termination, your right to use the Service will immediately cease. If you wish to terminate your
                    account, you may simply discontinue using the Service.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">5. Governing Law</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    These Terms shall be governed and construed in accordance with the laws of the United States, without
                    regard to its conflict of law provisions.
                  </p>
                  <p>
                    Our failure to enforce any right or provision of these Terms will not be considered a waiver of those
                    rights. If any provision of these Terms is held to be invalid or unenforceable by a court, the remaining
                    provisions of these Terms will remain in effect. These Terms constitute the entire agreement between us
                    regarding our Service, and supersede and replace any prior agreements we might have between us regarding the
                    Service.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">6. Changes</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision
                    is material we will try to provide at least 30 days notice prior to any new terms taking effect. What
                    constitutes a material change will be determined at our sole discretion.
                  </p>
                  <p>
                    By continuing to access or use our Service after those revisions become effective, you agree to be bound
                    by the revised terms. If you do not agree to the new terms, please stop using the Service.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Contact Us</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>If you have any questions about these Terms, please contact us.</p>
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
