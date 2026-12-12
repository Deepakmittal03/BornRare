"use client";

import React from "react";
import { motion } from "framer-motion";
import { Globe, Sparkles, Star } from "lucide-react";

export function CosmicGlobe() {
  return (
    <div className="relative mx-auto flex h-[340px] w-[340px] items-center justify-center sm:h-[420px] sm:w-[420px]">
      {/* Outer orbit ring */}
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-full border border-[#8B5CF6]/25 animate-orbit-spin"
      >
        <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#22D3EE] shadow-[0_0_16px_#22D3EE]" />
      </div>

      {/* Middle orbit ring */}
      <div
        aria-hidden="true"
        className="absolute inset-12 rounded-full border border-dashed border-[#EC4899]/30"
        style={{ animation: "orbit-spin 22s linear infinite reverse" }}
      >
        <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#FBBF24] shadow-[0_0_14px_#FBBF24]" />
      </div>

      {/* Glowing Nebula Globe */}
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative flex h-52 w-52 items-center justify-center rounded-full border border-white/15 bg-[radial-gradient(circle_at_30%_30%,rgba(139,92,246,0.65),rgba(59,130,246,0.35)_48%,rgba(8,8,17,0.95)_85%)] shadow-[0_0_90px_rgba(139,92,246,0.38)] sm:h-64 sm:w-64"
      >
        <Globe className="h-24 w-24 text-[#22D3EE]/70 stroke-[1.1]" />
        <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_70%_75%,rgba(236,72,153,0.28),transparent_55%)]" />
      </motion.div>

      {/* Floating Card 1 */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="glass-card absolute -left-2 top-8 w-48 p-3.5 text-left sm:-left-6"
      >
        <div className="flex items-center justify-between text-[10px] leading-none text-[#94A3B8]">
          <span className="font-semibold tracking-wider">SAMPLE PREVIEW</span>
          <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
        </div>
        <p className="mt-2 font-display text-base font-bold leading-none text-[#F8FAFC]">Dec 25</p>
        <p className="mt-1.5 font-mono text-xs leading-none text-[#FBBF24]">Rank #1 • 100/100</p>
      </motion.div>

      {/* Floating Card 2 */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
        className="glass-card absolute -right-2 bottom-10 w-48 p-3.5 text-left sm:-right-6"
      >
        <div className="flex items-center justify-between text-[10px] leading-none text-[#94A3B8]">
          <span className="font-semibold tracking-wider">LEAP DAY</span>
          <Star className="h-3.5 w-3.5 text-[#22D3EE]" />
        </div>
        <p className="mt-2 font-display text-base font-bold leading-none text-[#F8FAFC]">Feb 29</p>
        <p className="mt-1.5 font-mono text-xs leading-none text-[#22D3EE]">1 in ~1,461 days</p>
      </motion.div>
    </div>
  );
}
