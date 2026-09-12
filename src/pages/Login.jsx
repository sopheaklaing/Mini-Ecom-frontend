import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Login() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const demoAccount = {
        email: "production1@example.com",
        password: "password1234",
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const useDemoAccount = () => {
        setForm({
            email: demoAccount.email,
            password: demoAccount.password,
        });

        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            const response = await api.post(
                "/auth/login",
                form
            );

            console.log(
                "LOGIN RESPONSE:",
                response.data
            );

            const token =
                response.data?.data?.access_token;

            if (!token) {
                throw new Error(
                    "Access token was not returned."
                );
            }

            localStorage.setItem(
                "token",
                token
            );

            localStorage.setItem(
                "token_type",
                response.data?.data?.token_type ||
                    "Bearer"
            );

            navigate("/products");

        } catch (error) {
            console.error(
                "Login error:",
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                "Login failed."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.card}>

                <div style={styles.logo}>
                    MiniShop
                </div>

                <h1 style={styles.title}>
                    Welcome back
                </h1>

                <p style={styles.subtitle}>
                    Login to your account
                </p>

                {/* Demo Account */}
                <div style={styles.demoBox}>
                    <div style={styles.demoTitle}>
                        Demo Account
                    </div>

                    <div style={styles.demoInfo}>
                        <div>
                            <strong>Email:</strong>{" "}
                            {demoAccount.email}
                        </div>

                        <div>
                            <strong>Password:</strong>{" "}
                            {demoAccount.password}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={useDemoAccount}
                        style={styles.demoButton}
                    >
                        Use Demo Account
                    </button>
                </div>

                {error && (
                    <div style={styles.error}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div style={styles.field}>
                        <label>Email</label>

                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            required
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.field}>
                        <label>Password</label>

                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="••••••••"
                            required
                            style={styles.input}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={styles.button}
                    >
                        {loading
                            ? "Signing in..."
                            : "Sign In"}
                    </button>

                </form>

                <div style={styles.footer}>
                    <span>
                        Don't have an account?
                    </span>

                    <Link
                        to="/register"
                        style={styles.link}
                    >
                        Create Account
                    </Link>
                </div>

            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f5f7fb",
        padding: "20px",
        boxSizing: "border-box",
    },

    card: {
        width: "400px",
        padding: "40px",
        background: "#fff",
        borderRadius: "16px",
        boxShadow:
            "0 10px 40px rgba(0,0,0,0.08)",
        boxSizing: "border-box",
    },

    logo: {
        fontSize: "24px",
        fontWeight: "700",
        marginBottom: "25px",
    },

    title: {
        margin: 0,
    },

    subtitle: {
        color: "#777",
        marginBottom: "25px",
    },

    demoBox: {
        padding: "16px",
        marginBottom: "25px",
        borderRadius: "10px",
        background: "#f3f4f6",
        border: "1px solid #e5e7eb",
    },

    demoTitle: {
        fontSize: "15px",
        fontWeight: "700",
        marginBottom: "10px",
    },

    demoInfo: {
        fontSize: "13px",
        lineHeight: "1.8",
        color: "#555",
        marginBottom: "12px",
    },

    demoButton: {
        width: "100%",
        padding: "10px",
        border: "1px solid #d1d5db",
        borderRadius: "7px",
        background: "#fff",
        color: "#111827",
        fontWeight: "600",
        cursor: "pointer",
    },

    field: {
        marginBottom: "20px",
    },

    input: {
        width: "100%",
        padding: "12px",
        marginTop: "8px",
        border: "1px solid #ddd",
        borderRadius: "8px",
        boxSizing: "border-box",
    },

    button: {
        width: "100%",
        padding: "13px",
        border: "none",
        borderRadius: "8px",
        background: "#111827",
        color: "#fff",
        fontWeight: "600",
        cursor: "pointer",
    },

    error: {
        padding: "12px",
        marginBottom: "20px",
        borderRadius: "8px",
        background: "#fee2e2",
        color: "#b91c1c",
    },

    footer: {
        marginTop: "25px",
        display: "flex",
        justifyContent: "center",
        gap: "6px",
        fontSize: "14px",
        color: "#666",
    },

    link: {
        color: "#111827",
        fontWeight: "600",
        textDecoration: "none",
    },
};