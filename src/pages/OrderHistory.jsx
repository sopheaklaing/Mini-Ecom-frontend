import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function OrderHistory() {
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/orders");

            setOrders(response.data.data);
        } catch (error) {
            console.error("Failed to fetch orders:", error);

            setError(
                error.response?.data?.message ||
                "Failed to load order history."
            );
        } finally {
            setLoading(false);
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case "pending":
                return "status pending";

            case "paid":
                return "status paid";

            case "completed":
                return "status completed";

            case "cancelled":
                return "status cancelled";

            case "failed":
                return "status failed";

            default:
                return "status";
        }
    };

    const formatDate = (date) => {
        if (!date) {
            return "-";
        }

        return new Date(date).toLocaleString();
    };

    if (loading) {
        return (
            <div className="order-history">
                <h1>My Orders</h1>

                <p>Loading orders...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="order-history">
                <h1>My Orders</h1>

                <p className="error">
                    {error}
                </p>

                <button onClick={fetchOrders}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="order-history">
            <div className="order-header">
                <h1>My Orders</h1>

                <button onClick={fetchOrders}>
                    Refresh
                </button>
            </div>

            {orders.length === 0 ? (
                <div className="empty-orders">
                    <h2>No orders yet</h2>

                    <p>
                        You have not placed any orders yet.
                    </p>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map((order) => (
                        <div
                            className="order-card"
                            key={order.id}
                        >
                            <div className="order-card-header">
                                <div>
                                    <h2>
                                        {order.order_number}
                                    </h2>

                                    <p>
                                        {formatDate(
                                            order.created_at
                                        )}
                                    </p>
                                </div>

                                <span
                                    className={getStatusClass(
                                        order.status
                                    )}
                                >
                                    {order.status}
                                </span>
                            </div>

                            <div className="order-info">
                                <div>
                                    <span>
                                        Items
                                    </span>

                                    <strong>
                                        {order.items?.length || 0}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Total
                                    </span>

                                    <strong>
                                        ${order.total}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Payment
                                    </span>

                                    <strong>
                                        {order.payment?.status ||
                                            "Unpaid"}
                                    </strong>
                                </div>
                            </div>

                            <div className="order-card-footer">
                                <button
                                    onClick={() =>
                                        navigate(
                                            `/orders/${order.id}`
                                        )
                                    }
                                >
                                    View Details
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}