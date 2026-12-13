import { createSupabaseAdminClient } from '@/lib/supabase-admin';

type AnnouncementPayload = {
  title: string;
  description: string;
  date: string;
  is_active: boolean;
};

function isAnnouncementPayload(value: unknown): value is AnnouncementPayload {
  return (
    typeof value === 'object' &&
    value !== null &&
    'title' in value &&
    typeof value.title === 'string' &&
    'description' in value &&
    typeof value.description === 'string' &&
    'date' in value &&
    typeof value.date === 'string' &&
    'is_active' in value &&
    typeof value.is_active === 'boolean'
  );
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabaseAdmin = createSupabaseAdminClient();
  if (!supabaseAdmin) {
    return new Response('إعداد حفظ الإعلانات غير مكتمل على الخادم.', { status: 503 });
  }

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return new Response('معرف الإعلان غير صالح.', { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response('بيانات الإعلان غير صالحة.', { status: 400 });
  }

  if (!isAnnouncementPayload(body)) {
    return new Response('بيانات الإعلان غير مكتملة أو غير صالحة.', { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from('announcements')
    .update({
      title: body.title,
      description: body.description,
      date: body.date,
      is_active: body.is_active,
    })
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    console.error('Failed to update announcement:', error);
    const message = /permission denied|row-level security/i.test(error.message)
      ? 'صلاحيات حفظ الإعلانات غير مكتملة. نفّذ supabase/announcements-access.sql في SQL Editor في Supabase.'
      : error.message;
    return new Response(message, { status: 500 });
  }

  if (!data) {
    return new Response('لم يتم العثور على الإعلان.', { status: 404 });
  }

  return new Response(null, { status: 204 });
}
