import rawFoods from "@/data/foods.json";
import fruit from "@/assets/cat-fruit.jpg";
import vegetable from "@/assets/cat-vegetable.jpg";
import protein from "@/assets/cat-protein.jpg";
import legume from "@/assets/cat-legume.jpg";
import grain from "@/assets/cat-grain.jpg";
import dairy from "@/assets/cat-dairy.jpg";
import nuts from "@/assets/cat-nuts.jpg";
import beverage from "@/assets/cat-beverage.jpg";
import snack from "@/assets/cat-snack.jpg";
import condiment from "@/assets/cat-condiment.jpg";
import other from "@/assets/cat-other.jpg";

export interface Food {
  id: number;
  name: string;
  category: string;
  meals: string[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugars: number;
  satFat: number;
  sodium: number;
  score: number;
}

export const FOODS = rawFoods as Food[];

export const CATEGORY_IMAGES: Record<string, string> = {
  fruit,
  vegetable,
  protein,
  legume,
  grain,
  dairy,
  nuts,
  beverage,
  snack,
  dessert: snack,
  condiment,
  other,
};

export function foodImage(category: string): string {
  return CATEGORY_IMAGES[category] ?? CATEGORY_IMAGES.other;
}

export const CATEGORY_LABELS: Record<string, string> = {
  fruit: "Fruit",
  vegetable: "Vegetable",
  protein: "Protein",
  legume: "Legume",
  grain: "Grain",
  dairy: "Dairy",
  nuts: "Nuts & Seeds",
  beverage: "Beverage",
  snack: "Snack",
  dessert: "Dessert",
  condiment: "Condiment",
  other: "Mixed",
};

/** Popular, recognisable foods offered as quick-pick chips in the form. */
export const QUICK_PICKS = [
  "Chicken",
  "Salmon",
  "Eggs",
  "Rice",
  "Oats",
  "Banana",
  "Apple",
  "Spinach",
  "Broccoli",
  "Almonds",
  "Yogurt",
  "Cheese",
  "Beans",
  "Tofu",
  "Pasta",
  "Avocado",
  "Potato",
  "Milk",
  "Mushroom",
  "Shrimp",
];
