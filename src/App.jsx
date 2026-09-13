import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Payment from "./pages/Payment";

import OrderHistory from "./pages/OrderHistory";
import OrderDetail from "./pages/OrderDetail";

import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* =========================
                    Public Routes
                ========================== */}

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />


                {/* =========================
                    Protected Routes
                ========================== */}

                <Route
                    path="/products"
                    element={
                        <ProtectedRoute>
                            <Products />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/cart"
                    element={
                        <ProtectedRoute>
                            <Cart />
                        </ProtectedRoute>
                    }
                />
                <Route
    path="/orders"
    element={
        <ProtectedRoute>
            <OrderHistory />
        </ProtectedRoute>
    }
/>

<Route
    path="/orders/:id"
    element={
        <ProtectedRoute>
            <OrderDetail />
        </ProtectedRoute>
    }
/>

                <Route
                    path="/checkout"
                    element={
                        <ProtectedRoute>
                            <Checkout />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/payment/:paymentId"
                    element={
                        <ProtectedRoute>
                            <Payment />
                        </ProtectedRoute>
                    }
                />


                {/* =========================
                    Order Routes
                ========================== */}

                {/* Order History */}
                <Route
                    path="/orders"
                    element={
                        <ProtectedRoute>
                            <OrderHistory />
                        </ProtectedRoute>
                    }
                />

                {/* Order Detail */}
                <Route
                    path="/orders/:id"
                    element={
                        <ProtectedRoute>
                            <OrderDetail />
                        </ProtectedRoute>
                    }
                />


                {/* =========================
                    Default Route
                ========================== */}

                <Route
                    path="/"
                    element={
                        <Navigate
                            to="/products"
                            replace
                        />
                    }
                />


                {/* =========================
                    404
                ========================== */}

                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/products"
                            replace
                        />
                    }
                />

            </Routes>
        </BrowserRouter>
    );
}