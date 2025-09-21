import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("font-headline text-lg font-bold", className)}>
      CraftVerse AI
    </span>
  );
}
