import numpy as np
import pandas as pd
from datetime import datetime, timedelta
# Placeholder for model loading to avoid runtime errors if files don't exist yet
# import joblib
# import xgboost as xgb

class MLEngine:
    def __init__(self):
        self.model_productivity = None
        self.model_burnout = None
        self.load_models()

    def load_models(self):
        try:
            # self.model_productivity = joblib.load("ml_models/productivity_xgb.pkl")
            # self.model_burnout = joblib.load("ml_models/burnout_cat.pkl")
            pass
        except Exception as e:
            print(f"Models not found, using rule-based fallback: {e}")

    def feature_engineering(self, raw_data):
        """
        Transform raw telemetry into model features
        """
        df = pd.DataFrame(raw_data)
        
        if df.empty:
            return {}

        # Basic aggregates
        total_duration = df['duration_seconds'].sum()
        idle_time = df[df['category'] == 'Idle']['duration_seconds'].sum()
        focus_time = df[df['category'] == 'Work']['duration_seconds'].sum()
        
        # Derived
        utilization = focus_time / (total_duration + 1e-5)
        
        # Focus blocks (sessions > 15 mins without switch)
        # This requires detailed sequence data; simplified here for aggregation
        focus_blocks = len(df[df['duration_seconds'] > 900]) 

        return {
            "total_duration": total_duration,
            "idle_ratio": idle_time / (total_duration + 1e-5),
            "focus_ratio": utilization,
            "focus_blocks": focus_blocks,
            "app_switches": len(df)
        }

    def predict_productivity_score(self, features):
        """
        Returns 0-100 Score
        """
        # If model exists, use it
        if self.model_productivity:
            # vector = np.array([[features['focus_ratio'], features['idle_ratio'], ...]])
            # return self.model_productivity.predict(vector)[0]
            pass

        # Fallback: Robust Heuristic Formula (Locked Plan A)
        # Score = (Focus * 0.6 + (1-Idle)*0.3 + Consistency*0.1) * 100
        
        score = (features.get('focus_ratio', 0) * 0.7 + 
                 (1 - features.get('idle_ratio', 0)) * 0.3) * 100
        
        # Penalty for excessive switching
        if features.get('app_switches', 0) > 50: # Threshold per hour
            score *= 0.9
            
        return int(min(max(score, 0), 100))

    def assess_burnout_risk(self, daily_hours_last_7_days, allotted_daily=8):
        """
        Returns: Low, Medium, High
        Input: list of floats (hours worked per day)
        """
        if not daily_hours_last_7_days:
            return "Low"

        avg_hours = np.mean(daily_hours_last_7_days)
        streak_overwork = sum(1 for h in daily_hours_last_7_days if h > allotted_daily * 1.2)
        
        # CatBoost Logic Simulation
        if avg_hours > allotted_daily * 1.25 or streak_overwork >= 4:
            return "High"
        elif avg_hours > allotted_daily * 1.1 or streak_overwork >= 2:
            return "Medium"
        else:
            return "Low"

ml_engine = MLEngine()