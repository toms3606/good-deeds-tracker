import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowUpDown, Eye, Search, Users } from "lucide-react";
import type { Prospect } from "@/types/prospect";

interface ProspectTableProps {
  prospects: Prospect[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onSelectAll: (selected: boolean) => void;
  onViewProspect: (prospect: Prospect) => void;
}

type SortField = "companyName" | "contactName" | "relevanceScore" | "location.formatted" | "industry";
type SortDir = "asc" | "desc";

export function ProspectTable({
  prospects,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onViewProspect,
}: ProspectTableProps) {
  const [sortField, setSortField] = useState<SortField>("relevanceScore");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [filter, setFilter] = useState("");

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const getValue = (p: Prospect, field: SortField): string | number => {
    if (field === "location.formatted") return p.location.formatted;
    return p[field as keyof Prospect] as string | number;
  };

  const filtered = prospects.filter((p) => {
    if (!filter) return true;
    const q = filter.toLowerCase();
    return (
      p.companyName.toLowerCase().includes(q) ||
      p.contactName.toLowerCase().includes(q) ||
      p.industry.toLowerCase().includes(q) ||
      p.location.formatted.toLowerCase().includes(q) ||
      p.title.toLowerCase().includes(q)
    );
  });

  const sorted = [...filtered].sort((a, b) => {
    const aVal = getValue(a, sortField);
    const bVal = getValue(b, sortField);
    const cmp = typeof aVal === "number" ? aVal - (bVal as number) : String(aVal).localeCompare(String(bVal));
    return sortDir === "asc" ? cmp : -cmp;
  });

  const allSelected = sorted.length > 0 && sorted.every((p) => selectedIds.has(p.id));

  const scoreColor = (score: number) => {
    if (score >= 80) return "bg-green-100 text-green-800";
    if (score >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-gray-100 text-gray-800";
  };

  const SortButton = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-3 h-8"
      onClick={() => toggleSort(field)}
    >
      {children}
      <ArrowUpDown className="ml-1 h-3 w-3" />
    </Button>
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Results ({filtered.length})
          </CardTitle>
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Filter results..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={(checked) => onSelectAll(!!checked)}
                  />
                </TableHead>
                <TableHead><SortButton field="companyName">Company</SortButton></TableHead>
                <TableHead><SortButton field="contactName">Contact</SortButton></TableHead>
                <TableHead><SortButton field="industry">Industry</SortButton></TableHead>
                <TableHead><SortButton field="location.formatted">Location</SortButton></TableHead>
                <TableHead><SortButton field="relevanceScore">Score</SortButton></TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {prospects.length === 0
                      ? "Run a search to find prospects"
                      : "No results match your filter"}
                  </TableCell>
                </TableRow>
              ) : (
                sorted.map((prospect) => (
                  <TableRow key={prospect.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.has(prospect.id)}
                        onCheckedChange={() => onToggleSelect(prospect.id)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{prospect.companyName}</TableCell>
                    <TableCell>
                      <div>{prospect.contactName}</div>
                      <div className="text-xs text-muted-foreground">{prospect.title}</div>
                    </TableCell>
                    <TableCell>{prospect.industry}</TableCell>
                    <TableCell>{prospect.location.formatted}</TableCell>
                    <TableCell>
                      <Badge className={scoreColor(prospect.relevanceScore)} variant="secondary">
                        {prospect.relevanceScore}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onViewProspect(prospect)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
