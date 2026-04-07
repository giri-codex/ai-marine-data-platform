import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { Link } from "react-router-dom";
import Papa from "papaparse";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Waves, FileText, CheckCircle, RefreshCw, Upload, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { dataRunsApi } from "@/services/api";

interface AnalysisResult {
  fileName: string;
  fileSize: number;
  fileType: string;
  rows: number;
  columns: number;
  parameters: string[];
  sampleData: any[];
}

const MARINE_KEYWORDS: Record<string, string[]> = {
  temperature: ["temperature", "temp", "°c", "celsius"],
  salinity: ["salinity", "psu", "sal"],
  ph: ["ph", "acidity"],
  oxygen: ["oxygen", "o2", "dissolved oxygen", "do"],
  chlorophyll: ["chlorophyll", "chl", "chla", "mg/m³"],
  depth: ["depth", "meters", "m"],
  turbidity: ["turbidity", "ntu"],
  nutrients: ["nutrients", "nitrogen", "phosphorus", "µg/l"],
  species: ["species", "fish", "count", "abundance"],
  latitude: ["latitude", "lat"],
  longitude: ["longitude", "lon", "long"],
};

const tabData = {
  csv: {
    title: "CSV Data Analysis",
    subtitle: "Upload Marine Dataset",
    description: "Drag & drop CSV files with oceanographic data (temperature, salinity, species abundance)",
    acceptedFiles: ".csv",
    icon: FileText,
    type: "csv",
  },
  fish: {
    title: "Fish Species AI",
    subtitle: "Upload Fish Data",
    description: "Upload fish catch CSV or images → AI auto-classifies species, counts biomass",
    acceptedFiles: ".csv,.jpg,.jpeg,.png",
    icon: FileText,
    type: "fish",
  },
  edna: {
    title: "eDNA Sequencing",
    subtitle: "Upload Sequence Data",
    description: "Upload FASTA/FASTQ → AI denoises, clusters OTUs, builds phylogeny",
    acceptedFiles: ".fasta,.fastq,.fq,.fa,.gz",
    icon: FileText,
    type: "edna",
  },
};

