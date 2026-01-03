import React, { useState, useEffect } from 'react';
import { PredictionResult, HistoryItem } from '../types';
import { classifyMessage } from '../services/classifier';
import { AlertCircle, CheckCircle, RefreshCcw, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const Dashboard: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('spam_history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  const saveToHistory = (res: PredictionResult, text: string) => {
    const newItem: HistoryItem = {
      ...res,
      id: Date.now().toString(),
      textSnippet: text.substring(0, 50) + (text.length > 50 ? '...' : '')
    };
    // Get existing full history
    const existingHistory = JSON.parse(localStorage.getItem('spam_history') || '[]');
    const updated = [newItem, ...existingHistory];
    
    // Update local state (just the recent few for sidebar)
    setHistory(updated.slice(0, 5));
    // Persist full history
    localStorage.setItem('spam_history', JSON.stringify(updated));
  };

  const handlePredict = async () => {
    if (!inputText.trim()) return;
    
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await classifyMessage(inputText);
      setResult(data);
      saveToHistory(data, inputText);
    } catch (err) {
      setError("Failed to process request. Ensure API functionality.");
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceLevel = (score: number) => {
    if (score >= 0.9) return "Very High Confidence";
    if (score >= 0.75) return "High Confidence";
    if (score >= 0.6) return "Moderate Confidence";
    return "Low Confidence";
  };

  // Mock data for the chart to visualize "Model Performance" (Static for resume demo)
  const chartData = [
    { name: 'Naive Bayes', accuracy: 96 },
    { name: 'Logistic Reg', accuracy: 94 },
    { name: 'SVM', accuracy: 97 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Input Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center">
              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full mr-3">v1.1.0</span>
              Detector Input
            </h2>
            <textarea
              className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none transition-all outline-none font-mono text-sm"
              placeholder="Paste email content or message here to analyze..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            ></textarea>
            
            <div className="mt-4 flex justify-between items-center">
              <button
                onClick={() => setInputText("Congratulations! You've won a $1,000 Walmart gift card. Click here to claim your prize now! limited time offer.")}
                className="text-sm text-slate-500 hover:text-primary underline"
              >
                Try sample spam
              </button>
              
              <button
                onClick={handlePredict}
                disabled={loading || !inputText}
                className={`flex items-center px-6 py-2.5 rounded-lg font-medium text-white transition-all shadow-md
                  ${loading || !inputText 
                    ? 'bg-slate-300 cursor-not-allowed' 
                    : 'bg-primary hover:bg-blue-700 hover:shadow-lg active:transform active:scale-95'
                  }`}
              >
                {loading ? (
                  <>
                    <RefreshCcw className="animate-spin w-4 h-4 mr-2" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    Analyze Text
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </button>
            </div>
            {error && <p className="mt-3 text-red-500 text-sm">{error}</p>}
          </div>

          {/* Result Section */}
          {result && (
            <div className={`rounded-xl shadow-lg border-l-8 p-6 transition-all animate-fade-in ${result.label === 'Spam' ? 'bg-white border-red-500' : 'bg-white border-green-500'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    {result.label === 'Spam' ? (
                      <AlertCircle className="w-8 h-8 text-red-500" />
                    ) : (
                      <CheckCircle className="w-8 h-8 text-green-500" />
                    )}
                    <h3 className="text-2xl font-bold text-slate-800">
                      {result.label === 'Spam' ? 'Potential Spam' : 'Legitimate Message'}
                    </h3>
                  </div>
                  <p className="text-slate-600 mt-1 max-w-xl">{result.explanation}</p>
                </div>
                <div className="text-right">
                  <span className="block text-sm text-slate-500 uppercase tracking-wide font-semibold">Confidence</span>
                  <span className={`text-4xl font-bold ${result.label === 'Spam' ? 'text-red-600' : 'text-green-600'}`}>
                    {(result.confidence * 100).toFixed(1)}%
                  </span>
                  <span className="block text-xs font-medium text-slate-400 mt-1">
                    {getConfidenceLevel(result.confidence)}
                  </span>
                </div>
              </div>
              
              <div className="mt-6">
                 <div className="flex justify-between text-xs text-slate-400 mb-1">
                   <span>Uncertain</span>
                   <span>Certain</span>
                 </div>
                 <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div 
                      className={`h-2.5 rounded-full transition-all duration-1000 ease-out ${result.label === 'Spam' ? 'bg-red-500' : 'bg-green-500'}`} 
                      style={{ width: `${result.confidence * 100}%` }}
                    ></div>
                 </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          
          {/* Recent History */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-slate-800">Recent Predictions</h3>
            </div>
            
            <div className="space-y-3">
              {history.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-4">No history yet.</p>
              ) : (
                history.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 hover:border-slate-300 transition-colors">
                    <div className="overflow-hidden">
                      <div className="flex items-center space-x-2">
                        <span className={`w-2 h-2 rounded-full ${item.label === 'Spam' ? 'bg-red-500' : 'bg-green-500'}`}></span>
                        <span className={`text-sm font-semibold ${item.label === 'Spam' ? 'text-red-700' : 'text-green-700'}`}>{item.label}</span>
                      </div>
                      <p className="text-xs text-slate-500 truncate w-32 md:w-40 mt-1">{item.textSnippet}</p>
                    </div>
                    <span className="text-xs text-slate-400 bg-white px-2 py-1 rounded shadow-sm">
                      {(item.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Model Stats (Static for Demo) */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-semibold text-slate-800 mb-4">Model Comparison (Test Data)</h3>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 12}} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px' }} />
                  <Bar dataKey="accuracy" radius={[0, 4, 4, 0]} barSize={20}>
                    {chartData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={index === 2 ? '#2563eb' : '#cbd5e1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-slate-500 mt-2 text-center">Support Vector Machine (SVM) achieved highest accuracy.</p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;