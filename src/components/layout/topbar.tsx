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
  return (
    <header className="h-16 border-b bg-card px-6 flex items-center justify-between ml-64 fixed top-0 right-0 left-64 z-10">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="flex items-center gap-3">
        {designation && (
          <Badge variant="secondary">{designation}</Badge>
        )}
        {userName && (
          <span className="text-sm font-medium">{userName}</span>
        )}
      </div>
    </header>
  );
}
