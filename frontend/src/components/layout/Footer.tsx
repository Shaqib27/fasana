'use client';

import Link from 'next/link';
import { Feather, Shield, Heart, Twitter, Github, Instagram } from 'lucide-react';

const footerLinks = [
    {
        heading: 'Explore',
        links: [
            { label: 'Feed', href: '/feed' },
            { label: 'Trending', href: '/trending' },
            { label: 'Categories', href: '/categories' },
            { label: 'Share a Thought', href: '/create' },
        ],
    },
    {
        heading: 'Community',
        links: [
            { label: 'Guidelines', href: '/guidelines' },
            { label: 'Moderation', href: '/moderation' },
            { label: 'Report Abuse', href: '/report' },
            { label: 'Safety', href: '/safety' },
        ],
    },
    {
        heading: 'Company',
        links: [
            { label: 'About', href: '/about' },
            { label: 'Privacy Policy', href: '/privacy' },
            { label: 'Terms of Service', href: '/terms' },
            { label: 'Contact', href: '/contact' },
        ],
    },
];

const socials = [
    { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
    { icon: Instagram, href: 'https://instagram.com', label: 'Instagram' },
    { icon: Github, href: 'https://github.com', label: 'GitHub' },
];

export default function Footer() {
    return (
        <footer className="relative border-t border-white/5 bg-[#06040f] mt-auto">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />

            <div className="max-w-6xl mx-auto px-6 pt-8 pb-5">

                {/* ── top grid ── */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">

                    {/* brand column */}
                    <div className="lg:col-span-2">
                        <Link href="/" className="inline-flex items-center gap-2 mb-3">
                            <div className="w-7 h-7 rounded-xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
                                <Feather size={14} className="text-violet-400" />
                            </div>
                            <span className="font-display text-lg font-bold text-ghost-100">Whisper</span>
                        </Link>

                        <p className="text-ghost-500 text-xs leading-relaxed max-w-xs mb-3">
                            A sanctuary for unspoken thoughts. Share confessions, lessons, and honest
                            feelings without revealing who you are.
                        </p>

                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/20 bg-violet-500/10 text-violet-300 text-xs mb-4">
                            <Shield size={11} />
                            <span>100% anonymous · always free</span>
                        </div>

                        {/* social icons */}
                        <div className="flex items-center gap-2">
                            {socials.map(({ icon: Icon, href, label }) => (
                                <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={label}
                                    className="w-8 h-8 rounded-lg bg-white/5 hover:bg-violet-500/20 border border-white/10 hover:border-violet-500/30 flex items-center justify-center text-ghost-500 hover:text-violet-400 transition-all"
                                >
                                    <Icon size={14} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* link columns */}
                    {footerLinks.map(({ heading, links }) => (
                        <div key={heading}>
                            <h4 className="text-ghost-300 text-xs font-semibold uppercase tracking-widest mb-3">
                                {heading}
                            </h4>
                            <ul className="space-y-2">
                                {links.map(({ label, href }) => (
                                    <li key={label}>
                                        <Link href={href} className="text-ghost-500 hover:text-ghost-200 text-xs transition-colors">
                                            {label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* ── bottom bar ── */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/5">
                    <p className="text-ghost-600 text-xs">
                        © {new Date().getFullYear()} Whisper. All rights reserved.
                    </p>
                    <p className="text-ghost-600 text-xs flex items-center gap-1">
                        Made with <Heart size={10} className="text-violet-400 fill-violet-400" /> for the unheard
                    </p>
                    <div className="flex items-center gap-4">
                        <Link href="/privacy" className="text-ghost-600 hover:text-ghost-400 text-xs transition-colors">Privacy</Link>
                        <Link href="/terms" className="text-ghost-600 hover:text-ghost-400 text-xs transition-colors">Terms</Link>
                        <Link href="/cookies" className="text-ghost-600 hover:text-ghost-400 text-xs transition-colors">Cookies</Link>
                    </div>
                </div>

            </div>
        </footer>
    );
}