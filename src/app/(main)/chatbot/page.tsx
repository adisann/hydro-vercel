"use client";

import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { SendHorizonal, Leaf, X } from "lucide-react";
import { runAskChatbot } from "@/app/actions";
import { ChatMessages, type Message } from "@/components/chat-messages";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getDiagnosis, clearDiagnosis, chunkChatHistory, type DiagnosisData } from "@/lib/cookies";

const chatSchema = z.object({
  message: z.string().min(1, { message: "Pesan tidak boleh kosong." }),
});

const initialMessages: Message[] = [
  {
    who: "bot",
    message: "Halo! Saya HydroBot, asisten hidroponik Anda. Saya bisa membantu dengan:\n• Pertanyaan tentang nutrisi tanaman\n• Diagnosa dan penanganan penyakit\n• Tips perawatan hidroponik\n\nSaya juga mengingat percakapan kita!",
  },
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiagnosisData | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const form = useForm<z.infer<typeof chatSchema>>({
    resolver: zodResolver(chatSchema),
    defaultValues: {
      message: "",
    },
  });

  const viewport = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (viewport.current) {
      viewport.current.scrollTo({ top: viewport.current.scrollHeight, behavior: "smooth" });
    }
  }

  // Load diagnosis from cookie on mount
  useEffect(() => {
    const savedDiagnosis = getDiagnosis();
    if (savedDiagnosis) {
      setDiagnosis(savedDiagnosis);
      // Add context message about diagnosis
      setMessages(prev => [...prev, {
        who: "bot",
        message: `📋 **Diagnosis Terbaru Terdeteksi:**\n• Penyakit: ${savedDiagnosis.diseaseName}\n• Keparahan: ${savedDiagnosis.severity}\n\nAnda bisa bertanya lebih lanjut tentang diagnosis ini!`
      }]);
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isBotThinking]);

  const handleClearDiagnosis = () => {
    clearDiagnosis();
    setDiagnosis(null);
  };

  async function onSubmit(values: z.infer<typeof chatSchema>) {
    const userMessage: Message = { who: "user", message: values.message };
    setMessages((prev) => [...prev, userMessage]);
    setIsBotThinking(true);
    form.reset();

    try {
      // Build chat history with chunking (max ~2000 tokens)
      const allMessages = messages.map(m => ({
        role: m.who === 'user' ? 'user' as const : 'assistant' as const,
        content: m.message
      }));

      // Use chunking to limit context size
      const chatHistory = chunkChatHistory(allMessages, 2000);

      console.log("[Page] Chunked history:", chatHistory.length, "messages");

      const result = await runAskChatbot({
        question: values.message,
        chatHistory: chatHistory,
        latestDiagnosis: diagnosis ? {
          diseaseName: diagnosis.diseaseName,
          symptoms: diagnosis.symptoms,
          severity: diagnosis.severity,
          treatmentAdvice: diagnosis.treatmentAdvice
        } : undefined
      });

      const botMessage: Message = { who: "bot", message: result.answer };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        who: "bot",
        message: "Maaf, saya kesulitan terhubung. Silakan coba lagi.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsBotThinking(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center mb-4">
        <h1 className="text-lg font-semibold md:text-2xl">Asisten AI</h1>
      </div>

      {/* Diagnosis context alert */}
      {diagnosis && (
        <Alert className="mb-4 relative">
          <Leaf className="h-4 w-4" />
          <AlertTitle>Konteks Diagnosis Aktif</AlertTitle>
          <AlertDescription>
            <strong>{diagnosis.diseaseName}</strong> ({diagnosis.severity})
            <br />
            <span className="text-xs text-muted-foreground">
              Chatbot akan menggunakan ini sebagai konteks. Klik X untuk menghapus.
            </span>
          </AlertDescription>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 h-6 w-6"
            onClick={handleClearDiagnosis}
          >
            <X className="h-4 w-4" />
          </Button>
        </Alert>
      )}

      <Card className="flex-1 flex flex-col">
        <CardHeader>
          <CardTitle>HydroBot</CardTitle>
          <CardDescription>
            Pakar Hidroponik dengan memori percakapan
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col overflow-hidden">
          <ScrollArea className="flex-1 -mr-6" viewportRef={viewport}>
            <div className="pr-6">
              <ChatMessages messages={messages} isBotThinking={isBotThinking} />
            </div>
          </ScrollArea>
          <div className="mt-4">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="flex items-start gap-4"
              >
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input
                          autoComplete="off"
                          placeholder="Tanya tentang nutrisi, penyakit tanaman..."
                          {...field}
                          disabled={isBotThinking}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={isBotThinking || !form.formState.isValid}
                >
                  <SendHorizonal className="h-5 w-5" />
                  <span className="sr-only">Kirim Pesan</span>
                </Button>
              </form>
            </Form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
