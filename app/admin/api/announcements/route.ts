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

export async function POST(request: Request) {
  const supabaseAdmin = createSupabaseAdminClient();
  if (!supabaseAdmin) {
    return new Response('إعداد حفظ الإعلانات غير مكتمل على الخادم.', { status: 503 });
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

  const { error } = await supabaseAdmin.from('announcements').insert({
    title: body.title,
    description: body.description,
    date: body.date,
    is_active: body.is_active,
  });

  if (error) {
    console.error('Failed to create announcement:', error);
    const message = /permission denied|row-level security/i.test(error.message)
      ? 'صلاحيات حفظ الإعلانات غير مكتملة. نفّذ supabase/announcements-access.sql في SQL Editor في Supabase.'
      : error.message;
    return new Response(message, { status: 500 });
  }

  return new Response(null, { status: 201 });
}
