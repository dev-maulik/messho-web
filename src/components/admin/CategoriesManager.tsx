"use client";

import React, { useState } from "react";
import { CategoryConfig, Product, StoreConfig } from "@/types";
import { ActionResult } from "@/context/CartContext";
import ImageUploadButton from "./ImageUploadButton";
import {
  Plus,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  X,
  Eye,
  EyeOff,
} from "lucide-react";

interface CategoriesManagerProps {
  storeConfig: StoreConfig;
  products: Product[];
  onSaveConfig: (next: StoreConfig) => Promise<ActionResult>;
  onNotify: (type: "success" | "error", msg: string) => void;
}

export default function CategoriesManager({
  storeConfig,
  products,
  onSaveConfig,
  onNotify,
}: CategoriesManagerProps) {
  const [editingCategory, setEditingCategory] = useState<CategoryConfig | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newSubcategory, setNewSubcategory] = useState("");
  const [saving, setSaving] = useState(false);

  const sortedCategories = [...storeConfig.categories].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  const persistCategories = async (nextCategories: CategoryConfig[], msg: string) => {
    setSaving(true);
    const normalized = nextCategories.map((c, idx) => ({
      ...c,
      sortOrder: idx + 1,
    }));
    const res = await onSaveConfig({
      ...storeConfig,
      categories: normalized,
    });
    setSaving(false);
    if (!res.success) {
      onNotify("error", res.error || "Failed to save categories");
      return false;
    }
    onNotify("success", res.warning || msg);
    return true;
  };

  const openCreateModal = () => {
    setIsCreating(true);
    setNewSubcategory("");
    setEditingCategory({
      id: "cat-" + Date.now(),
      name: "",
      label: "",
      subtitle: "",
      image:
        "https://images.unsplash.com/photo-1544923246-77307dd654cb?w=300&auto=format&fit=crop&q=80",
      subcategories: [],
      sortOrder: sortedCategories.length + 1,
      isActive: true,
    });
  };

  const openEditModal = (cat: CategoryConfig) => {
    setIsCreating(false);
    setNewSubcategory("");
    setEditingCategory({
      ...cat,
      subcategories: [...cat.subcategories],
    });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;

    const cleanName = editingCategory.name.trim();
    if (!cleanName) {
      onNotify("error", "Category name is required");
      return;
    }

    const catToSave: CategoryConfig = {
      ...editingCategory,
      name: cleanName,
      label: editingCategory.label.trim() || cleanName.split(" ")[0],
      subtitle: editingCategory.subtitle.trim() || cleanName,
      image:
        editingCategory.image.trim() ||
        "https://images.unsplash.com/photo-1544923246-77307dd654cb?w=300&auto=format&fit=crop&q=80",
    };

    const next = isCreating
      ? [...sortedCategories, catToSave]
      : sortedCategories.map((c) => (c.id === catToSave.id ? catToSave : c));

    const ok = await persistCategories(
      next,
      isCreating ? "Category added!" : "Category updated!"
    );
    if (ok) {
      setEditingCategory(null);
      setIsCreating(false);
    }
  };

  const moveCategory = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sortedCategories.length) return;
    const next = [...sortedCategories];
    [next[idx], next[target]] = [next[target], next[idx]];
    await persistCategories(next, "Category order updated.");
  };

  const toggleActive = async (cat: CategoryConfig) => {
    const next = sortedCategories.map((c) =>
      c.id === cat.id ? { ...c, isActive: !c.isActive } : c
    );
    await persistCategories(
      next,
      cat.isActive ? `${cat.name} hidden from storefront.` : `${cat.name} enabled.`
    );
  };

  const deleteCategory = async (cat: CategoryConfig) => {
    const count = products.filter((p) => p.category === cat.name).length;
    const promptMsg =
      count > 0
        ? `"${cat.name}" has ${count} product(s). Delete this category anyway?`
        : `Delete category "${cat.name}"?`;
    if (!confirm(promptMsg)) return;

    const next = sortedCategories.filter((c) => c.id !== cat.id);
    await persistCategories(next, "Category removed.");
  };

  const addSubcategory = () => {
    if (!editingCategory || !newSubcategory.trim()) return;
    const val = newSubcategory.trim();
    if (!editingCategory.subcategories.includes(val)) {
      setEditingCategory({
        ...editingCategory,
        subcategories: [...editingCategory.subcategories, val],
      });
    }
    setNewSubcategory("");
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-gray-900">
            Categories & Subcategories ({sortedCategories.length})
          </h2>
          <p className="text-[11px] text-gray-500">
            Controls the Home circular tiles, Desktop mega-menu, Category filter, and /categories page.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="bg-[#540945] hover:bg-[#3D0632] text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer flex-shrink-0"
        >
          <Plus className="w-4 h-4 text-[#FFA800]" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sortedCategories.map((cat, idx) => {
          const productCount = products.filter((p) => p.category === cat.name).length;
          return (
            <div
              key={cat.id}
              className={`bg-white rounded-xl border p-3.5 shadow-2xs flex flex-col justify-between gap-3 ${
                cat.isActive ? "border-gray-200" : "border-gray-200 opacity-65"
              }`}
            >
              <div className="flex items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-14 h-14 rounded-full object-cover border border-gray-200 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xs font-bold text-gray-900">{cat.name}</h3>
                    <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-semibold">
                      Tile: {cat.label}
                    </span>
                    <span className="text-[10px] bg-[#FDF4FA] text-[#540945] px-2 py-0.5 rounded-full font-bold">
                      {productCount} products
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5 truncate">
                    {cat.subtitle}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {cat.subcategories.length === 0 ? (
                      <span className="text-[10px] text-gray-400">
                        No subcategories
                      </span>
                    ) : (
                      cat.subcategories.map((sub) => (
                        <span
                          key={sub}
                          className="text-[10px] bg-gray-50 border border-gray-200 text-gray-700 px-2 py-0.5 rounded"
                        >
                          {sub}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={saving || idx === 0}
                    onClick={() => moveCategory(idx, -1)}
                    className="p-1.5 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-30 cursor-pointer"
                    title="Move Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={saving || idx === sortedCategories.length - 1}
                    onClick={() => moveCategory(idx, 1)}
                    className="p-1.5 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-30 cursor-pointer"
                    title="Move Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => toggleActive(cat)}
                    className={`ml-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-bold cursor-pointer ${
                      cat.isActive
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-gray-200 bg-gray-50 text-gray-500"
                    }`}
                  >
                    {cat.isActive ? (
                      <Eye className="w-3 h-3" />
                    ) : (
                      <EyeOff className="w-3 h-3" />
                    )}
                    {cat.isActive ? "Visible" : "Hidden"}
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(cat)}
                    className="p-1.5 border border-gray-200 rounded-lg text-gray-600 hover:text-[#540945] hover:border-[#540945] cursor-pointer"
                    title="Edit Category"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat)}
                    className="p-1.5 border border-gray-200 rounded-lg text-gray-500 hover:text-red-600 hover:border-red-300 cursor-pointer"
                    title="Delete Category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Category Modal */}
      {editingCategory && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-3">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-xl relative max-h-[90vh] overflow-y-auto border border-gray-100">
            <button
              type="button"
              onClick={() => setEditingCategory(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-gray-900">
              {isCreating ? "Add Category" : "Edit Category"}
            </h3>
            <p className="text-[11px] text-gray-500 mb-4">
              Update category title, circular tile image, and subcategories.
            </p>

            <form onSubmit={handleSaveCategory} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Full Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCategory.name}
                    onChange={(e) =>
                      setEditingCategory({
                        ...editingCategory,
                        name: e.target.value,
                      })
                    }
                    placeholder="e.g. Jackets & Coats"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-[#540945]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Short Tile Label
                  </label>
                  <input
                    type="text"
                    value={editingCategory.label}
                    onChange={(e) =>
                      setEditingCategory({
                        ...editingCategory,
                        label: e.target.value,
                      })
                    }
                    placeholder="e.g. Jackets"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-[#540945]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Subtitle (shown on Categories page)
                </label>
                <input
                  type="text"
                  value={editingCategory.subtitle}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      subtitle: e.target.value,
                    })
                  }
                  placeholder="e.g. Puffer, Windproof & Kids Jackets"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-[#540945]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Category Image
                </label>
                <div className="flex items-center gap-3 mb-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={editingCategory.image}
                    alt=""
                    className="w-12 h-12 rounded-full object-cover border border-gray-200 flex-shrink-0"
                  />
                  <input
                    type="url"
                    value={editingCategory.image}
                    onChange={(e) =>
                      setEditingCategory({
                        ...editingCategory,
                        image: e.target.value,
                      })
                    }
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg"
                  />
                  <ImageUploadButton
                    label="Upload"
                    onUploaded={(url, warning) => {
                      setEditingCategory({ ...editingCategory, image: url });
                      if (warning) onNotify("success", warning);
                    }}
                    onError={(msg) => onNotify("error", msg)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Subcategories
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {editingCategory.subcategories.map((sub) => (
                    <span
                      key={sub}
                      className="inline-flex items-center gap-1 bg-[#FDF4FA] text-[#540945] border border-[#540945]/20 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                    >
                      {sub}
                      <button
                        type="button"
                        onClick={() =>
                          setEditingCategory({
                            ...editingCategory,
                            subcategories: editingCategory.subcategories.filter(
                              (s) => s !== sub
                            ),
                          })
                        }
                        className="hover:text-red-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSubcategory}
                    onChange={(e) => setNewSubcategory(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSubcategory();
                      }
                    }}
                    placeholder="Add subcategory (e.g. Bomber Jackets)"
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={addSubcategory}
                    className="px-3 py-2 border border-gray-200 rounded-lg font-semibold hover:bg-gray-50 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 font-semibold text-gray-800 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={editingCategory.isActive}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      isActive: e.target.checked,
                    })
                  }
                  className="accent-[#540945] w-4 h-4"
                />
                Show on Storefront
              </label>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#540945] hover:bg-[#3D0632] text-white font-bold py-2.5 rounded-lg text-xs transition cursor-pointer disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Category"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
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
