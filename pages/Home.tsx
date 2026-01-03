import React from 'react';
import { PageView } from '../types';
import { Shield, Cpu, Zap, Database, ArrowRight } from 'lucide-react';

const Home: React.FC<{ setPage: (page: PageView) => void }> = ({ setPage }) => {
  return (
    <div className="bg-white">
      {/* Hero */}
      <div className="relative overflow-hidden pt-16 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-6">
            Intelligent <span className="text-primary">Spam Detection</span>
          </h1>
          <p className="max-w-2xl mx-auto text-xl text-slate-500 mb-10">
            A resume-ready end-to-end Machine Learning project demonstrating Natural Language Processing (NLP), Python API development, and modern React UI.
          </p>
          <div className="flex justify-center space-x-4">
            <button 
              onClick={() => setPage(PageView.DETECTOR)}
              className="px-8 py-3 bg-primary text-white rounded-lg font-semibold shadow-lg hover:bg-blue-700 transition-transform active:scale-95 flex items-center"
            >
              Try Live Demo
              <ArrowRight className="ml-2 w-5 h-5" />
            </button>
            <button 
               onClick={() => setPage(PageView.DOCS)}
               className="px-8 py-3 bg-white text-slate-700 border border-slate-300 rounded-lg font-semibold hover:bg-slate-50 transition-colors"
            >
              View Python Code
            </button>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 bg-slate-50 rounded-3xl mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard 
            icon={Cpu} 
            title="Machine Learning" 
            desc="Trained on standard Spam/Ham datasets using TF-IDF vectorization and Naive Bayes algorithms." 
          />
          <FeatureCard 
            icon={Zap} 
            title="FastAPI Backend" 
            desc="High-performance Python backend serving the serialized model via RESTful endpoints." 
          />
          <FeatureCard 
            icon={Shield} 
            title="React Frontend" 
            desc="Modern, responsive UI built with React 18, TypeScript, and Tailwind CSS." 
          />
          <FeatureCard 
            icon={Database} 
            title="Model Persistence" 
            desc="Models are serialized using Pickle/Joblib for efficient loading and inference." 
          />
        </div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) => (
  <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
    <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
      <Icon className="w-6 h-6 text-primary" />
    </div>
    <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
    <p className="text-slate-500 leading-relaxed text-sm">{desc}</p>
  </div>
);

export default Home;