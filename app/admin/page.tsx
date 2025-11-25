"use client";

import {useState, useEffect, useMemo} from "react";
import {useRouter} from "next/navigation";
import {
  ArrowLeft,
  Users,
  DollarSign,
  TrendingUp,
  Plus,
  Search,
  Edit,
  Trash2,
  Save,
  X,
  FileText,
  Shield,
  AlertTriangle,
  LogOut,
  Sparkles,
  Eye,
  BarChart3,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {useStore} from "@/lib/store";
import toast from "react-hot-toast";

export default function AdminPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<{
    id: string;
    code: string;
    name: string;
    debt: number;
    status: "paid" | "unpaid" | "partial";
    createdAt: string;
  } | null>(null);
  const [newCustomer, setNewCustomer] = useState({
    code: "",
    name: "",
    debt: "",
  });
  const [editDebt, setEditDebt] = useState("");
  const [autoGenerateCode, setAutoGenerateCode] = useState(true);
  const [isHydrated, setIsHydrated] = useState(false);

  // Zustand store
  const isAdminLoggedIn = useStore((state) => state.isAdminLoggedIn);
  const customers = useStore((state) => state.customers);
  const addCustomer = useStore((state) => state.addCustomer);
  const updateCustomer = useStore((state) => state.updateCustomer);
  const deleteCustomer = useStore((state) => state.deleteCustomer);
  const logoutAdmin = useStore((state) => state.logoutAdmin);
  const generateNextCustomerCode = useStore(
    (state) => state.generateNextCustomerCode
  );
  const getAllAuditLogs = useStore((state) => state.getAllAuditLogs);
  const getAuditLogsByCustomerCode = useStore(
    (state) => state.getAuditLogsByCustomerCode
  );

  const [displayedLogsCount, setDisplayedLogsCount] = useState(10);
  const [selectedCustomerForLog, setSelectedCustomerForLog] = useState<{
    code: string;
    name: string;
  } | null>(null);
  const [isCustomerLogDialogOpen, setIsCustomerLogDialogOpen] = useState(false);

  // Wait for Zustand to hydrate from localStorage
  // Use a small delay to ensure Zustand has finished hydrating
  useEffect(() => {
    // Use requestAnimationFrame to wait for next tick after mount
    const timer = setTimeout(() => {
      setIsHydrated(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Check authentication only after hydration
  useEffect(() => {
    if (isHydrated && !isAdminLoggedIn) {
      router.push("/admin/login");
    }
  }, [isHydrated, isAdminLoggedIn, router]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const totalDebt = customers.reduce((sum, c) => sum + c.debt, 0);
  const totalCustomers = customers.length;
  const paidCustomers = customers.filter((c) => c.status === "paid").length;
  const unpaidCustomers = customers.filter((c) => c.status === "unpaid").length;
  const partialCustomers = customers.filter(
    (c) => c.status === "partial"
  ).length;

  // Chart data - Status distribution
  const statusChartData = useMemo(
    () => [
      {name: "Đã thanh toán", value: paidCustomers, color: "#22c55e"},
      {name: "Thanh toán một phần", value: partialCustomers, color: "#eab308"},
      {name: "Chưa thanh toán", value: unpaidCustomers, color: "#ef4444"},
    ],
    [paidCustomers, partialCustomers, unpaidCustomers]
  );

  // Chart data - Top debt customers
  const topDebtCustomers = useMemo(
    () =>
      customers
        .filter((c) => c.debt > 0)
        .sort((a, b) => b.debt - a.debt)
        .slice(0, 5)
        .map((c) => ({
          name: c.name.length > 15 ? c.name.substring(0, 15) + "..." : c.name,
          debt: c.debt,
          code: c.code,
        })),
    [customers]
  );

  // Chart data - Payment history (last 7 days from audit logs)
  const paymentHistoryData = useMemo(() => {
    const logs = getAllAuditLogs().filter((log) => log.action === "payment");
    const last7Days = Array.from({length: 7}, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split("T")[0];
    });

    return last7Days.map((date) => {
      const dayLogs = logs.filter((log) => log.timestamp.startsWith(date));
      const totalAmount = dayLogs.reduce(
        (sum, log) => sum + (log.amount || 0),
        0
      );
      return {
        date: new Date(date).toLocaleDateString("vi-VN", {
          month: "short",
          day: "numeric",
        }),
        amount: totalAmount,
        count: dayLogs.length,
      };
    });
  }, [getAllAuditLogs]);

  // Chart data - Debt trend (from audit logs)
  const debtTrendData = useMemo(() => {
    const logs = getAllAuditLogs()
      .filter(
        (log) =>
          log.action === "add_customer" ||
          log.action === "update_debt" ||
          log.action === "payment"
      )
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

    let currentDebt = 0;
    const trend: {date: string; debt: number}[] = [];

    logs.forEach((log) => {
      if (log.action === "add_customer" && log.newValue) {
        currentDebt += log.newValue;
      } else if (log.action === "update_debt") {
        if (log.oldValue !== undefined && log.newValue !== undefined) {
          currentDebt = currentDebt - log.oldValue + log.newValue;
        }
      } else if (log.action === "payment" && log.amount) {
        currentDebt -= log.amount;
      }

      const date = new Date(log.timestamp).toLocaleDateString("vi-VN", {
        month: "short",
        day: "numeric",
      });
      trend.push({date, debt: Math.max(0, currentDebt)});
    });

    // Return last 10 data points
    return trend.slice(-10);
  }, [getAllAuditLogs]);

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddCustomer = () => {
    if (!newCustomer.name || !newCustomer.debt) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    const debt = parseInt(newCustomer.debt);
    if (isNaN(debt) || debt < 0) {
      toast.error("Số nợ không hợp lệ");
      return;
    }

    const code = autoGenerateCode
      ? generateNextCustomerCode()
      : newCustomer.code.trim();

    if (!code) {
      toast.error("Vui lòng nhập mã khách hàng hoặc bật tự động tạo");
      return;
    }

    // Check if code already exists
    if (!autoGenerateCode && customers.some((c) => c.code === code)) {
      toast.error("Mã khách hàng đã tồn tại");
      return;
    }

    addCustomer({
      code,
      name: newCustomer.name,
      debt: debt,
      status: debt === 0 ? "paid" : "unpaid",
    });

    toast.success("Thêm khách hàng thành công!");
    setIsAddDialogOpen(false);
    setNewCustomer({code: "", name: "", debt: ""});
    setAutoGenerateCode(true);
  };

  const handleEditCustomer = (customer: (typeof customers)[0]) => {
    setEditingCustomer(customer);
    setEditDebt(customer.debt.toString());
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (!editingCustomer) return;

    const debt = parseInt(editDebt);
    if (isNaN(debt) || debt < 0) {
      toast.error("Số nợ không hợp lệ");
      return;
    }

    const newStatus: "paid" | "unpaid" | "partial" =
      debt === 0 ? "paid" : debt < editingCustomer.debt ? "partial" : "unpaid";

    updateCustomer(editingCustomer.id, {
      debt: debt,
      status: newStatus,
    });

    toast.success("Cập nhật thành công!");
    setIsEditDialogOpen(false);
    setEditingCustomer(null);
    setEditDebt("");
  };

  const handleDeleteCustomer = (customer: (typeof customers)[0]) => {
    if (customer.debt > 0) {
      toast.error("Không thể xóa khách hàng còn nợ!");
      return;
    }

    if (!confirm(`Bạn có chắc muốn xóa khách hàng ${customer.name}?`)) {
      return;
    }

    deleteCustomer(customer.id);
    toast.success("Xóa khách hàng thành công!");
  };

  const handleLogout = () => {
    logoutAdmin();
    router.push("/admin/login");
    toast.success("Đã đăng xuất");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-500">Đã thanh toán</Badge>;
      case "partial":
        return <Badge className="bg-yellow-500">Thanh toán một phần</Badge>;
      default:
        return <Badge variant="destructive">Chưa thanh toán</Badge>;
    }
  };

  // Show loading while hydrating
  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Shield className="h-12 w-12 animate-pulse text-primary" />
          <p className="text-muted-foreground">Đang tải...</p>
        </div>
      </div>
    );
  }

  // Redirect if not logged in (will redirect in useEffect)
  if (!isAdminLoggedIn) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => router.push("/login")}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Quản Trị Hệ Thống</h1>
          </div>
          <Button variant="outline" onClick={handleLogout} className="gap-2">
            <LogOut className="h-4 w-4" />
            Đăng Xuất
          </Button>
        </div>

        {/* Dashboard Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Tổng Khách Hàng
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalCustomers}</div>
              <p className="text-xs text-muted-foreground">
                {paidCustomers} đã thanh toán, {unpaidCustomers} còn nợ
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tổng Nợ</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">
                {formatCurrency(totalDebt)}
              </div>
              <p className="text-xs text-muted-foreground">
                Tổng số nợ hiện tại
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Đã Thanh Toán
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {paidCustomers}
              </div>
              <p className="text-xs text-muted-foreground">
                Khách hàng đã thanh toán đủ
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Còn Nợ</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {unpaidCustomers +
                  customers.filter((c) => c.status === "partial").length}
              </div>
              <p className="text-xs text-muted-foreground">Khách hàng còn nợ</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Status Distribution Pie Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Phân Bố Trạng Thái Khách Hàng
              </CardTitle>
              <CardDescription>
                Tỷ lệ khách hàng theo trạng thái thanh toán
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({name, percent}) =>
                      `${name}: ${((percent || 0) * 100).toFixed(0)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Debt Customers Bar Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Top 5 Khách Hàng Nợ Nhiều Nhất
              </CardTitle>
              <CardDescription>
                Danh sách khách hàng có số nợ cao nhất
              </CardDescription>
            </CardHeader>
            <CardContent>
              {topDebtCustomers.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topDebtCustomers}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Bar dataKey="debt" fill="#ef4444" radius={[8, 8, 0, 0]}>
                      {topDebtCustomers.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            index === 0
                              ? "#dc2626"
                              : index === 1
                              ? "#ef4444"
                              : "#f87171"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                  Không có dữ liệu
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment History Line Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Lịch Sử Thanh Toán (7 Ngày Gần Nhất)
              </CardTitle>
              <CardDescription>
                Tổng số tiền thanh toán theo ngày
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={paymentHistoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#22c55e"
                    strokeWidth={2}
                    name="Số tiền (VND)"
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    name="Số giao dịch"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Debt Trend Area Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Xu Hướng Tổng Nợ
              </CardTitle>
              <CardDescription>
                Biến động tổng nợ theo thời gian
              </CardDescription>
            </CardHeader>
            <CardContent>
              {debtTrendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={debtTrendData}>
                    <defs>
                      <linearGradient
                        id="colorDebt"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#ef4444"
                          stopOpacity={0.8}
                        />
                        <stop
                          offset="95%"
                          stopColor="#ef4444"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Area
                      type="monotone"
                      dataKey="debt"
                      stroke="#ef4444"
                      fillOpacity={1}
                      fill="url(#colorDebt)"
                      name="Tổng nợ (VND)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                  Không có dữ liệu
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Customer Management */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Quản Lý Khách Hàng</CardTitle>
                <CardDescription>
                  Thêm, sửa, xóa và quản lý thông tin khách hàng
                </CardDescription>
              </div>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Thêm Khách Hàng
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Thêm Khách Hàng Mới</DialogTitle>
                    <DialogDescription>
                      Nhập thông tin khách hàng mới
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="flex items-center space-x-2 rounded-lg border p-3">
                      <input
                        type="checkbox"
                        id="auto-generate"
                        checked={autoGenerateCode}
                        onChange={(e) => {
                          setAutoGenerateCode(e.target.checked);
                          if (e.target.checked) {
                            setNewCustomer({...newCustomer, code: ""});
                          }
                        }}
                        className="h-4 w-4"
                      />
                      <Label
                        htmlFor="auto-generate"
                        className="flex items-center gap-2 cursor-pointer flex-1"
                      >
                        <Sparkles className="h-4 w-4 text-primary" />
                        <span>Tự động tạo mã khách hàng</span>
                      </Label>
                    </div>

                    {!autoGenerateCode && (
                      <div className="space-y-2">
                        <Label htmlFor="code">Mã Khách Hàng</Label>
                        <Input
                          id="code"
                          placeholder="KH001"
                          value={newCustomer.code}
                          onChange={(e) =>
                            setNewCustomer({
                              ...newCustomer,
                              code: e.target.value,
                            })
                          }
                        />
                      </div>
                    )}

                    {autoGenerateCode && (
                      <div className="space-y-2">
                        <Label>Mã Khách Hàng (Tự động)</Label>
                        <Input
                          value={generateNextCustomerCode()}
                          disabled
                          className="bg-muted"
                        />
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="name">Tên Khách Hàng</Label>
                      <Input
                        id="name"
                        placeholder="Nguyễn Văn A"
                        value={newCustomer.name}
                        onChange={(e) =>
                          setNewCustomer({...newCustomer, name: e.target.value})
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="debt">Số Nợ (VND)</Label>
                      <Input
                        id="debt"
                        type="number"
                        placeholder="0"
                        value={newCustomer.debt}
                        onChange={(e) =>
                          setNewCustomer({
                            ...newCustomer,
                            debt: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setIsAddDialogOpen(false)}
                    >
                      Hủy
                    </Button>
                    <Button onClick={handleAddCustomer}>
                      <Save className="mr-2 h-4 w-4" />
                      Lưu
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {/* Search */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Tìm kiếm theo mã hoặc tên..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Customers Table */}
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã</TableHead>
                    <TableHead>Tên</TableHead>
                    <TableHead>Số Nợ</TableHead>
                    <TableHead>Trạng Thái</TableHead>
                    <TableHead>Ngày Tạo</TableHead>
                    <TableHead>Log</TableHead>
                    <TableHead className="text-right">Thao Tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.length > 0 ? (
                    filteredCustomers.map((customer) => (
                      <TableRow key={customer.id}>
                        <TableCell className="font-medium">
                          {customer.code}
                        </TableCell>
                        <TableCell>{customer.name}</TableCell>
                        <TableCell className="font-semibold">
                          {formatCurrency(customer.debt)}
                        </TableCell>
                        <TableCell>{getStatusBadge(customer.status)}</TableCell>
                        <TableCell>
                          {new Date(customer.createdAt).toLocaleDateString(
                            "vi-VN"
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedCustomerForLog({
                                code: customer.code,
                                name: customer.name,
                              });
                              setIsCustomerLogDialogOpen(true);
                            }}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            Xem Log
                          </Button>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditCustomer(customer)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteCustomer(customer)}
                              disabled={customer.debt > 0}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="text-center py-8 text-muted-foreground"
                      >
                        Không tìm thấy khách hàng
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Audit Log */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Nhật Ký Hoạt Động
            </CardTitle>
            <CardDescription>
              Lịch sử các thao tác quản trị đã thực hiện (hiển thị{" "}
              {displayedLogsCount} log gần nhất)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Thời Gian</TableHead>
                    <TableHead>Hành Động</TableHead>
                    <TableHead>Mã KH</TableHead>
                    <TableHead>Tên KH</TableHead>
                    <TableHead>Người Thực Hiện</TableHead>
                    <TableHead>Chi Tiết</TableHead>
                    <TableHead>Số Tiền</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getAllAuditLogs()
                    .slice(0, displayedLogsCount)
                    .map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="text-sm">
                          {new Date(log.timestamp).toLocaleString("vi-VN", {
                            year: "numeric",
                            month: "2-digit",
                            day: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              log.action === "add_customer"
                                ? "bg-blue-50 text-blue-700 border-blue-200"
                                : log.action === "update_debt"
                                ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                : log.action === "delete_customer"
                                ? "bg-red-50 text-red-700 border-red-200"
                                : log.action === "payment"
                                ? "bg-green-50 text-green-700 border-green-200"
                                : "bg-gray-50 text-gray-700 border-gray-200"
                            }
                          >
                            {log.action === "add_customer"
                              ? "Thêm KH"
                              : log.action === "update_debt"
                              ? "Cập nhật nợ"
                              : log.action === "delete_customer"
                              ? "Xóa KH"
                              : log.action === "payment"
                              ? "Thanh toán"
                              : log.action === "login"
                              ? "Đăng nhập"
                              : "Đăng xuất"}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {log.customerCode || "-"}
                        </TableCell>
                        <TableCell>{log.customerName || "-"}</TableCell>
                        <TableCell>{log.admin}</TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-md">
                          {log.details}
                        </TableCell>
                        <TableCell className="font-semibold">
                          {log.amount
                            ? new Intl.NumberFormat("vi-VN", {
                                style: "currency",
                                currency: "VND",
                              }).format(log.amount)
                            : log.oldValue !== undefined &&
                              log.newValue !== undefined
                            ? `${log.oldValue.toLocaleString(
                                "vi-VN"
                              )} → ${log.newValue.toLocaleString("vi-VN")} VND`
                            : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
            {getAllAuditLogs().length > displayedLogsCount && (
              <div className="mt-4 text-center">
                <Button
                  variant="outline"
                  onClick={() => setDisplayedLogsCount((prev) => prev + 10)}
                >
                  Xem Thêm ({getAllAuditLogs().length - displayedLogsCount} log
                  còn lại)
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Customer Log Dialog */}
        <Dialog
          open={isCustomerLogDialogOpen}
          onOpenChange={setIsCustomerLogDialogOpen}
        >
          <DialogContent className="sm:max-w-6xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                Lịch Sử Hoạt Động - {selectedCustomerForLog?.name}
              </DialogTitle>
              <DialogDescription>
                Xem tất cả các thay đổi liên quan đến khách hàng này
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4">
              {selectedCustomerForLog &&
              getAuditLogsByCustomerCode(selectedCustomerForLog.code).length >
                0 ? (
                <div className="space-y-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Thời Gian</TableHead>
                        <TableHead>Hành Động</TableHead>
                        <TableHead>Chi Tiết</TableHead>
                        <TableHead>Số Tiền</TableHead>
                        <TableHead>Người Thực Hiện</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {getAuditLogsByCustomerCode(
                        selectedCustomerForLog.code
                      ).map((log) => (
                        <TableRow key={log.id}>
                          <TableCell className="text-sm">
                            {new Date(log.timestamp).toLocaleString("vi-VN", {
                              year: "numeric",
                              month: "2-digit",
                              day: "2-digit",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                log.action === "add_customer"
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : log.action === "update_debt"
                                  ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                  : log.action === "delete_customer"
                                  ? "bg-red-50 text-red-700 border-red-200"
                                  : log.action === "payment"
                                  ? "bg-green-50 text-green-700 border-green-200"
                                  : "bg-gray-50 text-gray-700 border-gray-200"
                              }
                            >
                              {log.action === "add_customer"
                                ? "Thêm KH"
                                : log.action === "update_debt"
                                ? "Cập nhật nợ"
                                : log.action === "delete_customer"
                                ? "Xóa KH"
                                : log.action === "payment"
                                ? "Thanh toán"
                                : "Khác"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm max-w-md">
                            {log.details}
                          </TableCell>
                          <TableCell className="font-semibold">
                            {log.amount
                              ? formatCurrency(log.amount)
                              : log.oldValue !== undefined &&
                                log.newValue !== undefined
                              ? `${log.oldValue.toLocaleString(
                                  "vi-VN"
                                )} → ${log.newValue.toLocaleString(
                                  "vi-VN"
                                )} VND`
                              : "-"}
                          </TableCell>
                          <TableCell>{log.admin}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <p className="py-8 text-center text-muted-foreground">
                  Chưa có log nào cho khách hàng này
                </p>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cập Nhật Nợ</DialogTitle>
              <DialogDescription>
                Cập nhật số nợ cho khách hàng: {editingCustomer?.name}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-debt">Số Nợ Mới (VND)</Label>
                <Input
                  id="edit-debt"
                  type="number"
                  value={editDebt}
                  onChange={(e) => setEditDebt(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
              >
                <X className="mr-2 h-4 w-4" />
                Hủy
              </Button>
              <Button onClick={handleSaveEdit}>
                <Save className="mr-2 h-4 w-4" />
                Lưu
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
