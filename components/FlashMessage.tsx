"use client";

import { motion, useReducedMotion } from "framer-motion";

export function FlashMessage({
  message,
  error,
  details
}: {
  message?: string;
  error?: string;
  details?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  if (!message && !error && !details) return null;

  return (
    <motion.div
      className="mb-5 space-y-2"
      initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
    >
      {message ? <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">{message}</div> : null}
      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{error}</div> : null}
      {details ? <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">{details}</div> : null}
    </motion.div>
  );
}
