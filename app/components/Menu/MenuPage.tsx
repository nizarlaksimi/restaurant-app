"use client";

import { useEffect, useRef, useState } from "react";

type Meal = {
  id: number;
  name: string;
  price: number;
  image?: string;
};

type Category = {
  id: number;
  name: string;
  meals: Meal[];
};

type Modal =
  | { type: "category" }
  | { type: "meal"; categoryId: number }
  | { type: "editMeal"; categoryId: number; mealId: number };

const STORAGE_KEY = "restaurant-menu-data";

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<number>(1);

  const [modal, setModal] = useState<Modal | null>(null);

  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formImage, setFormImage] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  /* LOAD DATA */
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      setCategories(parsed);

      if (parsed.length > 0) {
        setActiveCategory(parsed[0].id);
      }
    } else {
      const defaultData = [
        {
          id: 1,
          name: "Burgers",
          meals: [],
        },
      ];

      setCategories(defaultData);
    }
  }, []);

  /* SAVE DATA */
  useEffect(() => {
    if (categories.length > 0) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(categories)
      );
    }
  }, [categories]);

  const current =
    categories.find((c) => c.id === activeCategory) ||
    categories[0];

  const resetForm = () => {
    setFormName("");
    setFormPrice("");
    setFormImage("");
  };

  const closeModal = () => {
    setModal(null);
    resetForm();
  };

  const openCategoryModal = () => {
    resetForm();
    setModal({ type: "category" });
  };

  const openMealModal = (categoryId: number) => {
    resetForm();
    setModal({
      type: "meal",
      categoryId,
    });
  };

  const openEditMealModal = (
    categoryId: number,
    meal: Meal
  ) => {
    setFormName(meal.name);
    setFormPrice(String(meal.price));
    setFormImage(meal.image || "");

    setModal({
      type: "editMeal",
      categoryId,
      mealId: meal.id,
    });
  };

  const handleSubmit = () => {
    if (!modal) return;

    /* ADD CATEGORY */
    if (modal.type === "category") {
      if (!formName.trim()) return;

      const newCategory = {
        id: Date.now(),
        name: formName,
        meals: [],
      };

      setCategories((prev) => [
        ...prev,
        newCategory,
      ]);

      setActiveCategory(newCategory.id);

      closeModal();
      return;
    }

    /* ADD MEAL */
    if (modal.type === "meal") {
      if (!formName.trim() || !formPrice)
        return;

      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === modal.categoryId
            ? {
                ...cat,
                meals: [
                  ...cat.meals,
                  {
                    id: Date.now(),
                    name: formName,
                    price: Number(formPrice),
                    image: formImage,
                  },
                ],
              }
            : cat
        )
      );

      closeModal();
      return;
    }

    /* EDIT MEAL */
    if (modal.type === "editMeal") {
      if (!formName.trim() || !formPrice)
        return;

      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === modal.categoryId
            ? {
                ...cat,
                meals: cat.meals.map((meal) =>
                  meal.id === modal.mealId
                    ? {
                        ...meal,
                        name: formName,
                        price: Number(formPrice),
                        image: formImage,
                      }
                    : meal
                ),
              }
            : cat
        )
      );

      closeModal();
    }
  };

  const removeMeal = (
    categoryId: number,
    mealId: number
  ) => {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              meals: cat.meals.filter(
                (meal) => meal.id !== mealId
              ),
            }
          : cat
      )
    );
  };

  const removeCategory = (
    categoryId: number
  ) => {
    const filtered = categories.filter(
      (c) => c.id !== categoryId
    );

    setCategories(filtered);

    if (filtered.length > 0) {
      setActiveCategory(filtered[0].id);
    }
  };

  const toBase64 = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();

      reader.readAsDataURL(file);

      reader.onload = () =>
        resolve(reader.result as string);

      reader.onerror = reject;
    });

  const handleImageChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const base64 = await toBase64(file);

    setFormImage(base64);
  };

  return (
    <div className="text-white">

      {/* CATEGORY BAR */}
      <div className="flex flex-wrap gap-2 mb-8">

        {categories.map((category) => (
          <div
            key={category.id}
            onClick={() =>
              setActiveCategory(category.id)
            }
            className={`
              flex items-center gap-2
              px-4 py-2 rounded-2xl
              border cursor-pointer
              transition-all duration-300
              ${
                activeCategory === category.id
                  ? "bg-white text-black border-white"
                  : "bg-white/5 border-white/10 hover:bg-white/10"
              }
            `}
          >
            <span>{category.name}</span>

            {categories.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeCategory(category.id);
                }}
                className="text-xs opacity-60 hover:opacity-100"
              >
                ✕
              </button>
            )}
          </div>
        ))}

        <button
          onClick={openCategoryModal}
          className="
            px-4 py-2 rounded-2xl
            bg-white/10 border border-white/10
            hover:bg-white/20
            transition-all
          "
        >
          +
        </button>
      </div>

      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">
          {current?.name}
        </h1>

        <button
          onClick={() =>
            openMealModal(current.id)
          }
          className="
            bg-white text-black
            px-5 py-2.5 rounded-2xl
            font-semibold
            hover:scale-105
            transition-all
          "
        >
          + Add Meal
        </button>
      </div>

      {/* MEALS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

        {current?.meals.map((meal) => (
          <div
            key={meal.id}
            className="
              bg-white/5 border border-white/10
              rounded-3xl p-4
            "
          >

            {/* IMAGE */}
            <div className="h-40 rounded-2xl overflow-hidden bg-black/20 mb-4">

              {meal.image ? (
                <img
                  src={meal.image}
                  alt={meal.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-500">
                  No Image
                </div>
              )}

            </div>

            {/* INFO */}
            <div className="flex justify-between mb-4">
              <h2 className="font-semibold">
                {meal.name}
              </h2>

              <span className="text-zinc-300">
                {meal.price} DH
              </span>
            </div>

            {/* ACTIONS */}
            <div className="flex gap-2">

              <button
                onClick={() =>
                  openEditMealModal(
                    current.id,
                    meal
                  )
                }
                className="
                  flex-1 py-2 rounded-xl
                  bg-white/10 hover:bg-white/20
                "
              >
                Edit
              </button>

              <button
                onClick={() =>
                  removeMeal(
                    current.id,
                    meal.id
                  )
                }
                className="
                  flex-1 py-2 rounded-xl
                  bg-red-500/20 text-red-400
                  hover:bg-red-500/30
                "
              >
                Remove
              </button>

            </div>
          </div>
        ))}

      </div>

      {/* MODAL */}
      {modal && (
        <div
          onClick={closeModal}
          className="
            fixed inset-0 z-50
            flex items-center justify-center
            bg-black/70 backdrop-blur-md
          "
        >

          <div
            onClick={(e) =>
              e.stopPropagation()
            }
            className="
              w-[340px]
              bg-zinc-900 border border-white/10
              rounded-3xl p-6
              flex flex-col gap-4
            "
          >

            <h2 className="text-2xl font-bold">

              {modal.type === "category"
                ? "New Category"
                : modal.type === "editMeal"
                ? "Edit Meal"
                : "New Meal"}

            </h2>

            {/* NAME */}
            <input
              type="text"
              placeholder={
                modal.type === "category"
                  ? "Category name"
                  : "Meal name"
              }
              value={formName}
              onChange={(e) =>
                setFormName(e.target.value)
              }
              className="
                bg-white/5 border border-white/10
                rounded-2xl px-4 py-3
                outline-none
              "
            />

            {/* PRICE */}
            {modal.type !== "category" && (
              <>
                <input
                  type="number"
                  min="0"
                  placeholder="Price"
                  value={formPrice}
                  onChange={(e) =>
                    setFormPrice(e.target.value)
                  }
                  className="
                    bg-white/5 border border-white/10
                    rounded-2xl px-4 py-3
                    outline-none
                  "
                />

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />

                <button
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                  className="
                    py-3 rounded-2xl
                    bg-white/10 hover:bg-white/20
                  "
                >
                  {formImage
                    ? "Image Selected"
                    : "Upload Image"}
                </button>
              </>
            )}

            {/* BUTTONS */}
            <div className="flex gap-2 pt-2">

              <button
                onClick={closeModal}
                className="
                  flex-1 py-3 rounded-2xl
                  bg-white/10 hover:bg-white/20
                "
              >
                Cancel
              </button>

              <button
                onClick={handleSubmit}
                className="
                  flex-1 py-3 rounded-2xl
                  bg-white text-black font-semibold
                "
              >
                {modal.type === "editMeal"
                  ? "Save"
                  : "Add"}
              </button>

            </div>

          </div>
        </div>
      )}
    </div>
  );
}