import { redirect } from 'next/navigation';
import { AuthPageHeader } from '@/components/auth/auth-page-header';
import { RegisterForm } from '@/components/auth/register-form';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { getAppSession } from '@/lib/auth/session';

export default async function RegisterPage() {
  const session = await getAppSession();

  if (session) {
    redirect('/');
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(34,197,94,0.12),_transparent_50%),radial-gradient(ellipse_at_bottom_right,_rgba(59,130,246,0.10),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(168,85,247,0.06),_transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_transparent_0%,_rgba(0,0,0,0.03)_100%)]" />
      <Card className="relative z-10 w-full max-w-md border-white/10 bg-card/80 shadow-2xl backdrop-blur-xl card-highlight">
        <CardHeader className="space-y-3 text-center">
          <AuthPageHeader mode="register" />
        </CardHeader>
        <CardContent>
          <RegisterForm />
        </CardContent>
      </Card>
    </main>
  );
}
