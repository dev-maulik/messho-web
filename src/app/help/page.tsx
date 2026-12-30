"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/context/CartContext";
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Search,
  Package,
  RotateCcw,
  Wallet,
  Headphones,
  Truck,
  FileText,
  User,
  Bell,
  Tag,
  MapPin,
  Ban,
  AlertCircle,
  IndianRupee,
  ChevronDown,
  MessageCircle,
  Mail,
  Phone,
  ShieldCheck,
  Layers,
  HelpCircle,
} from "lucide-react";

const FAQS = [
  {
    id: "track",
    question: "How do I track my order?",
    answer:
      "Go to My Orders from the bottom navigation bar and tap any confirmed order to view live shipment milestones and expected delivery date.",
    icon: MapPin,
  },
  {
    id: "cancel",
    question: "Can I cancel or modify my order?",
    answer:
      "Orders can be cancelled or modified before warehouse dispatch. Reach out via Chat or Email Support with your Order ID.",
    icon: Ban,
  },
  {
    id: "return",
    question: "What is the return policy?",
    answer:
      "We offer easy 7-day returns and replacements across eligible orders with free doorstep pickup.",
    icon: RotateCcw,
  },
  {
    id: "damaged",
    question: "Item is damaged/wrong—what should I do?",
    answer:
      "Raise a return or replacement request within 48 hours of delivery with product photos for instant pickup.",
    icon: AlertCircle,
  },
  {
    id: "refund",
    question: "When will I receive my refund?",
    answer:
      "Refunds for UPI payments are credited back within 2-4 business days after quality verification at pickup.",
    icon: IndianRupee,
  },
  {
    id: "invoice",
    question: "How can I download my invoice?",
    answer:
      "Open My Orders -> Order Details to view the itemized summary, payment transaction reference, and GST invoice breakdown.",
    icon: FileText,
  },
  {
    id: "address",
    question: "How do I add or edit my address?",
    answer:
      "Visit Account from the bottom bar to save or update your default delivery address anytime.",
    icon: User,
  },
];

