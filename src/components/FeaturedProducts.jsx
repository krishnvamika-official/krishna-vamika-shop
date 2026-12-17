'use client';
import { useState, useEffect } from 'react';
import Card from '@/components/Card';
import { useCart } from '@/context/CartContext';
import { supabase } from '@/lib/supabaseClient';
import { products as starterProducts } from '@/constants/products';

export default function FeaturedProducts() {
    const { addToCart } = useCart();
    const [featured, setFeatured] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchFeatured = async () => {
            try {
                if (!supabase) {
                    setFeatured(starterProducts);
                    return;
                }
                const { data, error } = await supabase
                    .from('products')
                    .select('*')
                    .eq('active', true)
                    .order('id', { ascending: true })
                    .limit(5);
                
                if (error) throw error;
                setFeatured(data || []);
            } catch (fetchError) {
                console.error("Failed to fetch featured products:", fetchError);
                setError('We could not load the candle collection. Please try again later.');
            } finally {
                setLoading(false);
            }
        };
        fetchFeatured();
    }, []);

    if (loading) {
       return (
           <div className="flex justify-center py-10">
               <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
           </div>
       );
    }

    if (error) return <p role="status" className="py-8 text-center text-stone-600">{error}</p>;

    return (
        <>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {featured.map(product => (
                <div key={product.id} className="h-full">
                    <Card
                        title={product.name}
                        description={product.category}
                        price={product.price}
                        imageSrc={product.image}
                        unit={product.unit || 'each'}
                        onAdd={() => addToCart(product)}
                    />
                </div>
            ))}
        </div>
        {!supabase && <p className="mt-5 text-center text-xs text-stone-500">Preview collection — connect Supabase to manage products and receive orders.</p>}
        </>
    );
}
