import { getServerSupabase } from '@/lib/serverSupabase';

export async function POST(request) {
  try {
    const body = await request.json();
    const customer = body?.customer || {};
    const items = body?.items;
    if (
      !customer.name || !customer.phone || !customer.address || !customer.city || !customer.pincode ||
      typeof customer.name !== 'string' || typeof customer.phone !== 'string' ||
      typeof customer.address !== 'string' || typeof customer.city !== 'string' ||
      typeof customer.pincode !== 'string' || !Array.isArray(items) || items.length < 1 || items.length > 50
    ) {
      return Response.json({ error: 'Please provide valid customer details and at least one product.' }, { status: 400 });
    }
    if ([customer.name, customer.phone, customer.address, customer.city, customer.pincode].some((value) => value.length > 300)) {
      return Response.json({ error: 'Customer details are too long.' }, { status: 400 });
    }

    const quantities = new Map();
    for (const item of items) {
      if (!item || typeof item !== 'object') {
        return Response.json({ error: 'The cart contains an invalid item.' }, { status: 400 });
      }
      const id = String(item.id ?? '');
      const quantity = Number(item.quantity);
      if (!id || !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
        return Response.json({ error: 'The cart contains an invalid product or quantity.' }, { status: 400 });
      }
      quantities.set(id, (quantities.get(id) || 0) + quantity);
    }

    const supabase = getServerSupabase();
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, name, price, unit')
      .in('id', Array.from(quantities.keys()));
    if (productsError) throw productsError;
    if (products.length !== quantities.size) return Response.json({ error: 'A cart item is no longer available.' }, { status: 409 });

    const lineItems = products.map((product) => ({
      product_id: product.id,
      name: product.name,
      quantity: quantities.get(String(product.id)),
      unit_price: Number(product.price),
      unit: product.unit || 'each',
    }));
    const subtotal = lineItems.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
    const shipping = subtotal > 0 ? 50 : 0;
    const { data: sale, error: saleError } = await supabase.from('sales').insert({
      customer_name: customer.name.trim(),
      customer_phone: customer.phone.trim(),
      delivery_address: [customer.address.trim(), customer.city.trim(), customer.pincode.trim()].join(', '),
      items: lineItems,
      subtotal,
      shipping,
      total: subtotal + shipping,
      status: 'instagram_pending',
    }).select('id').single();
    if (saleError) throw saleError;

    return Response.json({ id: sale.id, items: lineItems, subtotal, shipping, total: subtotal + shipping }, { status: 201 });
  } catch (error) {
    console.error('Unable to record order:', error);
    return Response.json({ error: error.message || 'Unable to record this order.' }, { status: 500 });
  }
}
