"use client";

import React, { useMemo, useState } from "react";
import { Product, StoreConfig } from "@/types";
import { ActionResult } from "@/context/CartContext";
import ImageUploadButton from "./ImageUploadButton";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Flame,
  CheckCircle2,
  AlertCircle,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

interface ProductsManagerProps {
  products: Product[];
  storeConfig: StoreConfig;
  onAddProduct: (product: Product) => Promise<ActionResult>;
  onUpdateProduct: (product: Product) => Promise<ActionResult>;
  onDeleteProduct: (id: string) => Promise<ActionResult>;
  onNotify: (type: "success" | "error", msg: string) => void;
}

const PRESET_SIZES = ["Free Size", "XS", "S", "M", "L", "XL", "XXL", "2XL"];

function buildEmptyProduct(storeConfig: StoreConfig): Product {
  const firstCat = storeConfig.categories[0];
  return {
    id: "",
    name: "",
    category: firstCat?.name || "Jackets & Coats",
    subcategory: firstCat?.subcategories[0] || "Winter Wear",
    price: 399,
    mrp: 1199,
    discount: 67,
    rating: 4.5,
    ratingCount: 1,
    reviewCount: 1,
    deliveryFee: storeConfig.checkout.defaultDeliveryFee || 0,
    deliveryDays: storeConfig.checkout.defaultDeliveryDays || 3,
    sizes: ["M", "L", "XL"],
    images: ["https://images.unsplash.com/photo-1544923246-77307dd654cb?w=800"],
    description: "Cozy winter essential directly from manufacturer.",
    fabric: "Cotton Fleece",
    pattern: "Solid",
    color: "Black",
    seller: { ...storeConfig.defaultSeller },
    inStock: true,
    isBestSeller: false,
  };
}

