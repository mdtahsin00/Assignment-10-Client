import { HeroSlider } from "@/components/home/HeroSlider";
import { Leaf, Truck, ShieldCheck, Sparkles } from "lucide-react";

const BENEFITS = [
  { icon: Leaf, title: "Locally Sourced", desc: "Fresh produce directly from neighborhood grocers." },
  { icon: Truck, title: "Express Delivery", desc: "Same-day doorstep delivery with live order tracking." },
  { icon: ShieldCheck, title: "Verified Checkout", desc: "Secure Stripe payments & Cash on Delivery." },
  { icon: Sparkles, title: "AI Meal Assistant", desc: "Grounded shopping lists built from real stock." },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6">
      <HeroSlider />

      <section>
        <h2 className="mb-6 text-2xl font-bold text-emerald-950">Why Choose GreenBasket</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <div key={b.title} className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
              <b.icon className="mb-3 h-7 w-7 text-emerald-700" />
              <h3 className="font-semibold text-slate-900">{b.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}