
import React, { useRef, useEffect } from 'react';
import { FoodGroup } from '../types';

interface BalanceChartProps {
    intakeData: Record<FoodGroup, number>;
}

const BalanceChart: React.FC<BalanceChartProps> = ({ intakeData }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const labels = Object.keys(intakeData) as FoodGroup[];
        // FIX: Add explicit 'number[]' type to 'data' to resolve arithmetic operation errors.
        const data: number[] = Object.values(intakeData);

        const backgroundColors = labels.map(label => {
            switch(label) {
                case '곡류': return '#fde047';
                case '고기류': return '#fca5a5';
                case '채소류': return '#6ee7b7';
                case '과일류': return '#fcd34d';
                case '우유류': return '#93c5fd';
                case '유지당류': return '#fbcfe8';
                default: return '#cccccc';
            }
        });

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let total = data.reduce((sum, val) => sum + val, 0);
        if (total === 0) {
            ctx.fillStyle = '#f3f4f6';
            ctx.beginPath();
            ctx.arc(150, 150, 100, 0, 2 * Math.PI);
            ctx.fill();
            ctx.fillStyle = '#374151';
            ctx.font = '16px Inter';
            ctx.textAlign = 'center';
            ctx.fillText('식단을 구성해주세요', 150, 150);
            return;
        }

        let startAngle = -0.5 * Math.PI; // Start at the top
        const centerX = 150;
        const centerY = 150;
        const radius = 120;

        data.forEach((value, index) => {
            if (value === 0) return;
            const sliceAngle = (value / total) * 2 * Math.PI;
            
            ctx.fillStyle = backgroundColors[index];
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.closePath();
            ctx.fill();
            
            if (value / total > 0.05) { 
                const midAngle = startAngle + sliceAngle / 2;
                const textX = centerX + Math.cos(midAngle) * (radius / 1.5);
                const textY = centerY + Math.sin(midAngle) * (radius / 1.5);
                
                ctx.fillStyle = '#1f2937'; // Darker text for better contrast
                ctx.font = 'bold 12px Inter';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(labels[index], textX, textY);
            }

            startAngle += sliceAngle;
        });
        
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 50, 0, 2 * Math.PI);
        ctx.closePath();
        ctx.fill();
        
        ctx.font = '30px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🚴', centerX, centerY);

    }, [intakeData]);

    return <canvas ref={canvasRef} width="300" height="300" className="shadow-lg rounded-full border border-gray-200"></canvas>;
};

export default BalanceChart;
