import { Badge } from "@/components/ui/badge";

interface TopbarProps {
  title?: string;
  userName?: string | null;
  designation?: string | null;
}

export default function Topbar({
  title = "Dashboard",
  userName,
  designation,
}: TopbarProps) {
  // Derive initials for avatar
  const initials = (userName ?? "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="h-16 border-b border-border/60 bg-card/95 backdrop-blur-sm px-6 flex items-center justify-between ml-64 fixed top-0 right-0 left-64 z-10 shadow-sm">
      <div className="flex items-center gap-3">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
      </div>
      <div className="flex items-center gap-3">
        {designation && (
          <Badge
            variant="secondary"
            className="bg-primary/10 text-primary border-primary/20 font-medium hidden sm:flex"
          >
            {designation}
          </Badge>
        )}
        {userName && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground hidden md:block">
              {userName}
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold select-none">
              {initials}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
