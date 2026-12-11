"use client";
import { useEffect } from "react";

/**
 * Drobne animacije prve strani:
 * - .in elementom z [data-reveal], ko pridejo v vidno polje
 * - obroba navigacije ob drsenju
 * - rahel 3D nagib telefona ob premiku miške (samo miška, ne pri »manj gibanja«)
 * - spodnji gumb na telefonu, ko je glava strani že mimo
 */
export default function Motion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".lp");
    if (!root) return;
    root.classList.add("lp-js");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    let io: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window && !reduce) {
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
    const hero = root.querySelector<HTMLElement>(".lp-hero");
    const final = root.querySelector<HTMLElement>("#zacni");
    const onScroll = () => {
      const y = window.scrollY;
      nav?.classList.toggle("scrolled", y > 8);
      const past = hero ? y > hero.offsetTop + hero.offsetHeight - 80 : false;
      const atForm = final ? final.getBoundingClientRect().top < window.innerHeight * 0.9 : false;
      root.classList.toggle("lp-show-cta", past && !atForm);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // gumb paketa izbere ta paket v obrazcu
    const onPlan = (e: Event) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>("[data-plan]");
      const sel = document.getElementById("l-plan") as HTMLSelectElement | null;
      if (a && sel) sel.value = a.dataset.plan || "start";
    };
    root.addEventListener("click", onPlan);

    const stage = root.querySelector<HTMLElement>(".lp-stage");
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (!stage) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = stage.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        const y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
        stage.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
        stage.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
      });
    };
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (fine && !reduce) window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      io?.disconnect();
      root.removeEventListener("click", onPlan);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
