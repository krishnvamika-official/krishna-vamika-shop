import Button from './Button';

const fallbackProductImage = '/images/candles/amber-glow.svg';

export default function Card({ title, description, imageSrc, price, unit = 'each', onAdd }) {
    return (
        <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl">
            <div className="relative h-64 overflow-hidden bg-[#eee5d8] sm:h-72">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageSrc || fallbackProductImage} alt={title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" onError={(event) => { event.currentTarget.src = fallbackProductImage; }} />
            </div>
            <div className="flex flex-grow flex-col p-5 sm:p-6">
                <p className="section-eyebrow mb-2">{description}</p>
                <h3 className="font-serif text-2xl leading-tight text-foreground">{title}</h3>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-stone-100 pt-5">
                    <span className="text-lg font-semibold text-primary">₹{price}<span className="ml-1 text-xs font-normal text-stone-500">/{unit}</span></span>
                    <Button variant="primary" onClick={onAdd} className="rounded-full px-5 py-2 text-xs">
                        Add
                    </Button>
                </div>
            </div>
        </div>
    );
}
