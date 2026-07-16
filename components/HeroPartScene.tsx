"use client";

import { motion, type MotionValue, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useCallback, useEffect, useState } from "react";

const MAX_TILT = 7;
const MAX_SHIFT = 9;
const MAX_INNER_SHIFT = 3.2;
const MAX_GLINT_SHIFT = 18;
const MAX_GLINT_ROTATION = 11;

export function HeroPartScene() {
  const shouldReduceMotion = useReducedMotion();
  const [tiltEnabled, setTiltEnabled] = useState(false);
  const rotateX = useSpring(useMotionValue(0), { stiffness: 150, damping: 20, mass: 0.7 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 150, damping: 20, mass: 0.7 });
  const xMotion = useSpring(useMotionValue(0), { stiffness: 120, damping: 19, mass: 0.75 });
  const yMotion = useSpring(useMotionValue(0), { stiffness: 120, damping: 19, mass: 0.75 });
  const markX = useSpring(useMotionValue(0), { stiffness: 135, damping: 18, mass: 0.7 });
  const markY = useSpring(useMotionValue(0), { stiffness: 135, damping: 18, mass: 0.7 });
  const glintX = useSpring(useMotionValue(0), { stiffness: 95, damping: 20, mass: 0.8 });
  const glintY = useSpring(useMotionValue(0), { stiffness: 95, damping: 20, mass: 0.8 });
  const glintRotate = useSpring(useMotionValue(0), { stiffness: 95, damping: 20, mass: 0.8 });

  const updateTilt = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (!tiltEnabled || event.pointerType !== "mouse" || shouldReduceMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const pointerX = (event.clientX - bounds.left) / bounds.width - 0.5;
    const pointerY = (event.clientY - bounds.top) / bounds.height - 0.5;
    rotateX.set(-pointerY * MAX_TILT * 2);
    rotateY.set(pointerX * MAX_TILT * 2);
    xMotion.set(pointerX * MAX_SHIFT * 2);
    yMotion.set(pointerY * MAX_SHIFT * 2);
    markX.set(pointerX * MAX_INNER_SHIFT * 2);
    markY.set(pointerY * MAX_INNER_SHIFT * 2);
    // The highlight travels against the tilt, like a light source reflecting
    // across polished metal rather than a flat overlay following the cursor.
    glintX.set(-pointerX * MAX_GLINT_SHIFT * 2);
    glintY.set(-pointerY * MAX_GLINT_SHIFT * 2);
    glintRotate.set(-pointerX * MAX_GLINT_ROTATION);
  }, [glintRotate, glintX, glintY, markX, markY, rotateX, rotateY, shouldReduceMotion, tiltEnabled, xMotion, yMotion]);

  const resetTilt = useCallback(() => {
    rotateX.set(0);
    rotateY.set(0);
    xMotion.set(0);
    yMotion.set(0);
    markX.set(0);
    markY.set(0);
    glintX.set(0);
    glintY.set(0);
    glintRotate.set(0);
  }, [glintRotate, glintX, glintY, markX, markY, rotateX, rotateY, xMotion, yMotion]);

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
      onPointerMove={updateTilt}
      onPointerLeave={resetTilt}
    >
      <motion.div
        className="premium-shield"
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
        style={shouldReduceMotion ? undefined : { x: xMotion, y: yMotion, rotateX, rotateY, transformPerspective: 900 }}
      >
        <div className="premium-shield__reflection" />
        <motion.div className="premium-shield__cursor-glint" style={shouldReduceMotion ? undefined : { x: glintX, y: glintY, rotate: glintRotate }} />
        <AvangardShieldMark markX={markX} markY={markY} />
      </motion.div>
    </div>
  );
}

function AvangardShieldMark({ markX, markY }: { markX: MotionValue<number>; markY: MotionValue<number> }) {
  return (
    <svg className="premium-shield__mark" viewBox="0 0 120 124" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="heroGraphite" x1="17" y1="6" x2="101" y2="113" gradientUnits="userSpaceOnUse">
          <stop stopColor="#32363D" />
          <stop offset="0.46" stopColor="#171A1F" />
          <stop offset="1" stopColor="#07080A" />
        </linearGradient>
        <linearGradient id="heroGold" x1="22" y1="12" x2="96" y2="107" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFE6A8" />
          <stop offset="0.34" stopColor="#E5B955" />
          <stop offset="0.68" stopColor="#B98222" />
          <stop offset="1" stopColor="#6F4A13" />
        </linearGradient>
        <linearGradient id="heroGoldEdge" x1="30" y1="14" x2="87" y2="102" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF0BF" />
          <stop offset="0.52" stopColor="#D9A43B" />
          <stop offset="1" stopColor="#8B611C" />
        </linearGradient>
        <clipPath id="heroShieldClip">
          <path d="M60 5L107 22.2C112.5 24.2 116 29.4 116 35.2V64.4C116 82 104.8 97.7 88.1 103.4L60 113L31.9 103.4C15.2 97.7 4 82 4 64.4V35.2C4 29.4 7.5 24.2 13 22.2L60 5Z" />
        </clipPath>
      </defs>

      <g className="premium-shield__depth" opacity="0.72">
        <path d="M60 10L111 29.3V67.2C111 84.8 99.8 100.4 83.1 106L60 113.9L36.9 106C20.2 100.4 9 84.8 9 67.2V29.3L60 10Z" fill="#07080A" />
      </g>

      <motion.g>
        <path d="M60 5L107 22.2C112.5 24.2 116 29.4 116 35.2V64.4C116 82 104.8 97.7 88.1 103.4L60 113L31.9 103.4C15.2 97.7 4 82 4 64.4V35.2C4 29.4 7.5 24.2 13 22.2L60 5Z" fill="url(#heroGraphite)" />
        <path d="M60 5L107 22.2C112.5 24.2 116 29.4 116 35.2V64.4C116 82 104.8 97.7 88.1 103.4L60 113L31.9 103.4C15.2 97.7 4 82 4 64.4V35.2C4 29.4 7.5 24.2 13 22.2L60 5Z" fill="none" stroke="url(#heroGold)" strokeWidth="6.5" strokeLinejoin="round" />
        <path d="M60 18.5L99 32.9V64.6C99 77.6 90.7 89.2 78.4 93.4L60 99.8L41.6 93.4C29.3 89.2 21 77.6 21 64.6V32.9L60 18.5Z" fill="none" stroke="#F5D277" strokeWidth="2.1" strokeLinejoin="round" opacity="0.78" />
        <path clipPath="url(#heroShieldClip)" d="M20 18C41.5 29.5 76.4 29.7 101 19.6V44.2C70.7 35.8 42.6 36.6 20 45.8V18Z" fill="#FFFFFF" opacity="0.045" />
      </motion.g>

      <motion.g style={{ x: markX, y: markY }}>
        <path d="M31.2 83.7L52.2 27.8H67.8L88.8 83.7H74.1L70.4 73.3H49.6L45.9 83.7H31.2Z" fill="url(#heroGoldEdge)" />
        <path d="M54.1 62.2H65.9L60 45.1L54.1 62.2Z" fill="#111317" />
        <path d="M42.6 83.7H51.7L55.4 73.3H64.6L68.3 83.7H77.4L60 37.1L42.6 83.7Z" fill="none" stroke="#FFF1C1" strokeWidth="2.2" strokeLinejoin="round" opacity="0.7" />
        <path d="M35 83.7H85" stroke="#6D4A16" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      </motion.g>
    </svg>
  );
}
