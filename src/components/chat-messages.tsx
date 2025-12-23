"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";

export type Message = {
  who: "user" | "bot";
  message: string;
};

export function ChatMessages({
  messages,
  isBotThinking,
}: {
  messages: Message[];
  isBotThinking: boolean;
}) {
  return (
    <div className="flex-1 space-y-6 overflow-y-auto rounded-xl bg-card p-4 text-sm leading-6 shadow-sm sm:text-base sm:leading-7">
      {messages.map((message, index) => (
        <div
          key={index}
          className={cn(
            "flex items-start gap-4",
            message.who === "user" && "justify-end"
          )}
        >
          {message.who === "bot" && (
            <Avatar className="h-8 w-8 border">
              <div className="flex h-full w-full items-center justify-center bg-primary">
                <Bot className="h-5 w-5 text-primary-foreground" />
              </div>
            </Avatar>
          )}

          <div
            className={cn(
              "max-w-[80%] rounded-xl px-4 py-2",
              message.who === "user"
                ? "bg-primary text-primary-foreground"
                : "bg-muted"
            )}
          >
            {message.message}
          </div>

          {message.who === "user" && (
            <Avatar className="h-8 w-8 border">
              <div className="flex h-full w-full items-center justify-center">
                <User className="h-5 w-5 text-muted-foreground" />
              </div>
            </Avatar>
          )}
        </div>
      ))}
      {isBotThinking && (
        <div className="flex items-start gap-4">
          <Avatar className="h-8 w-8 border">
            <div className="flex h-full w-full items-center justify-center bg-primary">
              <Bot className="h-5 w-5 text-primary-foreground" />
            </div>
          </Avatar>
          <div className="flex items-center space-x-2 rounded-xl bg-muted px-4 py-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-foreground/50 [animation-delay:-0.3s]"></span>
            <span className="h-2 w-2 animate-pulse rounded-full bg-foreground/50 [animation-delay:-0.15s]"></span>
            <span className="h-2 w-2 animate-pulse rounded-full bg-foreground/50"></span>
          </div>
        </div>
      )}
    </div>
  );
}
