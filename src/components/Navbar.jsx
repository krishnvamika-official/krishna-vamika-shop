import Link from 'next/link';
import { businessInfo } from '../constants/businessInfo';

export default function Navbar({ onCartClick, cartItemCount = 0 }) {
    return (
        <nav className="store-nav">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center min-h-[88px] max-sm:min-h-[76px]">
                    <div className="flex items-center">
                        <Link href="/" className="flex-shrink-0 flex items-center gap-3" aria-label="Krishna Vamika home">
                            <span className="brand-logo-holder">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img className="brand-logo" src="/brand-logo-circle.png" alt="Krishna Vamika Natural Living" />
                            </span>
                            <span className="hidden sm:flex flex-col leading-tight">
                                <span className="font-serif text-lg text-foreground tracking-wide">{businessInfo.shopName}</span>
                                <span className="text-[9px] text-primary tracking-[0.24em]">NATURAL LIVING</span>
                            </span>
                        </Link>
                        <div className="store-nav-links hidden sm:ml-8 sm:flex sm:items-center sm:gap-7">
                            <Link href="/" className="text-stone-600 inline-flex items-center text-sm font-medium">
                                Home
                            </Link>
                            <Link href="/products" className="text-stone-600 inline-flex items-center text-sm font-medium">
                                Products
                            </Link>
                        </div>
                    </div>
                    <div className="flex items-center">
                        <Link href="/products" className="mr-2 rounded-full px-3 py-2 text-sm text-stone-700 hover:bg-stone-200/70 sm:hidden">Shop</Link>
                        <button
                            onClick={onCartClick}
                            className="relative p-3 rounded-full text-foreground hover:bg-stone-200/70 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <span className="sr-only">View cart</span>
                            <svg className="h-6 w-6 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            {cartItemCount > 0 && (
                                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-accent rounded-full">
                                    {cartItemCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
}
