'use client';

import Image from 'next/image';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { useI18n } from '@/contexts/i18n-context';

interface AuthPageHeaderProps {
  mode: 'login' | 'register';
}

export function AuthPageHeader({ mode }: AuthPageHeaderProps) {
  const { t } = useI18n();

  const titleKey = mode === 'login' ? 'auth.loginTitle' : 'auth.registerTitle';
  const descriptionKey =
    mode === 'login' ? 'auth.loginDescription' : 'auth.registerDescription';

  return (
    <>
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-primary/15 to-primary/5 ring-1 ring-primary/10 shadow-lg">
        <Image src="/logo.svg" alt="FluxBT logo" width={40} height={40} className="h-10 w-10" priority />
      </div>
      <div className="space-y-1.5">
        <CardTitle className="text-2xl font-bold tracking-tight">{t(titleKey)}</CardTitle>
        <CardDescription className="text-muted-foreground/70">{t(descriptionKey)}</CardDescription>
      </div>
    </>
  );
}
