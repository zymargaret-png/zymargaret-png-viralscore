import React from 'react';
import { CompetitorContent } from '../types';

interface Props {
  item: CompetitorContent;
}

const CompetitorCard: React.FC<Props> = ({ item }) => {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 hover:bg-slate-800 transition-colors">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-semibold px-2 py-1 bg-blue-900/50 text-blue-300 rounded uppercase tracking-wider">
          {item.platformSource}
        </span>
        <span className="text-xs text-slate-400">{item.estimatedPerformance}</span>
      </div>
      <a href={item.url} target="_blank" rel="noopener noreferrer" className="block group">
        <h4 className="text-md font-medium text-white group-hover:text-blue-400 transition-colors mb-2 line-clamp-2">
          {item.title}
        </h4>
      </a>
      <p className="text-sm text-slate-400 italic border-l-2 border-slate-600 pl-3">
        "{item.whyItWorked}"
      </p>
    </div>
  );
};

export default CompetitorCard;