export default function ProductsManager({
  products,
  storeConfig,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onNotify,
}: ProductsManagerProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState<"all" | "inStock" | "outOfStock">("all");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [customSize, setCustomSize] = useState("");

  const categoryOptions = useMemo(() => {
    const names = storeConfig.categories.map((c) => c.name);
    for (const p of products) {
      if (!names.includes(p.category)) names.push(p.category);
    }
    return names;
  }, [storeConfig.categories, products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (categoryFilter !== "All" && p.category !== categoryFilter) return false;
      if (stockFilter === "inStock" && !p.inStock) return false;
      if (stockFilter === "outOfStock" && p.inStock) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, categoryFilter, stockFilter, search]);

  const openCreateModal = () => {
    setIsCreating(true);
    setEditingProduct(buildEmptyProduct(storeConfig));
    setNewImageUrl("");
    setCustomSize("");
  };

  const openEditModal = (product: Product) => {
    setIsCreating(false);
    setEditingProduct({
      ...product,
      sizes: [...product.sizes],
      images: [...product.images],
      seller: { ...product.seller },
    });
    setNewImageUrl("");
    setCustomSize("");
  };

  const closeModal = () => {
    setEditingProduct(null);
    setIsCreating(false);
  };

  const activeCategoryObj = useMemo(() => {
    if (!editingProduct) return undefined;
    return storeConfig.categories.find((c) => c.name === editingProduct.category);
  }, [editingProduct, storeConfig.categories]);

  const computedDiscount = useMemo(() => {
    if (!editingProduct || !editingProduct.mrp || editingProduct.mrp <= editingProduct.price) {
      return 0;
    }
    return Math.round(((editingProduct.mrp - editingProduct.price) / editingProduct.mrp) * 100);
  }, [editingProduct]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.name.trim() || editingProduct.price <= 0) {
      onNotify("error", "Product name and selling price are required.");
      return;
    }

    setSaving(true);
    const payload: Product = {
      ...editingProduct,
      id: editingProduct.id.trim() || "win-" + Date.now(),
      mrp: Math.max(editingProduct.price, editingProduct.mrp || editingProduct.price),
      discount: computedDiscount,
      sizes: editingProduct.sizes.length > 0 ? editingProduct.sizes : ["Free Size"],
      images:
        editingProduct.images.filter(Boolean).length > 0
          ? editingProduct.images.filter(Boolean)
          : ["https://images.unsplash.com/photo-1544923246-77307dd654cb?w=800"],
    };

    const res = isCreating
      ? await onAddProduct(payload)
      : await onUpdateProduct(payload);

    setSaving(false);
    if (!res.success) {
      onNotify("error", res.error || "Failed to save product");
      return;
    }

    onNotify(
      "success",
      isCreating ? "Product published to catalog!" : "Product updated successfully!"
    );
    closeModal();
  };

  const handleQuickToggle = async (
    product: Product,
    field: "inStock" | "isBestSeller"
  ) => {
    const res = await onUpdateProduct({
      ...product,
      [field]: !product[field],
    });
    if (!res.success) {
      onNotify("error", res.error || "Failed to update product");
    }
  };

  const handleDelete = async (product: Product) => {
    if (!confirm(`Delete "${product.name}" from catalog?`)) return;
    const res = await onDeleteProduct(product.id);
    if (!res.success) {
      onNotify("error", res.error || "Failed to delete product");
      return;
    }
    onNotify("success", "Product deleted.");
  };

  const toggleSize = (size: string) => {
    if (!editingProduct) return;
    const exists = editingProduct.sizes.includes(size);
    const nextSizes = exists
      ? editingProduct.sizes.filter((s) => s !== size)
      : [...editingProduct.sizes, size];
    setEditingProduct({ ...editingProduct, sizes: nextSizes });
  };

  const addCustomSize = () => {
    if (!editingProduct || !customSize.trim()) return;
    const val = customSize.trim();
    if (!editingProduct.sizes.includes(val)) {
      setEditingProduct({
        ...editingProduct,
        sizes: [...editingProduct.sizes, val],
      });
    }
    setCustomSize("");
  };

  const addImage = (url: string) => {
    if (!editingProduct || !url.trim()) return;
    setEditingProduct({
      ...editingProduct,
      images: [...editingProduct.images, url.trim()],
    });
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    if (!editingProduct) return;
    const target = idx + dir;
    if (target < 0 || target >= editingProduct.images.length) return;
    const next = [...editingProduct.images];
    [next[idx], next[target]] = [next[target], next[idx]];
    setEditingProduct({ ...editingProduct, images: next });
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white rounded-xl border border-gray-200 p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search products by name, ID, category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:border-[#540945]"
          >
            <option value="All">All Categories ({products.length})</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as typeof stockFilter)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:border-[#540945]"
          >
            <option value="all">All Stock</option>
            <option value="inStock">In Stock Only</option>
            <option value="outOfStock">Out of Stock</option>
          </select>
        </div>

        <button
          onClick={openCreateModal}
          className="bg-[#540945] hover:bg-[#3D0632] text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer flex-shrink-0"
        >
          <Plus className="w-4 h-4 text-[#FFA800]" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Products List */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-xs text-gray-500">
          No products match your search/filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-xl border border-gray-200 p-3.5 shadow-2xs flex flex-col justify-between gap-3"
            >
              <div className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.images[0]}
                  alt={p.name}
                  className="w-16 h-20 rounded-lg object-cover border border-gray-100 flex-shrink-0 bg-gray-50"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-gray-900 line-clamp-2">
                      {p.name}
                    </h3>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5 truncate">
                    {p.category} • {p.subcategory}
                  </p>
                  <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
                    <span className="text-sm font-black text-gray-900">
                      ₹{p.price}
                    </span>
                    <span className="text-[11px] text-gray-400 line-through">
                      ₹{p.mrp}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-600">
                      {p.discount}% off
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-400 font-mono mt-1 truncate">
                    ID: {p.id} • {p.sizes.length} sizes • {p.images.length} imgs
                  </p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuickToggle(p, "inStock")}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold cursor-pointer transition ${
                      p.inStock
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    {p.inStock ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <AlertCircle className="w-3 h-3" />
                    )}
                    {p.inStock ? "In Stock" : "Out of Stock"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickToggle(p, "isBestSeller")}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold cursor-pointer transition ${
                      p.isBestSeller
                        ? "bg-amber-50 text-amber-800 border border-amber-200"
                        : "bg-gray-50 text-gray-500 border border-gray-200"
                    }`}
                  >
                    <Flame className="w-3 h-3" />
                    {p.isBestSeller ? "Best Seller" : "Regular"}
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(p)}
                    className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:text-[#540945] hover:border-[#540945] transition cursor-pointer"
                    title="Edit Product"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:text-red-600 hover:border-red-300 transition cursor-pointer"
                    title="Delete Product"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Add / Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-3">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-xl relative max-h-[92vh] overflow-y-auto border border-gray-100">
            <button
              type="button"
              onClick={closeModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-base font-bold text-gray-900">
              {isCreating ? "Add New Product" : "Edit Product"}
            </h2>
            <p className="text-[11px] text-gray-500 mb-4">
              Configure pricing, images, sizes, attributes, and seller details.
            </p>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    placeholder="e.g. Winter Heavy Puffer Jacket"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-[#540945]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => {
                      const catName = e.target.value;
                      const catObj = storeConfig.categories.find(
                        (c) => c.name === catName
                      );
                      setEditingProduct({
                        ...editingProduct,
                        category: catName,
                        subcategory:
                          catObj?.subcategories[0] || editingProduct.subcategory,
                      });
                    }}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-[#540945]"
                  >
                    {categoryOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Subcategory
                  </label>
                  <input
                    type="text"
                    list="admin-subcategory-list"
                    value={editingProduct.subcategory}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        subcategory: e.target.value,
                      })
                    }
                    placeholder="e.g. Puffer Jackets"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-[#540945]"
                  />
                  <datalist id="admin-subcategory-list">
                    {(activeCategoryObj?.subcategories || []).map((sub) => (
                      <option key={sub} value={sub} />
                    ))}
                  </datalist>
                </div>
              </div>

              {/* Pricing & Delivery */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 bg-gray-50 p-3 rounded-xl border border-gray-200">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: Number(e.target.value),
                      })
                    }
                    className="w-full px-2.5 py-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    MRP (₹) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editingProduct.mrp}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        mrp: Number(e.target.value),
                      })
                    }
                    className="w-full px-2.5 py-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Discount
                  </label>
                  <div className="px-2.5 py-2 border border-gray-200 rounded-lg bg-emerald-50 text-emerald-700 font-bold">
                    {computedDiscount}% off
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Delivery Fee
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.deliveryFee}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        deliveryFee: Number(e.target.value),
                      })
                    }
                    className="w-full px-2.5 py-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Delivery Days
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingProduct.deliveryDays}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        deliveryDays: Number(e.target.value),
                      })
                    }
                    className="w-full px-2.5 py-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
              </div>

              {/* Images Manager */}
              <div className="space-y-2">
                <label className="block text-[11px] font-semibold text-gray-700">
                  Product Images ({editingProduct.images.length})
                </label>

                <div className="flex flex-wrap gap-2">
                  {editingProduct.images.map((img, idx) => (
                    <div
                      key={`${img}-${idx}`}
                      className="relative border border-gray-200 rounded-lg p-1 bg-gray-50 flex flex-col items-center gap-1"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt=""
                        className="w-16 h-20 object-cover rounded"
                      />
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveImage(idx, -1)}
                          disabled={idx === 0}
                          className="p-0.5 text-gray-500 hover:text-gray-900 disabled:opacity-30 cursor-pointer"
                          title="Move left"
                        >
                          <ArrowUp className="w-3 h-3 -rotate-90" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(idx, 1)}
                          disabled={idx === editingProduct.images.length - 1}
                          className="p-0.5 text-gray-500 hover:text-gray-900 disabled:opacity-30 cursor-pointer"
                          title="Move right"
                        >
                          <ArrowDown className="w-3 h-3 -rotate-90" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProduct({
                              ...editingProduct,
                              images: editingProduct.images.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-0.5 text-red-500 hover:text-red-700 cursor-pointer"
                          title="Remove image"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                      {idx === 0 && (
                        <span className="absolute top-1 left-1 bg-[#540945] text-white text-[9px] px-1 rounded font-bold">
                          Main
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex-1 flex gap-2">
                    <input
                      type="url"
                      placeholder="Paste image URL (https://...)"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-[#540945]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        addImage(newImageUrl);
                        setNewImageUrl("");
                      }}
                      className="px-3 py-2 border border-gray-200 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      Add URL
                    </button>
                  </div>
                  <ImageUploadButton
                    onUploaded={(url, warning) => {
                      addImage(url);
                      if (warning) onNotify("success", warning);
                    }}
                    onError={(msg) => onNotify("error", msg)}
                  />
                </div>
              </div>

              {/* Sizes */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1.5">
                  Available Sizes
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {Array.from(new Set([...PRESET_SIZES, ...editingProduct.sizes])).map(
                    (size) => {
                      const active = editingProduct.sizes.includes(size);
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => toggleSize(size)}
                          className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold cursor-pointer transition ${
                            active
                              ? "border-[#540945] bg-[#FDF4FA] text-[#540945]"
                              : "border-gray-200 text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    }
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add custom size (e.g. Double Bed 220x240)"
                    value={customSize}
                    onChange={(e) => setCustomSize(e.target.value)}
                    className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-xs"
                  />
                  <button
                    type="button"
                    onClick={addCustomSize}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-semibold hover:bg-gray-50 cursor-pointer"
                  >
                    Add Size
                  </button>
                </div>
              </div>

              {/* Attributes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Fabric
                  </label>
                  <input
                    type="text"
                    value={editingProduct.fabric}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, fabric: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Pattern
                  </label>
                  <input
                    type="text"
                    value={editingProduct.pattern}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, pattern: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Color
                  </label>
                  <input
                    type="text"
                    value={editingProduct.color}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, color: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-[#540945]"
                />
              </div>

              {/* Seller Info & Flags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Seller Name
                  </label>
                  <input
                    type="text"
                    value={editingProduct.seller.name}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        seller: { ...editingProduct.seller, name: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div className="flex items-center gap-4 pt-4">
                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-gray-800">
                    <input
                      type="checkbox"
                      checked={editingProduct.inStock}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          inStock: e.target.checked,
                        })
                      }
                      className="accent-[#540945] w-4 h-4"
                    />
                    In Stock
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-gray-800">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.isBestSeller)}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          isBestSeller: e.target.checked,
                        })
                      }
                      className="accent-[#540945] w-4 h-4"
                    />
                    Best Seller Badge
                  </label>
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#540945] hover:bg-[#3D0632] text-white font-bold py-2.5 rounded-lg text-xs transition cursor-pointer disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : isCreating
                    ? "Publish Product"
                    : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-5 py-2.5 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
