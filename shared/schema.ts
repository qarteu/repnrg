import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Energy data records from historian tables
export const energyRecords = pgTable("energy_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull(),
  tableNumber: integer("table_number").notNull(), // 1-12
  year: integer("year").notNull(),
  energyValue: real("energy_value").notNull(),
  metadata: text("metadata"), // JSON string for additional data
  createdAt: timestamp("created_at").defaultNow(),
});

// Weather data records
export const weatherRecords = pgTable("weather_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull(),
  temperature: real("temperature").notNull(),
  humidity: real("humidity"),
  createdAt: timestamp("created_at").defaultNow(),
});

// File uploads tracking
export const fileUploads = pgTable("file_uploads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  fileType: text("file_type").notNull(), // 'historian', 'schedule', 'weather'
  fileSize: integer("file_size").notNull(),
  status: text("status").notNull(), // 'processing', 'completed', 'failed'
  recordsProcessed: integer("records_processed").default(0),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  processedAt: timestamp("processed_at"),
  errorMessage: text("error_message"),
});

// Predictions from baseline model
export const predictions = pgTable("predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull(),
  predictedEnergy: real("predicted_energy").notNull(),
  actualEnergy: real("actual_energy"),
  residual: real("residual"), // actual - predicted
  hour: integer("hour").notNull(),
  isWeekend: boolean("is_weekend").notNull(),
  temperature: real("temperature"),
  occupancy: real("occupancy"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Anomalies detected
export const anomalies = pgTable("anomalies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull(),
  actualEnergy: real("actual_energy").notNull(),
  predictedEnergy: real("predicted_energy").notNull(),
  wasteAmount: real("waste_amount").notNull(), // residual
  severity: text("severity").notNull(), // 'low', 'medium', 'high', 'critical'
  estimatedCost: real("estimated_cost"),
  detectedAt: timestamp("detected_at").defaultNow(),
});

// Class schedule activities
export const scheduleActivities = pgTable("schedule_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  activityName: text("activity_name").notNull(),
  location: text("location"),
  occupancyCount: integer("occupancy_count"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertEnergyRecordSchema = createInsertSchema(energyRecords).omit({
  id: true,
  createdAt: true,
});

export const insertWeatherRecordSchema = createInsertSchema(weatherRecords).omit({
  id: true,
  createdAt: true,
});

export const insertFileUploadSchema = createInsertSchema(fileUploads).omit({
  id: true,
  uploadedAt: true,
});

export const insertPredictionSchema = createInsertSchema(predictions).omit({
  id: true,
  createdAt: true,
});

export const insertAnomalySchema = createInsertSchema(anomalies).omit({
  id: true,
  detectedAt: true,
});

export const insertScheduleActivitySchema = createInsertSchema(scheduleActivities).omit({
  id: true,
  createdAt: true,
});

// Select types
export type EnergyRecord = typeof energyRecords.$inferSelect;
export type WeatherRecord = typeof weatherRecords.$inferSelect;
export type FileUpload = typeof fileUploads.$inferSelect;
export type Prediction = typeof predictions.$inferSelect;
export type Anomaly = typeof anomalies.$inferSelect;
export type ScheduleActivity = typeof scheduleActivities.$inferSelect;

// Insert types
export type InsertEnergyRecord = z.infer<typeof insertEnergyRecordSchema>;
export type InsertWeatherRecord = z.infer<typeof insertWeatherRecordSchema>;
export type InsertFileUpload = z.infer<typeof insertFileUploadSchema>;
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;
export type InsertAnomaly = z.infer<typeof insertAnomalySchema>;
export type InsertScheduleActivity = z.infer<typeof insertScheduleActivitySchema>;

// Dashboard statistics types
export interface DashboardStats {
  totalEnergy: number;
  predictedWaste: number;
  potentialSavings: number;
  activeAlerts: number;
  wastePercentage: number;
  energyTrend: 'up' | 'down' | 'stable';
}

// Chart data types
export interface EnergyChartData {
  timestamp: string;
  actual: number;
  predicted: number;
  isAnomaly?: boolean;
}

export interface WasteBreakdownData {
  category: string;
  value: number;
  percentage: number;
}

export interface PatternAnalysis {
  hourlyPattern: { hour: number; avgWaste: number }[];
  weekdayPattern: { day: string; avgWaste: number }[];
  temperatureCorrelation: { temp: number; waste: number }[];
}
