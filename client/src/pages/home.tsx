import { MessageSquare, Hash, Lock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { CreateRoomDialog } from "@/components/create-room-dialog";

export default function Home() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  return (
    <div className="h-full flex items-center justify-center bg-background">
      <div className="max-w-2xl mx-auto text-center px-6 space-y-8">
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 mb-4">
            <MessageSquare className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground">
            Welcome to Chatty
          </h1>
          <p className="text-lg text-muted-foreground max-w-md mx-auto">
            Connect with your team in real-time. Create rooms, share ideas, and collaborate
            seamlessly.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            size="lg"
            onClick={() => setCreateDialogOpen(true)}
            data-testid="button-get-started"
            className="gap-2"
          >
            <Hash className="w-5 h-5" />
            Create a Room
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 pt-12 border-t border-border">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto">
              <Hash className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground">Public Rooms</h3>
            <p className="text-sm text-muted-foreground">
              Create open spaces for team-wide discussions and collaboration
            </p>
          </div>
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground">Private Chats</h3>
            <p className="text-sm text-muted-foreground">
              Have private conversations with specific team members
            </p>
          </div>
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground">Real-time Updates</h3>
            <p className="text-sm text-muted-foreground">
              Messages appear instantly with live notifications
            </p>
          </div>
        </div>
      </div>

      <CreateRoomDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} />
    </div>
  );
}
