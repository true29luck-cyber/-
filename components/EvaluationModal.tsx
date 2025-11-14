
import React from 'react';
import { EvaluationResult } from '../types';

interface EvaluationModalProps {
    isOpen: boolean;
    onClose: () => void;
    result: EvaluationResult;
}

const EvaluationModal: React.FC<EvaluationModalProps> = ({ isOpen, onClose, result }) => {
    if (!isOpen) return null;

    const { score, feedback } = result;

    const getModalTitle = (score: number) => {
        if (score === 100) return "🥇 100점 만점!";
        if (score >= 90) return "🎉 대단해요! A+ 식단!";
        if (score >= 70) return "👍 훌륭해요! B+ 식단!";
        return "🤔 다시 도전해 보세요!";
    }

    return (
        <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center animate-in fade-in">
            <div className="bg-white p-8 rounded-xl shadow-2xl max-w-lg w-11/12 border-t-8 border-teal-500 animate-in zoom-in-50">
                <h3 className="text-3xl font-extrabold text-teal-600 mb-4">{getModalTitle(score)}</h3>
                <p className="text-lg text-gray-700 mb-6">{feedback}</p>
                <p className="text-4xl font-black text-red-500 mb-6 text-center">최종 점수: {score}점</p>
                <button 
                    onClick={onClose}
                    className="w-full py-3 bg-teal-500 text-white font-bold rounded-lg hover:bg-teal-600 transition-colors"
                >
                    확인하고 결과 보기
                </button>
            </div>
        </div>
    );
};

export default EvaluationModal;
