"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
    const router = useRouter();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSignup = async () => {
        const res = await fetch("http://localhost:8000/api/auth/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ username, email, password }),
        });

        if (res.ok) {
            router.push("/login");
        } else {
            alert("Signup failed");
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
                            background:
                                "radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 70%)",
                            filter: "blur(50px)",
                        }}
                    />

                    <div className="relative z-10 max-w-sm">

                        <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-purple-400 mb-5">
                            Anonymous confessions
                        </p>

                        <h1
                            className="text-[2.75rem] font-normal leading-[1.2] text-white mb-5"
                            style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                            Share your story.<br />
                            Stay{" "}
                            <em
                                style={{
                                    fontStyle: "italic",
                                    background: "linear-gradient(135deg, #c084fc, #818cf8)",
                                    WebkitBackgroundClip: "text",
                                    WebkitTextFillColor: "transparent",
                                }}
                            >
                                unseen.
                            </em>
                        </h1>

                        <p className="text-sm text-white/40 leading-relaxed mb-8">
                            Join a safe community where people speak honestly and freely.
                        </p>

                        <div className="flex flex-col gap-[10px]">
                            {[
                                "No real name required",
                                "Post completely anonymously",
                                "Thousands sharing honestly every day",
                            ].map((item) => (
                                <div
                                    key={item}
                                    className="flex items-center gap-[10px] text-[13px] text-white/55"
                                >
                                    <div className="w-[5px] h-[5px] rounded-full bg-violet-400 shrink-0" />
                                    {item}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* RIGHT SIGNUP CARD */}
                <div className="flex w-full md:w-[480px] items-center justify-center p-8">

                    <div className="w-full max-w-md bg-[#121225] border border-white/10 rounded-xl p-8 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">

                        <h2 className="text-[1.4rem] font-semibold text-center mb-6">
                            Create account
                        </h2>

                        <div className="flex flex-col gap-[14px]">

                            <input
                                type="text"
                                placeholder="Username"
                                className="bg-[#1b1b2f] border border-white/10 rounded-lg px-[14px] py-3 text-sm text-white placeholder-white/30 outline-none focus:border-purple-500/70 focus:ring-2 focus:ring-purple-500/20 transition"
                                onChange={(e) => setUsername(e.target.value)}
                            />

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

                            <button
                                onClick={handleSignup}
                                className="bg-purple-600 hover:bg-purple-700 transition rounded-lg py-3 text-sm font-semibold"
                            >
                                Sign up
                            </button>

                            <p className="text-center text-[13px] text-gray-400">
                                Already have an account?{" "}
                                <span
                                    className="text-purple-400 cursor-pointer"
                                    onClick={() => router.push("/login")}
                                >
                                    Login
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