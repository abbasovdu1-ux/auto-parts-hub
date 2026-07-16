"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

type SubmitButtonProps = {
  children: ReactNode;
  className?: string;
  pendingText?: string;
  disabled?: boolean;
};

export function SubmitButton({ children, className = "", pendingText = "Saving...", disabled }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  const shouldReduceMotion = useReducedMotion();
  const buttonClass = className || "primary-button";

  return (
    <motion.button
      type="submit"
      disabled={pending || disabled}
      whileTap={shouldReduceMotion || disabled ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 520, damping: 26 }}
      className={`${buttonClass} disabled:cursor-not-allowed disabled:opacity-50`}
    >
      {pending ? pendingText : children}
    </motion.button>
  );
}
