import React from "react";
import Link from "next/link";
import MeeshoLogo from "./MeeshoLogo";
import { ShieldCheck, Truck, RotateCcw, Award } from "lucide-react";

export default function Footer() {
  return (
    <footer className="hidden md:block bg-gray-900 text-gray-300 mt-16 pt-12 pb-8 text-xs border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Trust Pillars */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-10 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-pink-900/30 text-pink-400 flex items-center justify-center flex-shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">Lowest Price</p>
              <p className="text-gray-400 text-xs">Direct from manufacturer</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-900/30 text-emerald-400 flex items-center justify-center flex-shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">Free Delivery</p>
              <p className="text-gray-400 text-xs">On all orders pan-India</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-900/30 text-blue-400 flex items-center justify-center flex-shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">7-Day Easy Returns</p>
              <p className="text-gray-400 text-xs">Instant refund support</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-900/30 text-purple-400 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">100% Safe Payments</p>
              <p className="text-gray-400 text-xs">Paytm Gateway & COD</p>
            </div>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 py-10">
          <div className="col-span-2">
            <div className="bg-white p-2 rounded-lg inline-block mb-3">
              <MeeshoLogo size="sm" />
            </div>
            <p className="text-gray-400 text-xs leading-relaxed max-w-sm mt-2">
              Meesho is India&apos;s favourite social e-commerce platform offering millions of fashion, home, and beauty products at direct wholesale rates.
            </p>
            <p className="mt-4 font-semibold text-white">Fashnear Technologies Private Limited</p>
            <p className="text-gray-400 text-[11px] mt-1">CIN: U74900KA2015PTC082263, Outer Ring Road, Bellandur, Bengaluru, Karnataka, India.</p>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 uppercase tracking-wider text-[11px]">Shop By Category</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/?category=Women+Ethnic" className="hover:text-white transition">Women Ethnic</Link></li>
              <li><Link href="/?category=Women+Western" className="hover:text-white transition">Women Western</Link></li>
              <li><Link href="/?category=Men" className="hover:text-white transition">Men Wear</Link></li>
              <li><Link href="/?category=Kids" className="hover:text-white transition">Kids Fashion</Link></li>
              <li><Link href="/?category=Home+%26+Kitchen" className="hover:text-white transition">Home & Kitchen</Link></li>
              <li><Link href="/?category=Jewellery+%26+Accessories" className="hover:text-white transition">Jewellery</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 uppercase tracking-wider text-[11px]">For Suppliers</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/admin" className="hover:text-white transition font-medium text-[#FFA800]">Admin Panel (Products & Config)</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition font-medium text-pink-400">Supplier Dashboard</Link></li>
              <li><Link href="/admin" className="hover:text-white transition">Add New Product</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition">Sell on Meesho</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition">Pricing & Commission (0%)</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 uppercase tracking-wider text-[11px]">Help & Legal</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/" className="hover:text-white transition">Contact Us</Link></li>
              <li><Link href="/" className="hover:text-white transition">Returns & Exchanges</Link></li>
              <li><Link href="/" className="hover:text-white transition">Terms & Conditions</Link></li>
              <li><Link href="/" className="hover:text-white transition">Privacy Policy</Link></li>
              <li><Link href="/" className="hover:text-white transition">Paytm Payment Terms</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-500 gap-2">
          <p>© 2026 Meesho Clone. Built with Next.js, Tailwind CSS & Paytm Payment Gateway.</p>
          <p className="flex items-center gap-2">
            <span>Free hosting on Netlify</span>
            <span>•</span>
            <span className="text-[#00B9F5] font-semibold">Paytm Verified Partner</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
