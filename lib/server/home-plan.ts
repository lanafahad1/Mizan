import 'server-only';
import { forbidden } from 'next/navigation';
import { getRuntime } from './runtime';
import { requireActor } from './session';

export async function patientHomePlan() {
  const actor = await requireActor('/my-meals');
  if (actor.role !== 'patient' || !actor.patientId) forbidden();
  return { actor, db: await getRuntime(), pid: Number(actor.patientId) };
}

export async function reviewHomePlan(rawId: string) {
  const actor = await requireActor('/patients');
  if (!/^\d{1,9}$/.test(rawId) || (actor.role !== 'staff' && actor.role !== 'admin')) forbidden();
  const pid = Number(rawId);
  const db = await getRuntime();
  if (actor.role === 'staff' && !(await db.query(
    'SELECT 1 FROM CareTeam WHERE patient_id=$1 AND user_id=$2', [pid, actor.id],
  )).rowCount) forbidden();
  return { actor, db, pid };
}

export function saudiDay(offset = 0) {
  const now = new Date(Date.now() + (offset * 24 + 3) * 3600_000);
  return { date: now.toISOString().slice(0, 10), weekday: now.getUTCDay(), time: now.toISOString().slice(11, 16) };
}

export async function homeRecipes(db: Awaited<ReturnType<typeof getRuntime>>, pid: number) {
  return (await db.query<{
    id: string; title: string; ingredients: string; instructions: string; has_photo: boolean;
    reviewed_card: { portions: string; ingredients: string; instructions: string; rationale: string } | null;
  }>('SELECT id,title,ingredients,instructions,reviewed_card,photo_type IS NOT NULL AS has_photo FROM HomeRecipes WHERE patient_id=$1 ORDER BY created_at DESC, id', [pid])).rows;
}

type Reminder = { name: string; time: string; days: number[]; taken: boolean };
const reminderQuery = `SELECT m.name,m.time,m.days,EXISTS(
  SELECT 1 FROM MedicationCheckoffs c WHERE c.user_id=m.user_id AND c.day=$3
) AS taken FROM MedicationReminders m WHERE m.user_id=$1 AND m.patient_id=$2`;

export async function loadHomePlanSummary(patientId: string, userId: string) {
  const db = await getRuntime();
  const { rows } = await db.query<{
    recipe: { title: string; reviewed: boolean } | null; reminder: Reminder | null;
  }>(`SELECT
    (SELECT row_to_json(recipe) FROM (
      SELECT title, reviewed_card IS NOT NULL AS reviewed
      FROM HomeRecipes WHERE patient_id=$2 ORDER BY created_at DESC,id LIMIT 1
    ) recipe) AS recipe,
    (SELECT row_to_json(reminder) FROM (${reminderQuery}) reminder) AS reminder`,
  [userId, Number(patientId), saudiDay().date]);
  return rows[0];
}

export async function homeReminder(db: Awaited<ReturnType<typeof getRuntime>>, userId: string, pid: number) {
  return (await db.query<Reminder>(reminderQuery, [userId, pid, saudiDay().date])).rows[0];
}
