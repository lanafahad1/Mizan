import Link from 'next/link';
import { PageBody, PageHead } from '@/components/site/page-head';
import { buttonVariants } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { getT } from '@/lib/i18n/server';

export const panel = 'flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-soft';

export async function HomePlanPage({ title, back, error, children }: {
  title: string; back: string; error?: boolean | string; children: React.ReactNode;
}) {
  const t = await getT();
  return <>
    <PageHead title={t(title)} space="member" actions={<Link href={back} className={buttonVariants({ variant: 'outline' })}>{t('Back')}</Link>} />
    <PageBody space="member" className="gap-4">
      {error ? <p role="alert">{t(typeof error === 'string' ? error : 'Check the form and try again.')}</p> : null}
      {children}
    </PageBody>
  </>;
}

export async function HomeField({ name, label, max, multiline, value }: {
  name: string; label: string; max: number; multiline?: boolean; value?: string;
}) {
  const t = await getT();
  const Control = multiline ? Textarea : Input;
  return <label className="grid gap-1 text-sm font-semibold">
    {t(label)}<Control name={name} defaultValue={value} maxLength={max} required dir="auto" />
  </label>;
}
