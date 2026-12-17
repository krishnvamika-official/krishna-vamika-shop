import Link from 'next/link';
import FeaturedProducts from '@/components/FeaturedProducts';
import { businessInfo } from '@/constants/businessInfo';

export default function Home() {
  return (
    <div>
      <section className="hero-candle relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 min-h-[620px] md:min-h-[700px] flex items-center py-20">
          <div className="max-w-2xl relative z-10">
            <p className="section-eyebrow mb-7">{businessInfo.tagline}</p>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[1.06] text-stone-900">
              Live naturally.<br />
              <span className="italic text-primary">Live meaningfully.</span>
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-8 text-stone-600">
              Krishna Vamika brings nature closer to everyday life through thoughtful products that celebrate simplicity, sustainability and mindful choices.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link href="/products" className="inline-flex items-center rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-stone-800">
                Explore the collection <span className="ml-3" aria-hidden="true">→</span>
              </Link>
              <a href="#our-values" className="text-sm font-medium text-stone-700 underline decoration-stone-400 underline-offset-4">Discover our vision</a>
            </div>
          </div>
          <div className="absolute right-[8%] top-1/2 hidden -translate-y-1/2 lg:block" aria-hidden="true">
            <div className="relative flex h-[410px] w-[340px] items-center justify-center rounded-[48%] bg-[#ddc9ae]/55">
              <div className="absolute h-[320px] w-[255px] rounded-[48%] border border-white/60" />
              <span className="text-[150px] drop-shadow-xl">🕯️</span>
              <span className="absolute bottom-16 right-10 text-5xl">✦</span>
              <span className="absolute left-12 top-16 text-3xl">✧</span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 sm:py-28">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="section-eyebrow mb-3">One part of our natural-living journey</p>
              <h2 className="font-serif text-4xl sm:text-5xl">Begin with the candle collection</h2>
            </div>
            <Link href="/products" className="text-sm font-semibold text-primary underline underline-offset-4">View all products</Link>
          </div>
          <FeaturedProducts />
        </div>
      </section>

      <section id="our-values" className="border-y border-stone-200 bg-[#f0ebe2] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="grid gap-12 md:grid-cols-[0.85fr_1.15fr] md:items-center">
            <div>
              <p className="section-eyebrow mb-4">Krishna Vamika</p>
              <h2 className="font-serif text-4xl leading-tight sm:text-5xl">Nature, woven into<br /><span className="italic text-primary">everyday living.</span></h2>
            </div>
            <div>
              <p className="max-w-2xl text-lg leading-8 text-stone-600">
                Krishna Vamika aspires to become a comprehensive natural-living brand that brings people closer to nature through thoughtfully developed products and meaningful everyday experiences. Beginning with handcrafted candles, we aim to expand into home fragrance, skincare, personal care, haircare, wellness, nutrition, sustainable home essentials, gardening, gifting and hospitality. Our philosophy is to make natural living part of everyday life through mindful choices and products developed with care.
              </p>
              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-stone-300 pt-7 sm:grid-cols-3">
                <div><span className="text-xl">✧</span><p className="mt-2 text-sm font-medium">Nature-inspired choices</p></div>
                <div><span className="text-xl">♧</span><p className="mt-2 text-sm font-medium">Mindful sustainability</p></div>
                <div><span className="text-xl">♡</span><p className="mt-2 text-sm font-medium">A healthier everyday</p></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
