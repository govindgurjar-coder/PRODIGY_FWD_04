import { MessageWithSender } from "@shared/schema";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  message: MessageWithSender;
  isOwn: boolean;
  showAvatar: boolean;
  showSender: boolean;
}

export function MessageBubble({ message, isOwn, showAvatar, showSender }: MessageBubbleProps) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div
      className={cn(
        "flex gap-3 group",
        isOwn ? "justify-end" : "justify-start"
      )}
      data-testid={`message-${message.id}`}
    >
      {!isOwn && (
        <div className="flex-shrink-0">
          {showAvatar ? (
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                {getInitials(message.sender.name)}
              </AvatarFallback>
            </Avatar>
          ) : (
            <div className="w-8" />
          )}
        </div>
      )}

      <div className={cn("flex flex-col gap-1 max-w-lg", isOwn && "items-end")}>
        {showSender && !isOwn && (
          <span className="text-xs font-medium text-foreground px-1">
            {message.sender.name}
          </span>
        )}
        <div
          className={cn(
            "rounded-lg px-4 py-2 break-words",
            isOwn
              ? "bg-primary text-primary-foreground rounded-br-sm"
              : "bg-card border border-card-border rounded-bl-sm"
          )}
        >
          <p className={cn("text-sm leading-relaxed", isOwn ? "text-primary-foreground" : "text-card-foreground")}>
            {message.content}
          </p>
        </div>
        <span
          className={cn(
            "text-xs text-muted-foreground font-mono px-1 opacity-0 group-hover:opacity-100 transition-opacity",
            isOwn && "text-right"
          )}
        >
          {format(new Date(message.createdAt), "h:mm a")}
        </span>
      </div>

      {isOwn && <div className="flex-shrink-0 w-8" />}
    </div>
  );
}
