import { 
  type EnergyRecord, 
  type WeatherRecord,
  type FileUpload, 
  type Prediction, 
  type Anomaly, 
  type ScheduleActivity,
  type InsertEnergyRecord,
  type InsertWeatherRecord,
  type InsertFileUpload,
  type InsertPrediction,
  type InsertAnomaly,
  type InsertScheduleActivity,
  type DashboardStats,
  type EnergyChartData,
  type WasteBreakdownData,
  type PatternAnalysis
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Energy Records
  createEnergyRecord(record: InsertEnergyRecord): Promise<EnergyRecord>;
  getEnergyRecords(limit?: number): Promise<EnergyRecord[]>;
  
  // Weather Records
  createWeatherRecord(record: InsertWeatherRecord): Promise<WeatherRecord>;
  getWeatherRecords(): Promise<WeatherRecord[]>;
  getWeatherForDate(date: Date): Promise<WeatherRecord | undefined>;
  
  // File Uploads
  createFileUpload(upload: InsertFileUpload): Promise<FileUpload>;
  updateFileUpload(id: string, data: Partial<FileUpload>): Promise<FileUpload>;
  getFileUploads(): Promise<FileUpload[]>;
  
  // Predictions
  createPrediction(prediction: InsertPrediction): Promise<Prediction>;
  getPredictions(limit?: number): Promise<Prediction[]>;
  
  // Anomalies
  createAnomaly(anomaly: InsertAnomaly): Promise<Anomaly>;
  getAnomalies(limit?: number): Promise<Anomaly[]>;
  getRecentAnomalies(limit?: number): Promise<Anomaly[]>;
  
  // Schedule Activities
  createScheduleActivity(activity: InsertScheduleActivity): Promise<ScheduleActivity>;
  getScheduleActivities(): Promise<ScheduleActivity[]>;
  
  // Clear all data
  clearAllData(): Promise<void>;
  
  // Dashboard & Analytics
  getDashboardStats(): Promise<DashboardStats>;
  getEnergyChartData(limit?: number): Promise<EnergyChartData[]>;
  getWasteBreakdown(): Promise<WasteBreakdownData[]>;
  getPatternAnalysis(): Promise<PatternAnalysis>;
}

export class MemStorage implements IStorage {
  private energyRecords: Map<string, EnergyRecord>;
  private weatherRecords: Map<string, WeatherRecord>;
  private fileUploads: Map<string, FileUpload>;
  private predictions: Map<string, Prediction>;
  private anomalies: Map<string, Anomaly>;
  private scheduleActivities: Map<string, ScheduleActivity>;

  constructor() {
    this.energyRecords = new Map();
    this.weatherRecords = new Map();
    this.fileUploads = new Map();
    this.predictions = new Map();
    this.anomalies = new Map();
    this.scheduleActivities = new Map();
  }

  async createEnergyRecord(insertRecord: InsertEnergyRecord): Promise<EnergyRecord> {
    const id = randomUUID();
    const record: EnergyRecord = { 
      ...insertRecord, 
      id,
      createdAt: new Date(),
    };
    this.energyRecords.set(id, record);
    return record;
  }

