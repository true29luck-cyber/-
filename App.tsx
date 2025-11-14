
import React, { useState, useCallback, useEffect } from 'react';
import { FoodItemData, MealItems, MealType, EvaluationResult, FoodGroup } from './types';
import { FOOD_ITEMS, IDEAL_RATIOS } from './constants';
import FoodPool from './components/FoodPool';
import MealDropZone from './components/MealDropZone';
import ResultsSection from './components/ResultsSection';
import EvaluationModal from './components/EvaluationModal';

const App: React.FC = () => {
    const [mealItems, setMealItems] = useState<MealItems>({ breakfast: [], lunch: [], dinner: [] });
    const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState<string | null>(null);

    useEffect(() => {
        if (alertMessage) {
            const timer = setTimeout(() => setAlertMessage(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [alertMessage]);

    const handleDrop = useCallback((mealType: MealType, foodId: string) => {
        const foodData = FOOD_ITEMS.find(f => f.id === parseInt(foodId));
        if (foodData) {
            setMealItems(prev => ({
                ...prev,
                [mealType]: [...prev[mealType], foodData]
            }));
        }
    }, []);

    const handleRemoveItem = useCallback((mealType: MealType, foodId: number) => {
        setMealItems(prev => ({
            ...prev,
            [mealType]: prev[mealType].filter(item => item.id !== foodId)
        }));
    }, []);

    const calculateBalance = (): EvaluationResult | { error: string } => {
        const totalIntake: Record<FoodGroup, number> = { '곡류': 0, '고기류': 0, '채소류': 0, '과일류': 0, '우유류': 0, '유지당류': 0 };
        let totalFoodCount = 0;
        const ALL_GROUPS = Object.keys(IDEAL_RATIOS) as FoodGroup[];

        // FIX: Add explicit type for 'meal' to resolve type inference issue.
        Object.values(mealItems).forEach((meal: FoodItemData[]) => {
            meal.forEach(food => {
                totalIntake[food.group] += 1;
                totalFoodCount += 1;
            });
        });

        if (totalFoodCount < 6) {
            return { error: "🍽️ 최소 6개 이상의 음식을 드래그하여 하루 식단을 구성해야 정확한 평가를 받을 수 있어요." };
        }

        let score = 0;
        const BASE_POINTS_PER_GROUP = 10;
        const BALANCE_POINTS = 40;
        const MAX_ALLOWED_DEVIATION_PCT = 30;

        let missingGroups: FoodGroup[] = [];
        ALL_GROUPS.forEach(group => {
            if (totalIntake[group] > 0) {
                score += BASE_POINTS_PER_GROUP;
            } else {
                missingGroups.push(group);
            }
        });
        
        let balancePenalty = 0;
        let feedbackDetail: string[] = [];
        const results = {} as EvaluationResult['results'];

        ALL_GROUPS.forEach(group => {
            const ideal = IDEAL_RATIOS[group];
            const actualCount = totalIntake[group];
            const idealCount = Math.round(totalFoodCount * (ideal / 100));
            const deviation = actualCount - idealCount;
            results[group] = { actualCount, idealCount, deviation };

            if (actualCount > 0 && idealCount > 0) {
                const deviationRatio = Math.abs(deviation / idealCount) * 100;
                if (deviationRatio > MAX_ALLOWED_DEVIATION_PCT) {
                    const excessDeviation = deviationRatio - MAX_ALLOWED_DEVIATION_PCT;
                    const penalty = Math.min(20, Math.round(excessDeviation * 0.5)); 
                    balancePenalty += penalty;
                    if (deviation > 0) {
                        feedbackDetail.push(`⬆️ **${group}**: 권장량보다 너무 많아요! (${Math.round(deviationRatio)}% 초과) 균형 점수 -${penalty}점`);
                    } else {
                        feedbackDetail.push(`⬇️ **${group}**: 권장량보다 너무 적어요. (${Math.round(deviationRatio)}% 초과) 균형 점수 -${penalty}점`);
                    }
                }
            }
        });
        
        let finalBalanceScore = Math.max(0, BALANCE_POINTS - balancePenalty);
        score += finalBalanceScore;
        score = Math.round(Math.min(100, score));

        let overallFeedback = "";
        if (score === 100) overallFeedback = "🥇 100점 만점! 완벽한 황금 비율의 식단입니다! 영양 지식이 정말 훌륭해요.";
        else if (score >= 90) overallFeedback = "🎉 대단해요! 완벽하게 균형 잡힌 A+ 식단입니다! 영양 만점 하루 식단 완성!";
        else if (score >= 70) overallFeedback = "👍 훌륭해요! 기본 점수는 잘 받았지만, 몇몇 식품군의 비율을 조금 더 조절해 보세요. (균형 점수 보완 필요)";
        else if (score > 0) {
            if (missingGroups.length > 0) {
                overallFeedback = `⚠️ **기본 점수 부족!** 아쉽게도 ${missingGroups.join(', ')} 식품군이 식단에서 빠져 기본 점수 ${missingGroups.length * 10}점을 놓쳤어요. 이 식품군을 꼭 채워주세요!`;
            } else {
                overallFeedback = "🤔 모든 식품군을 포함했지만, 비율이 크게 맞지 않아요. 영양 만점 팁을 다시 확인하고 곡류는 늘리고 유지당류는 줄여보세요.";
            }
        } else {
             overallFeedback = "🍽️ 최소 6개 이상의 음식을 골고루 드래그하여 하루 식단을 구성해야 평가할 수 있어요.";
        }

        return { totalIntake, totalFoodCount, score, feedback: overallFeedback, results, feedbackDetail };
    };

    const handleEvaluate = () => {
        const result = calculateBalance();
        if ('error' in result) {
            setAlertMessage(result.error);
        } else {
            setEvaluationResult(result);
            setIsModalOpen(true);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        if (evaluationResult) {
            const resultsSectionEl = document.getElementById('results-section');
            resultsSectionEl?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const handleReset = () => {
        setMealItems({ breakfast: [], lunch: [], dinner: [] });
        setEvaluationResult(null);
        setIsModalOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <>
             {alertMessage && (
                <div className="fixed top-4 right-4 bg-yellow-500 text-white p-4 rounded-lg shadow-xl z-50 transition-all duration-300 transform animate-in fade-in">
                    {alertMessage}
                </div>
            )}
            <div className="p-4 sm:p-8">
                <header className="mb-6 p-4 bg-white rounded-xl shadow-lg border-b-4 border-teal-500 text-center">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-teal-700">🍚 영양 균형 식단 게임</h1>
                </header>

                <main className="max-w-6xl mx-auto">
                    <section className="mb-8 p-5 bg-yellow-50 rounded-lg border border-yellow-300 shadow-md">
                        <h2 className="text-xl font-bold text-yellow-800 mb-2">📢 게임 규칙 및 식단 가이드</h2>
                        <p className="text-yellow-700 text-sm sm:text-base mb-3">
                            제공된 음식 아이콘을 <strong>드래그</strong>하여 아침, 점심, 저녁 식단에 배치해 보세요. 식단 구성 후 <strong>[식단 평가하기]</strong> 버튼을 눌러 영양소 균형을 확인하고 점수를 얻을 수 있어요!
                        </p>
                        <h3 className="text-base font-bold text-yellow-900 mt-3 border-t pt-2">⭐ 영양 만점 식단 팁 (고득점 비법)</h3>
                        <ul className="list-disc list-inside text-sm text-yellow-700">
                            <li><strong>1단계: 기본 점수 60점 확보!</strong> 6가지 식품군(<strong>곡류, 고기류, 채소류, 과일류, 우유류, 유지당류</strong>)을 하루 식단에 <strong>모두</strong> 포함하면 기본 점수 60점을 얻을 수 있어요.</li>
                            <li><strong>2단계: 균형 점수 40점 확보!</strong> 식품 구성 자전거의 크기에 맞춰 비율을 조절해야 합니다.
                                <ul className="list-circle list-inside ml-4 mt-1">
                                    <li><strong>곡류</strong>는 활동 에너지원이므로 <strong>가장 많이</strong> 넣어주세요. (밥, 빵, 면 등)</li>
                                    <li><strong>채소류</strong>는 비타민/무기질을 위해 <strong>충분히</strong> 포함해야 합니다. (김치, 나물, 샐러드 등)</li>
                                    <li><strong>유지당류</strong>는 <strong>가장 적게</strong> 넣어야 비율을 맞추기 쉬워요! (튀김, 탄산음료, 초콜릿 등)</li>
                                </ul>
                            </li>
                            <li>식단의 총 음식 개수는 6개 이상이 되어야 정확한 평가를 받을 수 있습니다.</li>
                        </ul>
                    </section>

                    <FoodPool />

                    <section className="mb-10 p-6 bg-white rounded-xl shadow-lg">
                        <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">🍽️ 2. 나의 하루 식단 구성 (Drag & Drop)</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <MealDropZone title="☀️ 아침 식단" mealType="breakfast" items={mealItems.breakfast} onDrop={handleDrop} onRemoveItem={handleRemoveItem} />
                            <MealDropZone title="🕛 점심 식단" mealType="lunch" items={mealItems.lunch} onDrop={handleDrop} onRemoveItem={handleRemoveItem} />
                            <MealDropZone title="🌙 저녁 식단" mealType="dinner" items={mealItems.dinner} onDrop={handleDrop} onRemoveItem={handleRemoveItem} />
                        </div>
                    </section>
                    
                    <section className="flex justify-center mb-10">
                        <button onClick={handleEvaluate} className="game-button bg-red-500 text-white shadow-xl hover:bg-red-600 transition-all">
                            ✨ 식단 평가하기 ✨
                        </button>
                    </section>

                    {evaluationResult && (
                        <ResultsSection result={evaluationResult} onReset={handleReset} />
                    )}
                </main>
                
                {evaluationResult && (
                    <EvaluationModal isOpen={isModalOpen} onClose={handleCloseModal} result={evaluationResult} />
                )}
            </div>
        </>
    );
};

export default App;
