export interface Prospect {
  id: string;
  companyName: string;
  contactName: string;
  title: string;
  email: string;
  phone: string;
  location: NormalizedLocation;
  industry: string;
  companySize: string;
  website: string;
  description: string;
  relevanceScore: number;
}

export interface NormalizedLocation {
  city: string;
  state: string;
  country: string;
  formatted: string;
}

export interface SearchCriteria {
  industry: string;
  location: string;
  companySize: string;
  keywords: string;
  resultCount: number;
}

export interface SearchResult {
  prospects: Prospect[];
  query: SearchCriteria;
  timestamp: string;
}

export interface CsvColumnMapping {
  [prospectField: string]: string;
}

export const DEFAULT_CRM_MAPPING: CsvColumnMapping = {
  companyName: "Company",
  contactName: "Full Name",
  title: "Job Title",
  email: "Email",
  phone: "Phone",
  "location.formatted": "Location",
  "location.city": "City",
  "location.state": "State",
  "location.country": "Country",
  industry: "Industry",
  companySize: "Company Size",
  website: "Website",
  description: "Notes",
  relevanceScore: "Score",
};

export const COMPANY_SIZES = [
  "1-10",
  "11-50",
  "51-200",
  "201-500",
  "501-1000",
  "1001-5000",
  "5000+",
  "Any",
] as const;

export const INDUSTRIES = [
  "Technology",
  "Healthcare",
  "Finance & Banking",
  "Real Estate",
  "Manufacturing",
  "Retail & E-commerce",
  "Education",
  "Construction",
  "Legal Services",
  "Marketing & Advertising",
  "Hospitality & Tourism",
  "Energy & Utilities",
  "Transportation & Logistics",
  "Agriculture",
  "Nonprofit",
  "Other",
] as const;
