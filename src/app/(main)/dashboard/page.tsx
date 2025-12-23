"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Droplets, Thermometer, Waves, FlaskConical, AlertCircle, CheckCircle, Power } from "lucide-react";

type SensorData = {
  airTemperature: number;
  humidity: number;
  waterTemperature: number;
  tds: number;
  waterLevel: number;
};

const initialData: SensorData = {
  airTemperature: 24,
  humidity: 65,
  waterTemperature: 21,
  tds: 750,
  waterLevel: 80,
};

const getStatus = (value: number, safeRange: [number, number]) => {
    if (value < safeRange[0] || value > safeRange[1]) {
        return { label: 'Bahaya', className: 'bg-destructive' };
    }
    const safeBuffer = (safeRange[1] - safeRange[0]) * 0.1;
    if (value < safeRange[0] + safeBuffer || value > safeRange[1] - safeBuffer) {
        return { label: 'Peringatan', className: 'bg-accent' };
    }
    return { label: 'Baik', className: 'bg-primary' };
};

export default function DashboardPage() {
  const [sensorData, setSensorData] = useState<SensorData>(initialData);
  const [fuzzyScore, setFuzzyScore] = useState(0);
  const [pumpStatus, setPumpStatus] = useState<'ON' | 'OFF'>('ON');

  useEffect(() => {
    const sensorInterval = setInterval(() => {
      setSensorData((prev) => ({
        airTemperature: parseFloat((prev.airTemperature + (Math.random() - 0.5) * 0.5).toFixed(1)),
        humidity: parseFloat((prev.humidity + (Math.random() - 0.5) * 2).toFixed(1)),
        waterTemperature: parseFloat((prev.waterTemperature + (Math.random() - 0.5) * 0.2).toFixed(1)),
        tds: Math.round(prev.tds + (Math.random() - 0.5) * 20),
        waterLevel: parseFloat((prev.waterLevel + (Math.random() - 0.5) * 1).toFixed(1)),
      }));
    }, 2000);

    const pumpInterval = setInterval(() => {
      setPumpStatus(prev => Date.now() % 20000 > 10000 ? 'ON' : 'OFF'); // Simulate pump cycle
    }, 5000);

    return () => {
      clearInterval(sensorInterval);
      clearInterval(pumpInterval);
    };
  }, []);

  useEffect(() => {
    const airTempScore = 100 - Math.abs(sensorData.airTemperature - 23) * 10;
    const waterTempScore = 100 - Math.abs(sensorData.waterTemperature - 20) * 15;
    const humidityScore = 100 - Math.abs(sensorData.humidity - 60) * 2;
    const tdsScore = 100 - Math.abs(sensorData.tds - 800) / 5;
    const waterScore = sensorData.waterLevel > 20 ? 100 : 0;
    const score = (airTempScore + humidityScore + waterTempScore + tdsScore + waterScore) / 5;
    setFuzzyScore(Math.max(0, Math.min(100, score)));
  }, [sensorData]);

  const airTempStatus = getStatus(sensorData.airTemperature, [20, 26]);
  const humidityStatus = getStatus(sensorData.humidity, [50, 70]);
  const waterTempStatus = getStatus(sensorData.waterTemperature, [18, 22]);
  const tdsStatus = getStatus(sensorData.tds, [500, 1000]);
  const waterStatus = getStatus(sensorData.waterLevel, [20, 100]);
  
  const overallStatus = fuzzyScore > 60 ? "Aman" : "Tidak Aman";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight font-headline">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          Tinjauan real-time sistem hidroponik Anda.
        </p>
      </div>
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suhu Udara</CardTitle>
            <Thermometer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sensorData.airTemperature}°C</div>
            <div className="flex items-center text-xs text-muted-foreground">
                <span className={`h-2 w-2 rounded-full mr-1 ${airTempStatus.className}`}></span>
                {airTempStatus.label}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Kelembapan Udara</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sensorData.humidity}%</div>
            <div className="flex items-center text-xs text-muted-foreground">
                <span className={`h-2 w-2 rounded-full mr-1 ${humidityStatus.className}`}></span>
                {humidityStatus.label}
            </div>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suhu Air</CardTitle>
            <Thermometer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sensorData.waterTemperature}°C</div>
            <div className="flex items-center text-xs text-muted-foreground">
                <span className={`h-2 w-2 rounded-full mr-1 ${waterTempStatus.className}`}></span>
                {waterTempStatus.label}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">TDS Nutrisi (PPM)</CardTitle>
            <FlaskConical className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sensorData.tds}</div>
             <div className="flex items-center text-xs text-muted-foreground">
                <span className={`h-2 w-2 rounded-full mr-1 ${tdsStatus.className}`}></span>
                {tdsStatus.label}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Level Air</CardTitle>
            <Waves className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sensorData.waterLevel}%</div>
             <div className="flex items-center text-xs text-muted-foreground">
                <span className={`h-2 w-2 rounded-full mr-1 ${waterStatus.className}`}></span>
                {waterStatus.label}
            </div>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status Pompa</CardTitle>
            <Power className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
                 <Badge variant={pumpStatus === 'ON' ? 'default' : 'outline'} className="text-lg">
                    {pumpStatus}
                </Badge>
            </div>
             <p className="text-xs text-muted-foreground">Pompa nutrisi aktif/nonaktif</p>
          </CardContent>
        </Card>
      </div>

      <Card className="col-span-1 lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Status Sistem
          </CardTitle>
          <CardDescription>
            Skor kesehatan keseluruhan berdasarkan analisis data sensor.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Badge variant={overallStatus === "Aman" ? "default" : "destructive"} className="text-lg">
                {overallStatus === "Aman" ? <CheckCircle className="mr-2 h-5 w-5"/> : <AlertCircle className="mr-2 h-5 w-5"/>}
                {overallStatus}
            </Badge>
            <span className="text-2xl font-bold">{Math.round(fuzzyScore)}/100</span>
          </div>
          <Progress value={fuzzyScore} className="h-3" />
        </CardContent>
      </Card>
    </div>
  );
}
