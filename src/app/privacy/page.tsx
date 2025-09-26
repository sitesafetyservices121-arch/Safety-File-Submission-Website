
import Link from 'next/link';
import { JSX, SVGProps } from 'react';

export default function PrivacyPolicyPage() {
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
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">Privacy Policy</h1>
            <div className="space-y-6 mt-8">
              <p>
                This Privacy Policy describes Our policies and procedures on the collection, use and disclosure of Your
                information when You use the Service and tells You about Your privacy rights and how the law protects You.
              </p>
              <p>
                We use Your Personal data to provide and improve the Service. By using the Service, You agree to the
                collection and use of information in accordance with this Privacy Policy.
              </p>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">1. Interpretation and Definitions</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    The words of which the initial letter is capitalized have meanings defined under the following
                    conditions. The following definitions shall have the same meaning regardless of whether they appear in
                    singular or in plural.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">2. Collecting and Using Your Personal Data</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    While using Our Service, We may ask You to provide Us with certain personally identifiable information
                    that can be used to contact or identify You. Personally identifiable information may include, but is not
                    limited to, email address, first name and last name, phone number, and usage data.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">3. Use of Your Personal Data</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>The Company may use Personal Data for the following purposes:</p>
                  <ul>
                    <li>
                      <strong>To provide and maintain our Service</strong>, including to monitor the usage of our Service.
                    </li>
                    <li>
                      <strong>To manage Your Account:</strong> to manage Your registration as a user of the Service. The
                      Personal Data You provide can give You access to different functionalities of the Service that are
                      available to You as a registered user.
                    </li>
                    <li>
                      <strong>For the performance of a contract:</strong> the development, compliance and undertaking of the
                      purchase contract for the products, items or services You have purchased or of any other contract with
                      Us through the Service.
                    </li>
                    <li>
                      <strong>To contact You:</strong> To contact You by email, telephone calls, SMS, or other equivalent
                      forms of electronic communication, such as a mobile application's push notifications regarding updates
                      or informative communications related to the functionalities, products or contracted services, including
                      the security updates, when necessary or reasonable for their implementation.
                    </li>
                  </ul>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">4. Security of Your Personal Data</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    The security of Your Personal Data is important to Us, but remember that no method of transmission over
                    the Internet, or method of electronic storage is 100% secure. While We strive to use commercially
                    acceptable means to protect Your Personal Data, We cannot guarantee its absolute security.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">5. Children's Privacy</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    Our Service does not address anyone under the age of 13. We do not knowingly collect personally
                    identifiable information from anyone under the age of 13. If You are a parent or guardian and You are
                    aware that Your child has provided Us with Personal Data, please contact Us. If We become aware that We
                    have collected Personal Data from anyone under the age of 13 without verification of parental consent,
                    We take steps to remove that information from Our servers.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">6. Links to Other Websites</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    Our Service may contain links to other websites that are not operated by Us. If You click on a third
                    party link, You will be directed to that third party's site. We strongly advise You to review the Privacy
                    Policy of every site You visit.
                  </p>
                  <p>
                    We have no control over and assume no responsibility for the content, privacy policies or practices of
                    any third party sites or services.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">7. Changes to this Privacy Policy</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    We may update Our Privacy Policy from time to time. We will notify You of any changes by posting the new
                    Privacy Policy on this page.
                  </p>
                  <p>
                    We will let You know via email and/or a prominent notice on Our Service, prior to the change becoming
                    effective and update the "Last updated" date at the top of this Privacy Policy.
                  </p>
                  <p>
                    You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy
                    Policy are effective when they are posted on this page.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Contact Us</h2>
                <div className="space-y-2 text-muted-foreground">
                  <p>If you have any questions about this Privacy Policy, please contact us.</p>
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
