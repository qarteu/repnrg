#!/usr/bin/env python3
"""
AI-Powered Building Energy Optimization ML Service
Implements XGBoost baseline model: E = f(hour, weekday/weekend, temperature, occupancy)
"""

import sys
import json
import pandas as pd
import numpy as np
from datetime import datetime
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
import xgboost as xgb
import warnings
warnings.filterwarnings('ignore')


class EnergyOptimizationML:
    def __init__(self):
        self.model = None
        self.feature_importance = {}
        
    def prepare_features(self, df):
        """Extract features: hour, isWeekend, temperature, occupancy"""
        features = pd.DataFrame()
        
        # Temporal features
        features['hour'] = df['timestamp'].dt.hour
        features['day_of_week'] = df['timestamp'].dt.dayofweek
        features['is_weekend'] = (df['timestamp'].dt.dayofweek >= 5).astype(int)
        features['month'] = df['timestamp'].dt.month
        features['day_of_month'] = df['timestamp'].dt.day
        
        # Hour of day patterns (cyclical encoding)
        features['hour_sin'] = np.sin(2 * np.pi * features['hour'] / 24)
        features['hour_cos'] = np.cos(2 * np.pi * features['hour'] / 24)
        
        # Day of week patterns (cyclical encoding)
        features['dow_sin'] = np.sin(2 * np.pi * features['day_of_week'] / 7)
        features['dow_cos'] = np.cos(2 * np.pi * features['day_of_week'] / 7)
        
        # Environmental features
        features['temperature'] = df['temperature'].fillna(df['temperature'].mean() if len(df) > 0 else 70)
        features['temp_squared'] = features['temperature'] ** 2
        
        # Occupancy features
        features['occupancy'] = df['occupancy'].fillna(0)
        features['occupancy_squared'] = features['occupancy'] ** 2
        
        # Interaction features
        features['temp_x_occupancy'] = features['temperature'] * features['occupancy']
        features['weekend_x_hour'] = features['is_weekend'] * features['hour']
        
        return features
    
    def train_model(self, energy_data, schedule_data, weather_data):
        """Train XGBoost model on merged dataset"""
        # Convert to DataFrames
        df_energy = pd.DataFrame(energy_data)
        df_schedule = pd.DataFrame(schedule_data) if schedule_data else pd.DataFrame()
        df_weather = pd.DataFrame(weather_data) if weather_data else pd.DataFrame()
        
        # Parse timestamps (handle various ISO8601 formats)
        df_energy['timestamp'] = pd.to_datetime(df_energy['timestamp'], format='ISO8601')
        if not df_weather.empty:
            df_weather['timestamp'] = pd.to_datetime(df_weather['timestamp'], format='ISO8601')
        if not df_schedule.empty:
            df_schedule['startTime'] = pd.to_datetime(df_schedule['startTime'], format='ISO8601')
            df_schedule['endTime'] = pd.to_datetime(df_schedule['endTime'], format='ISO8601')
        
        # Merge weather data (nearest timestamp)
        if not df_weather.empty:
            df_energy = pd.merge_asof(
                df_energy.sort_values('timestamp'),
                df_weather[['timestamp', 'temperature']].sort_values('timestamp'),
                on='timestamp',
                direction='nearest'
            )
        else:
            df_energy['temperature'] = 70  # Default temperature
        
        # Calculate occupancy from schedule
        df_energy['occupancy'] = 0
        if not df_schedule.empty:
            for _, activity in df_schedule.iterrows():
                mask = (df_energy['timestamp'] >= activity['startTime']) & \
                       (df_energy['timestamp'] <= activity['endTime'])
                df_energy.loc[mask, 'occupancy'] += activity.get('occupancyCount', 25)
        
        # Prepare features and target
        X = self.prepare_features(df_energy)
        y = df_energy['energyValue'].values
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, shuffle=False
        )
        
        # Train XGBoost model
        self.model = xgb.XGBRegressor(
            n_estimators=200,
            learning_rate=0.05,
            max_depth=6,
            min_child_weight=3,
            subsample=0.8,
            colsample_bytree=0.8,
            objective='reg:squarederror',
            random_state=42,
            n_jobs=-1
        )
        
        self.model.fit(
            X_train, y_train,
            eval_set=[(X_test, y_test)],
            verbose=False
        )
        
        # Calculate metrics
        train_pred = self.model.predict(X_train)
        test_pred = self.model.predict(X_test)
        
        train_mae = mean_absolute_error(y_train, train_pred)
        test_mae = mean_absolute_error(y_test, test_pred)
        train_r2 = r2_score(y_train, train_pred)
        test_r2 = r2_score(y_test, test_pred)
        
        # Feature importance
        self.feature_importance = dict(zip(X.columns, self.model.feature_importances_))
        
        return {
            'train_mae': float(train_mae),
            'test_mae': float(test_mae),
            'train_r2': float(train_r2),
            'test_r2': float(test_r2),
            'n_samples': len(df_energy),
            'feature_importance': {k: float(v) for k, v in sorted(
                self.feature_importance.items(), key=lambda x: x[1], reverse=True
            )[:10]}
        }
    
    def make_predictions(self, energy_data, schedule_data, weather_data):
        """Generate predictions for all data points"""
        if self.model is None:
            raise ValueError("Model not trained yet")
        
        # Prepare data same way as training
        df_energy = pd.DataFrame(energy_data)
        df_schedule = pd.DataFrame(schedule_data) if schedule_data else pd.DataFrame()
        df_weather = pd.DataFrame(weather_data) if weather_data else pd.DataFrame()
        
        df_energy['timestamp'] = pd.to_datetime(df_energy['timestamp'], format='ISO8601')
        if not df_weather.empty:
            df_weather['timestamp'] = pd.to_datetime(df_weather['timestamp'], format='ISO8601')
            df_energy = pd.merge_asof(
                df_energy.sort_values('timestamp'),
                df_weather[['timestamp', 'temperature']].sort_values('timestamp'),
                on='timestamp',
                direction='nearest'
            )
        else:
            df_energy['temperature'] = 70
        
        df_energy['occupancy'] = 0
        if not df_schedule.empty:
            df_schedule['startTime'] = pd.to_datetime(df_schedule['startTime'], format='ISO8601')
            df_schedule['endTime'] = pd.to_datetime(df_schedule['endTime'], format='ISO8601')
            for _, activity in df_schedule.iterrows():
                mask = (df_energy['timestamp'] >= activity['startTime']) & \
                       (df_energy['timestamp'] <= activity['endTime'])
                df_energy.loc[mask, 'occupancy'] += activity.get('occupancyCount', 25)
        
        # Generate features and predictions
        X = self.prepare_features(df_energy)
        predictions = self.model.predict(X)
        
        # Calculate residuals
        residuals = df_energy['energyValue'].values - predictions
        
        # Build prediction records
        results = []
        for i, row in df_energy.iterrows():
            results.append({
                'timestamp': row['timestamp'].isoformat(),
                'predictedEnergy': float(predictions[i]),
                'actualEnergy': float(row['energyValue']),
                'residual': float(residuals[i]),
                'hour': int(row['timestamp'].hour),
                'isWeekend': bool(row['timestamp'].dayofweek >= 5),
                'temperature': float(row['temperature']),
                'occupancy': float(row['occupancy'])
            })
        
        return results
    
    def detect_anomalies(self, predictions):
        """Detect anomalies using statistical thresholds"""
        residuals = np.array([p['residual'] for p in predictions])
        
        # Calculate statistics
        mean_residual = np.mean(residuals)
        std_residual = np.std(residuals)
        
        # Define severity thresholds (only positive residuals = waste)
        thresholds = {
            'low': mean_residual + 1.5 * std_residual,
            'medium': mean_residual + 2.0 * std_residual,
            'high': mean_residual + 2.5 * std_residual,
            'critical': mean_residual + 3.0 * std_residual
        }
        
        anomalies = []
        for pred in predictions:
            residual = pred['residual']
            
            # Only flag positive residuals (actual > predicted = waste)
            if residual > thresholds['low'] and residual > 0:
                waste_amount = residual
                
                # Determine severity
                if waste_amount >= thresholds['critical']:
                    severity = 'critical'
                elif waste_amount >= thresholds['high']:
                    severity = 'high'
                elif waste_amount >= thresholds['medium']:
                    severity = 'medium'
                else:
                    severity = 'low'
                
                # Estimate cost ($0.12/kWh average)
                estimated_cost = waste_amount * 0.12
                
                anomalies.append({
                    'timestamp': pred['timestamp'],
                    'actualEnergy': pred['actualEnergy'],
                    'predictedEnergy': pred['predictedEnergy'],
                    'wasteAmount': float(waste_amount),
                    'severity': severity,
                    'estimatedCost': float(estimated_cost)
                })
        
        return anomalies
    
    def analyze_patterns(self, predictions):
        """Analyze energy usage patterns"""
        df = pd.DataFrame(predictions)
        df['timestamp'] = pd.to_datetime(df['timestamp'], format='ISO8601')
        df['hour'] = df['timestamp'].dt.hour
        df['day_name'] = df['timestamp'].dt.day_name()
        
        # Hourly pattern (average waste by hour)
        hourly = df.groupby('hour').agg({
            'residual': 'mean',
            'actualEnergy': 'mean'
        }).reset_index()
        hourly_pattern = [
            {'hour': int(row['hour']), 'avgWaste': float(row['residual'])}
            for _, row in hourly.iterrows()
        ]
        
        # Weekday pattern
        day_order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        weekday = df.groupby('day_name').agg({
            'residual': 'mean'
        }).reindex(day_order).reset_index()
        weekday_pattern = [
            {'day': row['day_name'], 'avgWaste': float(row['residual'])}
            for _, row in weekday.iterrows()
        ]
        
        # Temperature correlation
        temp_bins = pd.cut(df['temperature'], bins=10)
        temp_corr = df.groupby(temp_bins).agg({
            'residual': 'mean',
            'temperature': 'mean'
        }).reset_index(drop=True)
        temp_pattern = [
            {'temp': float(row['temperature']), 'waste': float(row['residual'])}
            for _, row in temp_corr.iterrows() if not pd.isna(row['temperature'])
        ]
        
        return {
            'hourlyPattern': hourly_pattern,
            'weekdayPattern': weekday_pattern,
            'temperatureCorrelation': temp_pattern
        }


