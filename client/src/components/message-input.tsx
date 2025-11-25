import { useState, useRef, useEffect } from "react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Send, Paperclip, Smile } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertMessageSchema } from "@shared/schema";

interface MessageInputProps {
  roomId: string;
}

export function MessageInput({ roomId }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const validated = insertMessageSchema.parse({ content, roomId });
      return await apiRequest("POST", `/api/rooms/${roomId}/messages`, validated);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms", roomId, "messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/rooms"] });
      setMessage("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to send message",
        description: error.message || "Could not send message",
      });
    },
  });

  const handleSubmit = () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    sendMessageMutation.mutate(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 128) + "px";
    }
  }, [message]);

  return (
    <div className="flex gap-2 items-end">
      <Button
        size="icon"
        variant="ghost"
        data-testid="button-attach-file"
        className="flex-shrink-0"
      >
        <Paperclip className="w-5 h-5" />
      </Button>

      <div className="flex-1 relative">
        <Textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="min-h-12 max-h-32 resize-none pr-10"
          data-testid="input-message"
          disabled={sendMessageMutation.isPending}
          rows={1}
        />
        <Button
          size="icon"
          variant="ghost"
          className="absolute right-2 bottom-2"
          data-testid="button-emoji"
        >
          <Smile className="w-5 h-5" />
        </Button>
      </div>

      <Button
        size="icon"
        onClick={handleSubmit}
        disabled={!message.trim() || sendMessageMutation.isPending}
        data-testid="button-send-message"
        className="flex-shrink-0"
      >
        <Send className="w-5 h-5" />
      </Button>
    </div>
  );
}
