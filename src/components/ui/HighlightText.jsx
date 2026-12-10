import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * HighlightText
 * Sweeps a gradient background highlight from left to right across the text.
 * Matches the @animate-ui HighlightText primitive API using framer-motion.
 */
export function HighlightText({
  text,
  delay = 0,
  transition = { duration: 2, ease: "easeInOut" },
  inView = false,
  inViewMargin = "0px",
  inViewOnce = true,
  className = "",
  style = {},
  ...props
}) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(ref, {
    once: inViewOnce,
    margin: inViewMargin,
  });

  const isHighlighted = shouldReduceMotion || !inView || isInView;

  const mergedTransition = {
    duration: 2,
    ease: "easeInOut",
    ...transition,
    delay: delay ? delay / 1000 : transition?.delay ?? 0,
  };

  return (
    <motion.span
      ref={ref}
      initial={
        shouldReduceMotion
          ? { backgroundSize: "100% 100%" }
          : { backgroundSize: "0% 100%" }
      }
      animate={{
        backgroundSize: isHighlighted ? "100% 100%" : "0% 100%",
      }}
      transition={shouldReduceMotion ? { duration: 0 } : mergedTransition}
      style={{
        backgroundRepeat: "no-repeat",
        backgroundPosition: "left center",
        display: "inline",
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
        ...style,
      }}
      className={cn(
        "relative inline bg-gradient-to-r from-green-200 to-emerald-100",
        className
      )}
      {...props}
    >
      {text}
    </motion.span>
  );
}

export default HighlightText;
