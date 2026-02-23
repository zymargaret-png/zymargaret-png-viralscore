
export enum Platform {
  WECHAT = '微信公众号',
  TIKTOK = '抖音/TikTok',
  RED = '小红书',
  YOUTUBE = 'B站/YouTube',
  LINKEDIN = '知乎/领英'
}

export interface ScoreBreakdown {
  category: string;
  score: number; // 0-100
  reason: string;
}

export interface CompetitorContent {
  title: string;
  url: string;
  platformSource: string; // e.g., "Web", "YouTube"
  estimatedPerformance: string; // e.g., "High Engagement", "Viral"
  whyItWorked: string;
}

export interface TopicAnalysis {
  totalScore: number;
  verdict: '爆款潜力' | '表现稳健' | '小众垂直' | '需要优化';
  breakdown: ScoreBreakdown[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  optimizedTitles: string[];
}

export interface BenchmarkResult {
  competitors: CompetitorContent[];
  marketGap: string; // Analysis of what is missing in current market
}

export interface FullAnalysisResult {
  analysis: TopicAnalysis;
  benchmark?: BenchmarkResult;
}
