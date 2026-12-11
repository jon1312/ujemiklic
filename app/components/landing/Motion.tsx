"use client";
import { useEffect } from "react";

/** Doda razred .in elementom z [data-reveal], ko pridejo v vidno polje, in obrobo navigaciji ob drsenju. */
export default function Motion() {
  useEffect(() => {
    const root = document.querySelector(".lp");
    if (!root) return;
    root.classList.add("lp-js");

    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    let io: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("in"); io?.unobserve(e.target); }
        }),
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
      );
      els.forEach((el) => io!.observe(el));
    } else {
      els.forEach((el) => el.classList.add("in"));
    }

    const nav = root.querySelector(".lp-nav");
    const onScroll = () => nav?.classList.toggle("scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io?.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);
  return null;
}
