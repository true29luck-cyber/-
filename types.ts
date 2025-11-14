
export type FoodGroup = '곡류' | '고기류' | '채소류' | '과일류' | '우유류' | '유지당류';

export interface FoodItemData {
    id: number;
    name: string;
    group: FoodGroup;
    emoji: string;
}

export interface MealItems {
    breakfast: FoodItemData[];
    lunch: FoodItemData[];
    dinner: FoodItemData[];
}

export type MealType = keyof MealItems;

export interface EvaluationResult {
    totalIntake: Record<FoodGroup, number>;
    totalFoodCount: number;
    score: number;
    feedback: string;
    results: Record<FoodGroup, {
        actualCount: number;
        idealCount: number;
        deviation: number;
    }>;
    feedbackDetail: string[];
}
