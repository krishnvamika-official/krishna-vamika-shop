'use client';

import { useState, use, useEffect } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import Button from '@/components/Button';
import { supabase } from '@/lib/supabaseClient';
import { products as starterProducts } from '@/constants/products';

const fallbackProductImage = '/images/candles/amber-glow.svg';

export default function ProductDetail({ params }) {
    // Unwrap the params promise for Next 15 compatibility
    const unwrappedParams = use(params);
    const productId = unwrappedParams.id;
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        let cancelled = false;
        const fetchProduct = async () => {
            if (!supabase) {
                setProduct(starterProducts.find((item) => String(item.id) === String(productId)) || null);
                setLoading(false);
                return;
            }
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('id', productId)
                .eq('active', true)
                .maybeSingle();
            if (error) console.error('Failed to load product:', error);
            if (!cancelled) {
                setProduct(data || null);
                setLoading(false);
            }
        };
        fetchProduct();
        return () => { cancelled = true; };
    }, [productId]);

    const handleAddToCart = () => {
        // Add multiple quantities by calling addToCart multiple times or adjusting Context.
        // For simplicity, we can loop, or ideally update the context method to accept quantity.
        // Assuming context addToCart only adds 1, we map it. 
        // Best practice is updating Context API to accept a quantity parameter, but for this demo:
        for (let i = 0; i < quantity; i++) {
            addToCart(product);
        }
    };

    if (loading) return <div className="min-h-[65vh] flex items-center justify-center">Loading product…</div>;
    if (!product) notFound();

    return (
        <div className="bg-background min-h-screen py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <Link href="/products" className="text-gray-500 hover:text-primary transition-colors flex items-center gap-2">
                        <span>&larr;</span> Back to Products
                    </Link>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
                        {/* Image Section */}
                        <div className="relative h-96 md:h-full min-h-[400px]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={product.image || fallbackProductImage} alt={product.name} className="absolute inset-0 h-full w-full object-cover" onError={(event) => { event.currentTarget.src = fallbackProductImage; }} />
                        </div>

                        {/* Content Section */}
                        <div className="p-8 md:p-12 flex flex-col justify-center">
                            <div className="mb-2">
                                <span className="inline-block px-3 py-1 bg-green-50 text-primary text-sm font-semibold rounded-full">
                                    {product.category}
                                </span>
                            </div>
                            <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">{product.name}</h1>

                            <div className="text-3xl font-bold text-primary mb-6">
                                ₹{product.price} <span className="text-lg text-gray-500 font-normal">/{product.unit}</span>
                            </div>

                            <p className="text-gray-600 mb-8 leading-relaxed">
                                Bring a little calm to your home with <strong>{product.name}</strong>, thoughtfully made for slow evenings and everyday rituals.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 mb-8">
                                <div className="flex items-center border border-gray-300 rounded-md bg-white">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="px-4 py-3 text-gray-600 hover:bg-gray-100 transition-colors"
                                    >-</button>
                                    <span className="px-4 py-3 font-semibold min-w-[3rem] text-center">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(quantity + 1)}
                                        className="px-4 py-3 text-gray-600 hover:bg-gray-100 transition-colors"
                                    >+</button>
                                </div>

                                <Button
                                    variant="primary"
                                    className="flex-1 py-3 text-lg"
                                    onClick={handleAddToCart}
                                >
                                    Add to Cart
                                </Button>
                            </div>

                            <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-2">
                                    <span className="text-green-700">✓</span>
                                    <span className="text-sm font-medium">Thoughtfully made</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-green-700">✓</span>
                                    <span className="text-sm font-medium">Small-batch care</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-green-700">✓</span>
                                    <span className="text-sm font-medium">Made for your home</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-green-700">✓</span>
                                    <span className="text-sm font-medium">A softer ritual</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
