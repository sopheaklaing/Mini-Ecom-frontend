import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (form.password !== form.password_confirmation) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post(
                "/auth/register",
                form
            );

            console.log(
                "REGISTER RESPONSE:",
                response.data
            );

            setSuccess(
                response.data?.message ||
                "Registration successful."
            );

            setTimeout(() => {
                navigate("/login");
            }, 1000);

        } catch (error) {
            console.error(
                "Register error:",
                error.response?.data || error
            );

            const responseData = error.response?.data;

            if (responseData?.errors) {
                const validationErrors =
                    Object.values(responseData.errors)
                        .flat()
                        .join(" ");

                setError(validationErrors);
            } else {
                setError(
                    responseData?.message ||
                    "Registration failed."
                );
            }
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
                    Create account
                </h1>

                <p style={styles.subtitle}>
                    Register a new account
                </p>

                {error && (
                    <div style={styles.error}>
                        {error}
                    </div>
                )}

                {success && (
                    <div style={styles.success}>
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div style={styles.field}>
                        <label>Name</label>

                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Your name"
                            required
                            style={styles.input}
                        />
                    </div>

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
                            minLength={8}
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.field}>
                        <label>Confirm Password</label>

                        <input
                            type="password"
                            name="password_confirmation"
                            value={form.password_confirmation}
                            onChange={handleChange}
                            placeholder="••••••••"
                            required
                            minLength={8}
                            style={styles.input}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={styles.button}
                    >
                        {loading
                            ? "Creating account..."
                            : "Create Account"}
                    </button>

                </form>

                <div style={styles.footer}>
                    <span>
                        Already have an account?
                    </span>

                    <Link
                        to="/login"
                        style={styles.link}
                    >
                        Sign In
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
        maxWidth: "100%",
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
        outline: "none",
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

    success: {
        padding: "12px",
        marginBottom: "20px",
        borderRadius: "8px",
        background: "#dcfce7",
        color: "#166534",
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