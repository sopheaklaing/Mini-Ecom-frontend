import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Login() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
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
    },

    card: {
        width: "400px",
        padding: "40px",
        background: "#fff",
        borderRadius: "16px",
        boxShadow:
            "0 10px 40px rgba(0,0,0,0.08)",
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
        marginBottom: "30px",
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
};