export interface PredictionResult {
  label: 'Spam' | 'Ham';
  confidence: number;
  explanation: string;
  timestamp: string;
}

export interface HistoryItem extends PredictionResult {
  id: string;
  textSnippet: string;
}

export enum PageView {
  HOME = 'HOME',
  DETECTOR = 'DETECTOR',
  HISTORY = 'HISTORY',
  DOCS = 'DOCS'
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
}