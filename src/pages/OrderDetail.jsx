import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

export default function OrderDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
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
            const response = await api.patch(
                `/orders/${order.id}/cancel`
            );

            setOrder(response.data.data);

            alert(
                "Order cancelled successfully."
            );
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Failed to cancel order."
            );
        }
    };

    if (loading) {
        return (
            <div>
                <h1>Order Detail</h1>

                <p>Loading...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div>
                <h1>Order Detail</h1>

                <p>{error}</p>

                <button onClick={() => navigate("/orders")}>
                    Back to Orders
                </button>
            </div>
        );
    }

    if (!order) {
        return null;
    }

    return (
        <div className="order-detail">
            <div className="order-detail-header">
                <button
                    onClick={() => navigate("/orders")}
                >
                    ← Back
                </button>

                <h1>
                    Order {order.order_number}
                </h1>

                <span>
                    {order.status}
                </span>
            </div>

            <div className="order-section">
                <h2>Order Information</h2>

                <p>
                    <strong>Order Number:</strong>{" "}
                    {order.order_number}
                </p>

                <p>
                    <strong>Status:</strong>{" "}
                    {order.status}
                </p>

                <p>
                    <strong>Date:</strong>{" "}
                    {new Date(
                        order.created_at
                    ).toLocaleString()}
                </p>

                <p>
                    <strong>Shipping Address:</strong>{" "}
                    {order.shipping_address}
                </p>
            </div>

            <div className="order-section">
                <h2>Items</h2>

                {order.items?.map((item) => (
                    <div
                        className="order-item"
                        key={item.id}
                    >
                        <div>
                            <strong>
                                {item.product_name}
                            </strong>

                            <p>
                                Quantity:{" "}
                                {item.quantity}
                            </p>
                        </div>

                        <div>
                            <p>
                                Price: ${item.price}
                            </p>

                            <strong>
                                ${item.subtotal}
                            </strong>
                        </div>
                    </div>
                ))}
            </div>

            <div className="order-section">
                <h2>Payment</h2>

                {order.payment ? (
                    <>
                        <p>
                            <strong>Status:</strong>{" "}
                            {order.payment.status}
                        </p>

                        <p>
                            <strong>Amount:</strong>{" "}
                            {order.payment.amount}{" "}
                            {order.payment.currency}
                        </p>

                        {order.payment.paid_at && (
                            <p>
                                <strong>Paid At:</strong>{" "}
                                {new Date(
                                    order.payment.paid_at
                                ).toLocaleString()}
                            </p>
                        )}
                    </>
                ) : (
                    <p>
                        No payment information.
                    </p>
                )}
            </div>

            <div className="order-section">
                <h2>Summary</h2>

                <p>
                    Subtotal: ${order.subtotal}
                </p>

                <p>
                    Discount: ${order.discount}
                </p>

                <p>
                    Shipping: ${order.shipping_fee}
                </p>

                <h2>
                    Total: ${order.total}
                </h2>
            </div>

            {order.status === "pending" && (
                <button
                    onClick={handleCancel}
                >
                    Cancel Order
                </button>
            )}
        </div>
    );
}