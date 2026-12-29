import { motion, useReducedMotion } from "motion/react";
import { getAssetPath } from "@/utils/assetPath";

export function GetStartedLink() {
  const reduced = useReducedMotion();
  return (
    <motion.a
      className="ef-action"
      href={getAssetPath("/docs/v4/onboarding")}
      initial="rest"
      animate="rest"
      whileHover={reduced ? undefined : "open"}
      whileFocus={reduced ? undefined : "open"}
      whileTap={reduced ? undefined : "press"}
    >
      Get started
      <motion.svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={{ rest: { x: 0 }, open: { x: 3 }, press: { x: 1 } }}
        transition={{ duration: 0.18, ease: "easeOut" }}
      >
        {/* The hero's three strands converge into a single arrow. */}
        {[-1, 1].map((side) => (
          <motion.path
            key={side}
            strokeWidth="1.25"
            variants={{
              rest: { d: "M1 10 C7 10 6 10 14 10", opacity: 0 },
              open: { d: `M1 ${10 + side * 4} C7 ${10 + side * 4} 6 10 14 10`, opacity: 1 },
              press: { d: "M1 10 C7 10 6 10 14 10", opacity: 0 },
            }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          />
        ))}
        <path d="M1 10H17 M12 5 17 10 12 15" strokeWidth="1.7" />
      </motion.svg>
    </motion.a>
  );
}
