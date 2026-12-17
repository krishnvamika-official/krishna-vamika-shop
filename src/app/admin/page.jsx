'use client';

import { useCallback, useEffect, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

const emptyProduct = { name: '', categorySlug: '', price: '', unit: 'each', image: '' };
const fallbackProductImage = '/images/candles/amber-glow.svg';
const tabs = [
  { id: 'products', label: 'Products' },
  { id: 'sales', label: 'Sales' },
  { id: 'logs', label: 'Price history', mainOnly: true },
  { id: 'activity', label: 'Activity log', mainOnly: true },
  { id: 'admins', label: 'Sub-admins', mainOnly: true },
];

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState({ products: [], deletedProducts: [], categories: [], sales: [], priceLogs: [], activityLogs: [], admins: [] });
  const [activeTab, setActiveTab] = useState('products');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', price: '', image: '' });
  const [showProductForm, setShowProductForm] = useState(false);
  const [newProduct, setNewProduct] = useState(emptyProduct);
  const [newAdmin, setNewAdmin] = useState({ email: '', password: '' });
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState('');
  const isMainAdmin = session?.user?.role === 'main_admin';

  const loadDashboard = useCallback(async () => {
    try {
      setError('');
      setRefreshing(true);
      const response = await fetch('/api/admin/summary');
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to load dashboard.');
      setData(result);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/admin/login');
    if (status === 'authenticated') loadDashboard();
  }, [status, router, loadDashboard]);

  const saveProduct = async (id) => {
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to save product.');
      setEditingId(null);
      await loadDashboard();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This removes it from the shop.`)) return;

    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to delete product.');
      await loadDashboard();
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setSaving(false);
    }
  };

  const restoreProduct = async (product) => {
    if (!window.confirm(`Restore "${product.name}" to the shop?`)) return;

    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/products/${product.id}/restore`, {
        method: 'POST',
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to restore product.');
      await loadDashboard();
    } catch (restoreError) {
      setError(restoreError.message);
    } finally {
      setSaving(false);
    }
  };

  const createProduct = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to add product.');
      setNewProduct(emptyProduct);
      setShowProductForm(false);
      await loadDashboard();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (event, target) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingImage(target);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/admin/products/upload', {
        method: 'POST',
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to upload image.');

      if (target === 'new') {
        setShowProductForm(true);
        setNewProduct((current) => ({ ...current, image: result.image }));
      } else {
        setEditForm((current) => ({ ...current, image: result.image }));
      }
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploadingImage('');
      event.target.value = '';
    }
  };

  const addAdmin = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/admin/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAdmin),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to add admin.');
      setNewAdmin({ email: '', password: '' });
      await loadDashboard();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteAdmin = async (admin) => {
    if (!window.confirm(`Delete sub-admin "${admin.email}"? They will no longer be able to sign in.`)) return;

    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/admins/${admin.id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to delete sub-admin.');
      await loadDashboard();
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading' || loading) {
    return <div className="min-h-[65vh] flex items-center justify-center text-stone-600">Loading admin dashboard…</div>;
  }
  if (!session) return null;

  const visibleTabs = tabs.filter((tab) => !tab.mainOnly || isMainAdmin);
  const selectedTab = visibleTabs.some((tab) => tab.id === activeTab) ? activeTab : 'products';
  const inputClass = 'w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15';

  return (
    <div className="min-h-screen bg-[#f7f4ee] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="section-eyebrow mb-2">Krishna Vamika · Natural-living management</p>
            <h1 className="font-serif text-4xl">Admin dashboard</h1>
            <p className="mt-2 text-sm text-stone-500">Signed in as {session.user.email} · {isMainAdmin ? 'Main admin' : 'Admin'}</p>
          </div>
          <div className="flex gap-2">
            <button disabled={refreshing} onClick={loadDashboard} className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-medium hover:bg-white disabled:opacity-60">{refreshing ? 'Refreshing…' : 'Refresh data'}</button>
            <button onClick={() => signOut({ callbackUrl: '/' })} className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-medium hover:bg-white">Sign out</button>
          </div>
        </div>

        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="mb-6 flex flex-wrap gap-2 border-b border-stone-200">
          {visibleTabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`-mb-px border-b-2 px-4 py-3 text-sm font-medium ${selectedTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-stone-500 hover:text-stone-800'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {selectedTab === 'products' && (
          <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 p-5 sm:p-6">
              <div><h2 className="font-serif text-2xl">Product catalogue</h2><p className="mt-1 text-sm text-stone-500">Add products, upload images, and edit prices.</p></div>
              <div className="flex flex-wrap gap-2">
                <label className={`cursor-pointer rounded-full border border-stone-300 px-5 py-2.5 text-sm font-medium hover:bg-stone-50 ${uploadingImage === 'new' ? 'pointer-events-none opacity-60' : ''}`}>
                  {uploadingImage === 'new' ? 'Uploading…' : 'Upload from files'}
                  <input disabled={uploadingImage === 'new'} accept="image/jpeg,image/png,image/webp,image/gif,image/avif" type="file" className="hidden" onChange={(event) => uploadImage(event, 'new')} />
                </label>
                <button onClick={() => setShowProductForm(!showProductForm)} className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800">
                  {showProductForm ? 'Close form' : '+ Add product'}
                </button>
              </div>
            </div>
            {showProductForm && (
              <form onSubmit={createProduct} className="grid gap-4 border-b border-stone-100 bg-stone-50 p-5 sm:grid-cols-2 sm:p-6">
                <input required maxLength={120} className={inputClass} placeholder="Product name" value={newProduct.name} onChange={(event) => setNewProduct({ ...newProduct, name: event.target.value })} />
                <select required className={inputClass} value={newProduct.categorySlug} onChange={(event) => setNewProduct({ ...newProduct, categorySlug: event.target.value })}>
                  <option value="">Choose a section</option>
                  {data.categories.map((category) => <option key={category.slug} value={category.slug}>{category.name} — {category.description}</option>)}
                </select>
                <input required min="0.01" step="0.01" type="number" className={inputClass} placeholder="Price (₹)" value={newProduct.price} onChange={(event) => setNewProduct({ ...newProduct, price: event.target.value })} />
                <input className={inputClass} placeholder="Unit (each, set, etc.)" value={newProduct.unit} onChange={(event) => setNewProduct({ ...newProduct, unit: event.target.value })} />
                <div className="sm:col-span-2">
                  <p className="mb-2 text-xs text-stone-500">Use “Upload from files” above, or enter an image path/URL below.</p>
                  <input required maxLength={1000} className={inputClass} placeholder="Image path or URL (e.g. /images/candles/amber-glow.svg)" value={newProduct.image} onChange={(event) => setNewProduct({ ...newProduct, image: event.target.value })} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {newProduct.image && <img src={newProduct.image} alt="New product preview" className="mt-3 h-28 w-28 rounded-xl border border-stone-200 object-cover" onError={(event) => { event.currentTarget.src = fallbackProductImage; }} />}
                </div>
                <div className="sm:col-span-2"><button disabled={saving || uploadingImage === 'new'} className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60">{saving ? 'Saving…' : 'Create product'}</button></div>
              </form>
            )}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500"><tr><th className="p-4">Product</th><th className="p-4">Category</th><th className="p-4">Price</th><th className="p-4">Image link / preview</th><th className="p-4 text-right">Action</th></tr></thead>
                <tbody>
                  {data.products.map((product) => (
                    <tr key={product.id} className="border-t border-stone-100 text-sm">
                      <td className="p-4 font-medium">
                        {editingId === product.id
                          ? <input aria-label="Product name" maxLength={120} className="w-full rounded-md border border-stone-300 p-2" value={editForm.name} onChange={(event) => setEditForm({ ...editForm, name: event.target.value })} />
                          : product.name}
                      </td>
                      <td className="p-4 text-stone-600">{product.category_name || product.category}</td>
                      <td className="p-4">{editingId === product.id ? <input aria-label="Price" min="0.01" step="0.01" type="number" className="w-28 rounded-md border border-stone-300 p-2" value={editForm.price} onChange={(event) => setEditForm({ ...editForm, price: event.target.value })} /> : `₹${product.price} / ${product.unit || 'each'}`}</td>
                      <td className="max-w-[320px] p-4 text-stone-500">
                        {editingId === product.id ? (
                          <div className="space-y-2">
                            <label className={`inline-block cursor-pointer rounded-full border border-stone-300 px-3 py-1.5 text-xs font-medium hover:bg-stone-50 ${uploadingImage === product.id ? 'pointer-events-none opacity-60' : ''}`}>
                              {uploadingImage === product.id ? 'Uploading…' : 'Upload new image'}
                              <input disabled={uploadingImage === product.id} accept="image/jpeg,image/png,image/webp,image/gif,image/avif" type="file" className="hidden" onChange={(event) => uploadImage(event, product.id)} />
                            </label>
                            <input aria-label="Image URL or path" className="w-full rounded-md border border-stone-300 p-2" value={editForm.image} onChange={(event) => setEditForm({ ...editForm, image: event.target.value })} />
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {editForm.image && <img src={editForm.image} alt={`${product.name} preview`} className="h-20 w-20 rounded-lg border border-stone-200 object-cover" onError={(event) => { event.currentTarget.src = fallbackProductImage; }} />}
                          </div>
                        ) : (
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={product.image || fallbackProductImage} alt={`${product.name} image`} className="h-12 w-12 rounded-lg border border-stone-200 object-cover" onError={(event) => { event.currentTarget.src = fallbackProductImage; }} />
                            <span className="block max-w-[220px] truncate">{product.image}</span>
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        {editingId === product.id
                          ? <div className="flex justify-end gap-3"><button disabled={saving} onClick={() => saveProduct(product.id)} className="font-medium text-primary">Save</button><button onClick={() => setEditingId(null)} className="text-stone-500">Cancel</button></div>
                          : <div className="flex justify-end gap-3"><button onClick={() => { setEditingId(product.id); setEditForm({ name: product.name, price: String(product.price), image: product.image || '' }); }} className="font-medium text-primary">Edit</button><button disabled={saving} onClick={() => deleteProduct(product)} className="font-medium text-red-600 disabled:opacity-60">Delete</button></div>}
                      </td>
                    </tr>
                  ))}
                  {data.products.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-stone-500">No products yet. Use “Add product” to create your catalogue.</td></tr>}
                </tbody>
              </table>
            </div>
            {isMainAdmin && (
              <div className="border-t border-stone-200">
                <div className="border-b border-stone-100 p-5 sm:p-6">
                  <h3 className="font-serif text-xl">Deleted products</h3>
                  <p className="mt-1 text-sm text-stone-500">Restore products deleted by you or a sub-admin.</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500"><tr><th className="p-4">Product</th><th className="p-4">Category</th><th className="p-4">Price</th><th className="p-4 text-right">Action</th></tr></thead>
                    <tbody>
                      {data.deletedProducts.map((product) => (
                        <tr key={product.id} className="border-t border-stone-100">
                          <td className="p-4 font-medium">{product.name}</td>
                          <td className="p-4 text-stone-600">{product.category_name || product.category}</td>
                          <td className="p-4">₹{product.price} / {product.unit || 'each'}</td>
                          <td className="p-4 text-right"><button disabled={saving} onClick={() => restoreProduct(product)} className="font-medium text-primary disabled:opacity-60">Restore</button></td>
                        </tr>
                      ))}
                      {data.deletedProducts.length === 0 && <tr><td colSpan="4" className="p-8 text-center text-stone-500">No deleted products.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}

        {selectedTab === 'sales' && (
          <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            <div className="border-b border-stone-100 p-5 sm:p-6"><h2 className="font-serif text-2xl">Sales &amp; orders</h2><p className="mt-1 text-sm text-stone-500">Shared sales records are available to the main admin and every sub-admin. Refresh data to load the latest orders.</p></div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500"><tr><th className="p-4">Date</th><th className="p-4">Customer</th><th className="p-4">Items</th><th className="p-4">Total</th><th className="p-4">Status</th></tr></thead>
                <tbody>{data.sales.map((sale) => <tr key={sale.id} className="border-t border-stone-100 align-top"><td className="whitespace-nowrap p-4 text-stone-600">{new Date(sale.created_at).toLocaleString()}</td><td className="p-4"><div className="font-medium">{sale.customer_name}</div><div className="text-xs text-stone-500">{sale.customer_phone}<br />{sale.delivery_address}</div></td><td className="p-4">{(sale.items || []).map((item) => <div key={`${sale.id}-${item.product_id}`}>{item.name} × {item.quantity}</div>)}</td><td className="whitespace-nowrap p-4 font-semibold">₹{sale.total}</td><td className="p-4 text-stone-600">{sale.status}</td></tr>)}{data.sales.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-stone-500">No orders recorded yet.</td></tr>}</tbody>
              </table>
            </div>
          </section>
        )}

        {selectedTab === 'logs' && isMainAdmin && (
          <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            <div className="border-b border-stone-100 p-5 sm:p-6"><h2 className="font-serif text-2xl">Price change history</h2><p className="mt-1 text-sm text-stone-500">Visible only to the main admin.</p></div>
            <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500"><tr><th className="p-4">Date</th><th className="p-4">Product</th><th className="p-4">Previous price</th><th className="p-4">New price</th><th className="p-4">Changed by</th></tr></thead><tbody>{data.priceLogs.map((log) => <tr key={log.id} className="border-t border-stone-100"><td className="p-4 text-stone-600">{new Date(log.created_at).toLocaleString()}</td><td className="p-4 font-medium">{log.product_name}</td><td className="p-4">₹{log.old_price}</td><td className="p-4">₹{log.new_price}</td><td className="p-4">{log.changed_by}</td></tr>)}{data.priceLogs.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-stone-500">No price changes recorded yet.</td></tr>}</tbody></table></div>
          </section>
        )}

        {selectedTab === 'activity' && isMainAdmin && (
          <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            <div className="border-b border-stone-100 p-5 sm:p-6"><h2 className="font-serif text-2xl">Admin activity</h2><p className="mt-1 text-sm text-stone-500">Changes made by the main admin and all sub-admins. Visible only to the main admin.</p></div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500"><tr><th className="p-4">Date</th><th className="p-4">Admin</th><th className="p-4">Action</th><th className="p-4">Details</th></tr></thead>
                <tbody>
                  {data.activityLogs.map((log) => (
                    <tr key={log.id} className="border-t border-stone-100 align-top">
                      <td className="whitespace-nowrap p-4 text-stone-600">{new Date(log.created_at).toLocaleString()}</td>
                      <td className="p-4">{log.actor_email}</td>
                      <td className="p-4 font-medium">{log.action.replaceAll('_', ' ')}</td>
                      <td className="max-w-xl whitespace-pre-wrap break-words p-4 text-stone-600">{JSON.stringify(log.details)}</td>
                    </tr>
                  ))}
                  {data.activityLogs.length === 0 && <tr><td colSpan="4" className="p-8 text-center text-stone-500">No admin activity recorded yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {selectedTab === 'admins' && isMainAdmin && (
          <section className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
            <form onSubmit={addAdmin} className="h-fit rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="font-serif text-2xl">Add a sub-admin</h2>
              <p className="mb-5 mt-1 text-sm text-stone-500">There is no account limit. Sub-admins can manage products and view shared sales; price history and activity logs are private to you.</p>
              <label className="mb-4 block text-sm font-medium">Email<input required type="email" className={`${inputClass} mt-1.5`} value={newAdmin.email} onChange={(event) => setNewAdmin({ ...newAdmin, email: event.target.value })} /></label>
              <label className="mb-5 block text-sm font-medium">Temporary password<input required minLength="12" type="password" className={`${inputClass} mt-1.5`} value={newAdmin.password} onChange={(event) => setNewAdmin({ ...newAdmin, password: event.target.value })} /><span className="mt-1 block text-xs font-normal text-stone-500">At least 12 characters. Share it securely with the new admin.</span></label>
              <button disabled={saving} className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60">{saving ? 'Adding…' : 'Add sub-admin'}</button>
            </form>
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
              <div className="border-b border-stone-100 p-5 sm:p-6"><h2 className="font-serif text-2xl">Sub-admin accounts</h2></div>
              <ul className="divide-y divide-stone-100">{data.admins.map((admin) => <li key={admin.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm"><span>{admin.email}</span><span className="text-stone-500">Added {new Date(admin.created_at).toLocaleDateString()}</span><button disabled={saving} onClick={() => deleteAdmin(admin)} className="font-medium text-red-600 disabled:opacity-60">Delete</button></li>)}
                <li className="flex justify-between gap-2 p-4 text-sm"><span>{data.mainAdminEmail || 'Main admin (configured on server)'}</span><span className="text-primary">Main admin</span></li>
              </ul>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
