import { StoreConfig } from "@/types";

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  storeName: "meesho",
  storeSubtitle: "Mega Sale • Lowest Price",
  saleBanner: {
    enabled: true,
    badgeLine1: "Mega",
    badgeLine2: "Sale",
    title: "DRY FRUITS MEGA SALE",
    subtitle: "UPTO 80% OFF",
    gradientFrom: "#6D071A",
    gradientVia: "#9E0B22",
    gradientTo: "#540945",
  },
  checkout: {
    enablePaytm: true,
    enableCod: true,
    paytmMerchantUpiId: "meesho@paytm",
    paytmMerchantName: "Meesho Store",
    requireUtrOnUpi: false,
    defaultDeliveryFee: 0,
    freeDeliveryAbove: 0,
    defaultDeliveryDays: 3,
    minOrderAmount: 0,
  },
  defaultSeller: {
    name: "Meesho Trusted Seller",
    rating: 4.8,
    followerCount: 18500,
    productCount: 120,
  },
  categories: [
    {
      id: "cat-grocery",
      name: "Grocery",
      label: "Grocery",
      subtitle: "Dry Fruits, Oil, Atta & Pantry Combos",
      image:
        "https://cdn.shopify.com/s/files/1/0721/1784/6095/files/ChatGPT_Image_Aug_10_2026_10_09_02_PM.png?v=1786380112",
      subcategories: [
        "Dry Fruits & Staples",
        "Cooking Oil Combos",
        "Atta & Rice Packs",
      ],
      sortOrder: 1,
      isActive: true,
    },
    {
      id: "cat-women-ethnic",
      name: "Women Ethnic",
      label: "Women Ethnic",
      subtitle: "Co-Ord Sets, Kurtis & Salwar Suits",
      image:
        "https://cdn.shopify.com/s/files/1/0637/4834/1981/files/1_AARD-2108-GREEN-PEACHMODE_04a20e2a-15b1-481d-8ab7-e97ef7613572.jpg?v=1725963629",
      subcategories: [
        "Co-Ord Sets & Salwar Suits",
        "Rayon Sets",
        "Silk Salwar Suits",
      ],
      sortOrder: 2,
      isActive: true,
    },
    {
      id: "cat-home-kitchen",
      name: "Home & Kitchen",
      label: "Home & Kitchen",
      subtitle: "Cupboards, Folding Sofas & Storage",
      image:
        "https://m.media-amazon.com/images/I/815yAwbEwXL._SL1500_.jpg",
      subcategories: [
        "Furniture & Storage",
        "Foldable Organizers",
      ],
      sortOrder: 3,
      isActive: true,
    },
    {
      id: "cat-beauty",
      name: "Beauty & Personal Care",
      label: "Beauty",
      subtitle: "Skincare Soaps & Beauty Gift Sets",
      image:
        "https://rukminim2.flixcart.com/image/1536/1536/xif0q/makeup-kit/i/h/9/professional-beauty-box-gift-set-coslane-original-imahp9n3grkkbdbk.jpeg?q=90",
      subcategories: [
        "Bath & Makeup Combos",
        "Skincare Soaps",
      ],
      sortOrder: 4,
      isActive: true,
    },
    {
      id: "cat-toys",
      name: "Toys & Games",
      label: "Toys & Models",
      subtitle: "Die-Cast Metal Cars & Bike Models",
      image:
        "https://m.media-amazon.com/images/I/81cyBzVyq7L._SL1500_.jpg",
      subcategories: [
        "Diecast Models & Toys",
        "Pull-Back Cars",
      ],
      sortOrder: 5,
      isActive: true,
    },
    {
      id: "cat-watches",
      name: "Watches & Jewelry",
      label: "Watches & Jewelry",
      subtitle: "Watch & Bracelet Gift Combos",
      image:
        "https://m.media-amazon.com/images/I/71UfGDlTcAL._SY625_.jpg",
      subcategories: [
        "Watch & Jewelry Combos",
      ],
      sortOrder: 6,
      isActive: true,
    },
  ],
  coupons: [
    {
      code: "MEESHO100",
      discountType: "flat",
      value: 100,
      minOrderAmount: 299,
      description: "Flat ₹100 off on orders ₹299+",
      isActive: true,
    },
    {
      code: "WELCOME100",
      discountType: "flat",
      value: 100,
      minOrderAmount: 299,
      description: "Welcome offer: ₹100 instant off",
      isActive: true,
    },
    {
      code: "PAYTM50",
      discountType: "flat",
      value: 50,
      minOrderAmount: 199,
      description: "Paytm special ₹50 extra discount",
      isActive: true,
    },
  ],
};
