
import React, { useState } from 'react';
import { FoodItemData, MealType } from '../types';

interface MealDropZoneProps {
    title: string;
    mealType: MealType;
    items: FoodItemData[];
    onDrop: (mealType: MealType, foodId: string) => void;
    onRemoveItem: (mealType: MealType, foodId: number) => void;
}

const MealDropZone: React.FC<MealDropZoneProps> = ({ title, mealType, items, onDrop, onRemoveItem }) => {
    const [isDragOver, setIsDragOver] = useState(false);
    
    const mealTypeToKorean = {
        breakfast: "아침",
        lunch: "점심",
        dinner: "저녁"
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
        const foodId = e.dataTransfer.getData('text/plain');
        if (foodId) {
            onDrop(mealType, foodId);
        }
    };
    
    const containerClasses: Record<MealType, string> = {
        breakfast: "p-4 bg-blue-50 rounded-xl shadow-inner",
        lunch: "p-4 bg-green-50 rounded-xl shadow-inner",
        dinner: "p-4 bg-purple-50 rounded-xl shadow-inner",
    };
    
    const titleClasses: Record<MealType, string> = {
        breakfast: "text-lg font-bold text-blue-800 mb-3",
        lunch: "text-lg font-bold text-green-800 mb-3",
        dinner: "text-lg font-bold text-purple-800 mb-3",
    };

    return (
        <div className={containerClasses[mealType]}>
            <h3 className={titleClasses[mealType]}>{title}</h3>
            <div 
                className={`drop-zone flex flex-wrap p-2 rounded-lg transition-all ${isDragOver ? 'drag-over' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                {items.length === 0 ? (
                    <p className="text-gray-500 text-sm p-2">여기에 {mealTypeToKorean[mealType]} 식단을 추가하세요.</p>
                ) : (
                    items.map((item, index) => (
                        <div key={`${item.id}-${index}`} className="food-item bg-white p-2 rounded-lg text-center shadow-md border border-gray-200 cursor-pointer relative group">
                            <span className="text-2xl block">{item.emoji}</span>
                            <span className="text-xs font-medium text-gray-700">{item.name}</span>
                            <button 
                                onClick={() => onRemoveItem(mealType, item.id)}
                                className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white w-5 h-5 rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
                            >
                                X
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default MealDropZone;
