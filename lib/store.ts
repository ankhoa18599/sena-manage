import {create} from "zustand";
import {persist} from "zustand/middleware";

export interface Customer {
  id: string;
  code: string;
  name: string;
  debt: number;
  status: "paid" | "unpaid" | "partial";
  createdAt: string;
}

export interface Transaction {
  id: string;
  customerCode: string;
  date: string;
  amount: number;
  type: "payment" | "update";
  description: string;
  status: "completed" | "pending";
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action:
    | "add_customer"
    | "update_debt"
    | "delete_customer"
    | "payment"
    | "login"
    | "logout";
  customerCode: string | null;
  customerName: string | null;
  admin: string;
  details: string;
  oldValue?: number;
  newValue?: number;
  amount?: number;
}

interface StoreState {
  // Customers
  customers: Customer[];
  nextCustomerId: number;

  // Transactions
  transactions: Transaction[];

  // Audit Logs
  auditLogs: AuditLog[];

  // Admin Auth
  isAdminLoggedIn: boolean;

  // Actions
  addCustomer: (customer: Omit<Customer, "id" | "createdAt">) => void;
  updateCustomer: (
    id: string,
    updates: Partial<Customer>,
    skipAuditLog?: boolean
  ) => void;
  deleteCustomer: (id: string) => void;
  getCustomerByCode: (code: string) => Customer | undefined;

  // Transactions
  addTransaction: (transaction: Omit<Transaction, "id" | "date">) => void;
  getTransactionsByCustomerCode: (code: string) => Transaction[];

  // Payment simulation
  simulatePayment: (customerCode: string, amount: number) => void;

  // Admin
  loginAdmin: (username: string, password: string) => boolean;
  logoutAdmin: () => void;

  // Auto generate ID
  generateNextCustomerCode: () => string;

  // Audit Logs
  addAuditLog: (log: Omit<AuditLog, "id" | "timestamp">) => void;
  getAllAuditLogs: () => AuditLog[];
  getAuditLogsByCustomerCode: (code: string) => AuditLog[];
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // Initial state
      customers: [
        {
          id: "1",
          code: "KH001",
          name: "Nguyễn Văn A",
          debt: 5000000,
          status: "unpaid",
          createdAt: "2024-01-01",
        },
        {
          id: "2",
          code: "KH002",
          name: "Trần Thị B",
          debt: 0,
          status: "paid",
          createdAt: "2024-01-05",
        },
        {
          id: "3",
          code: "KH003",
          name: "Lê Văn C",
          debt: 2000000,
          status: "partial",
          createdAt: "2024-01-10",
        },
      ],
      nextCustomerId: 4,
      transactions: [
        {
          id: "1",
          customerCode: "KH001",
          date: "2024-01-15",
          amount: 2000000,
          type: "payment",
          description: "Thanh toán qua QR",
          status: "completed",
        },
        {
          id: "2",
          customerCode: "KH001",
          date: "2024-01-10",
          amount: 3000000,
          type: "update",
          description: "Cập nhật nợ",
          status: "completed",
        },
      ],
      auditLogs: [],
      isAdminLoggedIn: false,

      // Customer actions
      addCustomer: (customerData) => {
        const {nextCustomerId} = get();
        const newCustomer: Customer = {
          ...customerData,
          id: nextCustomerId.toString(),
          createdAt: new Date().toISOString().split("T")[0],
        };
        set((state) => ({
          customers: [...state.customers, newCustomer],
          nextCustomerId: nextCustomerId + 1,
        }));

        // Add audit log
        get().addAuditLog({
          action: "add_customer",
          customerCode: newCustomer.code,
          customerName: newCustomer.name,
          admin: "Admin",
          details: `Thêm khách hàng mới: ${newCustomer.name} (${
            newCustomer.code
          }) với số nợ ban đầu ${newCustomer.debt.toLocaleString("vi-VN")} VND`,
          newValue: newCustomer.debt,
        });
      },

