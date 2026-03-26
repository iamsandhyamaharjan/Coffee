// SignupForm.js
import { useState } from "react";
import axios from "axios";

export default function SignupForm({ onSignupComplete, onSwitchToLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success,setSuccess]=useState("");

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:8000/api/signup/", { username, password, email });
      setError("");
      onSignupComplete(); 
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
            setSuccess("");

    }
  };

  return (
    <div className="min-h-screen  flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
    <form onSubmit={handleSignup} className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg flex flex-col gap-6 transition-colors duration-300"> 

        <h2 className="text-2xl font-bold text-gray-800 dark:text-white text-center">Create a new Account</h2>
      <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className="p-3 rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 transition" />
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="p-3 rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 transition" />
      <input value={password} type="password" onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="p-3 rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 transition" />
      {error && <p className="text-red-500">{error}</p>}
      <button type="submit" className="bg-yellow-400 text-black font-semibold p-3 rounded hover:bg-yellow-500 transition">Sign Up</button>
      <p className="text-center text-gray-600 dark:text-gray-300">
        Already have an Account ? {""}
        <button type="button" onClick={onSwitchToLogin} className="text-yellow-400 font-semibold hover:underline">Login</button>
      </p>
    </form>
    </div>
  );
}