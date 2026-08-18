export interface Ingredient {
  id: string;
  recipeId: string;
  name: string;
  quantity: number;
  unit: string;
  isScalable: boolean;
  sortOrder: number;
}

export interface DietaryFlags {
  vegan: boolean;
  glutenFree: boolean;
  containsNuts: boolean;
  containsDairy: boolean;
}

export interface Difficulty {
  techniqueScore: number;
  timeMinutes: number;
  equipmentNeeded: string[];
}

export interface Nutrition {
  caloriesPerServing: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface Recipe {
  id: string;
  jobId: string;
  userId: string;
  shareSlug: string;
  dishName: string;
  animeSource: string | null;
  steps: { stepNumber: number; instruction: string }[];
  ingredients: Ingredient[];
  dietaryFlags: DietaryFlags;
  difficulty: Difficulty;
  nutrition: Nutrition;
  createdAt: string;
}

export interface HistoryResponse {
  recipes: Recipe[];
  total: number;
  page: number;
  limit: number;
}

export interface PublicRecipeResponse extends Recipe {
  isPublicShare: true;
}

export interface SubstituteResponse {
  ingredient: string;
  substitutes: Array<{ name: string; ratio: string; note: string }>;
}
