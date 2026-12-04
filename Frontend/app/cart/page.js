"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function CartPage() {
  const router = useRouter();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState("");
  const [message, setMessage] = useState("");

  // GET CART
  const getCart = async () => {
    try {
      const response = await fetch(`${API}/cart`, {
        method: "GET",
        credentials: "include",
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      const data = await response.json();

      if (data.success) {
        setCart(data.cart);
      }
    } catch (error) {
      console.log("Cart error:", error);
      setMessage("Unable to load your cart.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCart();
  }, []);

  // UPDATE QUANTITY
  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;

    try {
      setUpdating(productId);

      const response = await fetch(
        `${API}/cart/update/${productId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ quantity }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not update quantity.");
        return;
      }

      setMessage("");
      await getCart();
    } catch (error) {
      console.log(error);
      setMessage("Something went wrong.");
    } finally {
      setUpdating("");
    }
  };

  // REMOVE PRODUCT
  const removeProduct = async (productId) => {
    try {
      setUpdating(productId);

      const response = await fetch(
        `${API}/cart/remove/${productId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not remove product.");
        return;
      }

      setMessage("");
      await getCart();
    } catch (error) {
      console.log(error);
      setMessage("Something went wrong.");
    } finally {
      setUpdating("");
    }
  };

  // CLEAR CART
  const clearCart = async () => {
    try {
      const response = await fetch(`${API}/cart/clear`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not clear cart.");
        return;
      }

      setCart([]);
      setMessage("");
    } catch (error) {
      console.log(error);
      setMessage("Something went wrong.");
    }
  };

  // TOTAL PRICE
  const subtotal = cart.reduce((total, item) => {
    if (!item.product) return total;

    return total + item.product.price * item.quantity;
  }, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center text-white">
        Loading your cart...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090b] text-white px-5 py-12 md:px-12">

      <div className="max-w-6xl mx-auto">

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">

          <div>
            <p className="text-sm text-zinc-500 mb-2">
              YOUR SHOPPING BAG
            </p>

            <h1 className="text-3xl md:text-4xl font-bold">
              My Cart
            </h1>

            <p className="text-zinc-400 mt-2">
              {cart.length} {cart.length === 1 ? "item" : "items"} in your cart
            </p>
          </div>

          <button
            onClick={() => router.push("/shop")}
            className="border border-zinc-700 rounded-xl px-5 py-3 hover:bg-zinc-800 transition"
          >
            Continue Shopping
          </button>

        </div>

        {/* MESSAGE */}
        {message && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
            {message}
          </div>
        )}

        {/* EMPTY CART */}
        {cart.length === 0 ? (

          <div className="border border-zinc-800 bg-zinc-900/40 rounded-2xl py-20 text-center">

            <div className="text-5xl mb-5">🛒</div>

            <h2 className="text-2xl font-semibold mb-3">
              Your cart is empty
            </h2>

            <p className="text-zinc-400 mb-7">
              Looks like you haven't added anything yet.
            </p>

            <button
              onClick={() => router.push("/shop")}
              className="bg-white text-black px-7 py-3 rounded-xl font-semibold hover:bg-zinc-200 transition"
            >
              Explore Products
            </button>

          </div>

        ) : (

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* CART ITEMS */}
            <div className="lg:col-span-2 space-y-5">

              {cart.map((item) => {

                const product = item.product;

                if (!product) return null;

                return (
                  <div
                    key={product._id}
                    className="flex flex-col sm:flex-row gap-5 p-5 rounded-2xl border border-zinc-800 bg-zinc-900/40"
                  >

                    {/* PRODUCT IMAGE */}
                    <div className="w-full sm:w-36 h-36 bg-zinc-800 rounded-xl overflow-hidden shrink-0">

                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />

                    </div>

                    {/* PRODUCT DETAILS */}
                    <div className="flex-1 flex flex-col justify-between">

                      <div>

                        <p className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
                          {product.category}
                        </p>

                        <h2 className="text-xl font-semibold">
                          {product.name}
                        </h2>

                        <p className="text-zinc-400 text-sm mt-2 line-clamp-2">
                          {product.description}
                        </p>

                        <p className="text-white font-semibold mt-3">
                          Rs. {product.price.toLocaleString("en-PK")}
                        </p>

                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 mt-5">

                        {/* QUANTITY */}
                        <div className="flex items-center border border-zinc-700 rounded-lg overflow-hidden">

                          <button
                            disabled={updating === product._id || item.quantity <= 1}
                            onClick={() =>
                              updateQuantity(product._id, item.quantity - 1)
                            }
                            className="px-4 py-2 hover:bg-zinc-800 disabled:opacity-30"
                          >
                            -
                          </button>

                          <span className="px-4 py-2 border-x border-zinc-700 min-w-12 text-center">
                            {item.quantity}
                          </span>

                          <button
                            disabled={
                              updating === product._id ||
                              item.quantity >= product.stock
                            }
                            onClick={() =>
                              updateQuantity(product._id, item.quantity + 1)
                            }
                            className="px-4 py-2 hover:bg-zinc-800 disabled:opacity-30"
                          >
                            +
                          </button>

                        </div>

                        {/* REMOVE */}
                        <button
                          disabled={updating === product._id}
                          onClick={() => removeProduct(product._id)}
                          className="text-red-400 hover:text-red-300 text-sm disabled:opacity-50"
                        >
                          {updating === product._id ? "Updating..." : "Remove"}
                        </button>

                      </div>

                    </div>

                    {/* ITEM TOTAL */}
                    <div className="sm:text-right">
                      <p className="text-xs text-zinc-500">
                        Item total
                      </p>

                      <p className="font-semibold text-lg mt-1">
                        Rs. {(product.price * item.quantity).toLocaleString("en-PK")}
                      </p>
                    </div>

                  </div>
                );
              })}

              {/* CLEAR CART */}
              <button
                onClick={clearCart}
                className="text-red-400 hover:text-red-300 text-sm"
              >
                Clear entire cart
              </button>

            </div>

            {/* ORDER SUMMARY */}
            <div className="lg:col-span-1">

              <div className="border border-zinc-800 bg-zinc-900/60 rounded-2xl p-6 sticky top-8">

                <h2 className="text-xl font-semibold mb-6">
                  Order Summary
                </h2>

                <div className="flex justify-between text-zinc-400 mb-4">
                  <span>Subtotal</span>
                  <span>
                    Rs. {subtotal.toLocaleString("en-PK")}
                  </span>
                </div>

                <div className="flex justify-between text-zinc-400 mb-5">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>

                <div className="border-t border-zinc-800 pt-5 flex justify-between items-center">

                  <span className="font-semibold">
                    Total
                  </span>

                  <span className="text-2xl font-bold">
                    Rs. {subtotal.toLocaleString("en-PK")}
                  </span>

                </div>

                <button
                  disabled
                  className="w-full bg-zinc-700 text-zinc-400 py-4 rounded-xl font-semibold mt-7 cursor-not-allowed"
                >
                  Checkout (Coming Soon)
                </button>

                <p className="text-xs text-zinc-500 text-center mt-4">
                  Checkout and payment will be added next.
                </p>

              </div>

            </div>

          </div>

        )}

      </div>

    </main>
  );
}