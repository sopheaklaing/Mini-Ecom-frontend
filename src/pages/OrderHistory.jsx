import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function OrderHistory() {
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadOrders = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/orders");

            console.log("Orders:", response.data);

            const data = response.data?.data;

            setOrders(
                Array.isArray(data)
                    ? data
                    : data?.data || []
            );
        } catch (error) {
            console.error(
                "Orders error:",
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                    "Failed to load order history."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("token_type");

        navigate("/login");
    };

    const formatDate = (date) => {
        if (!date) {
            return "-";
        }

        return new Date(date).toLocaleString();
    };

    const getOrderStatusStyle = (status) => {
        switch (status?.toLowerCase()) {
            case "pending":
                return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";

            case "paid":
                return "bg-blue-50 text-blue-700 ring-1 ring-blue-200";

            case "completed":
                return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";

            case "cancelled":
                return "bg-red-50 text-red-700 ring-1 ring-red-200";

            case "failed":
                return "bg-red-50 text-red-700 ring-1 ring-red-200";

            default:
                return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
        }
    };

    const getPaymentStatusStyle = (status) => {
        switch (status?.toLowerCase()) {
            case "paid":
                return "bg-emerald-50 text-emerald-700";

            case "pending":
                return "bg-amber-50 text-amber-700";

            case "failed":
                return "bg-red-50 text-red-700";

            case "expired":
                return "bg-slate-100 text-slate-600";

            default:
                return "bg-slate-100 text-slate-600";
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />

                    <p className="mt-4 text-sm font-medium text-slate-500">
                        Loading order history...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-slate-50 text-slate-900">
                {/* Header */}
                <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
                        <button
                            onClick={() =>
                                navigate("/products")
                            }
                            className="text-xl font-extrabold tracking-tight text-slate-900"
                        >
                            MiniShop
                        </button>

                        <nav className="flex items-center gap-1 sm:gap-2">
                            <button
                                onClick={() =>
                                    navigate("/products")
                                }
                                className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:px-4"
                            >
                                Products
                            </button>

                            <button
                                onClick={() =>
                                    navigate("/cart")
                                }
                                className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:px-4"
                            >
                                Cart
                            </button>

                            <button
                                onClick={() =>
                                    navigate("/orders")
                                }
                                className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-900 sm:px-4"
                            >
                                Orders
                            </button>

                            <button
                                onClick={handleLogout}
                                className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 sm:px-4"
                            >
                                Logout
                            </button>
                        </nav>
                    </div>
                </header>

                <div className="flex min-h-[calc(100vh-64px)] items-center justify-center px-5">
                    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-xl font-bold text-red-600">
                            !
                        </div>

                        <h2 className="mt-5 text-xl font-bold text-slate-900">
                            Failed to Load Orders
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            {error}
                        </p>

                        <button
                            onClick={loadOrders}
                            className="mt-6 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            {/* Header */}
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
                <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
                    {/* Logo */}
                    <button
                        onClick={() =>
                            navigate("/products")
                        }
                        className="text-xl font-extrabold tracking-tight text-slate-900"
                    >
                        MiniShop
                    </button>

                    {/* Navigation */}
                    <nav className="flex items-center gap-1 sm:gap-2">
                        <button
                            onClick={() =>
                                navigate("/products")
                            }
                            className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:px-4"
                        >
                            Products
                        </button>

                        <button
                            onClick={() =>
                                navigate("/cart")
                            }
                            className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:px-4"
                        >
                            Cart
                        </button>

                        <button
                            onClick={() =>
                                navigate("/orders")
                            }
                            className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-900 sm:px-4"
                        >
                            Orders
                        </button>

                        <button
                            onClick={handleLogout}
                            className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 sm:px-4"
                        >
                            Logout
                        </button>
                    </nav>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-12">
                {/* Page Header */}
                <section className="mb-8 overflow-hidden rounded-3xl bg-slate-900 px-6 py-8 text-white shadow-sm sm:px-10 sm:py-10">
                    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                        <div>
                            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-200">
                                My Account
                            </span>

                            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                                Order History
                            </h1>

                            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                                View your previous orders,
                                payment status, and order
                                details.
                            </p>
                        </div>

                        <button
                            onClick={loadOrders}
                            className="w-fit rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:bg-slate-100"
                        >
                            Refresh Orders
                        </button>
                    </div>
                </section>

                {/* Heading */}
                <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                            Purchase History
                        </p>

                        <h2 className="mt-1 text-2xl font-extrabold tracking-tight">
                            My Orders
                        </h2>
                    </div>

                    <p className="text-sm text-slate-500">
                        {orders.length}{" "}
                        {orders.length === 1
                            ? "order"
                            : "orders"}
                    </p>
                </div>

                {/* Empty */}
                {orders.length === 0 ? (
                    <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                        <div className="text-5xl">
                            🛍️
                        </div>

                        <h3 className="mt-5 text-xl font-bold text-slate-900">
                            No Orders Yet
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                            You haven't placed any orders
                            yet. Start shopping and your
                            orders will appear here.
                        </p>

                        <button
                            onClick={() =>
                                navigate("/products")
                            }
                            className="mt-6 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                        >
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    /* Orders */
                    <div className="space-y-5">
                        {orders.map((order) => (
                            <article
                                key={order.id}
                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:shadow-md"
                            >
                                {/* Order Header */}
                                <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="text-lg font-extrabold text-slate-900">
                                                    {
                                                        order.order_number
                                                    }
                                                </h3>

                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${getOrderStatusStyle(
                                                        order.status
                                                    )}`}
                                                >
                                                    {
                                                        order.status
                                                    }
                                                </span>
                                            </div>

                                            <p className="mt-1 text-sm text-slate-500">
                                                Ordered on{" "}
                                                {formatDate(
                                                    order.created_at
                                                )}
                                            </p>
                                        </div>

                                        <button
                                            onClick={() =>
                                                navigate(
                                                    `/orders/${order.id}`
                                                )
                                            }
                                            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
                                        >
                                            View Details →
                                        </button>
                                    </div>
                                </div>

                                {/* Order Body */}
                                <div className="px-5 py-5 sm:px-6">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                        {/* Items */}
                                        <div className="rounded-2xl bg-slate-50 p-4">
                                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                Items
                                            </p>

                                            <p className="mt-1 text-lg font-extrabold text-slate-900">
                                                {
                                                    order
                                                        .items
                                                        ?.length
                                                }{" "}
                                                {order.items
                                                    ?.length ===
                                                1
                                                    ? "item"
                                                    : "items"}
                                            </p>
                                        </div>

                                        {/* Payment */}
                                        <div className="rounded-2xl bg-slate-50 p-4">
                                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                Payment
                                            </p>

                                            <div className="mt-2">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ${getPaymentStatusStyle(
                                                        order
                                                            .payment
                                                            ?.status
                                                    )}`}
                                                >
                                                    {order
                                                        .payment
                                                        ?.status ||
                                                        "Unpaid"}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Total */}
                                        <div className="rounded-2xl bg-slate-50 p-4">
                                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                Total
                                            </p>

                                            <p className="mt-1 text-xl font-extrabold text-slate-900">
                                                $
                                                {Number(
                                                    order.total ||
                                                        0
                                                ).toFixed(
                                                    2
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Product Preview */}
                                    {order.items?.length >
                                        0 && (
                                        <div className="mt-5 border-t border-slate-100 pt-5">
                                            <p className="mb-3 text-sm font-bold text-slate-900">
                                                Order Items
                                            </p>

                                            <div className="space-y-3">
                                                {order.items
                                                    .slice(
                                                        0,
                                                        3
                                                    )
                                                    .map(
                                                        (
                                                            item
                                                        ) => (
                                                            <div
                                                                key={
                                                                    item.id
                                                                }
                                                                className="flex items-center justify-between gap-4"
                                                            >
                                                                <div className="min-w-0">
                                                                    <p className="truncate text-sm font-semibold text-slate-800">
                                                                        {
                                                                            item.product_name
                                                                        }
                                                                    </p>

                                                                    <p className="mt-0.5 text-xs text-slate-500">
                                                                        Qty:{" "}
                                                                        {
                                                                            item.quantity
                                                                        }{" "}
                                                                        × $
                                                                        {
                                                                            item.price
                                                                        }
                                                                    </p>
                                                                </div>

                                                                <p className="shrink-0 text-sm font-bold text-slate-900">
                                                                    $
                                                                    {
                                                                        item.subtotal
                                                                    }
                                                                </p>
                                                            </div>
                                                        )
                                                    )}

                                                {order.items
                                                    .length >
                                                    3 && (
                                                    <p className="pt-1 text-xs font-medium text-slate-400">
                                                        +
                                                        {order
                                                            .items
                                                            .length -
                                                            3}{" "}
                                                        more
                                                        items
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Footer */}
                                <div className="flex flex-col justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                                    <div className="text-sm text-slate-500">
                                        Shipping to:{" "}
                                        <span className="font-semibold text-slate-700">
                                            {
                                                order.shipping_address
                                            }
                                        </span>
                                    </div>

                                    <button
                                        onClick={() =>
                                            navigate(
                                                `/orders/${order.id}`
                                            )
                                        }
                                        className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
                                    >
                                        View Order
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}