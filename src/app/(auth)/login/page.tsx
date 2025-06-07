
import { LoginForm } from '@/components/auth/login-form';
import { Logo } from '@/components/common/logo';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from 'lucide-react';

export default function LoginPage() {
  return (
    <Card className="w-full max-w-lg shadow-xl">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4">
         <Logo iconSize={48} textSize="text-3xl" />
        </div>
        <CardTitle className="font-headline text-3xl">Welcome Back</CardTitle>
        <CardDescription>
          Sign in to RAK-efile.online to manage your safety files, construction safety documentation, and ensure OHS compliance.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        <Alert className="bg-primary/5 border-primary/20">
          <Info className="h-4 w-4 !text-primary" />
          <AlertTitle className="text-primary font-semibold">Showcase Login Details</AlertTitle>
          <AlertDescription className="text-sm">
            <p className="mb-1"><strong>Contractor (Civils Dept.):</strong></p>
            <ul className="list-disc list-inside text-xs pl-2">
              <li>Email: <code className="bg-muted px-1 rounded">contractor@example.com</code></li>
              <li>Password: <code className="bg-muted px-1 rounded">password</code></li>
              <li>Select "Contractor" role. (Sees Civils Dept. files)</li>
            </ul>
             <p className="mt-2 mb-1"><strong>Contractor (Mechanical Dept.):</strong></p>
            <ul className="list-disc list-inside text-xs pl-2">
              <li>Email: <code className="bg-muted px-1 rounded">contractor-deptB@example.com</code></li>
              <li>Password: <code className="bg-muted px-1 rounded">password</code></li>
              <li>Select "Contractor" role. (Sees Mechanical Dept. files)</li>
            </ul>
            <p className="mt-2 mb-1"><strong>Auditor Role:</strong></p>
            <ul className="list-disc list-inside text-xs pl-2">
              <li>Email: <code className="bg-muted px-1 rounded">auditor@example.com</code></li>
              <li>Password: <code className="bg-muted px-1 rounded">password</code></li>
              <li>Select "Auditor" role. (Sees all files)</li>
            </ul>
          </AlertDescription>
        </Alert>
        <LoginForm />
      </CardContent>
    </Card>
  );
}
