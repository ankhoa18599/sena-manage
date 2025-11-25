"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {CreditCard, Lock, ArrowRight} from "lucide-react";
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
import {useStore} from "@/lib/store";
import toast from "react-hot-toast";

export default function LoginPage() {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const getCustomerByCode = useStore((state) => state.getCustomerByCode);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!code.trim()) {
      toast.error("Vui lòng nhập mã nhận dạng");
      return;
    }

    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      const customer = getCustomerByCode(code.trim().toUpperCase());

      if (customer) {
        toast.success("Đăng nhập thành công!");
        router.push(`/customer/${code.trim().toUpperCase()}`);
      } else {
        toast.error("Mã khách hàng không tồn tại");
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <CreditCard className="h-8 w-8 text-primary" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">Đăng Nhập</CardTitle>
            <CardDescription className="mt-2">
              Nhập mã nhận dạng để xem thông tin nợ và thanh toán
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="code" className="text-base">
                Mã nhận dạng
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="code"
                  type="text"
                  placeholder="Nhập mã của bạn"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="pl-10 h-12 text-base"
                  autoFocus
                  disabled={isLoading}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Mã này được cấp bởi quản trị viên
              </p>
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold"
              disabled={isLoading}
            >
              {isLoading ? (
                "Đang xác thực..."
              ) : (
                <>
                  Xác nhận
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Button
              variant="ghost"
              onClick={() => router.push("/admin/login")}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Quản trị viên?
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