def main():
    """Main entry point for ML service"""
    if len(sys.argv) < 2:
        print(json.dumps({'error': 'No command specified'}))
        sys.exit(1)
    
    command = sys.argv[1]
    
    try:
        # Read input data from stdin
        input_data = json.loads(sys.stdin.read())
        
        ml_service = EnergyOptimizationML()
        
        if command == 'train':
            # Train model
            metrics = ml_service.train_model(
                input_data['energy'],
                input_data.get('schedule', []),
                input_data.get('weather', [])
            )
            
            # Make predictions
            predictions = ml_service.make_predictions(
                input_data['energy'],
                input_data.get('schedule', []),
                input_data.get('weather', [])
            )
            
            # Detect anomalies
            anomalies = ml_service.detect_anomalies(predictions)
            
            # Analyze patterns
            patterns = ml_service.analyze_patterns(predictions)
            
            result = {
                'success': True,
                'metrics': metrics,
                'predictions': predictions,
                'anomalies': anomalies,
                'patterns': patterns
            }
            
            print(json.dumps(result))
            
        else:
            print(json.dumps({'error': f'Unknown command: {command}'}))
            sys.exit(1)
            
    except Exception as e:
        print(json.dumps({
            'success': False,
            'error': str(e),
            'type': type(e).__name__
        }))
        sys.exit(1)


if __name__ == '__main__':
    main()
