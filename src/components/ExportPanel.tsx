import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Download, Settings2, FileSpreadsheet } from "lucide-react";
import {
  type Prospect,
  type CsvColumnMapping,
  DEFAULT_CRM_MAPPING,
} from "@/types/prospect";
import { prospectsToCsv, downloadCsv, generateCrmFilename } from "@/utils/csvExport";

interface ExportPanelProps {
  prospects: Prospect[];
  selectedIds: Set<string>;
  searchQuery?: string;
}

export function ExportPanel({ prospects, selectedIds, searchQuery }: ExportPanelProps) {
  const [mapping, setMapping] = useState<CsvColumnMapping>({ ...DEFAULT_CRM_MAPPING });
  const [mappingOpen, setMappingOpen] = useState(false);

  const exportTargets = selectedIds.size > 0
    ? prospects.filter((p) => selectedIds.has(p.id))
    : prospects;

  const handleExport = () => {
    if (exportTargets.length === 0) return;
    const csv = prospectsToCsv(exportTargets, mapping);
    const filename = generateCrmFilename(searchQuery);
    downloadCsv(csv, filename);
  };

  const updateMapping = (field: string, newHeader: string) => {
    setMapping((prev) => ({ ...prev, [field]: newHeader }));
  };

  const fieldLabels: Record<string, string> = {
    companyName: "Company Name",
    contactName: "Contact Name",
    title: "Job Title",
    email: "Email",
    phone: "Phone",
    "location.formatted": "Full Location",
    "location.city": "City",
    "location.state": "State",
    "location.country": "Country",
    industry: "Industry",
    companySize: "Company Size",
    website: "Website",
    description: "Notes/Description",
    relevanceScore: "Relevance Score",
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <FileSpreadsheet className="h-4 w-4" />
          Export
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          {selectedIds.size > 0
            ? `${selectedIds.size} prospect${selectedIds.size > 1 ? "s" : ""} selected`
            : `All ${prospects.length} prospects`}
        </p>

        <div className="flex gap-2">
          <Button
            onClick={handleExport}
            disabled={exportTargets.length === 0}
            className="flex-1"
          >
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>

          <Dialog open={mappingOpen} onOpenChange={setMappingOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="icon">
                <Settings2 className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>CSV Column Mapping</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">
                Customize the CSV column headers to match your CRM's import format.
              </p>
              <div className="space-y-3 pt-2">
                {Object.entries(mapping).map(([field, header]) => (
                  <div key={field} className="grid grid-cols-2 gap-2 items-center">
                    <Label className="text-xs text-muted-foreground">
                      {fieldLabels[field] || field}
                    </Label>
                    <Input
                      value={header}
                      onChange={(e) => updateMapping(field, e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMapping({ ...DEFAULT_CRM_MAPPING })}
                >
                  Reset to Defaults
                </Button>
                <Button size="sm" onClick={() => setMappingOpen(false)}>
                  Done
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}
