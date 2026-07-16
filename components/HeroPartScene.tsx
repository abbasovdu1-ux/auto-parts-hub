"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useCallback, useEffect, useState } from "react";

const MAX_TILT = 6;

export function HeroPartScene() {
  const shouldReduceMotion = useReducedMotion();
  const [canTilt, setCanTilt] = useState(false);
  const [tiltEnabled, setTiltEnabled] = useState(false);
  const rotateX = useSpring(useMotionValue(0), { stiffness: 150, damping: 20, mass: 0.7 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 150, damping: 20, mass: 0.7 });

  const updateTilt = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt || shouldReduceMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    rotateX.set(-y * MAX_TILT * 2);
    rotateY.set(x * MAX_TILT * 2);
  }, [canTilt, rotateX, rotateY, shouldReduceMotion]);

  const resetTilt = useCallback(() => {
    rotateX.set(0);
    rotateY.set(0);
  }, [rotateX, rotateY]);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px) and (hover: hover)");
    const sync = () => setTiltEnabled(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <div
      className="hero-scene"
      onPointerEnter={(event) => setCanTilt(tiltEnabled && event.pointerType === "mouse")}
      onPointerMove={updateTilt}
      onPointerLeave={() => { setCanTilt(false); resetTilt(); }}
    >
      <motion.div
        className="premium-shield"
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
        style={shouldReduceMotion ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
      >
        <div className="premium-shield__reflection" />
        <img src="/avangard-shield.svg" alt="" className="premium-shield__mark" draggable={false} />
      </motion.div>
    </div>
  );
}
