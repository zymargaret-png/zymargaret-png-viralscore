
import React from 'react';
import { RadialBarChart, RadialBar, Legend, ResponsiveContainer, Tooltip } from 'recharts';
import { ScoreBreakdown } from '../types';

interface Props {
  data: ScoreBreakdown[];
  totalScore: number;
}

const RadialChart: React.FC<Props> = ({ data, totalScore }) => {
  // Transform data for Recharts and add colors
  const chartData = data.map((item, index) => ({
    name: item.category,
    score: item.score,
    fill: [
      '#8884d8', '#83a6ed', '#8dd1e1', '#82ca9d', '#a4de6c', '#d0ed57'
    ][index % 6]
  }));

  // Sort descending so the largest bar is on outside (optional preference)
  // chartData.sort((a, b) => b.score - a.score);

  return (
    <div className="relative h-64 w-full flex flex-col items-center justify-center">
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center z-0">
        <p className="text-sm text-slate-400 uppercase tracking-widest">总分</p>
        <p className={`text-5xl font-bold ${totalScore >= 80 ? 'text-green-400' : totalScore >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
          {totalScore}
        </p>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="100%" barSize={15} data={chartData} startAngle={180} endAngle={0}>
          <RadialBar
            label={{ position: 'insideStart', fill: '#fff' }}
            background
            dataKey="score"
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
            formatter={(value: number) => [`${value}/100`, '得分']}
          />
          <Legend iconSize={10} layout="vertical" verticalAlign="middle" wrapperStyle={{ right: 0, top: '20%', display: 'none' }} />
        </RadialBarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RadialChart;
