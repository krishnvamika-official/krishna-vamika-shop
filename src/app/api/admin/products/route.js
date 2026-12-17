import { requireAdmin } from '@/lib/requireAdmin';
import { getServerSupabase } from '@/lib/serverSupabase';

function productInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Provide product details.' };
  }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const categorySlug = typeof body.categorySlug === 'string' ? body.categorySlug.trim() : '';
  const image = typeof body.image === 'string' ? body.image.trim() : '';
  const unit = typeof body.unit === 'string' && body.unit.trim() ? body.unit.trim() : 'each';
  const price = Number(body.price);

  if (!name || !/^[a-z0-9-]{1,80}$/.test(categorySlug) || !isValidImageSource(image) || !Number.isFinite(price) || price <= 0 || name.length > 120 || image.length > 1000) {
    return { error: 'Enter a name, choose a section, provide an image URL/path, and set a price greater than zero.' };
  }

  return { value: { name, categorySlug, image, unit, price } };
}

function isValidImageSource(value) {
  if (value.startsWith('/')) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function POST(request) {
  const { session, response } = await requireAdmin();
  if (response) return response;

  try {
    const parsed = productInput(await request.json());
    if (parsed.error) return Response.json({ error: parsed.error }, { status: 400 });

    const { data, error } = await getServerSupabase().rpc('create_product_with_category_and_log', {
      p_name: parsed.value.name,
      p_category_slug: parsed.value.categorySlug,
      p_price: parsed.value.price,
      p_unit: parsed.value.unit,
      p_image: parsed.value.image,
      p_created_by: session.user.email,
    });
    if (error) throw error;

    return Response.json(data, { status: 201 });
  } catch (error) {
    console.error('Unable to create product:', error);
    return Response.json({ error: error.message || 'Unable to create product.' }, { status: 500 });
  }
}
