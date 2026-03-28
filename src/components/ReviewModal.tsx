import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  Briefcase,
  Users,
  FileText,
} from "lucide-react";
import type { Prospect } from "@/types/prospect";

interface ReviewModalProps {
  prospect: Prospect | null;
  open: boolean;
  onClose: () => void;
}

export function ReviewModal({ prospect, open, onClose }: ReviewModalProps) {
  if (!prospect) return null;

  const scoreColor = (score: number) => {
    if (score >= 80) return "bg-green-100 text-green-800";
    if (score >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-gray-100 text-gray-800";
  };

  const Field = ({
    icon: Icon,
    label,
    value,
  }: {
    icon: any;
    label: string;
    value: string;
  }) => (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-sm">{value || "—"}</div>
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Building2 className="h-5 w-5" />
            {prospect.companyName}
            <Badge className={scoreColor(prospect.relevanceScore)} variant="secondary">
              Score: {prospect.relevanceScore}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <Field icon={User} label="Contact" value={prospect.contactName} />
            <Field icon={Briefcase} label="Title" value={prospect.title} />
            <Field icon={Mail} label="Email" value={prospect.email} />
            <Field icon={Phone} label="Phone" value={prospect.phone} />
            <Field icon={MapPin} label="Location" value={prospect.location.formatted} />
            <Field icon={Users} label="Company Size" value={`${prospect.companySize} employees`} />
            <Field icon={Globe} label="Website" value={prospect.website} />
            <Field icon={Briefcase} label="Industry" value={prospect.industry} />
          </div>

          <Separator />

          <div className="flex items-start gap-3">
            <FileText className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
            <div>
              <div className="text-xs text-muted-foreground">Notes</div>
              <div className="text-sm">{prospect.description}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
