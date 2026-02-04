import numpy as np
from sklearn.ensemble import IsolationForest

class AnomalyDetector:
    def __init__(self):
        self.iso_forest = IsolationForest(contamination=0.1, random_state=42)
        self.is_fitted = False
        self.history_buffer = []

    def train(self, historical_data):
        """
        historical_data: List of feature vectors (e.g., [daily_score, idle_time, focus_time])
        """
        if len(historical_data) < 10:
            return # Not enough data to train
            
        X = np.array(historical_data)
        self.iso_forest.fit(X)
        self.is_fitted = True
        self.history_buffer = historical_data

    def detect(self, current_vector):
        """
        Returns True if anomaly detected
        current_vector: [daily_score, idle_time, focus_time]
        """
        if not self.is_fitted:
            # Cold start: Compare against static deviation
            return False 

        X = np.array([current_vector])
        prediction = self.iso_forest.predict(X) # Returns -1 for outlier, 1 for inlier
        
        return prediction[0] == -1

anomaly_detector = AnomalyDetector()