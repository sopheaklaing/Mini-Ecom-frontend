import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import api from "../api/axios";

export default function Payment() {
    const { paymentId } = useParams();
    const navigate = useNavigate();

    const [payment, setPayment] = useState(null);

    const [loading, setLoading] = useState(true);
    const [checking, setChecking] = useState(false);
    const [canceling, setCanceling] = useState(false);

    const [error, setError] = useState("");

    const [verificationLimited, setVerificationLimited] =
        useState(false);

    const [showCancelModal, setShowCancelModal] =
        useState(false);

    const [cancelSuccess, setCancelSuccess] =
        useState(false);

    /*
    |--------------------------------------------------------------------------
    | Check Payment Status
    |--------------------------------------------------------------------------
    */
    const checkPaymentStatus = useCallback(async () => {
        if (!paymentId || verificationLimited) {
            return;
        }

        try {
            setChecking(true);
            setError("");

            const response = await api.get(
                `/payments/${paymentId}/status`
            );

            console.log(
                "========== PAYMENT STATUS =========="
            );

            console.log(
                "FULL STATUS RESPONSE:",
                response.data
            );

            console.log(
                "TOP LEVEL STATUS:",
                response.data?.status
            );

            console.log(
                "DATA STATUS:",
                response.data?.data?.status
            );

            console.log(
                "===================================="
            );

            const status = response.data?.status;
            const data = response.data?.data;

            /*
            |--------------------------------------------------------------------------
            | Paid
            |--------------------------------------------------------------------------
            */
            if (
                status === "paid" ||
                data?.status === "paid"
            ) {
                setPayment(data);

                setTimeout(() => {
                    navigate("/orders");
                }, 2000);

                return;
            }

            /*
            |--------------------------------------------------------------------------
            | Verification Limited
            |--------------------------------------------------------------------------
            */
            if (status === "verification_limited") {
                setPayment(data);

                setVerificationLimited(true);

                setError(
                    response.data?.message ||
                        "Bakong verification limit has been exceeded. Please try again later."
                );

                return;
            }

            /*
            |--------------------------------------------------------------------------
            | Expired
            |--------------------------------------------------------------------------
            */
            if (
                status === "expired" ||
                data?.status === "expired"
            ) {
                setPayment(data);

                setError(
                    response.data?.message ||
                        "Payment QR has expired."
                );

                return;
            }

            /*
            |--------------------------------------------------------------------------
            | Failed
            |--------------------------------------------------------------------------
            */
            if (
                status === "failed" ||
                data?.status === "failed"
            ) {
                setPayment(data);

                setError(
                    response.data?.message ||
                        "Payment failed."
                );

                return;
            }

            /*
            |--------------------------------------------------------------------------
            | Verification Error
            |--------------------------------------------------------------------------
            */
            if (status === "verification_error") {
                setPayment(data);

                setError(
                    response.data?.message ||
                        "Unable to verify payment right now."
                );

                return;
            }

            /*
            |--------------------------------------------------------------------------
            | Pending
            |--------------------------------------------------------------------------
            */
            setPayment(data);

            setError(
                response.data?.message ||
                    "Payment is still pending. Please complete the payment and try again."
            );
        } catch (err) {
            console.error(
                "PAYMENT STATUS ERROR:",
                err
            );

            if (
                err.response?.status === 401 ||
                err.response?.status === 403
            ) {
                setError(
                    err.response?.data?.message ||
                        "You are not allowed to check this payment."
                );

                return;
            }

            if (err.response?.data) {
                setError(
                    err.response.data.message ||
                        "Unable to check payment status."
                );

                if (err.response.data.data) {
                    setPayment(
                        err.response.data.data
                    );
                }

                return;
            }

            setError(
                "Unable to check payment status right now. Please try again."
            );
        } finally {
            setChecking(false);
            setLoading(false);
        }
    }, [
        paymentId,
        navigate,
        verificationLimited,
    ]);

    /*
    |--------------------------------------------------------------------------
    | Generate QR
    |--------------------------------------------------------------------------
    */
    const generateQr = useCallback(async () => {
        if (!paymentId) {
            setError("Payment ID is missing.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await api.post(
                `/payments/${paymentId}/generate-qr`
            );

            console.log(
                "GENERATE QR RESPONSE:",
                response.data
            );

            const data = response.data?.data;

            if (!data) {
                throw new Error(
                    "Payment data was not returned."
                );
            }

            setPayment(data);
        } catch (err) {
            console.error(
                "GENERATE QR ERROR:",
                err
            );

            setError(
                err.response?.data?.message ||
                    err.message ||
                    "Failed to generate payment QR."
            );
        } finally {
            setLoading(false);
        }
    }, [paymentId]);

    /*
    |--------------------------------------------------------------------------
    | Initial Load
    |--------------------------------------------------------------------------
    */
    useEffect(() => {
        generateQr();
    }, [generateQr]);

    /*
    |--------------------------------------------------------------------------
    | Confirm Payment
    |--------------------------------------------------------------------------
    */
    const handleConfirmPayment = async () => {
        if (
            checking ||
            verificationLimited
        ) {
            return;
        }

        await checkPaymentStatus();
    };

    /*
    |--------------------------------------------------------------------------
    | Open Cancel Modal
    |--------------------------------------------------------------------------
    */
    const openCancelModal = () => {
        if (!payment?.order_id) {
            setError("Order ID is missing.");
            return;
        }

        setError("");
        setShowCancelModal(true);
    };

    /*
    |--------------------------------------------------------------------------
    | Cancel Order
    |--------------------------------------------------------------------------
    |
    | Backend:
    |
    | POST /orders/{id}/cancel
    |
    | pending → cancelled
    |
    |--------------------------------------------------------------------------
    */
    const handleCancel = async () => {
        if (!payment?.order_id) {
            setError("Order ID is missing.");
            return;
        }

        try {
            setCanceling(true);
            setError("");

            console.log(
                "CANCELLING ORDER:",
                payment.order_id
            );

            const response = await api.post(
                `/orders/${payment.order_id}/cancel`
            );

            console.log(
                "CANCEL ORDER RESPONSE:",
                response.data
            );

            /*
            |--------------------------------------------------------------------------
            | Update local order/payment state
            |--------------------------------------------------------------------------
            */

            setShowCancelModal(false);

            /*
            |--------------------------------------------------------------------------
            | Show success modal
            |--------------------------------------------------------------------------
            */

            setCancelSuccess(true);
        } catch (err) {
            console.error(
                "CANCEL ORDER ERROR:",
                err.response?.data || err
            );

            setError(
                err.response?.data?.message ||
                    "Failed to cancel order."
            );
        } finally {
            setCanceling(false);
        }
    };

    /*
    |--------------------------------------------------------------------------
    | Loading Screen
    |--------------------------------------------------------------------------
    */
    if (loading && !payment) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">

                <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">

                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />

                    <h2 className="mt-5 text-xl font-bold text-slate-900">
                        Preparing Payment
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Generating your KHQR payment...
                    </p>
                </div>
            </div>
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Payment Status
    |--------------------------------------------------------------------------
    */
    const isPending =
        payment?.status === "pending";

    const isPaid =
        payment?.status === "paid";

    const isExpired =
        payment?.status === "expired";

    const isFailed =
        payment?.status === "failed";

    /*
    |--------------------------------------------------------------------------
    | Main UI
    |--------------------------------------------------------------------------
    */
    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6 lg:py-12">

            <div className="mx-auto max-w-5xl">

                {/* =========================
                    Header
                ========================== */}
                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

                    <div>

                        <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                            Secure Checkout
                        </p>

                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                            KHQR Payment
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Scan the QR code with your
                            Bakong app to complete your
                            payment.
                        </p>

                    </div>

                    <button
                        onClick={() =>
                            navigate("/orders")
                        }
                        className="w-fit rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                    >
                        ← My Orders
                    </button>
                </div>

                {/* =========================
                    Main
                ========================== */}
                <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">

                    {/* =========================
                        QR Section
                    ========================== */}
                    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                        {payment?.qr_code ? (
                            <>

                                <div className="text-center">

                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-sm font-extrabold text-white">
                                        QR
                                    </div>

                                    <h2 className="mt-4 text-xl font-extrabold">
                                        Scan to Pay
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Open Bakong and scan
                                        this QR code.
                                    </p>
                                </div>

                                {/* QR */}
                                <div className="mx-auto mt-7 flex w-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">

                                    <QRCodeSVG
                                        value={
                                            payment.qr_code
                                        }
                                        size={280}
                                        level="L"
                                        includeMargin
                                    />

                                </div>

                                {/* Amount */}
                                <div className="mx-auto mt-6 max-w-sm rounded-2xl bg-slate-50 p-5 text-center">

                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Amount to Pay
                                    </p>

                                    <p className="mt-1 text-3xl font-extrabold text-slate-900">
                                        {payment.amount}{" "}
                                        {payment.currency}
                                    </p>

                                </div>

                                {/* Pending Message */}
                                {isPending && (
                                    <div className="mt-6 rounded-2xl border border-amber-100 bg-amber-50 p-4">

                                        <div className="flex gap-3">

                                            <span className="text-lg">
                                                ⏳
                                            </span>

                                            <div>

                                                <p className="text-sm font-bold text-amber-800">
                                                    Waiting for
                                                    payment
                                                </p>

                                                <p className="mt-1 text-xs leading-5 text-amber-700">
                                                    Complete the
                                                    payment in
                                                    your Bakong
                                                    app, then
                                                    click
                                                    Confirm
                                                    Payment.
                                                </p>

                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="py-16 text-center">

                                <div className="text-5xl">
                                    📱
                                </div>

                                <h2 className="mt-5 text-xl font-bold">
                                    QR Code Unavailable
                                </h2>

                                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                                    We couldn't generate
                                    the payment QR code.
                                </p>

                                <button
                                    onClick={generateQr}
                                    className="mt-6 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                                >
                                    Try Again
                                </button>

                            </div>
                        )}
                    </section>

                    {/* =========================
                        Payment Details
                    ========================== */}
                    <aside className="lg:sticky lg:top-6">

                        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

                            <h2 className="text-xl font-bold">
                                Payment Details
                            </h2>

                            {payment && (
                                <div className="mt-6 space-y-4">

                                    {/* Payment ID */}
                                    <div className="flex justify-between gap-4">

                                        <span className="text-sm text-slate-500">
                                            Payment ID
                                        </span>

                                        <span className="text-sm font-bold">
                                            #{payment.id}
                                        </span>

                                    </div>

                                    {/* Order ID */}
                                    <div className="flex justify-between gap-4">

                                        <span className="text-sm text-slate-500">
                                            Order ID
                                        </span>

                                        <span className="text-sm font-bold">
                                            #{payment.order_id}
                                        </span>

                                    </div>

                                    {/* Amount */}
                                    <div className="flex justify-between gap-4">

                                        <span className="text-sm text-slate-500">
                                            Amount
                                        </span>

                                        <span className="text-sm font-bold">
                                            {payment.amount}{" "}
                                            {payment.currency}
                                        </span>

                                    </div>

                                    {/* Status */}
                                    <div className="flex justify-between gap-4 items-center">

                                        <span className="text-sm text-slate-500">
                                            Status
                                        </span>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                                                isPaid
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : isExpired ||
                                                        isFailed
                                                      ? "bg-red-100 text-red-700"
                                                      : "bg-amber-100 text-amber-700"
                                            }`}
                                        >
                                            {payment.status}
                                        </span>

                                    </div>
                                </div>
                            )}

                            <div className="my-6 border-t border-slate-200" />

                            {/* =========================
                                Verification Limited
                            ========================== */}
                            {verificationLimited && (
                                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">

                                    <div className="flex gap-3">

                                        <span className="text-lg">
                                            ⚠️
                                        </span>

                                        <div>

                                            <p className="text-sm font-bold text-amber-800">
                                                Verification
                                                temporarily
                                                unavailable
                                            </p>

                                            <p className="mt-1 text-xs leading-5 text-amber-700">
                                                Bakong
                                                verification
                                                has reached
                                                its request
                                                limit. Please
                                                try again
                                                later.
                                            </p>

                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* =========================
                                Success
                            ========================== */}
                            {isPaid && (
                                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">

                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-xl text-emerald-700">
                                        ✓
                                    </div>

                                    <h3 className="mt-3 font-extrabold text-emerald-800">
                                        Payment Successful!
                                    </h3>

                                    <p className="mt-1 text-xs leading-5 text-emerald-700">
                                        Your payment has
                                        been verified.
                                        Redirecting to
                                        orders...
                                    </p>

                                </div>
                            )}

                            {/* =========================
                                Error
                            ========================== */}
                            {error &&
                                !verificationLimited && (
                                    <div className="rounded-2xl border border-red-200 bg-red-50 p-4">

                                        <div className="flex gap-3">

                                            <span className="font-bold text-red-600">
                                                !
                                            </span>

                                            <p className="text-sm leading-5 text-red-700">
                                                {error}
                                            </p>

                                        </div>
                                    </div>
                                )}

                            {/* =========================
                                Actions
                            ========================== */}
                            <div className="mt-5 space-y-3">

                                {/* Confirm Payment */}
                                {isPending &&
                                    !verificationLimited && (
                                        <button
                                            type="button"
                                            onClick={
                                                handleConfirmPayment
                                            }
                                            disabled={
                                                checking ||
                                                canceling
                                            }
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {checking ? (
                                                <>
                                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                                                    Confirming
                                                    Payment...
                                                </>
                                            ) : (
                                                "✓ Confirm Payment"
                                            )}
                                        </button>
                                    )}

                                {/* Cancel Order */}
                                {isPending && (
                                    <button
                                        type="button"
                                        onClick={openCancelModal}
                                        disabled={
                                            checking ||
                                            canceling
                                        }
                                        className="w-full rounded-xl border border-red-200 bg-white px-5 py-3.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        Cancel Order
                                    </button>
                                )}

                                {/* Expired / Failed */}
                                {(isExpired ||
                                    isFailed) && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            navigate(
                                                "/orders"
                                            )
                                        }
                                        className="w-full rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800"
                                    >
                                        Back to Orders
                                    </button>
                                )}
                            </div>

                            {/* Security */}
                            <div className="mt-6 rounded-2xl bg-slate-50 p-4">

                                <p className="text-xs leading-5 text-slate-500">
                                    🔒 Payment verification is
                                    handled through the Bakong
                                    payment system.
                                </p>

                            </div>
                        </div>
                    </aside>
                </div>
            </div>

            {/* =====================================================
                Cancel Confirmation Modal
            ====================================================== */}
            {showCancelModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-sm">

                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">

                        {/* Icon */}
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">

                            <span className="text-2xl font-bold text-red-600">
                                !
                            </span>

                        </div>

                        {/* Content */}
                        <div className="mt-5 text-center">

                            <h2 className="text-xl font-extrabold text-slate-900">
                                Cancel Order?
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                Are you sure you want to
                                cancel this order?
                                This action cannot be undone.
                            </p>

                        </div>

                        {/* Actions */}
                        <div className="mt-6 grid grid-cols-2 gap-3">

                            {/* Keep Order */}
                            <button
                                type="button"
                                onClick={() =>
                                    setShowCancelModal(false)
                                }
                                disabled={canceling}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Keep Order
                            </button>

                            {/* Confirm Cancel */}
                            <button
                                type="button"
                                onClick={handleCancel}
                                disabled={canceling}
                                className="rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {canceling
                                    ? "Cancelling..."
                                    : "Yes, Cancel"}
                            </button>

                        </div>
                    </div>
                </div>
            )}

            {/* =====================================================
                Cancel Success Modal
            ====================================================== */}
            {cancelSuccess && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-sm">

                    <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">

                        {/* Success Icon */}
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">

                            <span className="text-2xl font-bold text-emerald-600">
                                ✓
                            </span>

                        </div>

                        {/* Content */}
                        <h2 className="mt-5 text-xl font-extrabold text-slate-900">
                            Order Cancelled
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Your order has been
                            cancelled successfully.
                        </p>

                        {/* View Orders */}
                        <button
                            type="button"
                            onClick={() =>
                                navigate("/orders")
                            }
                            className="mt-6 w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                        >
                            View Orders
                        </button>

                    </div>
                </div>
            )}
        </div>
    );
}