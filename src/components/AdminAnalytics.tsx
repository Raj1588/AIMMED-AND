import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3, Users, TrendingUp, Calendar, CalendarDays, Filter, 
  ArrowUpDown, Shield, UserCheck, CreditCard, Activity
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Legend, LineChart, Line
} from "recharts";

interface DailyUserAnalytics {
  analytics_date: string;
  user_id: string;
  user_name: string;
  user_email: string;
  user_role: string;
  patients_added: number;
  appointments_created: number;
  subscription_plan: string;
  subscription_status: string;
}

interface UserSummary {
  user_id: string;
  user_name: string;
  user_email: string;
  user_role: string;
  total_patients: number;
  total_appointments: number;
  subscription_plan: string;
  subscription_status: string;
}

interface AnalyticsSummary {
  totalPatients: number;
  totalAppointments: number;
  todayPatients: number;
  todayAppointments: number;
  activeSubscriptions: number;
  trialSubscriptions: number;
  totalRevenue: number;
}

type SortField = 'patients_added' | 'appointments_created' | 'analytics_date' | 'user_name';
type SortOrder = 'asc' | 'desc';

export const AdminAnalytics = () => {
  const [dailyAnalytics, setDailyAnalytics] = useState<DailyUserAnalytics[]>([]);
  const [userSummary, setUserSummary] = useState<UserSummary[]>([]);
  const [summary, setSummary] = useState<AnalyticsSummary>({
    totalPatients: 0,
    totalAppointments: 0,
    todayPatients: 0,
    todayAppointments: 0,
    activeSubscriptions: 0,
    trialSubscriptions: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [userFilter, setUserFilter] = useState<string>("");
  const [users, setUsers] = useState<{ id: string; name: string }[]>([]);
  const [sortField, setSortField] = useState<SortField>('analytics_date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const { toast } = useToast();

  useEffect(() => {
    fetchUsers();
    fetchAnalytics();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('user_id, full_name')
        .order('full_name');
      
      if (error) throw error;
      setUsers(data?.map(u => ({ id: u.user_id, name: u.full_name || 'Unknown' })) || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);

      // Build RPC parameters
      const params: Record<string, unknown> = {
        p_start_date: startDate,
        p_end_date: endDate,
      };
      if (userFilter) params.p_user_id = userFilter;

      // Fetch daily analytics
      const { data: dailyData, error: dailyError } = await supabase
        .rpc('get_daily_user_analytics', params);

      if (dailyError) {
        console.error('Daily analytics error:', dailyError);
        throw dailyError;
      }

      // Fetch user summary
      const { data: summaryData, error: summaryError } = await supabase
        .rpc('get_user_summary_analytics', params);

      if (summaryError) {
        console.error('Summary error:', summaryError);
        throw summaryError;
      }

      // Fetch overall summary stats
      const { data: overallData, error: overallError } = await supabase
        .rpc('get_admin_analytics', params);

      if (overallError) {
        console.error('Overall analytics error:', overallError);
        throw overallError;
      }

      const overall = overallData as {
        patients: { total: number; today: number };
        appointments: { total: number; today: number };
        subscriptions: { total_active: number; total_trial: number; total_revenue: number };
      };

      setDailyAnalytics((dailyData as DailyUserAnalytics[]) || []);
      setUserSummary((summaryData as UserSummary[]) || []);
      setSummary({
        totalPatients: overall?.patients?.total || 0,
        totalAppointments: overall?.appointments?.total || 0,
        todayPatients: overall?.patients?.today || 0,
        todayAppointments: overall?.appointments?.today || 0,
        activeSubscriptions: overall?.subscriptions?.total_active || 0,
        trialSubscriptions: overall?.subscriptions?.total_trial || 0,
        totalRevenue: overall?.subscriptions?.total_revenue || 0,
      });

    } catch (error: unknown) {
      console.error('Fetch error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load analytics data. Make sure you have admin access.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = () => {
    fetchAnalytics();
  };

  const handleClearFilters = () => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    setStartDate(thirtyDaysAgo.toISOString().split('T')[0]);
    setEndDate(new Date().toISOString().split('T')[0]);
    setUserFilter("");
    setTimeout(fetchAnalytics, 100);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const sortedDailyAnalytics = [...dailyAnalytics].sort((a, b) => {
    let aVal: string | number = a[sortField];
    let bVal: string | number = b[sortField];
    
    if (sortField === 'analytics_date') {
      aVal = new Date(a.analytics_date).getTime();
      bVal = new Date(b.analytics_date).getTime();
    }
    
    if (typeof aVal === 'string') {
      return sortOrder === 'asc' 
        ? aVal.localeCompare(bVal as string) 
        : (bVal as string).localeCompare(aVal);
    }
    
    return sortOrder === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
  });

  // Prepare chart data - aggregate by date
  const chartData = dailyAnalytics.reduce((acc, item) => {
    const existing = acc.find(d => d.date === item.analytics_date);
    if (existing) {
      existing.patients += item.patients_added;
      existing.appointments += item.appointments_created;
    } else {
      acc.push({
        date: item.analytics_date,
        patients: item.patients_added,
        appointments: item.appointments_created,
      });
    }
    return acc;
  }, [] as { date: string; patients: number; appointments: number }[]).sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'trial': return 'secondary';
      case 'expired': return 'destructive';
      default: return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Privacy Notice */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-4">
          <div className="flex items-center gap-2 text-blue-700">
            <Shield className="h-5 w-5" />
            <span className="font-medium">Privacy-Compliant Analytics</span>
          </div>
          <p className="text-sm text-blue-600 mt-1">
            This dashboard shows only aggregated counts. No patient names, contact details, or medical information is displayed.
          </p>
        </CardContent>
      </Card>

      {/* Filter Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Analytics Filters
          </CardTitle>
          <CardDescription>Filter by date range or specific user</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-5">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Filter by User</Label>
            <Select value={userFilter} onValueChange={(val) => setUserFilter(val === "all" ? "" : val)}>
              <SelectTrigger>
                <SelectValue placeholder="All users" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 flex items-end gap-2 md:col-span-2">
              <Button onClick={handleApplyFilters} className="flex-1">
                <Filter className="h-4 w-4 mr-2" />
                Apply Filters
              </Button>
              <Button variant="outline" onClick={handleClearFilters}>Clear</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalPatients}</div>
            <p className="text-xs text-muted-foreground">
              Today: <span className="font-semibold text-green-600">+{summary.todayPatients}</span>
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalAppointments}</div>
            <p className="text-xs text-muted-foreground">
              Today: <span className="font-semibold text-green-600">+{summary.todayAppointments}</span>
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Subscriptions</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.activeSubscriptions}</div>
            <p className="text-xs text-muted-foreground">
              Active | Trial: <span className="font-semibold">{summary.trialSubscriptions}</span>
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{summary.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">From active subscriptions</p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="daily" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="daily" className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4" />
            Daily Breakdown
          </TabsTrigger>
          <TabsTrigger value="summary" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            User Summary
          </TabsTrigger>
          <TabsTrigger value="trends" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Trends
          </TabsTrigger>
        </TabsList>

        {/* Daily Breakdown Tab */}
        <TabsContent value="daily" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Daily User Analytics
              </CardTitle>
              <CardDescription>
                Date-wise breakdown of patients added and appointments created per user (counts only - no PII)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead 
                        className="cursor-pointer hover:bg-muted"
                        onClick={() => handleSort('analytics_date')}
                      >
                        <div className="flex items-center gap-1">
                          Date
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer hover:bg-muted"
                        onClick={() => handleSort('user_name')}
                      >
                        <div className="flex items-center gap-1">
                          Doctor Name
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead 
                        className="cursor-pointer hover:bg-muted text-center"
                        onClick={() => handleSort('patients_added')}
                      >
                        <div className="flex items-center justify-center gap-1">
                          📌 Patients Added
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer hover:bg-muted text-center"
                        onClick={() => handleSort('appointments_created')}
                      >
                        <div className="flex items-center justify-center gap-1">
                          📅 Appointments Created
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead>💳 Subscription</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedDailyAnalytics.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No activity data found for the selected date range
                        </TableCell>
                      </TableRow>
                    ) : (
                      sortedDailyAnalytics.map((row, index) => (
                        <TableRow key={`${row.analytics_date}-${row.user_id}-${index}`}>
                          <TableCell className="font-medium">
                            {new Date(row.analytics_date).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{row.user_name || 'Unknown'}</div>
                              <div className="text-xs text-muted-foreground">{row.user_email}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{row.user_role}</Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className={`font-bold ${row.patients_added > 0 ? 'text-green-600' : 'text-muted-foreground'}`}>
                              {row.patients_added}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className={`font-bold ${row.appointments_created > 0 ? 'text-blue-600' : 'text-muted-foreground'}`}>
                              {row.appointments_created}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(row.subscription_status)}>
                              {row.subscription_plan}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Summary Tab */}
        <TabsContent value="summary" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                User Summary (Selected Period)
              </CardTitle>
              <CardDescription>
                Aggregated totals per user for the selected date range
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Doctor Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead className="text-center">📌 Total Patients</TableHead>
                      <TableHead className="text-center">📅 Total Appointments</TableHead>
                      <TableHead>💳 Subscription</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userSummary.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No user data found
                        </TableCell>
                      </TableRow>
                    ) : (
                      userSummary.map((user) => (
                        <TableRow key={user.user_id}>
                          <TableCell className="font-medium">{user.user_name || 'Unknown'}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{user.user_email}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{user.user_role}</Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-bold text-green-600">{user.total_patients}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-bold text-blue-600">{user.total_appointments}</span>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <Badge variant={getStatusBadgeVariant(user.subscription_status)}>
                                {user.subscription_plan}
                              </Badge>
                              <span className="text-xs text-muted-foreground capitalize">
                                {user.subscription_status}
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Daily Activity Trend
                </CardTitle>
                <CardDescription>
                  Patients and appointments over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                        fontSize={12}
                      />
                      <YAxis />
                      <Tooltip 
                        labelFormatter={(value) => new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="patients" stroke="#22c55e" name="Patients Added" strokeWidth={2} />
                      <Line type="monotone" dataKey="appointments" stroke="#3b82f6" name="Appointments Created" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                    No data available for the selected period
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Activity by User
                </CardTitle>
                <CardDescription>
                  Total activity per user in selected period
                </CardDescription>
              </CardHeader>
              <CardContent>
                {userSummary.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart 
                      data={userSummary.slice(0, 10).map(u => ({
                        name: u.user_name?.split(' ')[0] || 'Unknown',
                        patients: u.total_patients,
                        appointments: u.total_appointments,
                      }))}
                      layout="vertical"
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={80} fontSize={12} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="patients" fill="#22c55e" name="Patients" />
                      <Bar dataKey="appointments" fill="#3b82f6" name="Appointments" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                    No user data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
