import { isMainAdmin, requireAdmin } from '@/lib/requireAdmin';
import { getServerSupabase } from '@/lib/serverSupabase';

export async function POST(request, { params }) {
  const { session, response } = await requireAdmin();
  if (response) return response;
  if (!isMainAdmin(session)) {
    return Response.json({ error: 'Only the main admin can restore products.' }, { status: 403 });
  }

  try {
    const { id } = await params;
    if (!id) return Response.json({ error: 'Product not found.' }, { status: 400 });

    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from('products')
      .update({ active: true })
      .eq('id', id)
      .eq('active', false)
      .select('id, name')
      .maybeSingle();
    if (error) throw error;
    if (!data) return Response.json({ error: 'Deleted product not found.' }, { status: 404 });

    const { error: activityError } = await supabase.from('admin_activity_logs').insert({
      action: 'product_restored',
      actor_email: session.user.email,
      details: { product_id: id, product_name: data.name },
    });
    if (activityError) throw activityError;

    return Response.json({ success: true });
  } catch (error) {
    console.error('Unable to restore product:', error);
    return Response.json({ error: error.message || 'Unable to restore product.' }, { status: 500 });
  }
}
