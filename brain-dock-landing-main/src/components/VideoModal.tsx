import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const VideoModal = ({ isOpen, onClose }: VideoModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl p-0 bg-card/95 backdrop-blur-xl border-border/50 overflow-hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>BrainDock Demo Video</DialogTitle>
        </DialogHeader>
        <div className="aspect-video w-full bg-secondary/50 flex items-center justify-center">
          {/* Placeholder demo video - replace with actual video embed */}
          <div className="text-center p-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
              <div className="w-0 h-0 border-l-[24px] border-l-primary border-y-[14px] border-y-transparent ml-2" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Demo Video Coming Soon
            </h3>
            <p className="text-muted-foreground max-w-md">
              Watch how BrainDock transforms your reading into lasting knowledge with AI-powered concepts, memory maps, and quizzes.
            </p>
          </div>
          {/* When you have a real video, replace the above with:
          <iframe
            className="w-full h-full"
            src="https://www.youtube.com/embed/YOUR_VIDEO_ID"
            title="BrainDock Demo"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
          */}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VideoModal;