  async getEnergyRecords(limit = 1000): Promise<EnergyRecord[]> {
    return Array.from(this.energyRecords.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async createWeatherRecord(insertRecord: InsertWeatherRecord): Promise<WeatherRecord> {
    const id = randomUUID();
    const record: WeatherRecord = { 
      ...insertRecord, 
      id,
      createdAt: new Date(),
    };
    this.weatherRecords.set(id, record);
    return record;
  }

  async getWeatherRecords(): Promise<WeatherRecord[]> {
    return Array.from(this.weatherRecords.values())
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  async getWeatherForDate(date: Date): Promise<WeatherRecord | undefined> {
    const dateKey = date.toISOString().split('T')[0];
    return Array.from(this.weatherRecords.values())
      .find(w => w.timestamp.toISOString().split('T')[0] === dateKey);
  }

  async createFileUpload(insertUpload: InsertFileUpload): Promise<FileUpload> {
    const id = randomUUID();
    const upload: FileUpload = { 
      ...insertUpload, 
      id,
      uploadedAt: new Date(),
      processedAt: null,
      errorMessage: null,
    };
    this.fileUploads.set(id, upload);
    return upload;
  }

  async updateFileUpload(id: string, data: Partial<FileUpload>): Promise<FileUpload> {
    const upload = this.fileUploads.get(id);
    if (!upload) throw new Error('Upload not found');
    
    const updated = { ...upload, ...data };
    this.fileUploads.set(id, updated);
    return updated;
  }

  async getFileUploads(): Promise<FileUpload[]> {
    return Array.from(this.fileUploads.values())
      .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
  }

  async createPrediction(insertPrediction: InsertPrediction): Promise<Prediction> {
    const id = randomUUID();
    const prediction: Prediction = { 
      ...insertPrediction, 
      id,
      createdAt: new Date(),
    };
    this.predictions.set(id, prediction);
    return prediction;
  }

  async getPredictions(limit = 100): Promise<Prediction[]> {
    return Array.from(this.predictions.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async createAnomaly(insertAnomaly: InsertAnomaly): Promise<Anomaly> {
    const id = randomUUID();
    const anomaly: Anomaly = { 
      ...insertAnomaly, 
      id,
      detectedAt: new Date(),
    };
    this.anomalies.set(id, anomaly);
    return anomaly;
  }

  async getAnomalies(limit = 100): Promise<Anomaly[]> {
    return Array.from(this.anomalies.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async getRecentAnomalies(limit = 5): Promise<Anomaly[]> {
    return Array.from(this.anomalies.values())
      .sort((a, b) => b.detectedAt.getTime() - a.detectedAt.getTime())
      .slice(0, limit);
  }

  async createScheduleActivity(insertActivity: InsertScheduleActivity): Promise<ScheduleActivity> {
    const id = randomUUID();
    const activity: ScheduleActivity = { 
      ...insertActivity, 
      id,
      createdAt: new Date(),
    };
    this.scheduleActivities.set(id, activity);
    return activity;
  }

  async getScheduleActivities(): Promise<ScheduleActivity[]> {
    return Array.from(this.scheduleActivities.values())
      .sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
  }

  async clearAllData(): Promise<void> {
    this.energyRecords.clear();
    this.weatherRecords.clear();
    this.predictions.clear();
    this.anomalies.clear();
    this.scheduleActivities.clear();
    // Keep file uploads for history
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const predictions = await this.getPredictions(30);
    const anomalies = await this.getAnomalies(30);
    
    const totalEnergy = predictions.reduce((sum, p) => sum + (p.actualEnergy || 0), 0);
    const predictedWaste = anomalies.reduce((sum, a) => sum + a.wasteAmount, 0);
    const potentialSavings = predictedWaste * 0.12; // $0.12 per kWh
    const activeAlerts = anomalies.filter(a => 
      a.severity === 'critical' || a.severity === 'high'
    ).length;
    
    const totalPredicted = predictions.reduce((sum, p) => sum + p.predictedEnergy, 0);
    const wastePercentage = totalPredicted > 0 ? (predictedWaste / totalPredicted) * 100 : 0;
    
    // Calculate trend
    const recent = predictions.slice(0, 7);
    const older = predictions.slice(7, 14);
    const recentAvg = recent.length > 0 
      ? recent.reduce((sum, p) => sum + (p.residual || 0), 0) / recent.length 
      : 0;
    const olderAvg = older.length > 0 
      ? older.reduce((sum, p) => sum + (p.residual || 0), 0) / older.length 
      : 0;
    const energyTrend = recentAvg < olderAvg - 5 ? 'down' : recentAvg > olderAvg + 5 ? 'up' : 'stable';
    
    return {
      totalEnergy,
      predictedWaste,
      potentialSavings,
      activeAlerts,
      wastePercentage,
      energyTrend,
    };
  }

  async getEnergyChartData(limit = 30): Promise<EnergyChartData[]> {
    const predictions = await this.getPredictions(limit);
    const anomalyMap = new Map(
      Array.from(this.anomalies.values()).map(a => [
        new Date(a.timestamp).toLocaleDateString(), 
        true
      ])
    );
    
    return predictions.map(p => ({
      timestamp: new Date(p.timestamp).toLocaleDateString(),
      actual: p.actualEnergy || 0,
      predicted: p.predictedEnergy,
      isAnomaly: anomalyMap.has(new Date(p.timestamp).toLocaleDateString()),
    })).reverse(); // Show chronologically
  }

  async getWasteBreakdown(): Promise<WasteBreakdownData[]> {
    const anomalies = await this.getAnomalies();
    const total = anomalies.reduce((sum, a) => sum + a.wasteAmount, 0);
    
    if (total === 0) {
      return [
        { category: 'No Data', value: 0, percentage: 0 }
      ];
    }
    
    const categories = {
      'Off-Hours': anomalies.filter(a => {
        const hour = new Date(a.timestamp).getHours();
        return hour < 6 || hour > 20;
      }),
      'Weekends': anomalies.filter(a => {
        const day = new Date(a.timestamp).getDay();
        return day === 0 || day === 6;
      }),
      'High Occupancy': anomalies.filter(a => a.severity === 'high' || a.severity === 'critical'),
      'Other': anomalies.filter(a => a.severity === 'low' || a.severity === 'medium'),
    };
    
    return Object.entries(categories)
      .map(([category, items]) => {
        const value = items.reduce((sum, a) => sum + a.wasteAmount, 0);
        return {
          category,
          value,
          percentage: total > 0 ? (value / total) * 100 : 0,
        };
      })
      .filter(item => item.value > 0);
  }

  async getPatternAnalysis(): Promise<PatternAnalysis> {
    const predictions = await this.getPredictions(100);
    
    if (predictions.length === 0) {
      return {
        hourlyPattern: [],
        weekdayPattern: [],
        temperatureCorrelation: [],
      };
    }
    
    // Hourly pattern
    const hourlyMap = new Map<number, number[]>();
    predictions.forEach(p => {
      const waste = p.residual || 0;
      if (!hourlyMap.has(p.hour)) hourlyMap.set(p.hour, []);
      hourlyMap.get(p.hour)!.push(waste);
    });
    
    const hourlyPattern = Array.from(hourlyMap.entries())
      .map(([hour, wastes]) => ({
        hour,
        avgWaste: wastes.reduce((a, b) => a + b, 0) / wastes.length,
      }))
      .sort((a, b) => a.hour - b.hour);
    
    // Weekday pattern
    const weekdayMap = new Map<string, number[]>();
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    predictions.forEach(p => {
      const day = dayNames[new Date(p.timestamp).getDay()];
      const waste = p.residual || 0;
      if (!weekdayMap.has(day)) weekdayMap.set(day, []);
      weekdayMap.get(day)!.push(waste);
    });
    
    const weekdayPattern = dayNames.map(day => ({
      day,
      avgWaste: weekdayMap.has(day) 
        ? weekdayMap.get(day)!.reduce((a, b) => a + b, 0) / weekdayMap.get(day)!.length
        : 0,
    }));
    
    // Temperature correlation
    const temperatureCorrelation = predictions
      .filter(p => p.temperature !== null && p.residual !== null)
      .map(p => ({
        temp: Math.round(p.temperature!),
        waste: p.residual!,
      }));
    
    return {
      hourlyPattern,
      weekdayPattern,
      temperatureCorrelation,
    };
  }
}

export const storage = new MemStorage();
