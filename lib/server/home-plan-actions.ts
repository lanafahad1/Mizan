'use server';

import { revalidatePath } from 'next/cache';
import { readRecipePhoto } from './recipe-photo';
import { redirect } from 'next/navigation';
import { patientHomePlan, reviewHomePlan, saudiDay } from './home-plan';

function fields(form: FormData, limits: Record<string, number>) {
  const values = Object.fromEntries(Object.keys(limits).map(key => [key, String(form.get(key) ?? '').trim()]));
  return Object.entries(values).every(([key, value]) => value.length && value.length <= limits[key]) ? values : null;
}

export async function sendHomeRecipe(form: FormData) {
  const { db, pid } = await patientHomePlan();
  const recipe = fields(form, { title: 100, ingredients: 2000, instructions: 2000 });
  const submission = String(form.get('submission') ?? '');
  if (!recipe || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(submission)) redirect('/my-meals/home-recipes?error=1');
  const photo = await readRecipePhoto(form.get('photo'));
  if (photo === false) redirect('/my-meals/home-recipes?error=photo');
  await db.query(`INSERT INTO HomeRecipes (id,patient_id,title,ingredients,instructions,photo,photo_type)
    VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (id) DO NOTHING`,
    [submission, pid, recipe.title, recipe.ingredients, recipe.instructions, photo?.bytes ?? null, photo?.type ?? null]);
  revalidatePath('/my-meals');
  revalidatePath('/my-meals/home-recipes');
  redirect('/my-meals/home-recipes');
}

export async function reviewHomeRecipe(patientId: string, recipeId: string, form: FormData) {
  const { db, pid, actor } = await reviewHomePlan(patientId);
  const path = `/patients/${pid}/home-recipes`;
  const card = fields(form, { portions: 200, ingredients: 2000, instructions: 2000, rationale: 1000 });
  if (!card) redirect(`${path}?error=1`);
  const result = await db.query(`
    UPDATE HomeRecipes SET reviewed_card=$1 WHERE id=$2 AND patient_id=$3 AND reviewed_card IS NULL
    AND ($4 OR EXISTS(SELECT 1 FROM CareTeam WHERE patient_id=$3 AND user_id=$5))`,
    [JSON.stringify(card), recipeId, pid, actor.role === 'admin', actor.id]);
  revalidatePath(path);
  redirect(result.rowCount ? path : `${path}?error=1`);
}

export async function saveHomeReminder(form: FormData) {
  const { db, actor, pid } = await patientHomePlan();
  const reminder = fields(form, { name: 100, time: 5 });
  const days = [...new Set(form.getAll('days').map(String))];
  if (!reminder || !/^([01]\d|2[0-3]):[0-5]\d$/.test(reminder.time) || !days.length || days.some(day => !/^[0-6]$/.test(day))) {
    redirect('/my-meals/medication-reminders?error=1');
  }
  await db.query(`INSERT INTO MedicationReminders (user_id,patient_id,name,time,days) VALUES ($1,$2,$3,$4,$5)
    ON CONFLICT(user_id) DO UPDATE SET patient_id=EXCLUDED.patient_id,name=EXCLUDED.name,time=EXCLUDED.time,days=EXCLUDED.days`,
    [actor.id, pid, reminder.name, reminder.time, days.map(Number)]);
  revalidatePath('/my-meals');
  redirect('/my-meals');
}

export async function markHomeReminderTaken() {
  const { db, actor, pid } = await patientHomePlan();
  const { date, weekday } = saudiDay();
  await db.query(`INSERT INTO MedicationCheckoffs (user_id,day)
    SELECT user_id,$3::date FROM MedicationReminders WHERE user_id=$1 AND patient_id=$2 AND $4=ANY(days)
    ON CONFLICT DO NOTHING`, [actor.id, pid, date, weekday]);
  revalidatePath('/my-meals');
  redirect('/my-meals');
}
