# WML Prospecting Tool

AI-powered B2B lead search tool using the Claude API.

## Features

- **AI-Powered Search**: Uses Claude to generate realistic prospect leads based on industry, location, company size, and custom keywords
- **Results Table**: Sortable, filterable table with relevance scoring
- **Review Modal**: Detailed view of individual prospects
- **Location Normalization**: Standardizes city/state/country formatting
- **CSV Export**: Export to CSV with customizable column mapping for CRM import
- **API Key Management**: Securely store your Anthropic API key locally

## Setup

```bash
npm install
```

## Development

Run both the API server and Vite dev server:

```bash
npm run dev:full
```

Or run them separately:

```bash
# Terminal 1: API proxy server (port 3001)
npm run server

# Terminal 2: Vite dev server (port 8080)
npm run dev
```

## Usage

1. Enter your Anthropic API key in the sidebar
2. Fill in search criteria (industry, location, company size, keywords)
3. Click "Find Prospects" to run an AI-powered search
4. Review results in the table — click the eye icon for details
5. Select prospects and export to CSV for your CRM

## Architecture

- **Frontend**: React + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Express server proxying Claude API calls (avoids CORS issues)
- **Vite**: Dev server with proxy to backend for seamless development
