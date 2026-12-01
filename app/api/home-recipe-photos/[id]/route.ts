import { getRuntime } from '@/lib/server/runtime';
import { actorFromHeaders } from '@/lib/server/session';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) return new Response(null, { status: 404 });
  const actor = await actorFromHeaders(request.headers);
  if (!actor || actor.status !== 'active') return new Response(null, { status: 404 });

  const db = await getRuntime();
  const { rows: [photo] } = await db.query<{ photo: Buffer; photo_type: string }>(`
    SELECT r.photo,r.photo_type FROM HomeRecipes r
    WHERE r.id=$1 AND r.photo IS NOT NULL AND (
      $2='admin' OR ($2='patient' AND r.patient_id=$3) OR
      ($2='staff' AND EXISTS(SELECT 1 FROM CareTeam WHERE patient_id=r.patient_id AND user_id=$4))
    )`, [id, actor.role, actor.patientId, actor.id]);
  if (!photo) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(photo.photo), {
    headers: { 'Content-Type': photo.photo_type, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}
