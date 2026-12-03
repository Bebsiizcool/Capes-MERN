
"use client"

import { useState } from "react"

const API = process.env.NEXT_PUBLIC_API_URL

export default function AdminProducts() {

    const [form, setForm] = useState({
        name: "",
        description: "",
        price: "",
        image: "",
        category: "",
        stock: ""
    })

    const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        try {
            const res = await fetch(`${API}/products`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    ...form,
                    price: Number(form.price),
                    stock: Number(form.stock)
                })
            })

            const data = await res.json()

            if (data.success) {
                alert("Product created successfully!")

                setForm({
                    name: "",
                    description: "",
                    price: "",
                    image: "",
                    category: "",
                    stock: ""
                })
            } else {
                alert(data.message)
            }

        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#09090b] text-white p-6 md:p-10">

            <div className="max-w-3xl mx-auto">

                <h1 className="text-3xl font-bold mb-2">
                    Create Product
                </h1>

                <p className="text-zinc-500 mb-8">
                    Add a new product to your store
                </p>

                <form
                    onSubmit={handleSubmit}
                    className="bg-[#18181b] border border-zinc-800 rounded-2xl p-6 space-y-5"
                >

                    {[
                        { name: "name", label: "Product Name", type: "text" },
                        { name: "category", label: "Category", type: "text" },
                        { name: "price", label: "Price (PKR)", type: "number" },
                        { name: "stock", label: "Stock", type: "number" },
                        { name: "image", label: "Image URL", type: "url" }
                    ].map((field) => (
                        <div key={field.name}>
                            <label className="block text-sm text-zinc-400 mb-2">
                                {field.label}
                            </label>

                            <input
                                name={field.name}
                                type={field.type}
                                value={form[field.name]}
                                onChange={handleChange}
                                required
                                min={field.type === "number" ? "0" : undefined}
                                className="w-full bg-[#09090b] border border-zinc-700 rounded-lg px-4 py-3 outline-none focus:border-indigo-500 transition"
                            />
                        </div>
                    ))}

                    <div>
                        <label className="block text-sm text-zinc-400 mb-2">
                            Description
                        </label>

                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            rows="4"
                            required
                            className="w-full bg-[#09090b] border border-zinc-700 rounded-lg px-4 py-3 outline-none focus:border-indigo-500 resize-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg py-3 font-semibold transition"
                    >
                        {loading ? "Creating..." : "Create Product"}
                    </button>

                </form>

            </div>

        </div>
    )
}
