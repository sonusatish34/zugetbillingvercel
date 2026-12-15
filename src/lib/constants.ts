import { 
  ShoppingBag, 
  Clock, 
  Truck, 
  CheckCircle, 
  RotateCcw, 
  XCircle, 
  RefreshCw,
  Box, 
  Tag, 
  Map as MapIcon, 
  Barcode, 
  Upload, 
  FileJson, 
  AlertTriangle, 
  PlusSquare, 
  PackageSearch, 
  Store,
  Wallet, 
  CreditCard, 
  Receipt, 
  Building2,
  MapPin, 
  Layers, 
  CalendarClock,
  Settings, 
  Users, 
  Headphones, 
  Ticket, 
  UserCircle,
  PersonStanding 
} from "lucide-react";

export const SIDEBAR_MENU = {
  inventory: {
    label: "Inventory",
    icon: Box,
    color: "#10b981", // Emerald
    children: [
      { label: "All Items", href: "/total-items", icon: Tag },
      { label: "Bar Code Pending", href: "/inventory/total", icon: Barcode },
      { label: "Upload CSV", href: "/inventory/upload", icon: Upload },
      { label: "Zip to CSV Converter", href: "/inventory/ziptocsv", icon: FileJson },
      { label: "Low Quantity Item", href: "/inventory/low-quantity", icon: AlertTriangle },
      { label: "Add Lists", href: "/add-list", icon: PlusSquare },
      { label: "Re Stock Item", href: "/inventory/restock", icon: PackageSearch },
      { label: "Offline Orders", href: "/inventory/offline-orders", icon: Store },
    ],
  },
  onlineOrders: {
    label: "Online Orders",
    icon: ShoppingBag,
    color: "#3b82f6", // Blue
    children: [
      { label: "Upcoming Orders", href: "/orders/upcoming", icon: Clock },
      { label: "Completed Orders", href: "/orders/completed", icon: CheckCircle },
      { label: "Return Orders", href: "/orders/returned", icon: RotateCcw },
      { label: "Not Available Orders", href: "/orders/not-available", icon: RotateCcw },
      { label: "Delivered Orders", href: "/orders/delivered", icon: RotateCcw },
      // { label: "In Delivery Orders", href: "/orders/in-delivery", icon: Truck },
      // { label: "Cancelled Orders", href: "/orders/cancelled", icon: XCircle },
      // { label: "Cancelled Orders", href: "/orders/cancelled", icon: XCircle },
      // { label: "Replaced Orders", href: "/orders/replaced", icon: RefreshCw },
    ],
  },
  OrdersApprovalPending: {
    label: "Orders Approval Pending",
    icon: PersonStanding,
    color: "#3b82f6", // Blue
  },
  discounts: {
    label: "Discounts",
    icon: Tag,
    color: "#f59e0b", // Amber
    children: [
      { label: "Add Discount", href: "/discounts", icon: CreditCard },
  
    ],
  },
  finance: {
    label: "Finance & Accounts",
    icon: Wallet,
    color: "#f59e0b", // Amber
    children: [
      { label: "Payments", href: "/finance/payments", icon: CreditCard },
      { label: "Transactions", href: "/finance/transactions", icon: Receipt },
      { label: "Bank Details", href: "/finance/bank-details", icon: Building2 },
    ],
  },
  manage: {
    label: "Manage",
    icon: Settings,
    color: "#ef4444", // Red
    children: [
      { label: "Employees", href: "/manage/employees", icon: Users },
      { label: "Customer Care", href: "/manage/customer-care", icon: Headphones },
      { label: "Tickets", href: "/manage/tickets", icon: Ticket },
      { label: "Profile", href: "/manage/profile", icon: UserCircle },
      { label: "Free Delivery Settings", href: "/manage/free-delivery-settings", icon: UserCircle },
    ],
  },
};