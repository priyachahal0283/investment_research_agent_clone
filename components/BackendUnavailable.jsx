import { motion } from "framer-motion";
import { AlertTriangle, ArrowLeft, ServerOff } from "lucide-react";
import GlassCard from "./GlassCard";

export default function BackendUnavailable({ company, onBack }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16 relative">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-lg text-center"
      >
        <GlassCard glow="pass" trace className="p-8 sm:p-10 text-center relative overflow-hidden">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-signal-pass/10 border border-signal-pass/20 flex items-center justify-center mb-6 shadow-[0_4px_16px_rgba(239,68,68,0.15)]">
            <ServerOff size={32} className="text-signal-pass" />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-signal-pass/10 border border-signal-pass/20 text-xs font-mono tracking-wider text-signal-pass mb-4">
            <AlertTriangle size={13} />
            BACKEND NOT CONNECTED
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink mb-3">
            Research Unavailable
          </h1>

          <p className="text-sm sm:text-base text-ink-muted leading-relaxed mb-6 font-body">
            {company ? (
              <>
                The live research agent backend for <span className="font-semibold text-ink">{company}</span> is currently unavailable.
              </>
            ) : (
              "The live research agent backend is currently unavailable."
            )}
          </p>

          <p className="text-xs text-ink-faint font-mono bg-black/40 p-3 rounded-xl border border-white/5 mb-8 leading-relaxed">
            Live backend pipeline & API integration are disconnected. Please try again later or return to research search.
          </p>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={onBack}
              className="px-6 py-3 rounded-xl font-display font-bold text-xs sm:text-sm tracking-wide bg-[#22C55E] text-[#0D0F0E] border border-[#4ADE80] shadow-[0_2px_8px_rgba(34,197,94,0.25)] hover:bg-[#16A34A] hover:shadow-[0_4px_14px_rgba(34,197,94,0.35)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition flex items-center gap-2"
            >
              <ArrowLeft size={16} /> Return to Research
            </button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