export default function HelpPage() {
  const router = useRouter();
  const { cartCount, wishlist } = useCart();
  const [query, setQuery] = useState("");
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="min-h-screen flex flex-col bg-white pb-20 md:pb-8">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EAEAF2] px-3 sm:px-6 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="p-1 text-[#353543] hover:text-[#9F2089] cursor-pointer"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-sm sm:text-base font-bold text-[#353543] uppercase tracking-wide">
              HELP
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/wishlist" className="p-1 text-[#ED3843] relative" aria-label="Wishlist">
              <Heart className="w-5 h-5 fill-[#ED3843] text-[#ED3843]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#570D48] text-white text-[9px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="p-1 text-[#9F2089] relative cursor-pointer"
              aria-label="Cart"
            >
              <ShoppingCart className="w-5 h-5 text-[#9F2089]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#9F2089] text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-3 sm:px-6 py-4 space-y-4 w-full flex-1">
        {/* How Can We Help Hero Card */}
        <section className="bg-white rounded-2xl border border-[#EAEAF2] p-4 sm:p-5 shadow-2xs space-y-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#353543]">
              How can we help?
            </h2>
            <p className="text-xs text-[#616173] mt-0.5">
              Search for orders, refunds, returns, delivery timelines and more.
            </p>
          </div>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center rounded-xl border border-[#EAEAF2] bg-[#F8F8FA] overflow-hidden focus-within:bg-white focus-within:border-[#9F2089]"
          >
            <span className="pl-3 text-[#8B8BA3]">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search help (e.g., refund status, return policy)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 px-2.5 py-2.5 bg-transparent text-xs text-[#353543] focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[#9F2089] hover:bg-[#570D48] text-white text-xs font-bold px-4 py-2.5 m-1 rounded-lg cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* 2x2 Quick Action Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/orders"
              className="p-3 rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] hover:border-[#9F2089]/40 flex items-center gap-2.5 transition"
            >
              <span className="w-9 h-9 rounded-xl bg-[#F7E8F3] text-[#9F2089] flex items-center justify-center flex-shrink-0">
                <Package className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#353543]">Orders</p>
                <p className="text-[10px] text-[#616173] truncate">Track, modify, can...</p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setOpenFaqId("return")}
              className="p-3 rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] hover:border-[#9F2089]/40 flex items-center gap-2.5 text-left transition cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-[#F7E8F3] text-[#9F2089] flex items-center justify-center flex-shrink-0">
                <RotateCcw className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#353543]">Returns</p>
                <p className="text-[10px] text-[#616173] truncate">Policy &amp; pickup</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setOpenFaqId("refund")}
              className="p-3 rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] hover:border-[#9F2089]/40 flex items-center gap-2.5 text-left transition cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-[#F7E8F3] text-[#9F2089] flex items-center justify-center flex-shrink-0">
                <Wallet className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#353543]">Payments</p>
                <p className="text-[10px] text-[#616173] truncate">Refunds &amp; COD</p>
              </div>
            </button>

            <a
              href="#need-more-help"
              className="p-3 rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] hover:border-[#9F2089]/40 flex items-center gap-2.5 transition"
            >
              <span className="w-9 h-9 rounded-xl bg-[#F7E8F3] text-[#9F2089] flex items-center justify-center flex-shrink-0">
                <Headphones className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#353543]">Contact</p>
                <p className="text-[10px] text-[#616173] truncate">Chat, email &amp; call</p>
              </div>
            </a>
          </div>
        </section>

        {/* Browse by Category */}
        <section className="bg-white rounded-2xl border border-[#EAEAF2] p-4 shadow-2xs space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#353543] pb-1">
            <Layers className="w-4 h-4 text-[#353543]" />
            <span>Browse by Category</span>
          </div>

          <div className="space-y-2">
            {[
              { icon: Truck, title: "Delivery", sub: "Delay, reschedule", href: "/orders" },
              { icon: RotateCcw, title: "Returns", sub: "Pickup, exchange", faq: "return" },
              { icon: FileText, title: "Payments", sub: "Invoice, GST, refunds", faq: "refund" },
              { icon: User, title: "Account", sub: "Login, addresses", href: "/account" },
              { icon: Bell, title: "Notifications", sub: "SMS, WhatsApp", href: "/account" },
              { icon: Tag, title: "Offers", sub: "Coupons, credits", href: "/cart" },
            ].map((item) => {
              const Icon = item.icon;
              if (item.href) {
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="flex items-center gap-3 p-3 rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] hover:border-[#9F2089]/40 transition"
                  >
                    <Icon className="w-4 h-4 text-[#9F2089] flex-shrink-0" />
                    <div className="text-xs">
                      <span className="font-bold text-[#353543] mr-2">{item.title}</span>
                      <span className="text-[#616173]">{item.sub}</span>
                    </div>
                  </Link>
                );
              }
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => item.faq && setOpenFaqId(item.faq)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] hover:border-[#9F2089]/40 text-left transition cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-[#9F2089] flex-shrink-0" />
                  <div className="text-xs">
                    <span className="font-bold text-[#353543] mr-2">{item.title}</span>
                    <span className="text-[#616173]">{item.sub}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Popular FAQs */}
        <section className="bg-white rounded-2xl border border-[#EAEAF2] p-4 shadow-2xs space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#353543] pb-1">
            <HelpCircle className="w-4 h-4 text-[#353543]" />
            <span>Popular FAQs</span>
          </div>

          <div className="space-y-2">
            {filteredFaqs.map((faq) => {
              const Icon = faq.icon;
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between gap-3 p-3 text-left text-xs font-semibold text-[#353543] cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#9F2089] flex-shrink-0" />
                      <span>{faq.question}</span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#8B8BA3] transition-transform flex-shrink-0 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-3 pb-3 pt-1 text-xs text-[#616173] border-t border-[#EAEAF2] bg-white leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Need More Help & Buyer Protection */}
        <section
          id="need-more-help"
          className="bg-white rounded-2xl border border-[#EAEAF2] p-4 shadow-2xs space-y-3"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#353543]">
            <Headphones className="w-4 h-4 text-[#353543]" />
            <span>Need more help?</span>
          </div>

          <div className="space-y-2.5">
            <div className="p-3.5 rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] flex items-start gap-3">
              <MessageCircle className="w-4 h-4 text-[#9F2089] mt-0.5 flex-shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-[#353543]">Chat with us</p>
                <p className="text-[#616173] mt-0.5">
                  Get instant answers from our virtual assistant.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#9F2089] mt-0.5 flex-shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-[#353543]">Email Support</p>
                <p className="text-[#616173] mt-0.5">
                  We usually respond within 24 hours.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#9F2089] mt-0.5 flex-shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-[#353543]">Call us: +91 74287 30894</p>
                <p className="text-[#616173] mt-0.5">Mon-Sat, 9:00 AM - 7:00 PM</p>
              </div>
            </div>
          </div>

          <div className="pt-1 space-y-1.5">
            <span className="inline-flex items-center gap-1.5 bg-[#F7E8F3] text-[#60014A] text-[11px] font-bold px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Buyer Protection</span>
            </span>
            <p className="text-xs text-[#616173] leading-relaxed">
              Full refunds for eligible orders if your item doesn&apos;t arrive, is damaged, or differs significantly from the listing.
            </p>
          </div>
        </section>
      </main>

      <CartDrawer isOpen={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />
      <BottomNav />
    </div>
  );
}
