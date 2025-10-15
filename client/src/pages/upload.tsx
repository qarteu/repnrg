import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Upload as UploadIcon, File, CheckCircle, XCircle, Loader2, CloudUpload, FileSpreadsheet } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { FileUpload } from "@shared/schema";

export default function Upload() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { toast } = useToast();

  const { data: uploads, isLoading } = useQuery<FileUpload[]>({
    queryKey: ["/api/uploads"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (files: FileList) => {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append('files', file);
      });
      
      setUploadProgress(30);
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      setUploadProgress(70);
      if (!response.ok) throw new Error('Upload failed');
      
      setUploadProgress(100);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/uploads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/chart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/anomalies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/patterns"] });
      
      setTimeout(() => setUploadProgress(0), 1000);
      
      toast({
        title: "Upload successful",
        description: "Your data has been processed and analyzed",
      });
    },
    onError: (error) => {
      setUploadProgress(0);
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files.length > 0) {
      uploadMutation.mutate(e.dataTransfer.files);
    }
  }, [uploadMutation]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadMutation.mutate(e.target.files);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-chart-2';
      case 'processing': return 'text-chart-3';
      case 'failed': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-chart-2/10';
      case 'processing': return 'bg-chart-3/10';
      case 'failed': return 'bg-destructive/10';
      default: return 'bg-muted';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'processing': return Loader2;
      case 'failed': return XCircle;
      default: return File;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Upload Data Files</h1>
        <p className="text-muted-foreground mt-2">Upload Historian Tables, class schedules, and weather data for analysis</p>
      </div>

      {/* Upload Instructions */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-md bg-primary/10">
              <FileSpreadsheet className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-foreground mb-1">Supported File Types</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Upload Excel files (.xlsx, .xls) containing energy data from Historian Tables, class schedules, or weather information
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-chart-1" />
                  <span className="text-muted-foreground">Historian Tables (1-12)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-chart-2" />
                  <span className="text-muted-foreground">Class Schedules</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-chart-3" />
                  <span className="text-muted-foreground">Weather Data</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upload Zone */}
      <Card>
        <CardHeader>
          <CardTitle>Drag and Drop Files</CardTitle>
          <CardDescription>Drop your Excel files here or click to browse</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`
              relative border-2 border-dashed rounded-lg p-12 text-center transition-all duration-200
              ${isDragging 
                ? 'border-primary bg-primary/10 scale-[1.02]' 
                : 'border-border hover:border-primary/50 hover:bg-accent/30'
              }
            `}
            data-testid="upload-dropzone"
          >
            <input
              type="file"
              multiple
              accept=".xlsx,.xls"
              onChange={handleFileInput}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              data-testid="input-file-upload"
              disabled={uploadMutation.isPending}
            />
            
            <div className="flex flex-col items-center gap-4">
              <div className={`p-4 rounded-full transition-all duration-200 ${
                isDragging ? 'bg-primary/20 scale-110' : 'bg-muted'
              }`}>
                <CloudUpload className={`w-12 h-12 transition-colors ${
                  isDragging ? 'text-primary' : 'text-muted-foreground'
                }`} />
              </div>
              
              <div>
                <p className="text-lg font-medium">
                  {isDragging ? 'Drop files here' : 'Drag and drop files here'}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  or click to browse from your computer
                </p>
              </div>

              <Button 
                variant="outline" 
                size="sm"
                onClick={(e) => e.preventDefault()}
                disabled={uploadMutation.isPending}
                data-testid="button-browse-files"
                className="hover-elevate active-elevate-2"
              >
                <UploadIcon className="w-4 h-4 mr-2" />
                Browse Files
              </Button>
            </div>

            {uploadMutation.isPending && (
              <div className="absolute inset-0 bg-background/95 flex flex-col items-center justify-center rounded-lg gap-4">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <div className="w-64 space-y-2">
                  <p className="text-sm font-medium text-center">Uploading and processing files...</p>
                  <Progress value={uploadProgress} className="h-2" />
                  <p className="text-xs text-muted-foreground text-center">{uploadProgress}% complete</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* File History */}
      <Card>
        <CardHeader>
          <CardTitle>Upload History</CardTitle>
          <CardDescription>Track the status of your uploaded files and processing results</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : !uploads || uploads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <File className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium">No files uploaded yet</p>
              <p className="text-sm text-muted-foreground mt-1">Upload your first dataset to get started with energy analysis</p>
            </div>
          ) : (
            <div className="space-y-3" data-testid="upload-history">
              {uploads.map((upload) => {
                const StatusIcon = getStatusIcon(upload.status);
                const statusColor = getStatusColor(upload.status);
                const statusBgColor = getStatusBgColor(upload.status);
                
                return (
                  <div
                    key={upload.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-border hover-elevate transition-all"
                    data-testid={`upload-item-${upload.id}`}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className={`p-2 rounded-md ${statusBgColor}`}>
                        <FileSpreadsheet className={`w-4 h-4 ${statusColor}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{upload.filename}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <p className="text-xs text-muted-foreground">
                            {(upload.fileSize / 1024).toFixed(1)} KB
                          </p>
                          {upload.recordsProcessed > 0 && (
                            <>
                              <span className="text-xs text-muted-foreground">•</span>
                              <p className="text-xs text-muted-foreground">
                                {upload.recordsProcessed} records processed
                              </p>
                            </>
                          )}
                          <span className="text-xs text-muted-foreground">•</span>
                          <p className="text-xs text-muted-foreground capitalize">
                            {upload.fileType}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusIcon className={`w-5 h-5 ${statusColor} ${
                        upload.status === 'processing' ? 'animate-spin' : ''
                      }`} />
                      <span className={`text-sm font-medium capitalize ${statusColor}`}>
                        {upload.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
