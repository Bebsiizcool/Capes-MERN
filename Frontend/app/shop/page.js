
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import GlassNavbar from "../components/navbar"

const API = process.env.NEXT_PUBLIC_API_URL

export default function Shop() {

    const router = useRouter()

    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [cartLoading, setCartLoading] = useState("")
    const [message, setMessage] = useState("")

    // FETCH PRODUCTS
    useEffect(() => {

        const getProducts = async () => {

            try {

                const authRes = await fetch(`${API}/shop`, {
                    credentials: "include"
                })

                if (!authRes.ok) {
                    router.replace("/login")
                    return
                }

                const res = await fetch(`${API}/products`, {
                    credentials: "include"
                })

                const data = await res.json()

                if (data.success) {
                    setProducts(data.products)
                } else {
                    setError(data.message || "Failed to load products")
                }

            } catch (error) {

                console.log("Shop error:", error)
                setError("Something went wrong. Please try again.")

            } finally {
                setLoading(false)
            }
        }

        getProducts()

    }, [router])


    // ADD PRODUCT TO CART
    const addToCart = async (productId) => {

        try {

            setCartLoading(productId)
            setMessage("")

            const res = await fetch(`${API}/cart/add`, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                credentials: "include",

                body: JSON.stringify({
                    productId
                })
            })

            const data = await res.json()

            if (res.status === 401) {
                router.replace("/login")
                return
            }

            if (!res.ok) {
                setMessage(data.message || "Could not add product")
                return
            }

            setMessage(data.message)

        } catch (error) {

            console.log("Add to cart error:", error)
            setMessage("Something went wrong")

        } finally {

            setCartLoading("")

        }
    }


    return (

        <div className="min-h-screen bg-[#09090b] text-white px-5 py-12 md:px-12">

            <GlassNavbar />

            <div className="max-w-7xl mx-auto mt-20">

                {/* HEADER */}

                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-12 gap-4">

                    <div>
                        <h1 className="text-4xl font-bold tracking-tight">
                            Our Shop
                        </h1>

                        <p className="text-zinc-400 mt-2">
                            Explore our latest products
                        </p>
                    </div>

                    <div className="text-sm text-zinc-400">
                        {products.length} Products Available
                    </div>

                </div>


                {/* CART MESSAGE */}

                {message && (
                    <div className="mb-6 bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 text-indigo-300">
                        {message}
                    </div>
                )}


                {/* LOADING */}

                {loading && (

                    <div className="flex justify-center items-center py-32">
                        <div className="text-zinc-400 animate-pulse">
                            Loading products...
                        </div>
                    </div>

                )}


                {/* ERROR */}

                {!loading && error && (

                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5 text-red-400">
                        {error}
                    </div>

                )}


                {/* EMPTY */}

                {!loading && !error && products.length === 0 && (

                    <div className="text-center py-32 bg-[#18181b] border border-zinc-800 rounded-2xl">

                        <h2 className="text-2xl font-semibold">
                            No Products Yet
                        </h2>

                        <p className="text-zinc-400 mt-3">
                            Our admin hasn't added any products yet.
                        </p>

                    </div>

                )}


                {/* PRODUCTS */}

                {!loading && !error && products.length > 0 && (

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">

                        {products.map((product) => (

                            <div
                                key={product._id}
                                className="group bg-[#18181b] border border-zinc-800 rounded-2xl overflow-hidden hover:border-indigo-500/50 transition-all duration-300"
                            >

                                {/* IMAGE */}

                                <div className="h-60 overflow-hidden bg-zinc-900">

                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />

                                </div>


                                {/* DETAILS */}

                                <div className="p-5">

                                    <p className="text-indigo-400 text-xs font-semibold uppercase tracking-widest">
                                        {product.category}
                                    </p>

                                    <h2 className="text-xl font-semibold mt-2">
                                        {product.name}
                                    </h2>

                                    <p className="text-zinc-400 text-sm mt-3 leading-relaxed line-clamp-2">
                                        {product.description}
                                    </p>


                                    <div className="flex justify-between items-center mt-7">

                                        <div>
                                            <p className="text-xs text-zinc-500">
                                                Price
                                            </p>

                                            <p className="text-xl font-bold mt-1">
                                                Rs. {product.price}
                                            </p>
                                        </div>

                                        <span className={`text-xs px-3 py-1.5 rounded-full border ${
                                            product.stock > 0
                                                ? "text-green-400 bg-green-500/10 border-green-500/20"
                                                : "text-red-400 bg-red-500/10 border-red-500/20"
                                        }`}>
                                            {product.stock > 0
                                                ? "In Stock"
                                                : "Out of Stock"}
                                        </span>

                                    </div>


                                    {/* ADD TO CART BUTTON */}

                                    <button
                                        onClick={() => addToCart(product._id)}
                                        disabled={
                                            product.stock < 1 ||
                                            cartLoading === product._id
                                        }
                                        className="w-full mt-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-700 disabled:text-zinc-400 transition font-semibold"
                                    >

                                        {cartLoading === product._id
                                            ? "Adding..."
                                            : product.stock < 1
                                            ? "Out of Stock"
                                            : "Add to Cart"
                                        }

                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>

        </div>

    )
}
