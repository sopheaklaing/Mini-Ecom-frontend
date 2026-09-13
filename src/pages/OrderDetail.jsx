import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

export default function OrderDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [canceling, setCanceling] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchOrder();
    }, [id]);

    const fetchOrder = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                `/orders/${id}`
            );

            setOrder(response.data.data);
        } catch (error) {
            console.error(
                "Failed to fetch order:",
                error
            );

            setError(
                error.response?.data?.message ||
                    "Failed to load order."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this order?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setCanceling(true);
            setError("");

            const response = await api.post(
                `/orders/${order.id}/cancel`
            );

            setOrder(response.data.data);
        } catch (error) {
            console.error(
                "Cancel order error:",
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                    "Failed to cancel order."
            );
        } finally {
            setCanceling(false);
        }
    };

    /*
    |--------------------------------------------------------------------------
    | Loading
    |--------------------------------------------------------------------------
    */
    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:py-12">
                <div className="mx-auto max-w-5xl">

                    <div className="mb-6">
                        <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />

                        <div className="mt-3 h-9 w-56 animate-pulse rounded bg-slate-200" />
                    </div>

                    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">

                        <div className="space-y-6">
                            <div className="h-48 animate-pulse rounded-3xl bg-white shadow-sm" />

                            <div className="h-72 animate-pulse rounded-3xl bg-white shadow-sm" />
                        </div>

                        <div className="h-80 animate-pulse rounded-3xl bg-white shadow-sm" />
                    </div>
                </div>
            </div>
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Error
    |--------------------------------------------------------------------------
    */
    if (error && !order) {
        return (
            <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:py-12">
                <div className="mx-auto max-w-3xl">

                    <button
                        onClick={() =>
                            navigate("/orders")
                        }
                        className="mb-6 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                    >
                        ← Back to Orders
                    </button>

                    <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">

                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-2xl">
                            !
                        </div>

                        <h1 className="mt-5 text-xl font-extrabold text-red-800">
                            Unable to Load Order
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-red-700">
                            {error}
                        </p>

                        <button
                            onClick={fetchOrder}
                            className="mt-6 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!order) {
        return null;
    }

    /*
    |--------------------------------------------------------------------------
    | Status Helpers
    |--------------------------------------------------------------------------
    */
    const isPending =
        order.status === "pending";

    const isCancelled =
        order.status === "cancelled";

    const isPaid =
        order.payment?.status === "paid";

    const isPaymentPending =
        order.payment?.status === "pending";

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6 lg:py-12">

            <div className="mx-auto max-w-5xl">

                {/* =========================================================
                    Header
                ========================================================== */}
                <div className="mb-7">

                    <button
                        onClick={() =>
                            navigate("/orders")
                        }
                        className="mb-5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                    >
                        ← Back to Orders
                    </button>

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

                        <div>
                            <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                                Order Details
                            </p>

                            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                                #{order.order_number}
                            </h1>

                            <p className="mt-2 text-sm text-slate-500">
                                Placed on{" "}
                                {new Date(
                                    order.created_at
                                ).toLocaleString()}
                            </p>
                        </div>

                        <span
                            className={`w-fit rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide ${
                                isPending
                                    ? "bg-amber-100 text-amber-700"
                                    : isCancelled
                                      ? "bg-red-100 text-red-700"
                                      : order.status ===
                                          "completed"
                                        ? "bg-emerald-100 text-emerald-700"
                                        : "bg-slate-100 text-slate-700"
                            }`}
                        >
                            {order.status}
                        </span>
                    </div>
                </div>

                {/* =========================================================
                    Error after Cancel
                ========================================================== */}
                {error && (
                    <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">

                        <div className="flex gap-3">

                            <span className="font-bold text-red-600">
                                !
                            </span>

                            <div>
                                <p className="text-sm font-bold text-red-800">
                                    Order Error
                                </p>

                                <p className="mt-1 text-sm leading-5 text-red-700">
                                    {error}
                                </p>
                            </div>

                        </div>
                    </div>
                )}

                {/* =========================================================
                    Main Grid
                ========================================================== */}
                <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">

                    {/* =====================================================
                        Left
                    ====================================================== */}
                    <div className="space-y-6">

                        {/* Order Information */}
                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">

                            <div className="flex items-center gap-3">

                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-lg">
                                    📦
                                </div>

                                <div>
                                    <h2 className="text-xl font-extrabold">
                                        Order Information
                                    </h2>

                                    <p className="mt-0.5 text-sm text-slate-500">
                                        Details about your order
                                    </p>
                                </div>

                            </div>

                            <div className="mt-7 grid gap-4 sm:grid-cols-2">

                                {/* Order Number */}
                                <div className="rounded-2xl bg-slate-50 p-4">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Order Number
                                    </p>

                                    <p className="mt-1 font-bold text-slate-900">
                                        #{order.order_number}
                                    </p>
                                </div>

                                {/* Status */}
                                <div className="rounded-2xl bg-slate-50 p-4">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Status
                                    </p>

                                    <p className="mt-1 font-bold capitalize text-slate-900">
                                        {order.status}
                                    </p>
                                </div>

                                {/* Date */}
                                <div className="rounded-2xl bg-slate-50 p-4">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Order Date
                                    </p>

                                    <p className="mt-1 text-sm font-bold text-slate-900">
                                        {new Date(
                                            order.created_at
                                        ).toLocaleString()}
                                    </p>
                                </div>

                                {/* Payment */}
                                <div className="rounded-2xl bg-slate-50 p-4">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Payment
                                    </p>

                                    <p
                                        className={`mt-1 font-bold capitalize ${
                                            isPaid
                                                ? "text-emerald-600"
                                                : isPaymentPending
                                                  ? "text-amber-600"
                                                  : "text-slate-900"
                                        }`}
                                    >
                                        {order.payment?.status ||
                                            "Not Created"}
                                    </p>
                                </div>

                            </div>
                        </section>

                        {/* Items */}
                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">

                            <div className="flex items-center justify-between">

                                <div>
                                    <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                                        Order Items
                                    </p>

                                    <h2 className="mt-1 text-xl font-extrabold">
                                        Items
                                    </h2>
                                </div>

                                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                                    {order.items?.length || 0}{" "}
                                    {order.items?.length === 1
                                        ? "item"
                                        : "items"}
                                </span>

                            </div>

                            <div className="mt-6 divide-y divide-slate-100">

                                {order.items?.map(
                                    (item) => (
                                        <div
                                            key={item.id}
                                            className="flex flex-col justify-between gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                                        >
                                            <div className="flex gap-4">

                                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-xl">
                                                    🛍️
                                                </div>

                                                <div>
                                                    <h3 className="font-bold text-slate-900">
                                                        {
                                                            item.product_name
                                                        }
                                                    </h3>

                                                    <p className="mt-1 text-sm text-slate-500">
                                                        Quantity:{" "}
                                                        {
                                                            item.quantity
                                                        }
                                                    </p>

                                                    <p className="mt-1 text-sm text-slate-500">
                                                        Price: $
                                                        {
                                                            item.price
                                                        }
                                                    </p>
                                                </div>

                                            </div>

                                            <div className="sm:text-right">

                                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                    Subtotal
                                                </p>

                                                <p className="mt-1 text-lg font-extrabold text-slate-900">
                                                    $
                                                    {
                                                        item.subtotal
                                                    }
                                                </p>

                                            </div>
                                        </div>
                                    )
                                )}

                            </div>
                        </section>

                        {/* Shipping Address */}
                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">

                            <div className="flex items-start gap-4">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-lg">
                                    📍
                                </div>

                                <div>
                                    <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                                        Delivery
                                    </p>

                                    <h2 className="mt-1 text-xl font-extrabold">
                                        Shipping Address
                                    </h2>

                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                        {
                                            order.shipping_address
                                        }
                                    </p>
                                </div>

                            </div>
                        </section>

                    </div>

                    {/* =====================================================
                        Right
                    ====================================================== */}
                    <aside className="space-y-6 lg:sticky lg:top-6">

                        {/* Payment */}
                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

                            <div className="flex items-center justify-between">

                                <div>
                                    <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                                        Payment
                                    </p>

                                    <h2 className="mt-1 text-xl font-extrabold">
                                        Payment Details
                                    </h2>
                                </div>

                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                                    💳
                                </div>

                            </div>

                            {order.payment ? (
                                <div className="mt-6 space-y-4">

                                    <div className="flex justify-between gap-4">
                                        <span className="text-sm text-slate-500">
                                            Status
                                        </span>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                                                isPaid
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : isPaymentPending
                                                      ? "bg-amber-100 text-amber-700"
                                                      : "bg-slate-100 text-slate-700"
                                            }`}
                                        >
                                            {
                                                order
                                                    .payment
                                                    .status
                                            }
                                        </span>
                                    </div>

                                    <div className="flex justify-between gap-4">
                                        <span className="text-sm text-slate-500">
                                            Amount
                                        </span>

                                        <span className="text-sm font-bold">
                                            {
                                                order
                                                    .payment
                                                    .amount
                                            }{" "}
                                            {
                                                order
                                                    .payment
                                                    .currency
                                            }
                                        </span>
                                    </div>

                                    {order.payment
                                        .paid_at && (
                                        <div className="flex justify-between gap-4">
                                            <span className="text-sm text-slate-500">
                                                Paid At
                                            </span>

                                            <span className="text-right text-xs font-semibold text-slate-700">
                                                {new Date(
                                                    order
                                                        .payment
                                                        .paid_at
                                                ).toLocaleString()}
                                            </span>
                                        </div>
                                    )}

                                </div>
                            ) : (
                                <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-center">

                                    <div className="text-3xl">
                                        💳
                                    </div>

                                    <p className="mt-2 text-sm font-semibold text-slate-700">
                                        No payment information
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Payment has not been
                                        created yet.
                                    </p>

                                </div>
                            )}
                        </section>

                        {/* Summary */}
                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

                            <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                                Summary
                            </p>

                            <h2 className="mt-1 text-xl font-extrabold">
                                Order Summary
                            </h2>

                            <div className="mt-6 space-y-4">

                                <div className="flex justify-between gap-4 text-sm">
                                    <span className="text-slate-500">
                                        Subtotal
                                    </span>

                                    <span className="font-semibold">
                                        ${order.subtotal}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-4 text-sm">
                                    <span className="text-slate-500">
                                        Discount
                                    </span>

                                    <span className="font-semibold">
                                        ${order.discount}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-4 text-sm">
                                    <span className="text-slate-500">
                                        Shipping
                                    </span>

                                    <span className="font-semibold">
                                        ${order.shipping_fee}
                                    </span>
                                </div>

                                <div className="border-t border-slate-200 pt-4">

                                    <div className="flex items-end justify-between gap-4">

                                        <span className="font-bold text-slate-900">
                                            Total
                                        </span>

                                        <span className="text-2xl font-extrabold text-slate-900">
                                            ${order.total}
                                        </span>

                                    </div>

                                </div>
                            </div>
                        </section>

                        {/* Actions */}
                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

                            {isPending ? (
                                <>
                                    <button
                                        onClick={
                                            handleCancel
                                        }
                                        disabled={
                                            canceling
                                        }
                                        className="w-full rounded-xl border border-red-200 bg-white px-5 py-3.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {canceling
                                            ? "Cancelling..."
                                            : "Cancel Order"}
                                    </button>

                                    <p className="mt-3 text-center text-xs leading-5 text-slate-400">
                                        You can cancel this
                                        order while it is
                                        still pending.
                                    </p>
                                </>
                            ) : isPaid ? (
                                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center">

                                    <div className="text-2xl">
                                        ✓
                                    </div>

                                    <p className="mt-2 text-sm font-bold text-emerald-800">
                                        Order Paid
                                    </p>

                                    <p className="mt-1 text-xs text-emerald-700">
                                        This order has been
                                        successfully paid.
                                    </p>

                                </div>
                            ) : isCancelled ? (
                                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center">

                                    <div className="text-2xl">
                                        ✕
                                    </div>

                                    <p className="mt-2 text-sm font-bold text-red-800">
                                        Order Cancelled
                                    </p>

                                    <p className="mt-1 text-xs text-red-700">
                                        This order has been
                                        cancelled.
                                    </p>

                                </div>
                            ) : (
                                <div className="rounded-2xl bg-slate-50 p-4 text-center">

                                    <p className="text-sm font-semibold text-slate-700">
                                        No actions available
                                    </p>

                                </div>
                            )}

                        </section>

                    </aside>
                </div>
            </div>
        </div>
    );
}