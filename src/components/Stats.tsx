
import React, { useEffect, useState } from 'react';
import { useDeeds } from '@/hooks/use-deeds';
import DeedCard from '@/components/DeedCard';
import { DeedStats, Deed } from '@/types/deed';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart } from '@/components/ui/line-chart';
import { HandHeart, TrendingUp, Calendar, Award, CalendarRange, Search } from 'lucide-react';
import { format, sub, isAfter, isBefore, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarUI } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const Stats: React.FC = () => {
  const [stats, setStats] = useState<DeedStats>({
    total: 0,
    byCategory: {},
    byMonth: {},
    byImpact: { small: 0, medium: 0, large: 0 }
  });
  
  const deeds = useDeeds();
  const [filteredDeeds, setFilteredDeeds] = useState<Deed[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  
  // Add status filter state
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending'>('all');
  
  // Add date range state
  const [dateRange, setDateRange] = useState<{
    from: Date;
    to: Date;
  }>({
    from: sub(new Date(), { months: 6 }),
    to: new Date()
  });
  
  // Add preset range selector state
  const [selectedRange, setSelectedRange] = useState<string>("6months");
  
  useEffect(() => {
    // Filter stats based on status
    let filteredDeedsForStats = deeds;
    if (statusFilter !== 'all') {
      filteredDeedsForStats = deeds.filter(deed => 
        statusFilter === 'completed' ? deed.completed : !deed.completed
      );
    }
    
    // Calculate stats using filtered deeds
    const filteredStats = calculateStats(filteredDeedsForStats);
    setStats(filteredStats);
  }, [statusFilter, deeds]);
  
  // Calculate stats based on filtered deeds
  const calculateStats = (deedsToCalculate: Deed[]): DeedStats => {
    const statResult: DeedStats = {
      total: deedsToCalculate.length,
      byCategory: {},
      byMonth: {},
      byImpact: { small: 0, medium: 0, large: 0 }
    };
    
    // Calculate categories, months, and impact stats
    deedsToCalculate.forEach(deed => {
      // Categories
      if (deed.category) {
        statResult.byCategory[deed.category] = (statResult.byCategory[deed.category] || 0) + 1;
      }
      
      // Months
      if (deed.date) {
        const monthKey = format(new Date(deed.date), 'yyyy-MM');
        statResult.byMonth[monthKey] = (statResult.byMonth[monthKey] || 0) + 1;
      }
      
      // Impact
      if (deed.impact) {
        statResult.byImpact[deed.impact as keyof typeof statResult.byImpact] += 1;
      }
    });
    
    return statResult;
  };
  
  // Filter deeds when search query or status filter changes
  useEffect(() => {
    let filtered = deeds.filter(deed => 
      deed.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deed.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deed.impact.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deed.recipient.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(deed => 
        statusFilter === 'completed' ? deed.completed : !deed.completed
      );
    }
    
    setFilteredDeeds(filtered);
  }, [searchQuery, deeds, statusFilter]);
  
  // A new search or filter starts at the first page; changing a deed keeps your place
  useEffect(() => setCurrentPage(1), [searchQuery, statusFilter]);
  
  // Handle preset range selection
  const handleRangeSelection = (range: string) => {
    setSelectedRange(range);
    const now = new Date();
    
    let from = now;
    switch (range) {
      case "30days":
        from = sub(now, { days: 30 });
        break;
      case "3months":
        from = sub(now, { months: 3 });
        break;
      case "6months":
        from = sub(now, { months: 6 });
        break;
      case "year":
        from = sub(now, { years: 1 });
        break;
      case "all":
        from = new Date(2000, 0, 1); // Very old date to include all
        break;
    }
    
    setDateRange({ from, to: now });
  };
  
  // Generate time series data for the line chart based on status filter
  const generateTimeSeriesData = () => {
    const startDate = dateRange.from;
    
    // Filter deeds based on status
    const filteredDeedsForChart = statusFilter === 'all' 
      ? deeds 
      : deeds.filter(deed => statusFilter === 'completed' ? deed.completed : !deed.completed);
    
    // Create a Map to store deeds count by date
    const deedsByDate = new Map<string, number>();
    
    // Get all months between start date and now
    const endDate = dateRange.to;
    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      const dateKey = format(currentDate, 'yyyy-MM-dd');
      deedsByDate.set(dateKey, 0);
      currentDate.setDate(currentDate.getDate() + 10); // Skip by 10 days for readable chart
    }
    
    // Count deeds for each date
    filteredDeedsForChart.forEach(deed => {
      // Assuming deed.date is ISO string
      if (deed.date) {
        const deedDate = new Date(deed.date);
        if (isAfter(deedDate, startDate) && isBefore(deedDate, endDate)) {
          const dateKey = format(deedDate, 'yyyy-MM-dd');
          const existing = deedsByDate.get(dateKey) || 0;
          deedsByDate.set(dateKey, existing + 1);
        }
      }
    });
    
    // Convert to array and sort by date
    return Array.from(deedsByDate.entries())
      .map(([date, count]) => ({
        date: parseISO(date),
        count: count
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  };
  
  const timeSeriesData = generateTimeSeriesData();
  
  const StatCard = ({ title, value, icon, className }: { title: string; value: number; icon: React.ReactNode; className?: string }) => (
    <Card className={`glass-card animate-scale-in ${className}`}>
      <CardContent className="flex justify-between items-center gap-2 p-4 md:p-6">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h2 className="text-3xl font-bold">{value}</h2>
        </div>
        <div className="hidden h-12 w-12 shrink-0 rounded-full bg-primary/10 md:flex items-center justify-center text-primary">
          {icon}
        </div>
      </CardContent>
    </Card>
  );
  
  // Calculate pagination
  const totalPages = Math.ceil(filteredDeeds.length / itemsPerPage);
  const page = Math.min(currentPage, Math.max(1, totalPages)); // deleting a deed can remove the last page
  const currentDeeds = filteredDeeds.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  
  const emptyMessage = deeds.length === 0 ? "No good deeds yet." : "No deeds match.";
  
  const getImpactBadgeClass = (impact: string) => {
    switch (impact) {
      case 'small':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'medium':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'large':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      default:
        return '';
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Line Chart at the top with Date Range Selector and Status Filter */}
      <Card className="glass-card animate-fade-in">
        <CardHeader className="flex flex-col space-y-4 p-4 md:p-6">
          <CardTitle className="text-lg md:text-2xl">Deeds over time</CardTitle>
          
          {/* Status filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <ToggleGroup 
              type="single" 
              value={statusFilter} 
              onValueChange={(value) => value && setStatusFilter(value as 'all' | 'completed' | 'pending')}
              className="grid grid-cols-3 rounded-lg bg-muted p-1"
            >
              <ToggleGroupItem value="all" className="h-11 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground md:h-9">All</ToggleGroupItem>
              <ToggleGroupItem value="completed" className="h-11 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground md:h-9">Completed</ToggleGroupItem>
              <ToggleGroupItem value="pending" className="h-11 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground md:h-9">Planned</ToggleGroupItem>
            </ToggleGroup>
            
            <div className="sm:ml-auto">
              <Select
                value={selectedRange}
                onValueChange={handleRangeSelection}
              >
                <SelectTrigger className="h-11 w-full sm:w-[150px] md:h-10" aria-label="Time period">
                  <SelectValue placeholder="Select range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30days">Last 30 days</SelectItem>
                  <SelectItem value="3months">Last 3 months</SelectItem>
                  <SelectItem value="6months">Last 6 months</SelectItem>
                  <SelectItem value="year">Last year</SelectItem>
                  <SelectItem value="all">All time</SelectItem>
                  <SelectItem value="custom">Custom range</SelectItem>
                </SelectContent>
              </Select>
              
              {selectedRange === "custom" && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="mt-2 flex w-full items-center gap-2">
                      <CalendarRange className="h-4 w-4" />
                      <span>
                        {format(dateRange.from, "MMM d, yyyy")} - {format(dateRange.to, "MMM d, yyyy")}
                      </span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <CalendarUI
                      mode="range"
                      defaultMonth={dateRange.from}
                      selected={{
                        from: dateRange.from,
                        to: dateRange.to,
                      }}
                      onSelect={(range) => {
                        if (range?.from && range?.to) {
                          setDateRange({ from: range.from, to: range.to });
                        }
                      }}
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-0 md:p-6 md:pt-0">
          <LineChart
            data={timeSeriesData}
            index="date"
            categories={["count"]}
            colors={["primary"]}
            yAxisWidth={30}
            showXAxis
            showYAxis
            showLegend={false}
            showAnimation
            valueFormatter={(value) => String(value)}
            className="aspect-[16/10] w-full md:aspect-[3/1]"
          />
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
        <StatCard
          title="Good deeds"
          value={stats.total}
          icon={<HandHeart className="h-6 w-6" />}
        />
        
        <StatCard
          title="Categories"
          value={Object.keys(stats.byCategory).length}
          icon={<TrendingUp className="h-6 w-6" />}
        />
        
        <StatCard
          title="Average per month"
          value={Object.keys(stats.byMonth).length > 0 
            ? Math.round(stats.total / Object.keys(stats.byMonth).length) 
            : 0}
          icon={<Calendar className="h-6 w-6" />}
        />
        
        <StatCard
          title="Large impact"
          value={stats.byImpact.large}
          icon={<Award className="h-6 w-6" />}
        />
      </div>
      
      {/* Deeds Table */}
      <Card className="glass-card animate-fade-in">
        <CardHeader className="flex flex-col gap-3 space-y-0 p-4 md:flex-row md:items-center md:justify-between md:p-6">
          <CardTitle className="text-lg md:text-2xl">All your deeds</CardTitle>
          <div className="relative md:w-64">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search deeds"
              aria-label="Search deeds"
              type="search"
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-0 md:p-6 md:pt-0">
          {/* Cards on phones, where a four-column table doesn't fit */}
          <div className="space-y-3 md:hidden">
            {currentDeeds.length === 0
              ? <p className="py-4 text-center text-muted-foreground">{emptyMessage}</p>
              : currentDeeds.map((deed) => <DeedCard key={deed.id} deed={deed} />)}
          </div>
          <div className="hidden rounded-md border md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Impact Level</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentDeeds.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                      {emptyMessage}
                    </TableCell>
                  </TableRow>
                ) : (
                  currentDeeds.map((deed) => (
                    <TableRow key={deed.id}>
                      <TableCell className="font-medium">{deed.title}</TableCell>
                      <TableCell>
                        {deed.category && <Badge variant="outline">{deed.category}</Badge>}
                      </TableCell>
                      <TableCell>
                        <Badge className={getImpactBadgeClass(deed.impact)}>
                          {deed.impact}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={deed.completed ? "default" : "outline"}>
                          {deed.completed ? "Completed" : "Planned"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <nav aria-label="Pages of deeds" className="mt-4 flex items-center justify-between gap-2">
              <Button variant="outline" disabled={page === 1} onClick={() => setCurrentPage(page - 1)}>Previous</Button>
              <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
              <Button variant="outline" disabled={page === totalPages} onClick={() => setCurrentPage(page + 1)}>Next</Button>
            </nav>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Stats;
