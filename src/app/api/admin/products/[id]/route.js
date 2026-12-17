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
    if (!id || !Number.isFinite(price) || price <= 0 || !isValidImageSource(image) || image.length > 1000) {
      return Response.json({ error: 'Enter a valid price and image path or URL.' }, { status: 400 });
    }

    const { data, error } = await getServerSupabase().rpc('update_product_price_and_log', {
      p_product_id: id,
      p_price: price,
      p_image: image,
      p_changed_by: session.user.email,
    });
    if (error) throw error;
    return Response.json(data);
  } catch (error) {
    console.error('Unable to update product:', error);
    return Response.json({ error: error.message || 'Unable to update product.' }, { status: 500 });
  }
}
