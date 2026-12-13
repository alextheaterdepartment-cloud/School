import 'server-only';
import { createSupabaseAdminClient } from '@/lib/supabase-admin';

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await params;
  const id = Number(rawId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return new Response('معرف الخبر غير صالح.', { status: 400 });
  }

  const supabaseAdmin = createSupabaseAdminClient();
  if (!supabaseAdmin) {
    console.error('News deletion requires Supabase server environment variables.');
    return new Response('إعداد حذف الأخبار غير مكتمل على الخادم.', { status: 503 });
  }

  const { data, error } = await supabaseAdmin
    .from('news')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    console.error('Failed to delete news item:', error);
    const message = /permission denied/i.test(error.message)
      ? 'دور service_role لا يملك صلاحية حذف الأخبار. نفّذ SQL الموجود في supabase/admin-news-delete.sql داخل SQL Editor في Supabase.'
      : error.message;
    return new Response(message, { status: 500 });
  }

  if (!data) {
    return new Response('لم يتم العثور على الخبر.', { status: 404 });
  }

  return new Response(null, { status: 204 });
}
