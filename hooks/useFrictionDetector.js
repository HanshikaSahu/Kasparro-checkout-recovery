"use client";
import { useEffect, useRef } from "react";

export function useFrictionDetector({ onFrictionDetected }) {
  const idleTimer = useRef(null);
  const scrollCount = useRef(0);
  const lastScrollY = useRef(0);

  useEffect(() => {

    console.log("Friction detector active");

    // 1. IDLE DETECTION
    function resetIdleTimer() {
      clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => {
        onFrictionDetected({
          type: "idle",
          message: "User idle for 8 seconds",
        });
      }, 8000);
    }

    // 2. EXIT INTENT
    function handleMouseLeave(e) {
      if (e.clientY <= 10) {
        onFrictionDetected({
          type: "exit_intent",
          message: "User about to leave",
        });
      }
    }

    // 3. RAGE SCROLL
    function handleScroll() {
      const currentY = window.scrollY;
      const isScrollingUp = currentY < lastScrollY.current;

      if (isScrollingUp) {
        scrollCount.current += 1;

        if (scrollCount.current >= 3) {
          onFrictionDetected({
            type: "rage_scroll",
            message: "User scrolling back repeatedly",
          });
          scrollCount.current = 0;
        }
      }

      lastScrollY.current = currentY;
    }

    window.addEventListener("mousemove", resetIdleTimer);
    window.addEventListener("keypress", resetIdleTimer);
    window.addEventListener("scroll", handleScroll);
    document.addEventListener("mouseleave", handleMouseLeave);

    resetIdleTimer();

    return () => {
      clearTimeout(idleTimer.current);
      window.removeEventListener("mousemove", resetIdleTimer);
      window.removeEventListener("keypress", resetIdleTimer);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };

  }, []);
}