const EnhancedUpload = () => {
  const [activeTab, setActiveTab] = useState("csv");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const [uploadName, setUploadName] = useState("");
  const [uploadLocation, setUploadLocation] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const detectMarineParameters = (headers: string[]): string[] => {
    const detected: string[] = [];
    headers.forEach((header) => {
      const lowerHeader = header.toLowerCase();
      for (const [, keywords] of Object.entries(MARINE_KEYWORDS)) {
        if (keywords.some((keyword) => lowerHeader.includes(keyword))) {
          detected.push(header);
          break;
        }
      }
    });
    return detected;
  };

  const processCSV = (file: File) => {
    if (!uploadName.trim()) {
      toast({ title: "Name required", description: "Please enter a name for this upload.", variant: "destructive" });
      return;
    }

    setProcessing(true);

    Papa.parse(file, {
      header: true,
      complete: async (results) => {
        const data = results.data.filter((row: any) =>
          Object.values(row).some((val) => val !== "")
        );
        const headers = results.meta.fields || [];
        const detectedParams = detectMarineParameters(headers);

        const currentTab = tabData[activeTab as keyof typeof tabData];
        let savedRun = false;

        try {
          await dataRunsApi.create({
            name: uploadName.trim(),
            type: currentTab.type,
            status: "completed",
            fileSize: file.size,
            recordsProcessed: data.length,
            metadata: {
              original_filename: file.name,
              location: uploadLocation.trim() || null,
              description: uploadDescription.trim() || null,
              columns: headers,
              detected_params: detectedParams,
            },
          });
          savedRun = true;
        } catch (err) {
          console.error("Failed to save data run:", err);
        }

        const result: AnalysisResult = {
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          rows: data.length,
          columns: headers.length,
          parameters: detectedParams,
          sampleData: data.slice(0, 10),
        };

        setAnalysisResult(result);
        setProcessing(false);

        if (detectedParams.length >= 2) {
          confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        }

        if (savedRun) {
          toast({
            title: "File processed successfully!",
            description: `Detected ${detectedParams.length} marine parameters in ${file.name} and saved to dashboard history.`,
            className: "bg-green-500/10 border-green-500/50 text-green-400",
          });
        } else {
          toast({
            title: "File processed, but history not updated",
            description: "Backend is not reachable, so this run was not saved to dashboard history.",
            variant: "destructive",
          });
        }
      },
      error: (error) => {
        console.error("CSV parsing error:", error);
        setProcessing(false);
        toast({
          title: "Processing Error",
          description: "Failed to parse CSV file. Please check the format.",
          variant: "destructive",
        });
      },
    });
  };

  const processNonCSV = async (file: File) => {
    if (!uploadName.trim()) {
      toast({ title: "Name required", description: "Please enter a name for this upload.", variant: "destructive" });
      return;
    }

    setProcessing(true);
    const currentTab = tabData[activeTab as keyof typeof tabData];
    let savedRun = false;

    try {
      await dataRunsApi.create({
        name: uploadName.trim(),
        type: currentTab.type,
        status: "completed",
        fileSize: file.size,
        recordsProcessed: 0,
        metadata: {
          original_filename: file.name,
          location: uploadLocation.trim() || null,
          description: uploadDescription.trim() || null,
        },
      });
      savedRun = true;
    } catch (err) {
      console.error("Failed to save data run:", err);
    }

    setProcessing(false);

    if (!savedRun) {
      toast({
        title: "Upload failed to sync",
        description: "Backend is not reachable, so dashboard history was not updated.",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "File uploaded successfully!",
      description: `${file.name} has been recorded.`,
      className: "bg-green-500/10 border-green-500/50 text-green-400",
    });
    setPendingFile(null);
    setUploadName("");
    setUploadLocation("");
    setUploadDescription("");
  };

  const currentTabData = tabData[activeTab as keyof typeof tabData];

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: currentTabData.acceptedFiles.split(",").reduce((acc, ext) => {
      acc[`text/${ext.replace(".", "")}`] = [ext];
      acc[`application/${ext.replace(".", "")}`] = [ext];
      acc[`image/${ext.replace(".", "")}`] = [ext];
      return acc;
    }, {} as Record<string, string[]>),
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setPendingFile(acceptedFiles[0]);
      }
    },
    maxFiles: 1,
  });

  const handleSubmitUpload = () => {
    if (!pendingFile) return;
    if (activeTab === "csv") {
      processCSV(pendingFile);
    } else {
      processNonCSV(pendingFile);
    }
  };

  const resetUpload = () => {
    setAnalysisResult(null);
    setProcessing(false);
    setPendingFile(null);
    setUploadName("");
    setUploadLocation("");
    setUploadDescription("");
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#0b1a2e] via-[#0d1f38] to-[#0f2b4a]">
      <AdminSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-auto">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/admin" className="text-muted-foreground hover:text-primary">Dashboard</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-primary">Enhanced Upload</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="backdrop-blur-lg bg-card/50 rounded-2xl p-6 md:p-8 mb-8 border border-border">
          <div className="flex items-center gap-3 mb-2">
            <Waves className="w-8 h-8 text-primary" />
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary via-accent to-accent bg-clip-text text-transparent">
              Data Upload
            </h1>
          </div>
          <p className="text-muted-foreground text-sm md:text-base">
            AI-powered marine data analysis with real-time processing.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={(value) => { setActiveTab(value); resetUpload(); }} className="w-full">
          <TabsList className="backdrop-blur-lg bg-card/50 p-1 mb-8 border border-border w-full md:w-auto">
            <TabsTrigger value="csv" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              CSV Data Analysis
            </TabsTrigger>
            <TabsTrigger value="fish" className="data-[state=active]:bg-accent/20 data-[state=active]:text-accent">
              Fish Species AI
            </TabsTrigger>
            <TabsTrigger value="edna" className="data-[state=active]:bg-green-500/20 data-[state=active]:text-green-400">
              eDNA Sequencing
            </TabsTrigger>
          </TabsList>

          {Object.entries(tabData).map(([key, data]) => (
            <TabsContent key={key} value={key} className="space-y-6">
              <AnimatePresence mode="wait">
                {!analysisResult && !processing && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-6"
                  >
                    <div className="backdrop-blur-lg bg-card/50 rounded-xl p-6 border border-border space-y-4">
                      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-primary" />
                        Upload Details
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="upload-name" className="text-foreground">Name <span className="text-destructive">*</span></Label>
                          <Input
                            id="upload-name"
                            placeholder="e.g. Bay of Bengal Survey 2025"
                            value={uploadName}
                            onChange={(e) => setUploadName(e.target.value)}
                            className="bg-secondary/50 border-border text-foreground"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="upload-location" className="text-foreground">Location</Label>
                          <Input
                            id="upload-location"
                            placeholder="e.g. Chennai Coast, India"
                            value={uploadLocation}
                            onChange={(e) => setUploadLocation(e.target.value)}
                            className="bg-secondary/50 border-border text-foreground"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="upload-desc" className="text-foreground">Description</Label>
                        <Textarea
                          id="upload-desc"
                          placeholder="Brief description of this dataset..."
                          value={uploadDescription}
                          onChange={(e) => setUploadDescription(e.target.value)}
                          className="bg-secondary/50 border-border text-foreground resize-none"
                          rows={2}
                        />
                      </div>
                    </div>

                    <div
                      {...getRootProps()}
                      className={`
                        backdrop-blur-lg bg-secondary/30 rounded-2xl p-16
                        border-2 border-dashed transition-all cursor-pointer
                        hover:bg-secondary/40 hover:border-primary/60
                        ${isDragActive ? "border-primary bg-secondary/50 scale-[1.02]" : "border-primary/40"}
                      `}
                    >
                      <input {...getInputProps()} />
                      <div className="flex flex-col items-center justify-center gap-6 text-center">
                        <data.icon className="w-20 h-20 text-primary" />
                        <div>
                          <p className="text-foreground text-2xl font-bold mb-2">{data.subtitle}</p>
                          <p className="text-muted-foreground text-sm max-w-2xl">{data.description}</p>
                        </div>
                        {!pendingFile ? (
                          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-lg px-8 py-6">
                            <Upload className="w-5 h-5 mr-2" />
                            Select Files
                          </Button>
                        ) : (
                          <div className="space-y-3 text-center">
                            <Badge className="bg-primary/20 text-primary border-primary/50 px-4 py-2 text-sm">
                              <FileText className="w-4 h-4 mr-2" />
                              {pendingFile.name} ({(pendingFile.size / 1024).toFixed(1)} KB)
                            </Badge>
                          </div>
                        )}
                      </div>
                    </div>

                    {pendingFile && (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
                        <Button
                          onClick={handleSubmitUpload}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 py-3 flex-1"
                          disabled={!uploadName.trim()}
                        >
                          <Upload className="w-5 h-5 mr-2" />
                          Upload & Process
                        </Button>
                        <Button onClick={resetUpload} variant="outline" className="border-border text-foreground">
                          Cancel
                        </Button>
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {processing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="backdrop-blur-lg bg-card/50 rounded-2xl p-12 border border-border text-center"
                  >
                    <RefreshCw className="w-16 h-16 text-primary mx-auto mb-4 animate-spin" />
                    <p className="text-foreground text-xl font-semibold">Processing your data...</p>
                    <p className="text-muted-foreground mt-2">AI is analyzing marine parameters</p>
                  </motion.div>
                )}

                {analysisResult && !processing && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <CheckCircle className="w-8 h-8 text-green-400" />
                      <h2 className="text-2xl font-bold text-foreground">Processing Results</h2>
                    </div>

                    <div className="backdrop-blur-lg bg-card/50 rounded-xl p-6 border border-border flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <FileText className="w-10 h-10 text-primary" />
                        <div>
                          <p className="text-foreground font-semibold text-lg">{uploadName || analysisResult.fileName}</p>
                          <p className="text-muted-foreground text-sm">
                            {analysisResult.fileName} • {(analysisResult.fileSize / 1024).toFixed(1)} KB
                            {uploadLocation && ` • 📍 ${uploadLocation}`}
                          </p>
                        </div>
                      </div>
                      <Button onClick={resetUpload} variant="ghost" size="icon" className="text-primary hover:bg-primary/10">
                        <RefreshCw className="w-5 h-5" />
                      </Button>
                    </div>

                    <div className="backdrop-blur-lg bg-card/50 rounded-xl p-6 border border-border">
                      <h3 className="text-xl font-bold text-primary mb-4">Data Analysis Summary</h3>
                      <div className="grid grid-cols-3 gap-6">
                        <div className="text-center">
                          <p className="text-5xl font-bold text-primary mb-1">{analysisResult.rows}</p>
                          <p className="text-muted-foreground">Data Rows</p>
                        </div>
                        <div className="text-center">
                          <p className="text-5xl font-bold text-foreground mb-1">{analysisResult.columns}</p>
                          <p className="text-muted-foreground">Columns</p>
                        </div>
                        <div className="text-center">
                          <p className="text-5xl font-bold text-foreground mb-1">{analysisResult.parameters.length}</p>
                          <p className="text-muted-foreground">Marine Parameters</p>
                        </div>
                      </div>
                    </div>

                    <div className="backdrop-blur-lg bg-card/50 rounded-xl p-6 border border-border">
                      <h3 className="text-lg font-semibold text-foreground mb-3">Detected Marine Parameters:</h3>
                      <div className="flex flex-wrap gap-2">
                        {analysisResult.parameters.map((param, idx) => (
                          <Badge key={idx} className="bg-primary/20 text-primary border-primary/50 px-4 py-2 text-sm">
                            {param}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="backdrop-blur-lg bg-card/50 rounded-xl p-6 border border-border overflow-x-auto">
                      <h3 className="text-lg font-semibold text-foreground mb-4">Sample Data Preview:</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-border">
                              {Object.keys(analysisResult.sampleData[0] || {}).map((header, idx) => (
                                <th key={idx} className="text-left text-primary font-semibold p-3 whitespace-nowrap">
                                  {header}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {analysisResult.sampleData.slice(0, 10).map((row, rowIdx) => (
                              <tr key={rowIdx} className="border-b border-border/50 hover:bg-secondary/20">
                                {Object.values(row).map((cell: any, cellIdx) => (
                                  <td key={cellIdx} className="text-foreground p-3 whitespace-nowrap">
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </div>
  );
};

export default EnhancedUpload;
