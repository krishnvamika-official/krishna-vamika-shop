import { isMainAdmin, requireAdmin } from '@/lib/requireAdmin';
import { getServerSupabase } from '@/lib/serverSupabase';

export async function GET() {
  const { session, response } = await requireAdmin();
  if (response) return response;

  try {
    const supabase = getServerSupabase();
    const [productsResult, categoriesResult, salesResult] = await Promise.all([
      supabase.from('products').select('*').eq('active', true).order('id', { ascending: true }),
      supabase.from('product_categories').select('slug, name, description, display_order').order('display_order', { ascending: true }),
      supabase.from('sales').select('*').order('created_at', { ascending: false }).limit(200),
    ]);

    if (productsResult.error) throw productsResult.error;
    if (categoriesResult.error) throw categoriesResult.error;
    if (salesResult.error) throw salesResult.error;

    const categoryNames = new Map(categoriesResult.data.map((category) => [category.slug, category.name]));
    const result = {
      products: productsResult.data.map((product) => ({
        ...product,
        category_name: categoryNames.get(product.category_slug) || product.category,
      })),
      categories: categoriesResult.data,
      sales: salesResult.data,
      mainAdminEmail: process.env.ADMIN_EMAIL || '',
      deletedProducts: [],
      priceLogs: [],
      activityLogs: [],
      admins: [],
    };
    if (isMainAdmin(session)) {
      const [logsResult, activityLogsResult, adminsResult, deletedProductsResult] = await Promise.all([
        supabase.from('price_change_logs').select('*').order('created_at', { ascending: false }).limit(200),
        supabase.from('admin_activity_logs').select('*').order('created_at', { ascending: false }).limit(500),
        supabase.from('admins').select('id, email, created_at').order('created_at', { ascending: true }),
        supabase.from('products').select('*').eq('active', false).order('id', { ascending: true }),
      ]);
      if (logsResult.error) throw logsResult.error;
      if (activityLogsResult.error) throw activityLogsResult.error;
      if (adminsResult.error) throw adminsResult.error;
      if (deletedProductsResult.error) throw deletedProductsResult.error;
      result.priceLogs = logsResult.data;
      result.activityLogs = activityLogsResult.data;
      result.admins = adminsResult.data;
      result.deletedProducts = deletedProductsResult.data.map((product) => ({
        ...product,
        category_name: categoryNames.get(product.category_slug) || product.category,
      }));
    }

    return Response.json(result);
  } catch (error) {
    console.error('Unable to load admin dashboard:', error);
    return Response.json({ error: error.message || 'Unable to load admin data.' }, { status: 500 });
  }
}
