import { Bot } from "lucide-react";

export const TypingIndicator = () => {
  return (
    <div className="flex items-end gap-2 animate-fade-in-up">
      <div className="w-9 h-9 rounded-full gradient-bot flex items-center justify-center shadow-glow shrink-0">
        <Bot className="w-5 h-5 text-primary-foreground" />
      </div>
      <div className="chat-bubble-bot flex items-center gap-1.5 py-4">
        <span className="w-2 h-2 rounded-full bg-primary typing-dot" />
        <span className="w-2 h-2 rounded-full bg-pink typing-dot" />
        <span className="w-2 h-2 rounded-full bg-accent typing-dot" />
      </div>
    </div>
  );
};
