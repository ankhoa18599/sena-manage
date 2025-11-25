"use client";

import {useState, useEffect} from "react";
import {useParams, useRouter} from "next/navigation";
import {
  ArrowLeft,
  User,
  DollarSign,
  CreditCard,
  Copy,
  CheckCircle2,
  AlertCircle,
  History,
  QrCode,
  Smartphone,
  Check,
  XCircle,
  FileText,
  Eye,
} from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {Badge} from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {QRCodeSVG} from "qrcode.react";
import {useStore} from "@/lib/store";
import toast from "react-hot-toast";

export default function CustomerPage() {
  const params = useParams();
  const router = useRouter();
  const code = (params.code as string).toUpperCase();

  // Zustand store
  const getCustomerByCode = useStore((state) => state.getCustomerByCode);
  const getTransactionsByCustomerCode = useStore(
    (state) => state.getTransactionsByCustomerCode
  );
  const getAuditLogsByCustomerCode = useStore(
    (state) => state.getAuditLogsByCustomerCode
  );
  const simulatePayment = useStore((state) => state.simulatePayment);

  const [isLogDialogOpen, setIsLogDialogOpen] = useState(false);

  const [paymentAmount, setPaymentAmount] = useState("");
  const [showQR, setShowQR] = useState(false);
  const [qrData, setQrData] = useState("");
  const [copied, setCopied] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Wait for client-side hydration
  useEffect(() => {
    // Schedule state update for next tick to avoid cascading renders
    const timer = setTimeout(() => {
      setIsMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Get customer and transactions after mount to avoid hydration mismatch
  const customer = isMounted ? getCustomerByCode(code) : null;
  const transactions = isMounted ? getTransactionsByCustomerCode(code) : [];

  // Redirect if customer not found
  useEffect(() => {
    if (isMounted && !customer) {
      toast.error("Khách hàng không tồn tại");
      router.push("/login");
    }
  }, [isMounted, customer, router, code, getCustomerByCode]);

  // Show loading during hydration
  if (!isMounted) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <CreditCard className="h-12 w-12 animate-pulse text-primary" />
          <p className="text-muted-foreground">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!customer) {
    return null;
  }

  const presetAmounts = [100000, 500000, 1000000, 2000000, 5000000];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const customerLogs = isMounted ? getAuditLogsByCustomerCode(code) : [];

  const generateQRCode = (amount: number) => {
    // Generate QR data for bank transfer
    const bankAccount = "970422"; // Mock bank account
    // Use a stable timestamp to avoid hydration mismatch
    const timestamp = isMounted ? Date.now() : 0;
    const content = `SENA-${code}-${timestamp}`;

    // Format: bank://transfer?account=xxx&amount=xxx&content=xxx
    const qrString = `${bankAccount}|${formatCurrency(amount).replace(
      /[₫\s]/g,
      ""
    )}|${content}`;
    return qrString;
  };

  const handlePaymentAmountChange = (value: string) => {
    // Only allow numbers
    const numericValue = value.replace(/[^0-9]/g, "");
    setPaymentAmount(numericValue);
  };

  const handlePresetClick = (amount: number) => {
    setPaymentAmount(amount.toString());
  };

  const handleGenerateQR = () => {
    const amount = parseInt(paymentAmount);

    if (!amount || amount <= 0) {
      toast.error("Vui lòng nhập số tiền hợp lệ");
      return;
    }

    if (amount > customer.debt) {
      toast.error("Số tiền không được vượt quá số nợ");
      return;
    }

    const qr = generateQRCode(amount);
    setQrData(qr);
    setShowQR(true);
    toast.success("Mã QR đã được tạo!");
  };

  const handleCopyContent = () => {
    // Only generate content on client side
    if (typeof window === "undefined") return;
    const content = `SENA-${code}-${Date.now()}`;
    navigator.clipboard.writeText(content);
    setCopied(true);
    toast.success("Đã sao chép nội dung chuyển khoản!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulatePaymentSuccess = () => {
    const amount = parseInt(paymentAmount);

    if (!amount || amount <= 0) {
      toast.error("Vui lòng nhập số tiền hợp lệ");
      return;
    }

    if (amount > customer.debt) {
      toast.error("Số tiền không được vượt quá số nợ");
      return;
    }

    simulatePayment(code, amount);
    toast.success(
      `Thanh toán thành công ${formatCurrency(amount)}! Số nợ đã được cập nhật.`
    );
    setPaymentAmount("");
    setShowQR(false);
  };

  const handleSimulatePaymentFail = () => {
    const amount = parseInt(paymentAmount);

    if (!amount || amount <= 0) {
      toast.error("Vui lòng nhập số tiền hợp lệ");
      return;
    }

    // Simulate payment failure - don't update debt, just show error
    toast.error(
      `Thanh toán thất bại! Vui lòng kiểm tra lại thông tin và thử lại.`,
      {
        duration: 5000,
      }
    );
  };

  const getStatusBadge = () => {
    if (customer.status === "paid") {
      return <Badge className="bg-green-500">Đã thanh toán</Badge>;
    } else if (customer.status === "partial") {
      return <Badge className="bg-yellow-500">Thanh toán một phần</Badge>;
    }
    return <Badge variant="destructive">Chưa thanh toán</Badge>;
  };

  return (
    <div className="min-h-screen  from-blue-50 via-white to-purple-50 p-4 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="mx-auto max-w-4xl space-y-6">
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
          <h1 className="text-2xl font-bold">Thông Tin Nợ</h1>
          <div className="w-24" /> {/* Spacer */}
        </div>

        {/* Customer Info Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl">{customer.name}</CardTitle>
                  <CardDescription>Mã: {customer.code}</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Dialog
                  open={isLogDialogOpen}
                  onOpenChange={setIsLogDialogOpen}
                >
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Eye className="mr-2 h-4 w-4" />
                      Xem Log
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-6xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>
                        Lịch Sử Hoạt Động - {customer.name}
                      </DialogTitle>
                      <DialogDescription>
                        Xem tất cả các thay đổi liên quan đến khách hàng này
                      </DialogDescription>
                    </DialogHeader>
                    <div className="mt-4">
                      {customerLogs.length > 0 ? (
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
                              {customerLogs.map((log) => (
                                <TableRow key={log.id}>
                                  <TableCell className="text-sm">
                                    {isMounted
                                      ? new Date(log.timestamp).toLocaleString(
                                          "vi-VN",
                                          {
                                            year: "numeric",
                                            month: "2-digit",
                                            day: "2-digit",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                          }
                                        )
                                      : log.timestamp}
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
                {getStatusBadge()}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border bg-muted/50 p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <DollarSign className="h-4 w-4" />
                  Số dư nợ hiện tại
                </div>
                <p className="mt-2 text-2xl font-bold text-destructive">
                  {formatCurrency(customer.debt)}
                </p>
              </div>
              <div className="rounded-lg border bg-muted/50 p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CreditCard className="h-4 w-4" />
                  Trạng thái
                </div>
                <p className="mt-2 text-lg font-semibold">
                  {customer.status === "paid"
                    ? "Đã thanh toán đủ"
                    : customer.status === "partial"
                    ? "Còn nợ một phần"
                    : "Chưa thanh toán"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Thanh Toán
            </CardTitle>
            <CardDescription>
              Chọn số tiền muốn thanh toán và tạo mã QR
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Amount Input */}
            <div className="space-y-2">
              <Label htmlFor="amount" className="text-base">
                Số tiền thanh toán (VND)
              </Label>
              <Input
                id="amount"
                type="text"
                placeholder="Nhập số tiền"
                value={
                  paymentAmount
                    ? parseInt(paymentAmount).toLocaleString("vi-VN")
                    : ""
                }
                onChange={(e) => handlePaymentAmountChange(e.target.value)}
                className="h-12 text-lg"
                disabled={!isMounted}
              />
            </div>

            {/* Preset Amounts */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">
                Chọn nhanh:
              </Label>
              <div className="flex flex-wrap gap-2">
                {presetAmounts.map((amount) => (
                  <Button
                    key={amount}
                    variant="outline"
                    size="sm"
                    onClick={() => handlePresetClick(amount)}
                    className="h-10"
                    disabled={!isMounted}
                  >
                    {formatCurrency(amount)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Generate QR Button */}
            <Button
              onClick={handleGenerateQR}
              className="w-full h-12 text-base font-semibold"
              disabled={!paymentAmount || parseInt(paymentAmount) <= 0}
            >
              <QrCode className="mr-2 h-5 w-5" />
              Tạo Mã QR Thanh Toán
            </Button>

            {/* QR Code Display */}
            {showQR && qrData && (
              <div className="space-y-4 rounded-lg border bg-card p-6">
                <div className="text-center">
                  <h3 className="mb-2 text-lg font-semibold">
                    Mã QR Thanh Toán
                  </h3>
                  <div className="flex justify-center rounded-lg bg-white p-4">
                    <QRCodeSVG
                      value={qrData}
                      size={256}
                      level="H"
                      includeMargin={true}
                    />
                  </div>
                </div>

                {/* Payment Info */}
                <div className="space-y-3 rounded-lg bg-muted/50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Số tiền:
                    </span>
                    <span className="font-semibold">
                      {formatCurrency(parseInt(paymentAmount))}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Nội dung chuyển khoản:
                    </span>
                    <div className="flex items-center gap-2">
                      <code className="rounded bg-background px-2 py-1 text-xs">
                        SENA-{code}
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCopyContent}
                        className="h-8 w-8 p-0"
                      >
                        {copied ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Simulate Payment Buttons */}
                <div className="flex gap-3">
                  <Button
                    onClick={handleSimulatePaymentSuccess}
                    className="flex-1 h-12 text-base font-semibold bg-green-600 hover:bg-green-700"
                    disabled={!paymentAmount || parseInt(paymentAmount) <= 0}
                  >
                    <Check className="mr-2 h-5 w-5" />
                    Simulate Payment Success
                  </Button>
                  <Button
                    onClick={handleSimulatePaymentFail}
                    variant="destructive"
                    className="flex-1 h-12 text-base font-semibold"
                    disabled={!paymentAmount || parseInt(paymentAmount) <= 0}
                  >
                    <XCircle className="mr-2 h-5 w-5" />
                    Simulate Payment Fail
                  </Button>
                </div>

                {/* Instructions */}
                <div className="space-y-2 rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-800 dark:bg-yellow-900/20">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                    <div className="space-y-1 text-sm">
                      <p className="font-semibold text-yellow-900 dark:text-yellow-100">
                        Hướng dẫn thanh toán:
                      </p>
                      <ol className="ml-4 list-decimal space-y-1 text-yellow-800 dark:text-yellow-200">
                        <li>Mở ứng dụng ngân hàng trên điện thoại</li>
                        <li>Chọn chức năng quét QR</li>
                        <li>Quét mã QR trên màn hình</li>
                        <li>Kiểm tra số tiền và nội dung chuyển khoản</li>
                        <li>Xác nhận thanh toán</li>
                      </ol>
                    </div>
                  </div>
                </div>

                {/* Mobile Demo Icon */}
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Smartphone className="h-4 w-4" />
                  <span>Quét bằng ứng dụng ngân hàng trên điện thoại</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Lịch Sử Giao Dịch
            </CardTitle>
            <CardDescription>
              Xem lại các giao dịch đã thực hiện
            </CardDescription>
          </CardHeader>
          <CardContent>
            {transactions.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ngày</TableHead>
                      <TableHead>Loại</TableHead>
                      <TableHead>Số tiền</TableHead>
                      <TableHead>Mô tả</TableHead>
                      <TableHead>Trạng thái</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell>
                          {isMounted
                            ? new Date(transaction.date).toLocaleDateString(
                                "vi-VN"
                              )
                            : transaction.date}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              transaction.type === "payment"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {transaction.type === "payment"
                              ? "Thanh toán"
                              : "Cập nhật"}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-semibold">
                          {formatCurrency(transaction.amount)}
                        </TableCell>
                        <TableCell>{transaction.description}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              transaction.status === "completed"
                                ? "bg-green-500"
                                : "bg-yellow-500"
                            }
                          >
                            {transaction.status === "completed"
                              ? "Hoàn thành"
                              : "Đang xử lý"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="py-8 text-center text-muted-foreground">
                Chưa có giao dịch nào
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
