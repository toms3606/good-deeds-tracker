import { useState, useCallback } from "react";
import { SearchForm } from "@/components/SearchForm";
import { ProspectTable } from "@/components/ProspectTable";
import { ReviewModal } from "@/components/ReviewModal";
import { ExportPanel } from "@/components/ExportPanel";
import { ApiKeySetup } from "@/components/ApiKeySetup";
import { normalizeLocation } from "@/utils/locationNormalizer";
import type { Prospect, SearchCriteria } from "@/types/prospect";
import { toast } from "sonner";

function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}

export default function SearchPage() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("wml_api_key") || "");
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [reviewProspect, setReviewProspect] = useState<Prospect | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastQuery, setLastQuery] = useState("");

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem("wml_api_key", key);
    toast.success("API key saved");
  };

  const handleSearch = useCallback(
    async (criteria: SearchCriteria) => {
      if (!apiKey) {
        toast.error("Please set your Anthropic API key first");
        return;
      }

      setIsLoading(true);
      setSelectedIds(new Set());
      setLastQuery(
        [criteria.industry, criteria.location, criteria.keywords]
          .filter(Boolean)
          .join(" ")
      );

      try {
        const response = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ criteria, apiKey }),
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || `Search failed (${response.status})`);
        }

        const data = await response.json();
        const rawProspects = data.prospects || [];

        const normalized: Prospect[] = rawProspects.map((p: any) => ({
          id: generateId(),
          companyName: p.companyName || "",
          contactName: p.contactName || "",
          title: p.title || "",
          email: p.email || "",
          phone: p.phone || "",
          location: normalizeLocation(
            [p.city, p.state, p.country].filter(Boolean).join(", ")
          ),
          industry: p.industry || "",
          companySize: p.companySize || "",
          website: p.website || "",
          description: p.description || "",
          relevanceScore: Number(p.relevanceScore) || 50,
        }));

        setProspects(normalized);
        toast.success(`Found ${normalized.length} prospects`);
      } catch (err: any) {
        console.error("Search error:", err);
        toast.error(err.message || "Search failed");
      } finally {
        setIsLoading(false);
      }
    },
    [apiKey]
  );

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedIds(new Set(prospects.map((p) => p.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="space-y-6">
          <ApiKeySetup apiKey={apiKey} onSave={handleSaveApiKey} />
          {prospects.length > 0 && (
            <ExportPanel
              prospects={prospects}
              selectedIds={selectedIds}
              searchQuery={lastQuery}
            />
          )}
        </div>

        {/* Main content */}
        <div className="lg:col-span-3 space-y-6">
          <SearchForm onSearch={handleSearch} isLoading={isLoading} />
          <ProspectTable
            prospects={prospects}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onSelectAll={handleSelectAll}
            onViewProspect={setReviewProspect}
          />
        </div>
      </div>

      <ReviewModal
        prospect={reviewProspect}
        open={!!reviewProspect}
        onClose={() => setReviewProspect(null)}
      />
    </div>
  );
}
