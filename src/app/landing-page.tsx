import Link from 'next/link';
import VantaBackground from '@/components/common/vanta-background';
import { Button } from '@/components/ui/button';
import Logo from '@/components/common/logo';

export default function LandingPage() {
  return (
    <VantaBackground>
      <div className="flex h-full flex-col">
        <header className="p-4">
          <nav className="container mx-auto flex items-center justify-between">
            <Logo />
            <Button asChild variant="outline">
              <Link href="/login">Log In</Link>
            </Button>
          </nav>
        </header>
        <main className="flex flex-1 items-center justify-center">
          <div className="container mx-auto text-center">
            <h1 className="text-5xl font-bold tracking-tight text-white md:text-6xl">
              Simplify Your Safety Compliance
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-300">
              Manage, track, and audit your safety files effortlessly. Our smart
              platform ensures you're always compliant and inspection-ready.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Button asChild>
                <Link href="/login">Get Started</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/about">Learn More &rarr;</Link>
              </Button>
            </div>
          </div>
        </main>
      </div>
    </VantaBackground>
  );
}
