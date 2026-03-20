"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const { login } = useAuth();
    const handleLogin = async () => {

        setError("");

        if (!email || !password) {
            setError("Email and password are required");
            return;
        }

        try {
            await login({ email, password });   // ✅ use context

            // handle redirect (for join link or normal login)
            const params = new URLSearchParams(window.location.search);
            const redirect = params.get("redirect");

            if (redirect) {
                router.push(redirect);
            } else {
                router.push("/feed");
            }

        } catch {
            setError("Login failed");
        }
    };

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;1,400&family=Inter:wght@300;400;500&display=swap');
      `}</style>

            <div className="min-h-screen flex bg-[#0b0b17] text-white font-['Inter',sans-serif]">

                {/* LEFT HERO */}
                <div className="hidden md:flex flex-1 flex-col justify-center px-16 relative overflow-hidden">

                    <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 via-[#060610] to-blue-900/30" />

                    <div
                        className="absolute inset-0 opacity-15"
                        style={{
                            backgroundImage:
                                "linear-gradient(#ffffff10 1px, transparent 1px), linear-gradient(90deg, #ffffff10 1px, transparent 1px)",
                            backgroundSize: "40px 40px",
                        }}
                    />

                    <div
                        className="absolute top-[5%] -left-20 w-72 h-72 rounded-full"
                        style={{
                            background: "radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 70%)",
                            filter: "blur(50px)",
                        }}
                    />

                    <div className="relative z-10 max-w-sm flex flex-col gap-0">

                        <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-purple-400 mb-5">
                            Anonymous confessions
                        </p>

                        <h1
                            className="text-[2.75rem] font-normal leading-[1.2] text-white mb-5"
                            style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                            Speak freely.<br />
                            Stay{" "}
                            <em
                                style={{
                                    fontStyle: "italic",
                                    background: "linear-gradient(135deg, #c084fc, #818cf8)",
                                    WebkitBackgroundClip: "text",
                                    WebkitTextFillColor: "transparent",
                                    backgroundClip: "text",
                                }}
                            >
                                invisible.
                            </em>
                        </h1>

                        <p className="text-sm text-white/40 leading-relaxed mb-8">
                            A judgment-free space to share what you've been holding in.
                        </p>

                        <div className="flex flex-col gap-[10px] mb-8">
                            {[
                                "No real name required",
                                "Your identity is never exposed",
                                "Thousands sharing honestly, every day",
                            ].map((usp) => (
                                <div key={usp} className="flex items-center gap-[10px] text-[13px] text-white/55">
                                    <div className="w-[5px] h-[5px] rounded-full bg-violet-400 shrink-0" />
                                    {usp}
                                </div>
                            ))}
                        </div>

                        <div className="border-l-2 border-purple-500/35 pl-4 py-1">
                            <p
                                className="text-[13px] text-white/35 leading-relaxed mb-1"
                                style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic" }}
                            >
                                "Finally a place where I could say what I've been holding in for years."
                            </p>
                            <span className="text-[11px] text-white/20 tracking-wide">— anonymous member</span>
                        </div>

                    </div>
                </div>

                {/* RIGHT LOGIN CARD */}
                <div className="flex w-full md:w-[480px] items-center justify-center p-8">

                    <div className="w-full max-w-md bg-[#121225] border border-white/10 rounded-xl p-8 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">

                        <h2 className="text-[1.4rem] font-semibold text-center mb-6">Login</h2>

                        <div className="flex flex-col gap-[14px]">

                            <input
                                type="email"
                                placeholder="Email"
                                className="bg-[#1b1b2f] border border-white/10 rounded-lg px-[14px] py-3 text-sm text-white placeholder-white/30 outline-none focus:border-purple-500/70 focus:ring-2 focus:ring-purple-500/20 transition"
                                onChange={(e) => setEmail(e.target.value)}
                            />

                            <input
                                type="password"
                                placeholder="Password"
                                className="bg-[#1b1b2f] border border-white/10 rounded-lg px-[14px] py-3 text-sm text-white placeholder-white/30 outline-none focus:border-purple-500/70 focus:ring-2 focus:ring-purple-500/20 transition"
                                onChange={(e) => setPassword(e.target.value)}
                            />

                            {error && (
                                <p className="text-red-400 text-sm">{error}</p>
                            )}

                            <button
                                onClick={handleLogin}
                                className="bg-purple-600 hover:bg-purple-700 transition rounded-lg py-3 text-sm font-semibold"
                            >
                                Login
                            </button>

                            <p className="text-center text-[13px] text-gray-400">
                                Don't have an account?{" "}
                                <span
                                    className="text-purple-400 cursor-pointer"
                                    onClick={() => router.push("/signup")}
                                >
                                    Sign up
                                </span>
                            </p>

                            <button
                                onClick={() => router.push("/feed")}
                                className="border border-white/20 rounded-lg py-3 text-[13px] text-white/60 hover:bg-white/5 transition"
                            >
                                Continue anonymously
                            </button>

                        </div>

                    </div>

                </div>

            </div>
        </>
    );
}