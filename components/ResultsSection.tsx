
import React from 'react';
// FIX: Import 'FoodGroup' for type casting to ensure type-safe iteration.
import { EvaluationResult, FoodGroup } from '../types';
import BalanceChart from './BalanceChart';

interface ResultsSectionProps {
    result: EvaluationResult;
    onReset: () => void;
}

const ResultsSection: React.FC<ResultsSectionProps> = ({ result, onReset }) => {
    const { score, feedback, totalIntake, results, feedbackDetail } = result;

    return (
        <section id="results-section" className="p-6 bg-white rounded-xl shadow-2xl border-t-4 border-teal-500">
            <h2 className="text-3xl font-extrabold text-teal-600 mb-4 text-center">🏆 영양 균형 식단 평가 결과 🏆</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div className="flex flex-col items-center">
                    <h3 className="text-xl font-bold mb-3 text-gray-700">식품 구성 자전거 (나의 식단)</h3>
                    <BalanceChart intakeData={totalIntake} />
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="text-xl font-bold mb-3 text-gray-700">📝 상세 피드백</h3>
                    <p className="text-3xl font-black text-red-500 mb-4">총점: {score}점</p>
                    <div className="text-base mb-4 p-3 bg-white rounded-lg border min-h-[100px]">
                         <p className="font-bold mb-2">{feedback}</p>
                        {feedbackDetail.length > 0 ? (
                            <>
                                <h4 className="text-sm font-semibold mt-4 mb-1 text-red-700">⚠️ 균형 점수 감점 이유:</h4>
                                <ul className="list-disc list-inside text-xs text-red-700 space-y-1">
                                    {feedbackDetail.map((detail, i) => <li key={i} dangerouslySetInnerHTML={{__html: detail.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}}></li>)}
                                </ul>
                            </>
                        ) : score >= 60 && (
                             <p className="text-sm text-green-700 font-semibold">✅ 균형 점수 40점 획득! 비율이 권장 오차 범위 내에 있어요.</p>
                        )}
                    </div>
                    <h4 className="text-md font-bold mt-4 mb-2 text-gray-600">식품군별 섭취 비율 (권장 목표 대비)</h4>
                    <ul className="space-y-1 text-sm">
                       {/* FIX: Replaced Object.entries with a type-safe Object.keys iteration to fix property access errors. */}
                       {(Object.keys(results) as FoodGroup[]).map((group) => {
                           const data = results[group];
                           const { actualCount, idealCount } = data;
                           let icon;
                           let colorClass;
                           if (actualCount === 0) {
                               icon = '❌'; colorClass = 'text-red-500 font-bold';
                           } else if (Math.abs(data.deviation) <= Math.round(idealCount * 0.3)) {
                               icon = '👍'; colorClass = 'text-green-600';
                           } else if (data.deviation > 0) {
                               icon = '⬆️'; colorClass = 'text-red-500';
                           } else {
                               icon = '⬇️'; colorClass = 'text-blue-500';
                           }

                           return (
                               <li key={group} className={`flex justify-between items-center ${colorClass}`}>
                                   <span className="font-medium">{icon} {group}</span>
                                   <span className="text-xs text-gray-500">
                                       {actualCount > 0 ? `(권장: ${idealCount}개 | 실제: ${actualCount}개)` : ' (포함되지 않음)'}
                                   </span>
                               </li>
                           )
                       })}
                    </ul>
                    <button onClick={onReset} className="game-button bg-teal-500 text-white mt-6 w-full hover:bg-teal-600">
                        다시 도전하기
                    </button>
                </div>
            </div>
        </section>
    );
};

export default ResultsSection;
