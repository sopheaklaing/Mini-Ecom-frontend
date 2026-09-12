
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import api from "../api/axios";

/**
 * Static KHQR
 *
 * Temporary QR used for testing.
 */
const STATIC_QR =
    "00020101021129200016sol_sopheak@bkrt5204599953038405802KH5911SOPHEAK SOL6010PHNOM PENH99170013178913663968863047CB4";

function Order({ order }) {
    const [payment, setPayment] =
        useState(null);

    const [creatingPayment, setCreatingPayment] =
        useState(false);

    const [generatingQr, setGeneratingQr] =
        useState(false);

    const [checkingPayment, setCheckingPayment] =
        useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const createPayment = async () => {
        if (!order?.id) {
            setError("Order ID not found.");
            return;
        }

        try {
            setCreatingPayment(true);
            setMessage("");
            setError("");

            const response = await api.post(
                `/orders/${order.id}/payment`
            );

            const newPayment =
                response.data?.data;

            if (!newPayment) {
                throw new Error(
                    "Payment data not found in response."
                );
            }

            setPayment(newPayment);

            setMessage(
                "Payment created successfully."
            );
        } catch (error) {
            console.error(
                "Create payment error:",
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                    error.message ||
                    "Failed to create payment."
            );
        } finally {
            setCreatingPayment(false);
        }
    };

    const generateQr = async () => {
        if (!payment?.id) {
            setError("Payment ID not found.");
            return;
        }

        try {
            setGeneratingQr(true);
            setMessage("");
            setError("");

            const response = await api.post(
                `/payments/${payment.id}/generate-qr`
            );

            const updatedPayment =
                response.data?.data;

            if (!updatedPayment) {
                throw new Error(
                    "Payment data not found in response."
                );
            }

            if (!updatedPayment.qr_code) {
                throw new Error(
                    "QR code was not returned by backend."
                );
            }

            setPayment(updatedPayment);

            setMessage(
                "KHQR generated successfully."
            );
        } catch (error) {
            console.error(
                "Generate QR error:",
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                    error.message ||
                    "Failed to generate KHQR."
            );
        } finally {
            setGeneratingQr(false);
        }
    };

    const checkPayment = async () => {
        if (!payment?.id) {
            setError("Payment ID not found.");
            return;
        }

        try {
            setCheckingPayment(true);
            setMessage("");
            setError("");

            const response = await api.get(
                `/payments/${payment.id}/status`
            );

            const updatedPayment =
                response.data?.data;

            if (!updatedPayment) {
                throw new Error(
                    "Payment status data not found."
                );
            }

            setPayment(updatedPayment);

            if (
                updatedPayment.status ===
                "success"
            ) {
                setMessage(
                    "Payment successful! 🎉"
                );
            } else {
                setMessage(
                    `Payment status: ${updatedPayment.status}`
                );
            }
        } catch (error) {
            console.error(
                "Check payment error:",
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                    error.message ||
                    "Failed to check payment."
            );
        } finally {
            setCheckingPayment(false);
        }
    };

    if (!order) {
        return (
            <div className="mx-auto my-8 max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <div className="text-4xl">
                    📦
                </div>

                <h2 className="mt-4 text-xl font-bold">
                    No Order Found
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    We couldn't find an order to
                    display.
                </p>
            </div>
        );
    }

    const isPaid =
        payment?.status === "success";

    return (
        <div className="mx-auto my-8 max-w-5xl px-4 sm:px-6">
            {/* Header */}
            <div className="mb-6">
                <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                    Order details
                </p>

                <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                            Order #{order.id}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Thank you for your
                            purchase.
                        </p>
                    </div>

                    <span className="w-fit rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
                        {order.status}
                    </span>
                </div>
            </div>

            {/* Order information */}
            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Order Total
                    </p>

                    <p className="mt-2 text-2xl font-extrabold">
                        ${order.total}
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Order Status
                    </p>

                    <p className="mt-2 text-lg font-bold capitalize">
                        {order.status}
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Payment
                    </p>

                    <p className="mt-2 text-lg font-bold">
                        {isPaid
                            ? "Paid"
                            : "Pending"}
                    </p>
                </div>
            </div>

            {/* Shipping address */}
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                        📍
                    </div>

                    <div>
                        <h3 className="font-bold text-slate-900">
                            Shipping Address
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-slate-500">
                            {order.shipping_address}
                        </p>
                    </div>
                </div>
            </div>

            {/* Messages */}
            {message && (
                <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700">
                    <div className="flex gap-3">
                        <span className="font-bold">
                            ✓
                        </span>

                        <p className="font-medium">
                            {message}
                        </p>
                    </div>
                </div>
            )}

            {error && (
                <div className="mt-5 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                    <div className="flex gap-3">
                        <span className="font-bold">
                            !
                        </span>

                        <div>
                            <p className="font-bold">
                                Payment Error
                            </p>

                            <p className="mt-1">
                                {error}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Static KHQR test */}
            <div className="mt-6 rounded-2xl border border-dashed border-blue-300 bg-blue-50/50 p-6">
                <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                        QR
                    </div>

                    <div>
                        <h3 className="text-lg font-bold text-slate-900">
                            Static KHQR Test
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Temporary QR for testing
                            with the Bakong app.
                        </p>
                    </div>
                </div>

                <div className="mt-6 flex justify-center rounded-2xl bg-white p-6 shadow-sm">
                    <QRCodeSVG
                        value={STATIC_QR}
                        size={260}
                        level="L"
                        includeMargin
                    />
                </div>

                <div className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
                    <div className="rounded-xl bg-white p-3">
                        <p className="text-xs text-slate-500">
                            QR Type
                        </p>
                        <p className="mt-1 font-bold">
                            Static
                        </p>
                    </div>

                    <div className="rounded-xl bg-white p-3">
                        <p className="text-xs text-slate-500">
                            Initiation
                        </p>
                        <p className="mt-1 font-bold">
                            11
                        </p>
                    </div>

                    <div className="rounded-xl bg-white p-3">
                        <p className="text-xs text-slate-500">
                            Amount
                        </p>
                        <p className="mt-1 font-bold">
                            No fixed amount
                        </p>
                    </div>
                </div>

                <details className="mt-5 rounded-xl bg-white p-4">
                    <summary className="cursor-pointer text-sm font-semibold text-slate-700">
                        Show Static QR Data
                    </summary>

                    <textarea
                        readOnly
                        value={STATIC_QR}
                        className="mt-3 min-h-24 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-600 outline-none"
                    />
                </details>
            </div>

            {/* Payment */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                            Payment
                        </p>

                        <h3 className="mt-1 text-2xl font-extrabold">
                            {payment
                                ? `Payment #${payment.id}`
                                : "Payment"}
                        </h3>
                    </div>

                    {payment && (
                        <span
                            className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide ${
                                isPaid
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-amber-100 text-amber-700"
                            }`}
                        >
                            {payment.status}
                        </span>
                    )}
                </div>

                {!payment && (
                    <div className="mt-7 rounded-2xl bg-slate-50 p-6 text-center">
                        <div className="text-4xl">
                            💳
                        </div>

                        <h4 className="mt-4 text-lg font-bold">
                            Create Payment
                        </h4>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                            Create a payment for this
                            order before generating
                            your KHQR.
                        </p>

                        <button
                            onClick={createPayment}
                            disabled={
                                creatingPayment
                            }
                            className="mt-5 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {creatingPayment
                                ? "Creating Payment..."
                                : "Create Payment"}
                        </button>
                    </div>
                )}

                {payment && (
                    <>
                        {/* Payment information */}
                        <div className="mt-7 grid gap-4 sm:grid-cols-3">
                            <div className="rounded-xl border border-slate-200 p-4">
                                <p className="text-xs text-slate-500">
                                    Amount
                                </p>

                                <p className="mt-1 text-xl font-extrabold">
                                    $
                                    {payment.amount}
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200 p-4">
                                <p className="text-xs text-slate-500">
                                    Currency
                                </p>

                                <p className="mt-1 text-xl font-extrabold">
                                    {
                                        payment.currency
                                    }
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200 p-4">
                                <p className="text-xs text-slate-500">
                                    Status
                                </p>

                                <p className="mt-1 text-xl font-extrabold capitalize">
                                    {
                                        payment.status
                                    }
                                </p>
                            </div>
                        </div>

                        {/* Generate QR */}
                        {!payment.qr_code &&
                            !isPaid && (
                                <div className="mt-7 rounded-2xl bg-slate-50 p-6 text-center">
                                    <div className="text-4xl">
                                        📱
                                    </div>

                                    <h4 className="mt-3 text-lg font-bold">
                                        Generate KHQR
                                    </h4>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Generate a
                                        payment QR
                                        code for this
                                        payment.
                                    </p>

                                    <button
                                        onClick={
                                            generateQr
                                        }
                                        disabled={
                                            generatingQr
                                        }
                                        className="mt-5 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {generatingQr
                                            ? "Generating QR..."
                                            : "Generate KHQR"}
                                    </button>
                                </div>
                            )}

                        {/* Dynamic QR */}
                        {payment.qr_code && (
                            <div className="mt-7 rounded-3xl border border-slate-200 bg-slate-50 p-6 text-center sm:p-8">
                                <div className="mx-auto max-w-md">
                                    <div className="mb-6">
                                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-sm font-extrabold text-white">
                                            QR
                                        </div>

                                        <h4 className="mt-4 text-xl font-extrabold">
                                            Scan to Pay
                                        </h4>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Open your
                                            Bakong app
                                            and scan
                                            this QR
                                            code.
                                        </p>
                                    </div>

                                    <div className="mx-auto flex w-fit rounded-2xl bg-white p-5 shadow-sm">
                                        <QRCodeSVG
                                            value={
                                                payment.qr_code
                                            }
                                            size={280}
                                            level="L"
                                            includeMargin
                                        />
                                    </div>

                                    <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                            Amount to Pay
                                        </p>

                                        <p className="mt-1 text-3xl font-extrabold">
                                            $
                                            {
                                                payment.amount
                                            }
                                        </p>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {
                                                payment.currency
                                            }
                                        </p>
                                    </div>

                                    {!isPaid && (
                                        <button
                                            onClick={
                                                checkPayment
                                            }
                                            disabled={
                                                checkingPayment
                                            }
                                            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {checkingPayment ? (
                                                <>
                                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                                    Checking
                                                    Payment...
                                                </>
                                            ) : (
                                                "I Have Paid — Check Status"
                                            )}
                                        </button>
                                    )}

                                    {isPaid && (
                                        <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                                            <div className="text-3xl">
                                                ✓
                                            </div>

                                            <h4 className="mt-2 text-lg font-extrabold text-emerald-800">
                                                Payment
                                                Successful!
                                            </h4>

                                            <p className="mt-1 text-sm text-emerald-700">
                                                Your
                                                payment
                                                has been
                                                completed
                                                successfully.
                                            </p>

                                            {payment.paid_at && (
                                                <p className="mt-3 text-xs text-emerald-600">
                                                    Paid
                                                    at:{" "}
                                                    {
                                                        payment.paid_at
                                                    }
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Debug */}
                        {payment.qr_code && (
                            <details className="mt-5 rounded-xl border border-slate-200 p-4">
                                <summary className="cursor-pointer text-sm font-semibold text-slate-600">
                                    Debug QR Data
                                </summary>

                                <div className="mt-4 space-y-3">
                                    <p className="text-sm text-slate-600">
                                        <strong>
                                            QR Length:
                                        </strong>{" "}
                                        {
                                            payment
                                                .qr_code
                                                ?.length
                                        }
                                    </p>

                                    <textarea
                                        readOnly
                                        value={
                                            payment.qr_code
                                        }
                                        className="min-h-28 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-600 outline-none"
                                    />
                                </div>
                            </details>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default Order;
