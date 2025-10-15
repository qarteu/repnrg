import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import * as XLSX from "xlsx";
import { storage } from "./storage";
import { processHistorianFile, processScheduleFile, processWeatherFile, trainPredictiveModel, detectAnomalies } from "./ml-engine";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Dashboard endpoints
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  app.get("/api/dashboard/chart", async (req, res) => {
    try {
      const chartData = await storage.getEnergyChartData(30);
      res.json(chartData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chart data" });
    }
  });

  // File upload endpoint
  app.post("/api/upload", upload.array('files'), async (req, res) => {
    try {
      if (!req.files || !Array.isArray(req.files)) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      // Clear ALL existing data for fresh analysis
      await storage.clearAllData();

      const results = [];

      for (const file of req.files) {
        // Determine file type based on filename
        const filename = file.originalname.toLowerCase();
        const fileType = filename.includes('historian') || filename.includes('table') ? 'historian' :
                        filename.includes('activit') || filename.includes('schedule') || filename.includes('class') ? 'schedule' :
                        filename.includes('weather') ? 'weather' : 'historian';

        // Create file upload record
        const fileUpload = await storage.createFileUpload({
          filename: file.originalname,
          fileType,
          fileSize: file.size,
          status: 'processing',
          recordsProcessed: 0,
        });

        try {
          // Parse Excel file
          const workbook = XLSX.read(file.buffer, { type: 'buffer', cellDates: true });
          let recordsProcessed = 0;

          // Process based on file type
          if (fileType === 'historian') {
            recordsProcessed = await processHistorianFile(workbook, storage);
          } else if (fileType === 'schedule') {
            recordsProcessed = await processScheduleFile(workbook, storage);
          } else if (fileType === 'weather') {
            recordsProcessed = await processWeatherFile(workbook, storage);
          }

          // Update file upload status
          await storage.updateFileUpload(fileUpload.id, {
            status: 'completed',
            recordsProcessed,
            processedAt: new Date(),
          });

          results.push({ 
            filename: file.originalname, 
            status: 'completed',
            recordsProcessed 
          });

        } catch (error) {
          await storage.updateFileUpload(fileUpload.id, {
            status: 'failed',
            errorMessage: error instanceof Error ? error.message : 'Unknown error',
            processedAt: new Date(),
          });

          results.push({ 
            filename: file.originalname, 
            status: 'failed',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }

      // After processing all files, retrain model and detect anomalies
      try {
        const energyRecords = await storage.getEnergyRecords();
        if (energyRecords.length > 10) {
          console.log(`Training model with ${energyRecords.length} records...`);
          await trainPredictiveModel(storage);
          console.log('ML pipeline complete');
        } else {
          console.log(`Not enough data for training (${energyRecords.length} records), need at least 10`);
        }
      } catch (error) {
        console.error('Error in ML pipeline:', error);
        console.error(error);
      }

      res.json({ 
        success: true, 
        results 
      });

    } catch (error) {
      res.status(500).json({ 
        error: "Upload failed",
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // File uploads list
  app.get("/api/uploads", async (req, res) => {
    try {
      const uploads = await storage.getFileUploads();
      res.json(uploads);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch uploads" });
    }
  });

  // Predictions
  app.get("/api/predictions", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      const predictions = await storage.getPredictions(limit);
      res.json(predictions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch predictions" });
    }
  });

  // Anomalies
  app.get("/api/anomalies", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      const anomalies = await storage.getAnomalies(limit);
      res.json(anomalies);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch anomalies" });
    }
  });

  app.get("/api/anomalies/recent", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;
      const anomalies = await storage.getRecentAnomalies(limit);
      res.json(anomalies);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recent anomalies" });
    }
  });

  // Analytics
  app.get("/api/analytics/patterns", async (req, res) => {
    try {
      const patterns = await storage.getPatternAnalysis();
      res.json(patterns);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch patterns" });
    }
  });

  app.get("/api/analytics/waste-breakdown", async (req, res) => {
    try {
      const breakdown = await storage.getWasteBreakdown();
      res.json(breakdown);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch waste breakdown" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
