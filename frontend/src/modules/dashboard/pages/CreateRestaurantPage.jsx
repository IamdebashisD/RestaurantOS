import { useState, useEffect } from "react"
import { useNavigate } from "react-router"
import {
    Store,
    MapPin,
    ArrowRight,
    Globe,
    FileText,
    Mail,
    Copy,
    Check,
    RefreshCw,
    PlusCircle,
    Users,
    LogOut,
} from "lucide-react"
import { Button } from "../../../components/ui/button"
import { Input } from "../../../components/ui/input"
import { Label } from "../../../components/ui/label"
import { useAuth } from "../../../modules/auth/context/AuthContext"
import { api } from "../../../lib/axios"


export default function CreateRestaurantPage() {
    const {
        user,
        setUser,
        activeRestaurant,
        setActiveRestaurant,
        checkSession,
        loading
    } = useAuth()
    const navigate = useNavigate()

    const [showCreateForm, setShowCreateForm] = useState(false)
    const [copiedEmail, setCopiedEmail] = useState(false)
    const [isCheckingAccess, setIsCheckingAccess] = useState(false)
    const [accessNotice, setAccessNotice] = useState(null)


    const [formData, setFormData] = useState({
        name: "",
        slug: "",
        description: "",
        street: "",
        city: "",
        state: "",
        postalCode: ""
    })

    const [isLoading, setIsLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState(null)

    const resolvedRestaurantId = activeRestaurant?.id || activeRestaurant?._id

    // AUTO-REDIRECT IF USER ALREADY BELONGS TO AN ACTIVE RESTAURANT
    useEffect(() => {
        if (!loading && resolvedRestaurantId) {
            navigate(`/dashboard/${resolvedRestaurantId}`, { replace: true })
        }
    }, [loading, resolvedRestaurantId, navigate])


    const handleCopyEmail = () => {
        if (!user?.email) return
        navigator.clipboard.writeText(user.email)
        setCopiedEmail(true)
        setTimeout(() => setCopiedEmail(false), 2000)
    }

    const handleCheckWorkspaceAccess = async () => {
        setIsCheckingAccess(true)
        setAccessNotice(null)
        try {
            await checkSession()
            const latestId = localStorage.getItem("active_restaurant_id")
            if (latestId) {
                navigate(`/dashboard/${latestId}`, { replace: true })
            } else {
                setAccessNotice(
                    "No restaurant assignment found yet. Ask your Owner or Manager to add your email in Workspace Staff."
                )
            }
        } finally {
            setIsCheckingAccess(false)
        }
    }

    const handleSignOut = () => {
        setUser(null)
        setActiveRestaurant(null)
        localStorage.clear()
        navigate('/signin', { replace: true })
    }


    // AUTOMATED SLUG ENGINE: Converts "My Restaurant 123" into "my-restaurant-123" on the fly!
    const generateSlug = (text) => {
        return text
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, "") // Strip out special characters
            .replace(/\s+/g, "-")         // Replace spaces with hyphens
            .replace(/-+/g, "-")          // Deduplicate multiple consecutive hyphens
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => {
            const updatedState = { ...prev, [name]: value }

            if (name === "name") {
                updatedState.slug = generateSlug(value)
            }
            return updatedState
        })
    }


    const handleFormSubmit = async (e) => {
        e.preventDefault()
        setIsLoading(true)
        setErrorMessage(null)

        const dynamicPayloadPackage = {
            name: formData.name,
            slug: formData.slug,
            description: formData.description,
            address: {
                street: formData.street,
                city: formData.city,
                state: formData.state,
                postalCode: formData.postalCode,
                country: formData.country || "India"
            }
        }

        try {
            const response = await api.post("/restaurants", dynamicPayloadPackage)
            const newRestaurant = response.data.data.restaurant
            const restaurantId = newRestaurant._id ?? newRestaurant.id
            const restaurantName = newRestaurant.name

            localStorage.setItem("active_restaurant_id", restaurantId)
            localStorage.setItem("active_restaurant_name", restaurantName)

            setActiveRestaurant({ id: restaurantId, name: restaurantName })

            if (checkSession) {
                await checkSession()
            }

            console.log("🟢 [Tenant Workspace Setup Success]:", restaurantId)
            navigate(`/dashboard/${restaurantId}`, { replace: true })

        } catch (error) {
            const backendMessage = error.response?.data?.message || "Failed to provision restaurant console node instance."
            setErrorMessage(backendMessage)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="w-full max-w-xl bg-neutral-900/80 backdrop-blur-xl border border-neutral-800/80 p-8 rounded-2xl shadow-2xl transition-all duration-500 hover:border-neutral-700/50 my-8 space-y-6">

            {/* HEADER */}
            <div className="text-center space-y-1.5">
                <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                    WORKSPACE HUB
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    Welcome, <span className="text-emerald-500">{user?.name || "Team Member"}</span>
                </h1>
                <p className="text-neutral-400 text-xs sm:text-sm">
                    Join an existing restaurant team as staff or register a brand-new restaurant workspace.
                </p>
            </div>

            {!showCreateForm ? (
                /* ========================================================= */
                /* MODE A: STAFF ONBOARDING & WORKSPACE SELECTOR             */
                /* ========================================================= */
                <div className="space-y-5">

                    {/* STAFF INVITATION CARD */}
                    <div className="bg-neutral-950/80 border border-neutral-800 rounded-2xl p-5 space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                                <Users className="w-4 h-4" />
                            </div>
                            <div className="space-y-1">
                                <h2 className="text-sm font-bold text-white">
                                    Joining an Existing Restaurant?
                                </h2>
                                <p className="text-xs text-neutral-400 leading-relaxed">
                                    Share your registered account email below with your Restaurant Owner or Manager so they can assign your role (<span className="text-neutral-300 font-mono">CASHIER</span>, <span className="text-neutral-300 font-mono">WAITER</span>, <span className="text-neutral-300 font-mono">KITCHEN_STAFF</span>, or <span className="text-neutral-300 font-mono">MANAGER</span>).
                                </p>
                            </div>
                        </div>

                        {/* COPYABLE REGISTERED EMAIL BOX */}
                        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl">
                            <div className="flex items-center gap-2 truncate">
                                <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                <span className="text-xs font-mono text-white truncate">
                                    {user?.email || "No email detected"}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={handleCopyEmail}
                                className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                            >
                                {copiedEmail ? (
                                    <>
                                        <Check className="w-3 h-3 text-emerald-400" />
                                        Copied
                                    </>
                                ) : (
                                    <>
                                        <Copy className="w-3 h-3" />
                                        Copy Email
                                    </>
                                )}
                            </button>
                        </div>

                        {accessNotice && (
                            <div className="p-3 bg-amber-950/30 border border-amber-800/50 text-amber-200 text-xs rounded-xl text-center">
                                {accessNotice}
                            </div>
                        )}

                        <Button
                            type="button"
                            disabled={isCheckingAccess}
                            onClick={handleCheckWorkspaceAccess}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-xl cursor-pointer inline-flex items-center justify-center gap-2 text-xs shadow-lg shadow-emerald-950/20"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${isCheckingAccess ? "animate-spin" : ""}`} />
                            {isCheckingAccess ? "Checking Assignment..." : "Check Workspace Access"}
                        </Button>
                    </div>

                    {/* DIVIDER */}
                    <div className="relative flex items-center justify-center">
                        <div className="border-t border-neutral-800 w-full" />
                        <span className="bg-neutral-900 px-3 text-[10px] font-mono uppercase text-neutral-500">
                            OR
                        </span>
                        <div className="border-t border-neutral-800 w-full" />
                    </div>

                    {/* OWNER CREATE RESTAURANT CTA */}
                    <div className="bg-neutral-950/50 border border-neutral-800/80 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                            <h3 className="text-sm font-bold text-white">
                                Opening Your Own Restaurant?
                            </h3>
                            <p className="text-xs text-neutral-400">
                                Provision a new multi-tenant restaurant console as Owner.
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowCreateForm(true)}
                            className="border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-semibold rounded-xl px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                        >
                            <PlusCircle className="w-3.5 h-3.5" />
                            Create Restaurant
                        </Button>
                    </div>

                    {/* FOOTER SIGN OUT */}
                    <div className="pt-2 flex justify-center">
                        <button
                            type="button"
                            onClick={handleSignOut}
                            className="text-xs text-neutral-500 hover:text-red-400 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            Sign Out of Account
                        </button>
                    </div>
                </div>
            ) : (
                /* ========================================================= */
                /* MODE B: CREATE NEW RESTAURANT WORKSPACE FORM              */
                /* ========================================================= */
                <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                        <span className="text-xs font-mono font-bold text-emerald-400 uppercase">
                            New Restaurant Registration
                        </span>
                        <button
                            type="button"
                            onClick={() => {
                                setShowCreateForm(false)
                                setErrorMessage(null)
                            }}
                            className="text-xs text-neutral-400 hover:text-white cursor-pointer"
                        >
                            ← Back to Workspace Hub
                        </button>
                    </div>

                    {errorMessage && (
                        <div className="mb-6 p-3 bg-red-900/30 border border-red-800 text-red-200 text-sm font-medium rounded-lg text-center animate-fade-in">
                            {errorMessage}
                        </div>
                    )}

                    <form onSubmit={handleFormSubmit} className="space-y-5">
                        {/* Row 1: Restaurant Name & Auto-generated Slug */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-neutral-300 font-medium text-sm">Business Name</Label>
                                <div className="relative flex items-center">
                                    <Store className="absolute left-3 w-4 h-4 text-neutral-500 pointer-events-none" />
                                    <Input
                                        id="name"
                                        name="name"
                                        type="text"
                                        required
                                        placeholder="Gourmet Bistro Hub"
                                        className="pl-10 bg-neutral-950 border-neutral-800 text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg w-full transition-all"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="slug" className="text-neutral-300 font-medium text-sm">System URL Slug</Label>
                                <div className="relative flex items-center">
                                    <Globe className="absolute left-3 w-4 h-4 text-neutral-600 pointer-events-none" />
                                    <Input
                                        id="slug"
                                        name="slug"
                                        type="text"
                                        required
                                        disabled
                                        placeholder="gourmet-bistro-hub"
                                        className="pl-10 bg-neutral-950/40 border-neutral-800 text-neutral-400 font-mono text-xs rounded-lg w-full cursor-not-allowed select-none opacity-60"
                                        value={formData.slug}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Description Field */}
                        <div className="space-y-2">
                            <Label htmlFor="description" className="text-neutral-300 font-medium text-sm">Brief System Description</Label>
                            <div className="relative flex items-center">
                                <FileText className="absolute left-3 top-3.5 w-4 h-4 text-neutral-500 pointer-events-none" />
                                <textarea
                                    id="description"
                                    name="description"
                                    maxLength={1000}
                                    placeholder="Enter kitchen parameters or business tagline details..."
                                    className="pl-10 pt-2.5 min-h-20 bg-neutral-950 border border-neutral-800 text-white placeholder:text-neutral-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg w-full text-sm font-sans transition-all focus:outline-none"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </div>

                        {/* Address Sub-Section Matrix */}
                        <div className="border-t border-neutral-800/80 pt-4">
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-500 block mb-3">
                                Geographic Workspace Coordinates
                            </span>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="street" className="text-neutral-300 font-medium text-sm">Street Address</Label>
                                    <div className="relative flex items-center">
                                        <MapPin className="absolute left-3 w-4 h-4 text-neutral-500 pointer-events-none" />
                                        <Input
                                            id="street"
                                            name="street"
                                            type="text"
                                            placeholder="Park Street, Block C, Suite 4B"
                                            className="pl-10 bg-neutral-950 border-neutral-800 text-white placeholder:text-neutral-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg w-full transition-all"
                                            value={formData.street}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="city" className="text-neutral-300 font-medium text-sm">City</Label>
                                        <Input
                                            id="city"
                                            name="city"
                                            type="text"
                                            placeholder="Kolkata"
                                            className="bg-neutral-950 border-neutral-800 text-white placeholder:text-neutral-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg w-full transition-all"
                                            value={formData.city}
                                            onChange={handleInputChange}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="state" className="text-neutral-300 font-medium text-sm">State</Label>
                                        <Input
                                            id="state"
                                            name="state"
                                            type="text"
                                            placeholder="West Bengal"
                                            className="bg-neutral-950 border-neutral-800 text-white placeholder:text-neutral-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg w-full transition-all"
                                            value={formData.state}
                                            onChange={handleInputChange}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="postalCode" className="text-neutral-300 font-medium text-sm">Postal PIN</Label>
                                        <Input
                                            id="postalCode"
                                            name="postalCode"
                                            type="text"
                                            placeholder="700016"
                                            className="bg-neutral-950 border-neutral-800 text-white placeholder:text-neutral-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg w-full transition-all"
                                            value={formData.postalCode}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg cursor-pointer transition-all active:scale-[0.99] disabled:opacity-50 mt-4 shadow-lg shadow-emerald-950/20 inline-flex items-center justify-center gap-2"
                        >
                            {isLoading ? "Provisioning Terminal Instance..." : "Deploy Active Workspace"}
                            {!isLoading && <ArrowRight className="w-4 h-4" />}
                        </Button>
                    </form>
                </div>
            )}
        </div>
    )
}
