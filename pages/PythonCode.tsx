import React from 'react';
import { Copy, Terminal, Server, Database } from 'lucide-react';

const PythonCode: React.FC = () => {

  const mlCode = `
import pandas as pd
import re
import pickle
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, accuracy_score

# 1. Load Dataset
# Assuming a CSV with 'text' and 'label' (spam/ham) columns
df = pd.read_csv('spam_dataset.csv')

# 2. Data Cleaning
def clean_text(text):
    text = text.lower()
    text = re.sub(r'[^a-zA-Z\s]', '', text)  # Remove punctuation/numbers
    return text

df['clean_text'] = df['text'].apply(clean_text)

# 3. Split Data
X_train, X_test, y_train, y_test = train_test_split(
    df['clean_text'], 
    df['label'], 
    test_size=0.2, 
    random_state=42
)

# 4. Build Pipeline (TF-IDF + Naive Bayes)
pipeline = Pipeline([
    ('tfidf', TfidfVectorizer(stop_words='english')),
    ('clf', MultinomialNB())
])

# 5. Train Model
print("Training model...")
pipeline.fit(X_train, y_train)

# 6. Evaluate
predictions = pipeline.predict(X_test)
print(f"Accuracy: {accuracy_score(y_test, predictions)}")
print(classification_report(y_test, predictions))

# 7. Save Model
with open('spam_model.pkl', 'wb') as f:
    pickle.dump(pipeline, f)
print("Model saved as spam_model.pkl")
`;

  const backendCode = `
from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
import pickle
import uvicorn
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
import datetime

# 1. Database Setup (SQLite)
SQLALCHEMY_DATABASE_URL = "sqlite:///./spam_history.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class PredictionHistory(Base):
    __tablename__ = "history"
    id = Column(Integer, primary_key=True, index=True)
    text_snippet = Column(String)
    label = Column(String)
    confidence = Column(Float)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# 2. Initialize App
app = FastAPI(title="Spam Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Request Models
class EmailRequest(BaseModel):
    text: str

class HistoryResponse(BaseModel):
    id: int
    text_snippet: str
    label: str
    confidence: float
    timestamp: datetime.datetime

    class Config:
        orm_mode = True

# 4. Load ML Model
model = None

@app.on_event("startup")
def load_model():
    global model
    try:
        with open('spam_model.pkl', 'rb') as f:
            model = pickle.load(f)
    except FileNotFoundError:
        print("Model file not found!")

# 5. Endpoints
@app.get("/health")
def health_check():
    return {"status": "running", "model_loaded": model is not None}

@app.post("/predict")
def predict_spam(request: EmailRequest, db: Session = Depends(get_db)):
    if not model:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    # Predict
    prediction = model.predict([request.text])[0]
    
    # Get Probability (Confidence)
    probs = model.predict_proba([request.text])[0]
    confidence = max(probs)
    
    # Save to DB
    db_item = PredictionHistory(
        text_snippet=request.text[:100],
        label=prediction,
        confidence=float(confidence)
    )
    db.add(db_item)
    db.commit()
    
    return {
        "label": prediction,
        "confidence": float(confidence),
        "explanation": "Detected keyword patterns consistent with " + prediction
    }

@app.get("/history", response_model=list[HistoryResponse])
def get_history(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(PredictionHistory).order_by(PredictionHistory.timestamp.desc()).offset(skip).limit(limit).all()

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
`;

  const CopyBlock = ({ code, title, icon: Icon }: { code: string; title: string; icon: any }) => {
     const handleCopy = () => {
        navigator.clipboard.writeText(code);
        alert('Code copied to clipboard!');
     };

     return (
       <div className="bg-slate-900 rounded-xl overflow-hidden shadow-lg border border-slate-700 mb-8">
         <div className="bg-slate-800 px-4 py-3 flex justify-between items-center border-b border-slate-700">
           <div className="flex items-center text-slate-200">
             <Icon className="w-5 h-5 mr-2 text-blue-400" />
             <span className="font-mono text-sm font-semibold">{title}</span>
           </div>
           <button onClick={handleCopy} className="text-slate-400 hover:text-white transition-colors">
             <Copy className="w-5 h-5" />
           </button>
         </div>
         <div className="p-4 overflow-x-auto">
           <pre className="font-mono text-sm text-blue-100 leading-relaxed">
             {code}
           </pre>
         </div>
       </div>
     );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10 text-center">
         <h2 className="text-3xl font-bold text-slate-900">Project Source Code</h2>
         <p className="mt-2 text-lg text-slate-600">
           Implementation details including the SQLite database integration for history persistence.
         </p>
      </div>

      <CopyBlock 
        title="train_model.py (Machine Learning Pipeline)" 
        code={mlCode} 
        icon={Terminal}
      />

      <CopyBlock 
        title="main.py (FastAPI Backend + SQLite)" 
        code={backendCode} 
        icon={Server} 
      />
      
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
         <h4 className="font-semibold text-blue-800 mb-2">How to Run Locally</h4>
         <ol className="list-decimal list-inside text-sm text-blue-700 space-y-2">
           <li>Install dependencies: <code className="bg-blue-100 px-1 rounded">pip install fastapi uvicorn scikit-learn pandas sqlalchemy</code></li>
           <li>Run the training script first to generate <code className="bg-blue-100 px-1 rounded">spam_model.pkl</code>.</li>
           <li>Start the server: <code className="bg-blue-100 px-1 rounded">uvicorn main:app --reload</code>.</li>
           <li>The API will run at <code className="bg-blue-100 px-1 rounded">http://localhost:8000</code>.</li>
           <li>Swagger documentation available at <code className="bg-blue-100 px-1 rounded">/docs</code>.</li>
         </ol>
      </div>
    </div>
  );
};

export default PythonCode;