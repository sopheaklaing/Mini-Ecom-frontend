import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Products() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [addingId, setAddingId] = useState(null);

    const [cartModal, setCartModal] = useState({
        open: false,
        type: "success",
        title: "",
        message: "",
    });

    const loadProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/products");

            console.log("Products:", response.data);

            const data = response.data?.data;

            setProducts(
                Array.isArray(data)
                    ? data
                    : data?.data || []
            );
        } catch (error) {
            console.error(
                "Products error:",
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                    "Failed to load products."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const addToCart = async (productId) => {
        try {
            setAddingId(productId);
            setError("");

            await api.post("/cart", {
                product_id: productId,
                quantity: 1,
            });

            setCartModal({
                open: true,
                type: "success",
                title: "Added to Cart",
                message:
                    "The product has been added to your cart successfully.",
            });
        } catch (error) {
            console.error(
                "Add cart error:",
                error.response?.data || error
            );

            setCartModal({
                open: true,
                type: "error",
                title: "Add to Cart Failed",
                message:
                    error.response?.data?.message ||
                    "Failed to add product to cart.",
            });
        } finally {
            setAddingId(null);
        }
    };

    const closeCartModal = () => {
        setCartModal({
            open: false,
            type: "success",
            title: "",
            message: "",
        });
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("token_type");

        navigate("/login");
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />

                    <p className="mt-4 text-sm font-medium text-slate-500">
                        Loading products...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
                <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-xl text-red-600">
                        !
                    </div>

                    <h2 className="mt-5 text-xl font-bold text-slate-900">
                        Failed to Load Products
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                        {error}
                    </p>

                    <button
                        onClick={loadProducts}
                        className="mt-6 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">

            {/* =========================
                Header
            ========================== */}
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
                <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">

                    {/* Logo */}
                    <button
                        onClick={() => navigate("/products")}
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
                            className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-900 sm:px-4"
                        >
                            Products
                        </button>

                        <button
                            onClick={() => navigate("/cart")}
                            className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:px-4"
                        >
                            Cart
                        </button>

                        <button
                            onClick={() => navigate("/orders")}
                            className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:px-4"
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

            {/* =========================
                Main
            ========================== */}
            <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-12">

                {/* Hero */}
                <section className="mb-10 overflow-hidden rounded-3xl bg-slate-900 px-6 py-8 text-white shadow-sm sm:px-10 sm:py-10">
                    <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">

                        <div className="max-w-2xl">

                            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-200">
                                MiniShop Store
                            </span>

                            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                                Discover our products
                            </h1>

                            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                                Quality products,
                                simple shopping, and
                                secure KHQR payment.
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/cart")}
                            className="w-fit rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:bg-slate-100"
                        >
                            View Cart →
                        </button>
                    </div>
                </section>

                {/* Products Heading */}
                <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">

                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                            Store
                        </p>

                        <h2 className="mt-1 text-2xl font-extrabold tracking-tight">
                            All Products
                        </h2>
                    </div>

                    <p className="text-sm text-slate-500">
                        {products.length}{" "}
                        {products.length === 1
                            ? "product"
                            : "products"}
                    </p>
                </div>

                {/* Empty */}
                {products.length === 0 ? (
                    <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">

                        <div className="text-5xl">
                            📦
                        </div>

                        <h3 className="mt-5 text-xl font-bold">
                            No Products Found
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            There are currently no
                            products available.
                        </p>
                    </div>
                ) : (

                    /* Product Grid */
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                        {products.map((product) => (
                            <article
                                key={product.id}
                                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                            >

                                {/* Image */}
                                <div className="relative h-60 overflow-hidden bg-slate-100">

                                    {product.image ? (
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center">

                                            <div className="text-center">

                                                <div className="text-4xl">
                                                    📦
                                                </div>

                                                <p className="mt-2 text-xs font-semibold text-slate-400">
                                                    No Image
                                                </p>

                                            </div>
                                        </div>
                                    )}

                                    {/* Product ID */}
                                    <div className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-slate-700 shadow-sm backdrop-blur">
                                        #{product.id}
                                    </div>
                                </div>

                                {/* Body */}
                                <div className="p-5">

                                    <h3 className="line-clamp-1 text-lg font-bold text-slate-900">
                                        {product.name}
                                    </h3>

                                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                                        {product.description ||
                                            "No description available."}
                                    </p>

                                    <div className="mt-5 flex items-center justify-between gap-3">

                                        <div>
                                            <p className="text-xs font-medium text-slate-400">
                                                Price
                                            </p>

                                            <p className="mt-0.5 text-xl font-extrabold text-slate-900">
                                                $
                                                {Number(
                                                    product.price || 0
                                                ).toFixed(2)}
                                            </p>
                                        </div>

                                        <button
                                            onClick={() =>
                                                addToCart(product.id)
                                            }
                                            disabled={
                                                addingId === product.id
                                            }
                                            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {addingId === product.id
                                                ? "Adding..."
                                                : "Add to Cart"}
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </main>

            {/* =========================
                Add To Cart Modal
            ========================== */}
            {cartModal.open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-sm">

                    <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">

                        {/* Icon */}
                        <div
                            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                                cartModal.type === "success"
                                    ? "bg-emerald-100"
                                    : "bg-red-100"
                            }`}
                        >
                            <span
                                className={`text-2xl font-bold ${
                                    cartModal.type === "success"
                                        ? "text-emerald-600"
                                        : "text-red-600"
                                }`}
                            >
                                {cartModal.type === "success"
                                    ? "✓"
                                    : "!"}
                            </span>
                        </div>

                        {/* Title */}
                        <h2 className="mt-5 text-xl font-extrabold text-slate-900">
                            {cartModal.title}
                        </h2>

                        {/* Message */}
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            {cartModal.message}
                        </p>

                        {/* Actions */}
                        <div className="mt-6 flex flex-col gap-3">

                            {cartModal.type === "success" && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        closeCartModal();
                                        navigate("/cart");
                                    }}
                                    className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                                >
                                    View Cart
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={closeCartModal}
                                className="w-full rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                Continue Shopping
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}