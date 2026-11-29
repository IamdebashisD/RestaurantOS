export default function Loader({ message }) {
    return (
        <div className="space-y-8 select-none w-full relative min-h-[60vh] flex flex-col justify-center">
            
            {/* 🌀 THE PREMIUM MASTER LOGO SPINNER ACCENT OVERLAY */}
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-[#09090b]/10 backdrop-blur-[1px]">
                <div className="relative w-14 h-14 flex items-center justify-center">
                    {/* Outer Glow Tracer Ring */}
                    <div className="absolute inset-0 rounded-2xl border-2 border-emerald-500/10 scale-110" />
                    
                    {/* Main Segmented Dynamic Spinner Asset */}
                    <div className="w-10 h-10 border-4 border-neutral-800 border-t-emerald-500 rounded-xl animate-premium-spin shadow-lg shadow-emerald-950/20" />
                </div>
                <span className="text-[10px] font-mono font-black text-neutral-500 uppercase tracking-widest animate-pulse">
                    {message}
                </span>
            </div>

            {/* 💀 BACKGROUND SKELETON PLACEHOLDER FRAME (Matches your exact layout footprint) */}
            <div className="opacity-20 pointer-events-none blur-[0.5px] space-y-8 w-full">
                {/* Welcome Header Skeleton Banner */}
                <div className="bg-neutral-900/40 border border-neutral-800 p-6 rounded-2xl flex justify-between items-center h-24 w-full" />
                
                {/* Cards Grid Metrics Row Skeleton Layout */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
                    <div className="bg-neutral-900/60 border border-neutral-800 h-36 rounded-2xl" />
                    <div className="bg-neutral-900/60 border border-neutral-800 h-36 rounded-2xl" />
                    <div className="bg-neutral-900/60 border border-neutral-800 h-36 rounded-2xl" />
                    <div className="bg-neutral-900/60 border border-neutral-800 h-36 rounded-2xl" />
                </div>

                {/* Lower Checklist Skeleton Box */}
                <div className="bg-neutral-900/20 border border-neutral-800/80 h-32 rounded-2xl w-full" />
            </div>

        </div>
    )
}
