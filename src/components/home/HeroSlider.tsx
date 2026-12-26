"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SLIDES = [
  {
    title: "Farm-Fresh Produce Delivered in Minutes",
    subtitle: "Shop hand-picked organic fruits, crisp vegetables, and daily essentials from local stores.",
    cta: "Shop Fresh Now",
  },
  {
    title: "Smart Weekly Savings & Special Offers",
    subtitle: "Save on pantry staples and family bundles with live inventory discounts.",
    cta: "Browse Offers",
  },
  {
    title: "Ask GreenBasket AI What to Cook Tonight",
    subtitle: "Get grounded meal ingredient lists matched straight to real store stock and prices.",
    cta: "Explore Marketplace",
  },
];

export function HeroSlider() {
  const [idx, setIdx] = useState(0);
  const slide = SLIDES[idx];

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-green-700 px-8 py-20 text-white shadow-xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="mx-auto max-w-3xl text-center"
        >
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{slide.title}</h1>
          <p className="mt-4 text-lg text-emerald-100">{slide.subtitle}</p>
          <Link
            href="/shop"
            className="mt-8 inline-block rounded-2xl bg-white px-7 py-3.5 text-sm font-semibold text-emerald-900 shadow hover:bg-emerald-50"
          >
            {slide.cta}
          </Link>
        </motion.div>
      </AnimatePresence>
      <button
        onClick={() => setIdx((idx - 1 + SLIDES.length) % SLIDES.length)}
        className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2 hover:bg-white/25"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={() => setIdx((idx + 1) % SLIDES.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2 hover:bg-white/25"
        aria-label="Next slide"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </section>
  );
}