import { useEffect, useRef, useState } from "react";
import { useParams } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Room, MessageWithSender } from "@shared/schema";
import { MessageBubble } from "@/components/message-bubble";
import { MessageInput } from "@/components/message-input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Hash, Lock, Users, MoreVertical } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useSocket } from "@/lib/socket";
import { formatDistanceToNow, format, isToday, isYesterday } from "date-fns";

export default function ChatRoom() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const socket = useSocket();
  const queryClient = useQueryClient();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  const { data: room, isLoading: roomLoading } = useQuery<Room>({
    queryKey: ["/api/rooms", roomId],
    enabled: !!roomId,
  });

  const { data: messages, isLoading: messagesLoading } = useQuery<MessageWithSender[]>({
    queryKey: ["/api/rooms", roomId, "messages"],
    enabled: !!roomId,
  });

  useEffect(() => {
    if (!socket || !roomId) return;

    socket.emit("room:join", roomId);

    socket.on("message:new", (newMessage: MessageWithSender) => {
      queryClient.setQueryData(
        ["/api/rooms", roomId, "messages"],
        (old: MessageWithSender[] = []) => {
          if (old.some((m) => m.id === newMessage.id)) {
            return old;
          }
          return [...old, newMessage];
        }
      );

      queryClient.invalidateQueries({ queryKey: ["/api/rooms"] });
    });

    return () => {
      socket.emit("room:leave", roomId);
      socket.off("message:new");
    };
  }, [socket, roomId, queryClient]);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, autoScroll]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    setAutoScroll(isAtBottom);
  };

  const groupMessages = (msgs: MessageWithSender[] = []) => {
    const grouped: { date: string; messages: MessageWithSender[][] }[] = [];
    let currentDate = "";
    let currentGroup: MessageWithSender[] = [];
    let lastSenderId: string | null = null;
    let lastTimestamp: number = 0;

    msgs.forEach((msg) => {
      const msgDate = format(new Date(msg.createdAt), "yyyy-MM-dd");
      const msgTime = new Date(msg.createdAt).getTime();

      if (msgDate !== currentDate) {
        if (currentGroup.length > 0) {
          const lastDateGroup = grouped[grouped.length - 1];
          if (lastDateGroup) {
            lastDateGroup.messages.push(currentGroup);
          }
          currentGroup = [];
        }
        grouped.push({ date: msgDate, messages: [] });
        currentDate = msgDate;
        lastSenderId = null;
      }

      const shouldGroup =
        msg.senderId === lastSenderId && msgTime - lastTimestamp < 120000;

      if (!shouldGroup && currentGroup.length > 0) {
        grouped[grouped.length - 1].messages.push(currentGroup);
        currentGroup = [];
      }

      currentGroup.push(msg);
      lastSenderId = msg.senderId;
      lastTimestamp = msgTime;
    });

    if (currentGroup.length > 0) {
      grouped[grouped.length - 1]?.messages.push(currentGroup);
    }

    return grouped;
  };

  const formatDateDivider = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return "Today";
    if (isYesterday(date)) return "Yesterday";
    return format(date, "MMMM d, yyyy");
  };

  const groupedMessages = groupMessages(messages);

  if (roomLoading) {
    return (
      <div className="h-full flex flex-col">
        <div className="h-14 border-b border-border px-4 flex items-center gap-3">
          <Skeleton className="w-5 h-5" />
          <Skeleton className="h-5 w-32" />
        </div>
        <div className="flex-1 p-4 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-16 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        <p>Room not found</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Room Header */}
      <header className="h-14 border-b border-border px-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {room.isPrivate ? (
            <Lock className="w-5 h-5 text-muted-foreground flex-shrink-0" />
          ) : (
            <Hash className="w-5 h-5 text-muted-foreground flex-shrink-0" />
          )}
          <div className="min-w-0">
            <h1 className="font-semibold text-foreground truncate" data-testid="text-room-name">
              {room.name}
            </h1>
            {room.description && (
              <p className="text-xs text-muted-foreground truncate">
                {room.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button size="icon" variant="ghost" data-testid="button-room-info">
            <Users className="w-5 h-5" />
          </Button>
          <Button size="icon" variant="ghost" data-testid="button-room-menu">
            <MoreVertical className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Messages Area */}
      <ScrollArea
        className="flex-1"
        ref={scrollRef}
        onScroll={handleScroll}
      >
        <div className="p-4 space-y-6">
          {messagesLoading ? (
            <>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-16 w-2/3" />
                </div>
              ))}
            </>
          ) : groupedMessages.length > 0 ? (
            groupedMessages.map((dateGroup, dateIdx) => (
              <div key={dateIdx} className="space-y-6">
                {/* Date Divider */}
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs font-medium text-muted-foreground px-3 py-1 rounded-full bg-muted">
                    {formatDateDivider(dateGroup.date)}
                  </span>
                  <div className="flex-1 h-px bg-border" />
                </div>

                {/* Message Groups */}
                {dateGroup.messages.map((group, groupIdx) => (
                  <div key={groupIdx} className="space-y-1">
                    {group.map((msg, msgIdx) => (
                      <MessageBubble
                        key={msg.id}
                        message={msg}
                        isOwn={msg.senderId === user?.id}
                        showAvatar={msgIdx === 0}
                        showSender={msgIdx === 0}
                      />
                    ))}
                  </div>
                ))}
              </div>
            ))
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center text-muted-foreground space-y-2">
                <p className="text-sm">No messages yet</p>
                <p className="text-xs">Be the first to say something!</p>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Message Input */}
      <div className="border-t border-border p-4 flex-shrink-0">
        <MessageInput roomId={roomId!} />
      </div>
    </div>
  );
}
