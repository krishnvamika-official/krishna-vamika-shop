import { requireAdmin } from '@/lib/requireAdmin';
import { getServerSupabase } from '@/lib/serverSupabase';

function isValidImageSource(value) {
  if (value.startsWith('/')) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function PATCH(request, { params }) {
  const { session, response } = await requireAdmin();
  if (response) return response;

  try {
    const { id } = await params;
    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return Response.json({ error: 'Provide product details.' }, { status: 400 });
    }
    const price = Number(body.price);
    const image = typeof body.image === 'string' ? body.image.trim() : '';
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!id || !name || name.length > 120 || !Number.isFinite(price) || price <= 0 || !isValidImageSource(image) || image.length > 1000) {
      return Response.json({ error: 'Enter a product name, valid price, and image path or URL.' }, { status: 400 });
    }

    const supabase = getServerSupabase();
    const { data, error } = await supabase.rpc('update_product_price_and_log', {
      p_product_id: id,
      p_price: price,
      p_image: image,
      p_changed_by: session.user.email,
    });
    if (error) throw error;

    const { error: nameError } = await supabase.from('products').update({ name }).eq('id', id);
    if (nameError) throw nameError;

    if (data?.name !== name) {
      const { error: activityError } = await supabase.from('admin_activity_logs').insert({
        action: 'product_name_changed',
        actor_email: session.user.email,
        details: {
          product_id: id,
          old_name: data?.name,
          new_name: name,
        },
      });
      if (activityError) throw activityError;
    }

    return Response.json(data);
  } catch (error) {
    console.error('Unable to update product:', error);
    return Response.json({ error: error.message || 'Unable to update product.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { session, response } = await requireAdmin();
  if (response) return response;

  try {
    const { id } = await params;
    if (!id) return Response.json({ error: 'Product not found.' }, { status: 400 });

    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from('products')
      .update({ active: false })
      .eq('id', id)
      .select('id, name')
      .maybeSingle();
    if (error) throw error;
    if (!data) return Response.json({ error: 'Product not found.' }, { status: 404 });

    const { error: activityError } = await supabase.from('admin_activity_logs').insert({
      action: 'product_deleted',
      actor_email: session.user.email,
      details: { product_id: id, product_name: data.name },
    });
    if (activityError) throw activityError;

    return Response.json({ success: true });
  } catch (error) {
    console.error('Unable to delete product:', error);
    return Response.json({ error: error.message || 'Unable to delete product.' }, { status: 500 });
  }
}
