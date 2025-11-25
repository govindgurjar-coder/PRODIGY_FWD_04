import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RoomWithDetails } from "@shared/schema";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { Plus, Search, Hash, Lock } from "lucide-react";
import { CreateRoomDialog } from "./create-room-dialog";
import { useLocation } from "wouter";
import { Skeleton } from "./ui/skeleton";
import { formatDistanceToNow } from "date-fns";

export function RoomList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [location, setLocation] = useLocation();

  const { data: rooms, isLoading } = useQuery<RoomWithDetails[]>({
    queryKey: ["/api/rooms"],
  });

  const filteredRooms = rooms?.filter((room) =>
    room.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentRoomId = location.split("/").pop();

  return (
    <div className="h-full flex flex-col">
      {/* Search and Create */}
      <div className="p-3 space-y-2 border-b border-sidebar-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            type="search"
            placeholder="Search rooms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-sidebar-accent border-sidebar-border"
            data-testid="input-search-rooms"
          />
        </div>
        <Button
          className="w-full gap-2"
          onClick={() => setCreateDialogOpen(true)}
          data-testid="button-create-room"
        >
          <Plus className="w-4 h-4" />
          Create Room
        </Button>
      </div>

      {/* Room List */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {isLoading ? (
            <>
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="p-3 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-full" />
                </div>
              ))}
            </>
          ) : filteredRooms && filteredRooms.length > 0 ? (
            filteredRooms.map((room) => (
              <button
                key={room.id}
                onClick={() => setLocation(`/room/${room.id}`)}
                data-testid={`button-room-${room.id}`}
                className={`
                  w-full text-left p-3 rounded-md transition-colors
                  hover-elevate active-elevate-2
                  ${
                    currentRoomId === room.id
                      ? "bg-sidebar-accent"
                      : ""
                  }
                `}
              >
                <div className="flex items-start gap-2">
                  <div className="mt-0.5">
                    {room.isPrivate ? (
                      <Lock className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <Hash className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2 mb-1">
                      <h3 className="font-semibold text-sm text-sidebar-foreground truncate">
                        {room.name}
                      </h3>
                      {room.lastMessage && (
                        <span className="text-xs text-muted-foreground flex-shrink-0 font-mono">
                          {formatDistanceToNow(new Date(room.lastMessage.createdAt), {
                            addSuffix: false,
                          })}
                        </span>
                      )}
                    </div>
                    {room.lastMessage ? (
                      <p className="text-xs text-muted-foreground truncate">
                        <span className="font-medium">
                          {room.lastMessage.sender.name}:
                        </span>{" "}
                        {room.lastMessage.content}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">No messages yet</p>
                    )}
                  </div>
                  {room.unreadCount && room.unreadCount > 0 && (
                    <div className="flex-shrink-0 bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center">
                      <span className="text-xs font-medium">{room.unreadCount}</span>
                    </div>
                  )}
                </div>
              </button>
            ))
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              <p className="text-sm">
                {searchQuery ? "No rooms found" : "No rooms yet"}
              </p>
              {!searchQuery && (
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => setCreateDialogOpen(true)}
                  className="mt-2"
                  data-testid="button-create-first-room"
                >
                  Create your first room
                </Button>
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      <CreateRoomDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} />
    </div>
  );
}
