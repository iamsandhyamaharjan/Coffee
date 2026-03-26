import { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext"

function LoginForm({ onSwitchToSignup }) {
    const [email, setEmail] = useState();
    const [password, setPassword] = useState();
    const [error, setError] = useState();
    const { setUser } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post("http://localhost:8000/api/token/", {
                username: email,
                password,
            });
        console.log("TOKEN RESPONSE:", res.data);
            localStorage.setItem("access_token", res.data.access);
            localStorage.setItem("refresh_token", res.data.refresh);
                    console.log("Stored access:", localStorage.getItem("access_token"));

            axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.access}`;

            const userRes = await axios.get("http://localhost:8000/api/users/me/");
            setUser(userRes.data);

        } catch (err) {
                    console.log("LOGIN ERROR:", err);

            setError("Invalid Credential");
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
            <form onSubmit={handleLogin} className="w-full max-w-md bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg flex flex-col gap-6 transition-colors duration-300">

                <h2 className="text-2xl font-bold text-gray-800 dark:text-white text-center">Coffee Finder</h2>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="p-3 border rounded border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-black dark:text-white focus:ring-2 focus:ring-yellow-400 transition"
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="p-3 border rounded border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-black dark:text-white focus:ring-2 focus:ring-yellow-400 transition"
                />
                {error && <p className="text-red-500">{error}</p>}
                <button type="submit" className="bg-yellow-400 text-black font-semibold p-3 rounded hover:bg-yellow-500 transition">
                    Login
                </button>
                <p className="text-center text-gray-600 dark:text-gray-300">
                    Don't have an account?{" "}
                    <button
                        type="button"
                        onClick={onSwitchToSignup}
                        className="text-yellow-400 font-semibold hover-underline"

                    >
                        Sign Up
                    </button>
                </p>
            </form>
        </div>
    )

}

export default LoginForm