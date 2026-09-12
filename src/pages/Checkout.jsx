
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Checkout() {
    const navigate = useNavigate();

    const [cart, setCart] = useState(null);
    const [shippingAddress, setShippingAddress] =
        useState("");

    const [loading, setLoading] = useState(false);
    const [loadingCart, setLoadingCart] =
        useState(true);

    const [error, setError] = useState("");

    useEffect(() => {
        const loadCart = async () => {
            try {
                setLoadingCart(true);
                setError("");

                const response =
                    await api.get("/cart");

                const cartData =
                    response.data?.data;

                if (!cartData) {
                    throw new Error(
                        "Cart data was not returned."
                    );
                }

                setCart(cartData);
            } catch (error) {
                console.error(
                    "Load cart error:",
                    error.response?.data || error
                );

                setError(
                    error.response?.data?.message ||
                        error.message ||
                        "Failed to load cart."
                );
            } finally {
                setLoadingCart(false);
            }
        };

        loadCart();
    }, []);

    const items = cart?.items || [];

    const subtotal = items.reduce(
        (total, item) => {
            const price = Number(
                item.product?.price ||
                    item.price ||
                    0
            );

            const quantity = Number(
                item.quantity || 0
            );

            return total + price * quantity;
        },
        0
    );

    const shipping = 0;
    const total = subtotal + shipping;

    const handleCheckout = async (e) => {
        e.preventDefault();

        if (items.length === 0) {
            setError("Your cart is empty.");
            return;
        }

        if (!shippingAddress.trim()) {
            setError(
                "Please enter your shipping address."
            );
            return;
        }

        try {
            setLoading(true);
            setError("");

            // 1. Create Order
            const orderResponse =
                await api.post("/orders", {
                    shipping_address:
                        shippingAddress.trim(),
                });

            const order =
                orderResponse.data?.data;

            if (!order?.id) {
                throw new Error(
                    "Order ID was not returned."
                );
            }

            // 2. Create Payment
            const paymentResponse =
                await api.post(
                    `/orders/${order.id}/payment`
                );

            const payment =
                paymentResponse.data?.data;

            if (!payment?.id) {
                throw new Error(
                    "Payment ID was not returned."
                );
            }

            // 3. Go to Payment page
            navigate(`/payment/${payment.id}`);
        } catch (error) {
            console.error(
                "Checkout error:",
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                    error.message ||
                    "Checkout failed."
            );
        } finally {
            setLoading(false);
        }
    };

    if (loadingCart) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
                <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />

                    <h2 className="text-xl font-bold text-slate-900">
                        Loading Checkout
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Please wait while we load
                        your cart.
                    </p>
                </div>
            </div>
        );
    }

    if (error && !cart) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
                <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
                        !
                    </div>

                    <h2 className="mt-5 text-xl font-bold">
                        Unable to load checkout
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        {error}
                    </p>

                    <button
                        onClick={() =>
                            navigate("/cart")
                        }
                        className="mt-6 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white"
                    >
                        Back to Cart
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            {/* Header */}
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
                    <div>
                        <button
                            onClick={() =>
                                navigate(
                                    "/products"
                                )
                            }
                            className="text-xl font-extrabold tracking-tight"
                        >
                            MiniShop
                        </button>

                        <p className="hidden text-xs text-slate-500 sm:block">
                            Secure Checkout
                        </p>
                    </div>

                    <button
                        onClick={() =>
                            navigate("/cart")
                        }
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        ← Back to Cart
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-12">
                {/* Heading */}
                <div className="mb-8">
                    <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                        Complete your purchase
                    </p>

                    <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                        Checkout
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Review your order and enter
                        your shipping information.
                    </p>
                </div>

                {error && (
                    <div className="mb-6 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                        <div className="flex gap-3">
                            <span className="font-bold">
                                !
                            </span>

                            <div>
                                <p className="font-bold">
                                    Checkout Error
                                </p>

                                <p className="mt-1">
                                    {error}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {items.length === 0 ? (
                    <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                        <div className="text-5xl">
                            🛒
                        </div>

                        <h2 className="mt-5 text-2xl font-bold">
                            Your cart is empty
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            Add some products before
                            checking out.
                        </p>

                        <button
                            onClick={() =>
                                navigate(
                                    "/products"
                                )
                            }
                            className="mt-6 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white"
                        >
                            Browse Products
                        </button>
                    </div>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:items-start">
                        {/* Shipping */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                            <div className="mb-8 flex items-start gap-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                                    1
                                </div>

                                <div>
                                    <h2 className="text-xl font-bold">
                                        Shipping Information
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Where should we
                                        deliver your
                                        order?
                                    </p>
                                </div>
                            </div>

                            <form
                                onSubmit={
                                    handleCheckout
                                }
                            >
                                <label className="mb-2 block text-sm font-semibold text-slate-800">
                                    Shipping Address
                                </label>

                                <textarea
                                    value={
                                        shippingAddress
                                    }
                                    onChange={(e) =>
                                        setShippingAddress(
                                            e.target
                                                .value
                                        )
                                    }
                                    placeholder="Enter your full shipping address..."
                                    required
                                    rows={7}
                                    disabled={loading}
                                    className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-4 focus:ring-slate-100 disabled:bg-slate-50"
                                />

                                <button
                                    type="submit"
                                    disabled={
                                        loading ||
                                        items.length ===
                                            0
                                    }
                                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {loading ? (
                                        <>
                                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            Place Order
                                            & Pay →
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-center text-xs text-slate-500">
                                🔒 Your payment is
                                processed securely.
                            </div>
                        </section>

                        {/* Summary */}
                        <aside className="lg:sticky lg:top-6">
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
                                <div className="flex items-start gap-4">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                                        2
                                    </div>

                                    <div>
                                        <h2 className="text-xl font-bold">
                                            Order Summary
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {items.length}{" "}
                                            {items.length ===
                                            1
                                                ? "item"
                                                : "items"}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-7 space-y-4">
                                    {items.map(
                                        (item) => {
                                            const product =
                                                item.product;

                                            const price =
                                                Number(
                                                    product?.price ||
                                                        item.price ||
                                                        0
                                                );

                                            const quantity =
                                                Number(
                                                    item.quantity ||
                                                        0
                                                );

                                            const itemTotal =
                                                price *
                                                quantity;

                                            return (
                                                <div
                                                    key={
                                                        item.id
                                                    }
                                                    className="flex gap-3"
                                                >
                                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                                                        {product?.image ? (
                                                            <img
                                                                src={
                                                                    product.image
                                                                }
                                                                alt={
                                                                    product?.name ||
                                                                    "Product"
                                                                }
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <span className="text-xl">
                                                                📦
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-sm font-semibold text-slate-900">
                                                            {product?.name ||
                                                                "Product"}
                                                        </p>

                                                        <p className="mt-1 text-xs text-slate-500">
                                                            Qty:{" "}
                                                            {
                                                                quantity
                                                            }
                                                        </p>
                                                    </div>

                                                    <p className="text-sm font-bold">
                                                        $
                                                        {itemTotal.toFixed(
                                                            2
                                                        )}
                                                    </p>
                                                </div>
                                            );
                                        }
                                    )}
                                </div>

                                <div className="my-6 border-t border-slate-200" />

                                <div className="space-y-4 text-sm">
                                    <div className="flex justify-between text-slate-600">
                                        <span>
                                            Subtotal
                                        </span>

                                        <strong className="text-slate-900">
                                            $
                                            {subtotal.toFixed(
                                                2
                                            )}
                                        </strong>
                                    </div>

                                    <div className="flex justify-between text-slate-600">
                                        <span>
                                            Shipping
                                        </span>

                                        <strong className="text-emerald-600">
                                            Free
                                        </strong>
                                    </div>
                                </div>

                                <div className="my-6 border-t border-slate-200" />

                                <div className="flex items-center justify-between">
                                    <span className="text-lg font-bold">
                                        Total
                                    </span>

                                    <span className="text-2xl font-extrabold">
                                        $
                                        {total.toFixed(
                                            2
                                        )}
                                    </span>
                                </div>

                                {/* Payment method */}
                                <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="rounded-lg bg-slate-900 px-2.5 py-2 text-[10px] font-extrabold tracking-wider text-white">
                                            KHQR
                                        </div>

                                        <div>
                                            <p className="text-sm font-bold text-slate-900">
                                                Pay with
                                                KHQR
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                Scan and pay
                                                securely
                                                with
                                                Bakong.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </div>
                )}
            </main>
        </div>
    );
}
