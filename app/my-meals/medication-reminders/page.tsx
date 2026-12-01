import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { HomeField, HomePlanPage, panel } from '@/components/home-plan/form';
import { getT } from '@/lib/i18n/server';
import { homeReminder, patientHomePlan } from '@/lib/server/home-plan';
import { saveHomeReminder } from '@/lib/server/home-plan-actions';

const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default async function MedicationRemindersPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { db, actor, pid } = await patientHomePlan();
  const [t, reminder, { error }] = await Promise.all([getT(), homeReminder(db, actor.id, pid), searchParams]);
  return <HomePlanPage title="Medication reminders" back="/my-meals" error={!!error}>
    <form action={saveHomeReminder} className={panel}>
      <HomeField name="name" label="Reminder name" max={100} value={reminder?.name} />
      <label className="grid gap-1 text-sm font-semibold">{t('Reminder time (Saudi Arabia)')}
        <Input type="time" name="time" defaultValue={reminder?.time} required className="max-w-52" />
      </label>
      <fieldset className="flex flex-wrap gap-3">
        <legend className="mb-2 text-sm font-semibold">{t('Repeat days')}</legend>
        {weekdays.map((label, day) => <label key={label} className="flex min-h-10 items-center gap-2 text-sm">
          <input type="checkbox" name="days" value={day} defaultChecked={reminder?.days.includes(day) ?? true} className="size-4 accent-primary" />
          {t(label)}
        </label>)}
      </fieldset>
      <Button type="submit" className="self-start">{t('Save reminder')}</Button>
    </form>
  </HomePlanPage>;
}
