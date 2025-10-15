#!/usr/bin/env python3
import json
import sys

# Add parent directory to path
sys.path.insert(0, '.')

# Create test data
test_data = {
    "energy": [
        {"timestamp": "2024-01-01T08:00:00Z", "energyValue": 1200, "tableNumber": 1, "year": 2024},
        {"timestamp": "2024-01-01T09:00:00Z", "energyValue": 1500, "tableNumber": 1, "year": 2024},
        {"timestamp": "2024-01-01T10:00:00Z", "energyValue": 1800, "tableNumber": 1, "year": 2024},
        {"timestamp": "2024-01-01T14:00:00Z", "energyValue": 1600, "tableNumber": 1, "year": 2024},
        {"timestamp": "2024-01-01T18:00:00Z", "energyValue": 900, "tableNumber": 1, "year": 2024},
    ],
    "schedule": [
        {"startTime": "2024-01-01T09:00:00Z", "endTime": "2024-01-01T12:00:00Z", "activityName": "Class", "location": "Room 101", "occupancyCount": 30},
    ],
    "weather": [
        {"timestamp": "2024-01-01T08:00:00Z", "temperature": 65.0, "humidity": 50.0},
        {"timestamp": "2024-01-01T12:00:00Z", "temperature": 72.0, "humidity": 45.0},
    ]
}

# Import and test the ML service
from server.ml_service import EnergyOptimizationML

try:
    ml = EnergyOptimizationML()
    print("✓ ML service imported successfully")
    
    # Train model
    metrics = ml.train_model(
        test_data["energy"],
        test_data["schedule"],
        test_data["weather"]
    )
    print(f"\n✓ Model trained successfully!")
    print(f"  - Samples: {metrics['n_samples']}")
    print(f"  - Test R²: {metrics['test_r2']:.3f}")
    print(f"  - Test MAE: {metrics['test_mae']:.1f}")
    
    # Make predictions
    predictions = ml.make_predictions(
        test_data["energy"],
        test_data["schedule"],
        test_data["weather"]
    )
    print(f"\n✓ Generated {len(predictions)} predictions")
    
    # Detect anomalies
    anomalies = ml.detect_anomalies(predictions)
    print(f"✓ Detected {len(anomalies)} anomalies")
    
    print("\n✅ Python ML service is working correctly!")
    
except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
