import { Outlet } from "react-router"

export default function AuthLayout() {
    return (
        // ⚡ EXACT STYLE LOCKED: Combines a charcoal base with your perfect emerald ambient radial vignette background
        <div className="relative min-h-screen bg-[#09090b] flex items-center justify-center p-4 overflow-hidden selection:bg-emerald-500/20 selection:text-emerald-400">

            {/* 🌌 ORGANIC MULTI-LAYER EMERALD AURORA WASH */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
            >
                {/* Wide Primary Emerald Horizon Wave */}
                <div
                    className="absolute -top-32 left-1/2 -translate-x-1/2 w-275 h-120 rounded-[100%] blur-[130px] opacity-35 animate-aurora-primary"
                    style={{
                        background: "linear-gradient(120deg, #064e3b 0%, #10b981 50%, #047857 100%)"
                    }}
                />

                {/* Soft Secondary Deep-Teal Counter Wave */}
                <div
                    className="absolute -bottom-36 left-1/2 -translate-x-1/2 w-237.5 h-105 rounded-[100%] blur-[140px] opacity-25 animate-aurora-secondary"
                    style={{
                        background: "linear-gradient(240deg, #065f46 0%, #0d9488 50%, #022c22 100%)"
                    }}
                />
            </div>
        
            {/* 🔓 THE TRANSITION FRAMING HOOK CONTAINER */}
            <div className="relative z-10 w-full max-w-md flex justify-center items-center">
            {/* <div className="relative z-10 w-full max-w-xl flex justify-center items-center"></div> */}
                {/* Swaps Signin, Signup, and ForgotPassword pages right here cleanly! */}
                <Outlet />
            </div>

        </div>
    )
}