      updateCustomer: (id, updates, skipAuditLog = false) => {
        const customer = get().customers.find((c) => c.id === id);
        if (!customer) return;

        const oldDebt = customer.debt;
        const newDebt = updates.debt !== undefined ? updates.debt : oldDebt;
        const debtChange = newDebt - oldDebt;

        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === id ? {...c, ...updates} : c
          ),
        }));

        // Add audit log if debt changed and not skipped
        if (
          !skipAuditLog &&
          updates.debt !== undefined &&
          updates.debt !== oldDebt
        ) {
          get().addAuditLog({
            action: "update_debt",
            customerCode: customer.code,
            customerName: customer.name,
            admin: "Admin",
            details:
              debtChange > 0
                ? `Admin cộng thêm ${Math.abs(debtChange).toLocaleString(
                    "vi-VN"
                  )} VND vào số nợ`
                : `Admin trừ ${Math.abs(debtChange).toLocaleString(
                    "vi-VN"
                  )} VND khỏi số nợ`,
            oldValue: oldDebt,
            newValue: newDebt,
            amount: Math.abs(debtChange),
          });
        }
      },

      deleteCustomer: (id) => {
        const customer = get().customers.find((c) => c.id === id);
        if (!customer) return;

        set((state) => ({
          customers: state.customers.filter((c) => c.id !== id),
        }));

        // Add audit log
        get().addAuditLog({
          action: "delete_customer",
          customerCode: customer.code,
          customerName: customer.name,
          admin: "Admin",
          details: `Xóa khách hàng: ${customer.name} (${customer.code})`,
        });
      },

      getCustomerByCode: (code) => {
        return get().customers.find((c) => c.code === code);
      },

      // Transaction actions
      addTransaction: (transactionData) => {
        const newTransaction: Transaction = {
          ...transactionData,
          id: Date.now().toString(),
          date: new Date().toISOString().split("T")[0],
        };
        set((state) => ({
          transactions: [newTransaction, ...state.transactions],
        }));
      },

      getTransactionsByCustomerCode: (code) => {
        return get().transactions.filter((t) => t.customerCode === code);
      },

      // Payment simulation
      simulatePayment: (customerCode, amount) => {
        const customer = get().getCustomerByCode(customerCode);
        if (!customer) return;

        const oldDebt = customer.debt;
        const newDebt = Math.max(0, customer.debt - amount);
        const newStatus: "paid" | "unpaid" | "partial" =
          newDebt === 0
            ? "paid"
            : newDebt < customer.debt
            ? "partial"
            : "unpaid";

        // Update customer (without triggering audit log for debt update)
        get().updateCustomer(
          customer.id,
          {
            debt: newDebt,
            status: newStatus,
          },
          true
        ); // Skip audit log, we'll add it manually below

        // Add transaction
        get().addTransaction({
          customerCode,
          amount,
          type: "payment",
          description: "Thanh toán qua QR",
          status: "completed",
        });

        // Add audit log for payment
        get().addAuditLog({
          action: "payment",
          customerCode: customer.code,
          customerName: customer.name,
          admin: "System",
          details: `Khách hàng thanh toán ${amount.toLocaleString(
            "vi-VN"
          )} VND. Số nợ còn lại: ${newDebt.toLocaleString("vi-VN")} VND`,
          oldValue: oldDebt,
          newValue: newDebt,
          amount: amount,
        });
      },

      // Admin actions
      loginAdmin: (username, password) => {
        if (username === "admin" && password === "admin") {
          set({isAdminLoggedIn: true});
          get().addAuditLog({
            action: "login",
            customerCode: null,
            customerName: null,
            admin: username,
            details: `Admin đăng nhập vào hệ thống`,
          });
          return true;
        }
        return false;
      },

      logoutAdmin: () => {
        set({isAdminLoggedIn: false});
        get().addAuditLog({
          action: "logout",
          customerCode: null,
          customerName: null,
          admin: "Admin",
          details: `Admin đăng xuất khỏi hệ thống`,
        });
      },

      // Auto generate customer code
      generateNextCustomerCode: () => {
        const {customers} = get();
        const codes = customers.map((c) => c.code);
        let nextNum = 1;

        // Find the highest number in existing codes
        codes.forEach((code) => {
          const match = code.match(/KH(\d+)/);
          if (match) {
            const num = parseInt(match[1], 10);
            if (num >= nextNum) {
              nextNum = num + 1;
            }
          }
        });

        return `KH${nextNum.toString().padStart(3, "0")}`;
      },

      // Audit Log actions
      addAuditLog: (logData) => {
        const newLog: AuditLog = {
          ...logData,
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
        };
        set((state) => ({
          auditLogs: [newLog, ...state.auditLogs],
        }));
      },

      getAllAuditLogs: () => {
        return get().auditLogs;
      },

      getAuditLogsByCustomerCode: (code) => {
        return get().auditLogs.filter((log) => log.customerCode === code);
      },
    }),
    {
      name: "sena-manage-storage",
      onRehydrateStorage: () => (state) => {
        // This callback runs after rehydration is complete
        // State is now hydrated from localStorage
      },
    }
  )
);
