
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Cart() {
    const navigate = useNavigate();

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [removingId, setRemovingId] = useState(null);
    const [clearing, setClearing] = useState(false);
    const [error, setError] = useState("");

    const loadCart = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/cart");

            setCart(response.data?.data || null);
        } catch (error) {
            console.error(
                "Cart error:",
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                    "Failed to load cart."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCart();
    }, []);

    const updateQuantity = async (itemId, quantity) => {
        if (quantity < 1) {
            return;
        }

        try {
            setUpdatingId(itemId);

            await api.put(`/cart/items/${itemId}`, {
                quantity,
            });

            await loadCart();
        } catch (error) {
            alert(
                error.response?.data?.message ||
                    "Failed to update cart."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const removeItem = async (itemId) => {
        try {
            setRemovingId(itemId);

            await api.delete(`/cart/items/${itemId}`);

            await loadCart();
        } catch (error) {
            alert(
                error.response?.data?.message ||
                    "Failed to remove item."
            );
        } finally {
            setRemovingId(null);
        }
    };

    const clearCart = async () => {
        if (!window.confirm("Are you sure you want to clear your cart?")) {
            return;
        }

        try {
            setClearing(true);

            await api.delete("/cart");

            await loadCart();
        } catch (error) {
            alert(
                error.response?.data?.message ||
                    "Failed to clear cart."
            );
        } finally {
            setClearing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50">
                <div className="flex min-h-screen items-center justify-center">
                    <div className="text-center">
                        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
                        <p className="text-sm font-medium text-slate-600">
                            Loading your cart...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-slate-50">
                <div className="flex min-h-screen items-center justify-center px-5">
                    <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
                        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl">
                            !
                        </div>

                        <h2 className="text-xl font-bold text-slate-900">
                            Something went wrong
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            {error}
                        </p>

                        <button
                            onClick={loadCart}
                            className="mt-6 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const items = cart?.items || [];

    const subtotal = items.reduce((sum, item) => {
        const price = Number(
            item.product?.price ??
                item.price ??
                0
        );

        const quantity = Number(
            item.quantity ?? 0
        );

        return sum + price * quantity;
    }, 0);

    const shipping = 0;
    const total = subtotal + shipping;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            {/* Header */}
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
                    <button
                        onClick={() =>
                            navigate("/products")
                        }
                        className="text-xl font-extrabold tracking-tight text-slate-900"
                    >
                        MiniShop
                    </button>

                    <button
                        onClick={() =>
                            navigate("/products")
                        }
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        ← Continue Shopping
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-12">
                {/* Page heading */}
                <div className="mb-8">
                    <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-slate-500">
                        Your shopping bag
                    </p>

                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                                Shopping Cart
                            </h1>

                            <p className="mt-2 text-sm text-slate-500">
                                {items.length}{" "}
                                {items.length === 1
                                    ? "item"
                                    : "items"}{" "}
                                in your cart
                            </p>
                        </div>

                        {items.length > 0 && (
                            <button
                                onClick={clearCart}
                                disabled={clearing}
                                className="self-start text-sm font-semibold text-red-600 transition hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
                            >
                                {clearing
                                    ? "Clearing..."
                                    : "Clear Cart"}
                            </button>
                        )}
                    </div>
                </div>

                {items.length === 0 ? (
                    <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-4xl">
                            🛒
                        </div>

                        <h2 className="mt-6 text-2xl font-bold">
                            Your cart is empty
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                            You don't have any products
                            in your cart yet. Browse our
                            products and find something
                            you like.
                        </p>

                        <button
                            onClick={() =>
                                navigate("/products")
                            }
                            className="mt-7 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                        >
                            Browse Products
                        </button>
                    </div>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
                        {/* Cart items */}
                        <section className="space-y-4">
                            {items.map((item) => {
                                const product =
                                    item.product;

                                const price = Number(
                                    product?.price ??
                                        item.price ??
                                        0
                                );

                                const quantity =
                                    Number(
                                        item.quantity ??
                                            0
                                    );

                                const itemTotal =
                                    price * quantity;

                                const isUpdating =
                                    updatingId ===
                                    item.id;

                                const isRemoving =
                                    removingId ===
                                    item.id;

                                return (
                                    <div
                                        key={item.id}
                                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                    >
                                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                                            {/* Product image */}
                                            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100">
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
                                                    <span className="text-3xl">
                                                        📦
                                                    </span>
                                                )}
                                            </div>

                                            {/* Product info */}
                                            <div className="min-w-0 flex-1">
                                                <h3 className="truncate text-lg font-bold text-slate-900">
                                                    {product?.name ||
                                                        "Product"}
                                                </h3>

                                                <p className="mt-1 text-sm text-slate-500">
                                                    $
                                                    {price.toFixed(
                                                        2
                                                    )}{" "}
                                                    each
                                                </p>

                                                <p className="mt-3 text-base font-bold text-slate-900 sm:hidden">
                                                    $
                                                    {itemTotal.toFixed(
                                                        2
                                                    )}
                                                </p>
                                            </div>

                                            {/* Quantity */}
                                            <div className="flex items-center justify-between gap-4 sm:justify-normal">
                                                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                                                    <button
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item.id,
                                                                quantity -
                                                                    1
                                                            )
                                                        }
                                                        disabled={
                                                            isUpdating ||
                                                            quantity <=
                                                                1
                                                        }
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg text-lg font-bold text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        −
                                                    </button>

                                                    <span className="w-9 text-center text-sm font-bold">
                                                        {
                                                            quantity
                                                        }
                                                    </span>

                                                    <button
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item.id,
                                                                quantity +
                                                                    1
                                                            )
                                                        }
                                                        disabled={
                                                            isUpdating
                                                        }
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg text-lg font-bold text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                <button
                                                    onClick={() =>
                                                        removeItem(
                                                            item.id
                                                        )
                                                    }
                                                    disabled={
                                                        isRemoving
                                                    }
                                                    className="text-sm font-semibold text-red-600 transition hover:text-red-700 disabled:opacity-50 sm:hidden"
                                                >
                                                    {isRemoving
                                                        ? "Removing..."
                                                        : "Remove"}
                                                </button>
                                            </div>

                                            {/* Total */}
                                            <div className="hidden min-w-24 text-right sm:block">
                                                <p className="font-bold text-slate-900">
                                                    $
                                                    {itemTotal.toFixed(
                                                        2
                                                    )}
                                                </p>

                                                <button
                                                    onClick={() =>
                                                        removeItem(
                                                            item.id
                                                        )
                                                    }
                                                    disabled={
                                                        isRemoving
                                                    }
                                                    className="mt-2 text-xs font-semibold text-red-600 transition hover:text-red-700 disabled:opacity-50"
                                                >
                                                    {isRemoving
                                                        ? "Removing..."
                                                        : "Remove"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </section>

                        {/* Summary */}
                        <aside className="lg:sticky lg:top-6">
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <h2 className="text-xl font-bold">
                                    Order Summary
                                </h2>

                                <div className="mt-6 space-y-4 text-sm">
                                    <div className="flex justify-between text-slate-600">
                                        <span>
                                            Subtotal
                                        </span>

                                        <span className="font-semibold text-slate-900">
                                            $
                                            {subtotal.toFixed(
                                                2
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex justify-between text-slate-600">
                                        <span>
                                            Shipping
                                        </span>

                                        <span className="font-semibold text-emerald-600">
                                            Free
                                        </span>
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

                                <button
                                    onClick={() =>
                                        navigate(
                                            "/checkout"
                                        )
                                    }
                                    className="mt-6 w-full rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800"
                                >
                                    Proceed to Checkout
                                    →
                                </button>

                                <button
                                    onClick={() =>
                                        navigate(
                                            "/products"
                                        )
                                    }
                                    className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                >
                                    Continue Shopping
                                </button>

                                <div className="mt-6 rounded-xl bg-slate-50 p-4">
                                    <p className="text-xs leading-5 text-slate-500">
                                        🔒 Secure checkout
                                        powered by
                                        MiniShop. Your
                                        payment will be
                                        processed securely
                                        through KHQR.
                                    </p>
                                </div>
                            </div>
                        </aside>
                    </div>
                )}
            </main>
        </div>
    );
}
