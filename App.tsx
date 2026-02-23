
import React, { useState, useEffect } from 'react';
import { Platform, FullAnalysisResult } from './types';
import { analyzeTopic } from './services/geminiService';
import RadialChart from './components/RadialChart';
import CompetitorCard from './components/CompetitorCard';

const App: React.FC = () => {
  // Config State
  const [apiKey, setApiKey] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempKey, setTempKey] = useState('');

  // App State
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('');
  const [platform, setPlatform] = useState<Platform>(Platform.WECHAT);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FullAnalysisResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const storedKey = localStorage.getItem('gemini_api_key');
    if (storedKey) {
      setApiKey(storedKey);
    } else {
      setShowKeyModal(true);
    }
  }, []);

  const handleSaveKey = () => {
    if (!tempKey.trim()) return;
    if (!tempKey.startsWith('AIza')) {
      setError('Key 格式似乎不正确 (通常以 AIza 开头)');
      return;
    }
    setApiKey(tempKey);
    localStorage.setItem('gemini_api_key', tempKey);
    setShowKeyModal(false);
    setError('');
  };

  const handleClearKey = () => {
    localStorage.removeItem('gemini_api_key');
    setApiKey('');
    setTempKey('');
    setResult(null);
    setShowKeyModal(true);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey) {
      setShowKeyModal(true);
      return;
    }
    if (!topic || !audience) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await analyzeTopic(apiKey, topic, audience, platform);
      setResult(data);
    } catch (err: any) {
      console.error(err);
      let msg = '分析失败，请稍后重试。';
      if (err.message) {
        if (err.message.includes('403') || err.message.includes('API Key')) {
           msg = 'API Key 无效或无权访问 (403)。请检查 Key 是否正确，或是否开通了相关服务。';
           setShowKeyModal(true);
        } else if (err.message.includes('429')) {
           msg = '请求过于频繁 (429)，请稍作休息后再试。';
        } else {
           msg += ` (${err.message})`;
        }
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 relative">
      
      {/* API KEY MODAL */}
      {showKeyModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-2">配置 Gemini API</h3>
            <p className="text-slate-400 text-sm mb-4">
              本项目为静态应用，直接在您的浏览器中运行。API Key 仅存储在本地 (LocalStorage)，用于访问 Google Gemini 服务。
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">API Key</label>
                <input 
                  type="password"
                  value={tempKey}
                  onChange={(e) => setTempKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              
              {error && error.includes('Key') && (
                <p className="text-red-400 text-xs">{error}</p>
              )}

              <button 
                onClick={handleSaveKey}
                disabled={!tempKey}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                保存并开始使用
              </button>
              <div className="text-center text-xs text-slate-500 mt-2">
                还没有 Key? <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">去 Google AI Studio 免费获取</a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header className="max-w-6xl mx-auto mb-12 flex flex-col md:flex-row items-center justify-between">
        <div className="text-center md:text-left mb-4 md:mb-0">
          <h1 className="text-4xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500 mb-2">
            爆款选题评分器
          </h1>
          <p className="text-slate-400 text-lg">
            AI 驱动的社交媒体爆款预测与对标工具 (Client-Side)
          </p>
        </div>
        <button 
          onClick={() => { setTempKey(apiKey); setShowKeyModal(true); setError(''); }}
          className="text-xs text-slate-400 hover:text-white border border-slate-700 hover:border-slate-500 px-3 py-1.5 rounded-full transition-all flex items-center gap-2"
        >
          <span className={`w-2 h-2 rounded-full ${apiKey ? 'bg-green-500' : 'bg-red-500'}`}></span>
          {apiKey ? 'API Key 已配置' : '未配置 API Key'}
        </button>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* INPUT SECTION */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-700">
            <h2 className="text-xl font-semibold mb-6 flex items-center">
              <span className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center mr-3 text-sm">1</span>
              输入选题信息
            </h2>
            <form onSubmit={handleAnalyze} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">选题 / 标题构思</label>
                <textarea
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none"
                  placeholder="例如：为什么90%的创业公司都在第一年倒闭？"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">目标受众</label>
                <input
                  type="text"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="例如：00后职场人、宝妈、科技发烧友"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">发布平台</label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as Platform)}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {Object.values(Platform).map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 px-4 rounded-lg font-bold text-lg transition-all transform hover:scale-[1.02] shadow-lg ${
                  loading 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    正在分析市场数据...
                  </span>
                ) : '一键评估爆款指数'}
              </button>
            </form>
            
            <div className="mt-6 p-4 bg-slate-900/50 rounded-lg text-xs text-slate-500">
               <h4 className="font-bold text-slate-400 mb-2">评分模型说明:</h4>
               <ul className="list-disc pl-4 space-y-1">
                 <li><span className="text-blue-400">吸引力 (Visceral):</span> 能否瞬间抓住眼球？</li>
                 <li><span className="text-blue-400">社交货币 (Identity):</span> 转发能否提升用户形象？</li>
                 <li><span className="text-blue-400">实用价值 (Utility):</span> 是否有用？</li>
                 <li><span className="text-blue-400">阅读门槛 (Legibility):</span> 是否通俗易懂？</li>
               </ul>
            </div>
          </div>
        </div>

        {/* RESULTS SECTION */}
        <div className="lg:col-span-8 space-y-6">
          {!result && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 min-h-[400px] border-2 border-dashed border-slate-800 rounded-xl">
              <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
              <p>输入选题，查看爆款预测。</p>
            </div>
          )}

          {error && !showKeyModal && (
            <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-4 rounded-lg flex items-start gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <p className="font-bold">分析中断</p>
                <p className="text-sm opacity-90">{error}</p>
              </div>
            </div>
          )}

          {result && (
            <>
              {/* TOP CARDS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Score Card */}
                <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 relative overflow-hidden">
                  <h3 className="text-lg font-bold text-slate-300 mb-4">爆款潜力指数</h3>
                  <div className="flex items-center">
                    <div className="w-1/2">
                      <RadialChart data={result.analysis.breakdown} totalScore={result.analysis.totalScore} />
                    </div>
                    <div className="w-1/2 pl-4">
                      <div className="text-2xl font-bold text-white mb-1">{result.analysis.verdict}</div>
                      <p className="text-sm text-slate-400">
                        {result.analysis.totalScore > 80 ? "这个选题击中了关键的心理触发点，极具爆款潜力。" : "该选题仍有优化空间，建议参考下方建议修改。"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Actions Card */}
                <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                   <h3 className="text-lg font-bold text-slate-300 mb-4">优化标题建议</h3>
                   <ul className="space-y-3">
                     {result.analysis.optimizedTitles.map((title, i) => (
                       <li key={i} className="flex items-start">
                         <span className="text-green-400 mr-2">✓</span>
                         <span className="text-slate-200 text-sm font-medium">{title}</span>
                       </li>
                     ))}
                   </ul>
                </div>
              </div>

              {/* DETAILED BREAKDOWN */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                  <h3 className="text-lg font-bold text-green-400 mb-3">核心优势</h3>
                  <ul className="list-disc pl-5 space-y-2 text-slate-300 text-sm">
                    {result.analysis.strengths.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                  <h3 className="text-lg font-bold text-red-400 mb-3">劣势/风险</h3>
                  <ul className="list-disc pl-5 space-y-2 text-slate-300 text-sm">
                    {result.analysis.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              </div>

              {/* MARKET BENCHMARKING */}
              <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                <div className="flex items-center justify-between mb-6">
                   <h3 className="text-xl font-bold text-white flex items-center">
                    <svg className="w-5 h-5 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    全网对标 (基于搜索)
                   </h3>
                   <span className="text-xs text-slate-400 bg-slate-900 px-2 py-1 rounded">Google Search 驱动</span>
                </div>
                
                {result.benchmark ? (
                  <>
                    <div className="mb-6 bg-blue-900/20 border-l-4 border-blue-500 p-4 rounded-r-lg">
                      <h4 className="text-blue-300 font-bold text-sm mb-1 uppercase tracking-wide">市场缺口机会</h4>
                      <p className="text-slate-300 text-sm">{result.benchmark.marketGap}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {result.benchmark.competitors && result.benchmark.competitors.length > 0 ? (
                        result.benchmark.competitors.map((comp, idx) => (
                          <CompetitorCard key={idx} item={comp} />
                        ))
                      ) : (
                        <div className="col-span-full text-center text-slate-500 py-4">
                           暂时未检索到强相关的竞品数据，请尝试更通用的关键词。
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-slate-400 text-sm italic">未找到相似的竞品内容，这可能是一片蓝海，也可能是选题过于冷门。</div>
                )}
              </div>

              {/* Detailed Scoring Table */}
              <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900/50 border-b border-slate-700">
                      <th className="p-4 text-sm font-semibold text-slate-400 w-1/4">维度</th>
                      <th className="p-4 text-sm font-semibold text-slate-400 w-24">得分</th>
                      <th className="p-4 text-sm font-semibold text-slate-400">分析</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.analysis.breakdown.map((item, index) => (
                      <tr key={index} className="border-b border-slate-700/50 last:border-0 hover:bg-slate-700/30">
                        <td className="p-4 font-medium text-slate-200">{item.category}</td>
                        <td className="p-4">
                          <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                            item.score >= 80 ? 'bg-green-900 text-green-300' :
                            item.score >= 60 ? 'bg-yellow-900 text-yellow-300' :
                            'bg-red-900 text-red-300'
                          }`}>
                            {item.score}/100
                          </span>
                        </td>
                        <td className="p-4 text-sm text-slate-400">{item.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
