
import { LoginForm } from '@/components/auth/login-form';
import { Logo } from '@/components/common/logo';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from 'lucide-react';

export default function LoginPage() {
  return (
    <Card className="w-full max-w-md shadow-xl">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4">
         <Logo iconSize={48} textSize="text-3xl" />
        </div>
        <CardTitle className="font-headline text-3xl">Welcome</CardTitle>
        <CardDescription>
          Sign in to Site Safety Services (sitesafetyservices.online) to manage your safety files and ensure OHS compliance.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <Alert className="bg-primary/5 border-primary/20">
          <Info className="h-4 w-4 !text-primary" />
          <AlertTitle className="text-primary font-semibold">Showcase Login Details</AlertTitle>
          <AlertDescription className="text-sm">
            <p className="mb-1">Use the email/password option below and select a role for demo purposes.</p>
            <ul className="list-disc list-inside text-xs pl-2">
              <li><strong>Civils Dept. Contractor:</strong> <code className="bg-muted px-1 rounded">contractor@example.com</code> / <code className="bg-muted px-1 rounded">password</code></li>
              <li><strong>Mechanical Dept. Contractor:</strong> <code className="bg-muted px-1 rounded">contractor-deptB@example.com</code> / <code className="bg-muted px-1 rounded">password</code></li>
              <li><strong>Auditor:</strong> <code className="bg-muted px-1 rounded">auditor@example.com</code> / <code className="bg-muted px-1 rounded">password</code></li>
            </ul>
          </AlertDescription>
        </Alert>
        <LoginForm />
      </CardContent>
    </Card>
  );
}

