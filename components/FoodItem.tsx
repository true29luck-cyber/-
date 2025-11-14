
import React from 'react';
import { FoodItemData } from '../types';

interface FoodItemProps {
    food: FoodItemData;
}

const FoodItem: React.FC<FoodItemProps> = ({ food }) => {
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
        e.dataTransfer.setData('text/plain', food.id.toString());
        e.dataTransfer.effectAllowed = 'copy';
    };

    return (
        <div 
            className="food-item bg-gray-100 p-2 rounded-lg text-center shadow-sm hover:shadow-md w-24"
            draggable="true"
            onDragStart={handleDragStart}
        >
            <span className="text-2xl block mb-1">{food.emoji}</span>
            <span className="text-xs font-medium">{food.name}</span>
        </div>
    );
};

export default FoodItem;
