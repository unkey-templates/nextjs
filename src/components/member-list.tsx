import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { MemberRole } from "@/lib/domain";
import { initials } from "@/lib/utils";

export type MemberRow = { id: string; name: string; email: string; role: MemberRole };

export function MemberList({ members }: { members: MemberRow[] }) {
  return (
    <ul className="grid max-w-2xl gap-2">
      {members.map((member) => (
        <li
          key={member.id}
          className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2"
        >
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>{initials(member.name)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">{member.name}</p>
              <p className="text-xs text-muted-foreground">{member.email}</p>
            </div>
          </div>
          <Badge variant="outline" className="capitalize">
            {member.role}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
