import Link from 'next/link';
import { Bell, CookingPot } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { getT, getLang } from '@/lib/i18n/server';
import { loadHomePlanSummary, saudiDay } from '@/lib/server/home-plan';
import { markHomeReminderTaken } from '@/lib/server/home-plan-actions';

export async function HomePlanSummary({ summary }: { summary: Awaited<ReturnType<typeof loadHomePlanSummary>> }) {
  const [t, lang] = await Promise.all([getT(), getLang()]);
  const { recipe, reminder } = summary;
  const today = saudiDay();
  const dueToday = reminder?.days.includes(today.weekday);
  let reminderText = t('Set a medication reminder');
  if (reminder) {
    const next = Array.from({ length: 8 }, (_, offset) => saudiDay(offset)).find(day =>
      reminder.days.includes(day.weekday) && (day.date !== today.date || (!reminder.taken && reminder.time >= today.time)),
    );
    const time = reminder.time;
    const locale = lang === 'ar' ? 'ar-SA' : 'en-SA';
    const format = new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Riyadh', weekday: 'short', hour: 'numeric', minute: '2-digit' });
    reminderText = dueToday && reminder.taken ? t('Marked as taken today') :
      next ? t('Next reminder · {time}', { time: format.format(new Date(`${next.date}T${time}:00+03:00`)) }) : '';
  }
  const row = 'flex flex-wrap items-center gap-3 rounded-[14px] border border-border bg-card px-3 py-2.5';
  const link = buttonVariants({ variant: 'ghost', size: 'sm', className: 'min-h-10' });
  return (
    <section aria-labelledby="home-plan-h" className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-soft">
      <h2 id="home-plan-h" className="text-lg">{t('My plan at home')}</h2>
      <ul className="flex flex-col gap-2">
        <li className={row}>
          <CookingPot className="size-5 shrink-0 text-heading" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-heading">{t('Meals at home')}</p>
            <p className="break-words text-sm text-muted-foreground">{recipe ? `${t(recipe.title)} · ${t(recipe.reviewed ? 'Reviewed by your dietitian' : 'Awaiting review')}` : t('Send your family recipe to the nutrition team')}</p>
          </div>
          <Link href="/my-meals/home-recipes" prefetch={false} className={link}>{t(recipe?.reviewed ? 'View cooking card' : recipe ? 'See status' : 'Send a recipe')}</Link>
        </li>
        <li className={row}>
          <Bell className="size-5 shrink-0 text-heading" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-heading">{t('Medication reminders')}</p>
            <p className="break-words text-sm text-muted-foreground">{reminder ? [t(reminder.name), reminderText].filter(Boolean).join(' · ') : reminderText}</p>
          </div>
          {reminder && dueToday && !reminder.taken ?
            <form action={markHomeReminderTaken}><Button type="submit" size="sm" variant="outline" className="min-h-10">{t('Mark as taken')}</Button></form> : null}
          <Link href="/my-meals/medication-reminders" prefetch={false} className={link}>{t('Manage reminders')}</Link>
        </li>
      </ul>
    </section>
  );
}
