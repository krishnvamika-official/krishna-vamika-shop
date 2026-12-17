import { isMainAdmin, requireAdmin } from '@/lib/requireAdmin';
import { getServerSupabase } from '@/lib/serverSupabase';

export async function DELETE(request, { params }) {
  const { session, response } = await requireAdmin();
  if (response) return response;
  if (!isMainAdmin(session)) {
    return Response.json({ error: 'Only the main admin can delete sub-admins.' }, { status: 403 });
  }

  try {
    const { id } = await params;
    if (!id) return Response.json({ error: 'Sub-admin not found.' }, { status: 400 });

    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from('admins')
      .delete()
      .eq('id', id)
      .select('id, email')
      .maybeSingle();
    if (error) throw error;
    if (!data) return Response.json({ error: 'Sub-admin not found.' }, { status: 404 });

    const { error: activityError } = await supabase.from('admin_activity_logs').insert({
      action: 'sub_admin_deleted',
      actor_email: session.user.email,
      details: { admin_id: id, admin_email: data.email },
    });
    if (activityError) throw activityError;

    return Response.json({ success: true });
  } catch (error) {
    console.error('Unable to delete sub-admin:', error);
    return Response.json({ error: error.message || 'Unable to delete sub-admin.' }, { status: 500 });
  }
}
