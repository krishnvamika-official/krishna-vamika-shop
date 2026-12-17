'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/Card';
import { useCart } from '@/context/CartContext';
import { supabase } from '@/lib/supabaseClient';
import { products as starterProducts } from '@/constants/products';
import { productCategories as starterCategories } from '@/constants/productCategories';

export default function ProductsPage() {
    const { addToCart } = useCart();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState(starterCategories);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                if (!supabase) {
                    setProducts(starterProducts);
                    setCategories(starterCategories);
                    return;
                }
                const [productsResult, categoriesResult] = await Promise.all([
                    supabase.from('products').select('*').eq('active', true).order('id', { ascending: true }),
                    supabase.from('product_categories').select('slug, name, description, display_order').order('display_order', { ascending: true }),
                ]);
                if (productsResult.error) throw productsResult.error;
                if (categoriesResult.error) throw categoriesResult.error;
                setProducts(productsResult.data || []);
                setCategories(categoriesResult.data || []);
            } catch (fetchError) {
                console.error("Failed to fetch products:", fetchError);
                setError('We could not load the collection. Please try again later.');
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const stockedCategories = categories.filter((category) =>
        products.some((product) => product.category_slug === category.slug)
    );
    const comingSoonCategories = categories.filter((category) =>
        !products.some((product) => product.category_slug === category.slug)
    );

    return (
        <div className="bg-background min-h-screen py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <div className="inline-block px-4 py-1.5 rounded-full bg-green-50 text-primary font-semibold text-sm mb-6 border border-green-100 uppercase tracking-widest shadow-sm">
                        Our Collection
                    </div>
                    <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-6 tracking-tight">Naturally inspired collections</h1>
                    <p className="text-gray-500 max-w-2xl mx-auto text-lg leading-relaxed">
                    Discover our first collection of handcrafted candles. As Krishna Vamika grows, this space will bring together natural products for every part of your day.
                    </p>
                </div>

                <div className="mb-14 flex flex-wrap justify-center gap-3">
                    {stockedCategories.map(category => (
                        <a key={category.slug} href={`#${category.slug}`} className="rounded-full border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 shadow-sm transition hover:border-primary hover:text-primary">
                            {category.name}
                        </a>
                    ))}
                    {comingSoonCategories.length > 0 && (
                        <a href="#coming-soon" className="rounded-full border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 shadow-sm transition hover:border-primary hover:text-primary">
                            Coming soon
                        </a>
                    )}
                </div>

                {loading ? (
                   <div className="flex justify-center py-20">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                   </div>
                ) : error ? (
                    <p role="status" className="py-16 text-center text-stone-600">{error}</p>
                ) : (
                    <>
                        {!supabase && <p className="mb-6 text-center text-xs text-stone-500">Preview collection — connect Supabase to manage products and receive orders.</p>}
                        <div className="space-y-16">
                            {stockedCategories.map(category => (
                                <section key={category.slug} id={category.slug} className="scroll-mt-24">
                                    <div className="mb-6">
                                        <p className="section-eyebrow mb-2">{category.name}</p>
                                        <h2 className="font-serif text-3xl text-foreground">{category.description}</h2>
                                    </div>
                                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                        {products.filter(product => product.category_slug === category.slug).map(product => (
                                            <div key={product.id} className="h-full">
                                                <Card
                                                    title={product.name}
                                                    description={category.name}
                                                    price={product.price}
                                                    imageSrc={product.image}
                                                    unit={product.unit || 'each'}
                                                    onAdd={() => addToCart(product)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            ))}
                            {comingSoonCategories.length > 0 && (
                                <section id="coming-soon" className="scroll-mt-24">
                                    <div className="mb-6">
                                        <p className="section-eyebrow mb-2">More natural-living collections</p>
                                        <h2 className="font-serif text-3xl text-foreground">Coming soon</h2>
                                        <p className="mt-2 text-stone-600">We’re preparing thoughtful products for these collections.</p>
                                    </div>
                                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        {comingSoonCategories.map(category => (
                                            <li key={category.slug} className="rounded-xl border border-stone-200 bg-white px-5 py-4">
                                                <h3 className="font-serif text-xl text-foreground">{category.name}</h3>
                                                <p className="mt-1 text-sm text-stone-500">{category.description}</p>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
