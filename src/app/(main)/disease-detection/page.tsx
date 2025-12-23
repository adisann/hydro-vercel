"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, X, Leaf, Microscope, Syringe, AlertTriangle, MessageCircle } from "lucide-react";
import Image from "next/image";
import { runDetectPlantDisease } from "@/app/actions";
import { Skeleton } from "@/components/ui/skeleton";
import type { DetectPlantDiseaseOutput } from "@/ai/flows/plant-disease-detection";
import { ScrollArea } from "@/components/ui/scroll-area";
import { saveDiagnosis } from "@/lib/cookies";

export default function DiseaseDetectionPage() {
  const router = useRouter();
  const [preview, setPreview] = useState<string | null>(null);
  const [dataUri, setDataUri] = useState<string | null>(null);
  const [result, setResult] = useState<DetectPlantDiseaseOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit for GenAI
        toast({
          variant: "destructive",
          title: "Ukuran file terlalu besar",
          description: "Harap unggah gambar yang lebih kecil dari 4MB.",
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
        setDataUri(reader.result as string);
      };
      reader.readAsDataURL(file);
      setResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!dataUri) return;
    setIsLoading(true);
    setResult(null);
    try {
      const response = await runDetectPlantDisease({ photoDataUri: dataUri });
      if (response.success) {
        const data = response.data as DetectPlantDiseaseOutput;
        setResult(data);

        // Save diagnosis to cookie for chatbot context
        saveDiagnosis({
          diseaseName: data.diseaseName,
          symptoms: data.symptoms,
          severity: data.severity,
          treatmentAdvice: data.treatmentAdvice
        });

        toast({
          title: "Analisis Berhasil",
          description: "Diagnosis telah disimpan. Anda bisa lanjut konsultasi di chatbot.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Analisis Gagal",
          description: response.error,
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Terjadi Kesalahan",
        description: "Terjadi kesalahan tak terduga saat analisis.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveImage = () => {
    setPreview(null);
    setDataUri(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center mb-4">
        <h1 className="text-lg font-semibold md:text-2xl">Deteksi Penyakit</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 flex-1">
        <Card className="lg:col-span-3 flex flex-col">
          <CardHeader>
            <CardTitle>Unggah Gambar Tanaman</CardTitle>
            <CardDescription>
              Untuk hasil terbaik, gunakan foto yang jelas dari area yang terkena.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-4">
            {preview ? (
              <div className="relative group aspect-video">
                <Image
                  src={preview}
                  alt="Pratinjau tanaman"
                  fill
                  className="rounded-lg object-cover"
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={handleRemoveImage}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div
                className="flex flex-1 flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center cursor-pointer hover:bg-muted"
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadCloud className="w-10 h-10 text-muted-foreground" />
                <p className="mt-4 font-semibold">Klik untuk mengunggah</p>
                <p className="mt-1 text-xs text-muted-foreground">PNG, JPG, atau WEBP (maks 4MB)</p>
              </div>
            )}
            <Input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/png, image/jpeg, image/webp"
              onChange={handleFileChange}
            />
          </CardContent>
          <CardFooter>
            <Button onClick={handleAnalyze} disabled={!preview || isLoading} className="w-full">
              {isLoading ? "Menganalisis..." : "Analisis Tanaman"}
            </Button>
          </CardFooter>
        </Card>

        <Card className="lg:col-span-4 flex flex-col">
          <CardHeader>
            <CardTitle>Hasil Analisis</CardTitle>
            <CardDescription>
              Diagnosis kondisi tanaman Anda yang didukung AI.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="space-y-4 pr-6">
                {isLoading && <AnalysisSkeleton />}
                {!isLoading && !result && (
                  <div className="flex flex-col items-center justify-center text-center h-full min-h-48 text-muted-foreground">
                    <Microscope className="w-10 h-10" />
                    <p className="mt-4">Hasil akan muncul di sini setelah analisis.</p>
                  </div>
                )}
                {result && (
                  <div className="space-y-4">
                    <InfoCard icon={Leaf} title="Nama Penyakit" content={result.diseaseName} />
                    <InfoCard icon={Microscope} title="Gejala" content={result.symptoms} />
                    <InfoCard icon={AlertTriangle} title="Tingkat Keparahan" content={result.severity} />
                    <InfoCard icon={Syringe} title="Saran Penanganan" content={result.treatmentAdvice} />

                    <div className="pt-4 border-t">
                      <Button
                        onClick={() => router.push('/chatbot')}
                        className="w-full"
                        variant="outline"
                      >
                        <MessageCircle className="mr-2 h-4 w-4" />
                        Lanjut Konsultasi di Chatbot
                      </Button>
                      <p className="text-xs text-muted-foreground mt-2 text-center">
                        Diagnosis ini akan menjadi konteks untuk chatbot
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


function AnalysisSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
      <div className="flex items-start gap-4">
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/4" />
        </div>
      </div>
      <div className="flex items-start gap-4">
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-2/5" />
        </div>
      </div>
      <div className="flex items-start gap-4">
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    </div>
  )
}

function InfoCard({ icon: Icon, title, content }: { icon: React.ElementType, title: string, content: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted flex-shrink-0">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted-foreground">{content}</p>
      </div>
    </div>
  )
}
