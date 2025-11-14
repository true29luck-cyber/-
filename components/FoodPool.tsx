
import React, { useState } from 'react';
import { FOOD_ITEMS } from '../constants';
import FoodItem from './FoodItem';

const FOODS_PER_PAGE = 24;

const FoodPool: React.FC = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const displayedFoods = FOOD_ITEMS.slice(0, currentPage * FOODS_PER_PAGE);
    const hasMore = displayedFoods.length < FOOD_ITEMS.length;

    const loadMore = () => {
        setCurrentPage(prev => prev + 1);
    };

    return (
        <section className="mb-8 p-6 bg-white rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">🍱 1. 음식 선택 풀 (Food Items)</h2>
            <div className="flex flex-wrap gap-4 justify-center">
                {displayedFoods.map(food => (
                    <FoodItem key={food.id} food={food} />
                ))}
            </div>
            {hasMore && (
                 <div className="mt-4 text-center">
                    <button 
                        onClick={loadMore}
                        className="bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-600 transition-colors"
                    >
                        더 많은 음식 보기 ({FOOD_ITEMS.length - displayedFoods.length}개 남음)
                    </button>
                </div>
            )}
        </section>
    );
};

export default FoodPool;
