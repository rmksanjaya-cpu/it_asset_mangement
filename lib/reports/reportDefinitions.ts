export type ReportType =
  | "asset-register"
  | "department-assets"
  | "employee-assets"
  | "warranty-report"
  | "maintenance-report"
  | "purchase-report"
  | "supplier-report"
  | "software-license-report"
  | "disposal-report"
  | "audit-log";

export interface ReportColumn {
  key: string;
  label: string;
  type?: "string" | "number" | "currency" | "date" | "badge";
  align?: "left" | "center" | "right";
  width?: number;
}

export interface ReportSummaryMetric {
  label: string;
  value: string | number;
  prefix?: string;
  suffix?: string;
}

export interface ReportDefinition {
  id: ReportType;
  title: string;
  category: "Inventory" | "Lifecycle" | "Financial & Ops";
  description: string;
  iconName: string;
  columns: ReportColumn[];
  supportsDateFilter?: boolean;
  supportsDepartmentFilter?: boolean;
  supportsSupplierFilter?: boolean;
}

export const REPORT_DEFINITIONS: Record<ReportType, ReportDefinition> = {
  "asset-register": {
    id: "asset-register",
    title: "Asset Register",
    category: "Inventory",
    description: "Complete master record of all organization hardware assets, categories, custodians, valuations, and conditions.",
    iconName: "Package",
    supportsDepartmentFilter: true,
    supportsSupplierFilter: true,
    columns: [
      { key: "assetTag", label: "Asset Tag", width: 12 },
      { key: "name", label: "Asset Name", width: 22 },
      { key: "category", label: "Category", width: 14 },
      { key: "brandModel", label: "Brand / Model", width: 18 },
      { key: "serialNumber", label: "Serial No", width: 14 },
      { key: "department", label: "Department", width: 14 },
      { key: "assignedEmployee", label: "Custodian", width: 16 },
      { key: "status", label: "Status", type: "badge", width: 12 },
      { key: "condition", label: "Condition", width: 12 },
      { key: "purchaseCost", label: "Purchase Cost", type: "currency", align: "right", width: 14 },
    ],
  },

  "department-assets": {
    id: "department-assets",
    title: "Department Assets",
    category: "Inventory",
    description: "Asset distribution and valuation summary grouped across corporate departments and business units.",
    iconName: "Building",
    supportsDepartmentFilter: true,
    columns: [
      { key: "department", label: "Department", width: 20 },
      { key: "assetTag", label: "Asset Tag", width: 14 },
      { key: "name", label: "Asset Name", width: 22 },
      { key: "category", label: "Category", width: 16 },
      { key: "assignedEmployee", label: "Assigned To", width: 18 },
      { key: "location", label: "Office Location", width: 16 },
      { key: "status", label: "Status", type: "badge", width: 12 },
      { key: "purchaseCost", label: "Book Value", type: "currency", align: "right", width: 14 },
    ],
  },

  "employee-assets": {
    id: "employee-assets",
    title: "Employee Assets",
    category: "Inventory",
    description: "Custody report showing all active hardware equipment assigned to employees across the enterprise.",
    iconName: "UserCheck",
    supportsDepartmentFilter: true,
    columns: [
      { key: "assignedEmployee", label: "Employee Name", width: 20 },
      { key: "department", label: "Department", width: 16 },
      { key: "assetTag", label: "Asset Tag", width: 14 },
      { key: "name", label: "Asset Name", width: 22 },
      { key: "brandModel", label: "Brand / Model", width: 18 },
      { key: "serialNumber", label: "Serial No", width: 16 },
      { key: "condition", label: "Condition", width: 12 },
      { key: "purchaseCost", label: "Asset Value", type: "currency", align: "right", width: 14 },
    ],
  },

  "warranty-report": {
    id: "warranty-report",
    title: "Warranty Report",
    category: "Lifecycle",
    description: "Hardware warranty coverage analysis highlighting active, expiring (30/60 days), and expired manufacturer warranties.",
    iconName: "ShieldAlert",
    supportsSupplierFilter: true,
    columns: [
      { key: "assetTag", label: "Asset Tag", width: 12 },
      { key: "name", label: "Asset Name", width: 20 },
      { key: "supplier", label: "Supplier / OEM", width: 18 },
      { key: "warrantyStart", label: "Start Date", type: "date", width: 14 },
      { key: "warrantyEnd", label: "Expiry Date", type: "date", width: 14 },
      { key: "warrantyStatus", label: "Warranty Status", type: "badge", width: 16 },
      { key: "daysRemaining", label: "Days Left", align: "right", width: 12 },
      { key: "purchaseCost", label: "Asset Value", type: "currency", align: "right", width: 14 },
    ],
  },

  "maintenance-report": {
    id: "maintenance-report",
    title: "Maintenance Report",
    category: "Financial & Ops",
    description: "Service history, repair logs, scheduled maintenance dates, and total service expenditures.",
    iconName: "Wrench",
    supportsDateFilter: true,
    supportsSupplierFilter: true,
    columns: [
      { key: "date", label: "Service Date", type: "date", width: 14 },
      { key: "assetTag", label: "Asset Tag", width: 12 },
      { key: "assetName", label: "Asset Name", width: 20 },
      { key: "type", label: "Service Type", width: 16 },
      { key: "serviceProvider", label: "Service Provider", width: 18 },
      { key: "technician", label: "Technician", width: 16 },
      { key: "cost", label: "Service Cost", type: "currency", align: "right", width: 14 },
      { key: "nextDate", label: "Next Scheduled", type: "date", width: 14 },
      { key: "description", label: "Notes / Summary", width: 25 },
    ],
  },

  "purchase-report": {
    id: "purchase-report",
    title: "Purchase Report",
    category: "Financial & Ops",
    description: "Capital expenditure and asset acquisition history by date range, vendor, and equipment category.",
    iconName: "Receipt",
    supportsDateFilter: true,
    supportsSupplierFilter: true,
    columns: [
      { key: "purchaseDate", label: "Purchase Date", type: "date", width: 14 },
      { key: "assetTag", label: "Asset Tag", width: 12 },
      { key: "name", label: "Asset Name", width: 22 },
      { key: "category", label: "Category", width: 16 },
      { key: "supplier", label: "Supplier", width: 18 },
      { key: "department", label: "Allocated Dept", width: 16 },
      { key: "purchaseCost", label: "Cost (CapEx)", type: "currency", align: "right", width: 16 },
      { key: "status", label: "Current Status", type: "badge", width: 14 },
    ],
  },

  "supplier-report": {
    id: "supplier-report",
    title: "Supplier Report",
    category: "Financial & Ops",
    description: "Vendor directory, procurement volume, active warranties, and cumulative maintenance expenditures.",
    iconName: "Building2",
    columns: [
      { key: "name", label: "Supplier Name", width: 22 },
      { key: "contactPerson", label: "Contact Person", width: 18 },
      { key: "email", label: "Email Address", width: 22 },
      { key: "phone", label: "Phone", width: 16 },
      { key: "assetCount", label: "Assets Supplied", align: "right", width: 14 },
      { key: "totalProcurement", label: "Total Spend", type: "currency", align: "right", width: 16 },
      { key: "maintenanceCount", label: "Services", align: "right", width: 12 },
    ],
  },

  "software-license-report": {
    id: "software-license-report",
    title: "Software License Report",
    category: "Lifecycle",
    description: "Software licenses, seat allocations, compliance utilization, renewal costs, and license expiries.",
    iconName: "Key",
    supportsSupplierFilter: true,
    columns: [
      { key: "product", label: "Software Product", width: 22 },
      { key: "version", label: "Version", width: 12 },
      { key: "licenseType", label: "Type", width: 14 },
      { key: "totalSeats", label: "Total Seats", align: "right", width: 12 },
      { key: "allocatedSeats", label: "Allocated", align: "right", width: 12 },
      { key: "availableSeats", label: "Available", align: "right", width: 12 },
      { key: "cost", label: "Renewal Cost", type: "currency", align: "right", width: 14 },
      { key: "expiryDate", label: "Expiry Date", type: "date", width: 14 },
      { key: "supplier", label: "Vendor", width: 18 },
    ],
  },

  "disposal-report": {
    id: "disposal-report",
    title: "Disposal Report",
    category: "Lifecycle",
    description: "Decommissioned and retired assets, disposal methods (Sold, Damaged, Lost, Donated, Recycled), recovery proceeds, and approvals.",
    iconName: "Trash2",
    supportsDateFilter: true,
    columns: [
      { key: "disposalDate", label: "Disposal Date", type: "date", width: 14 },
      { key: "assetTag", label: "Asset Tag", width: 12 },
      { key: "name", label: "Asset Name", width: 20 },
      { key: "category", label: "Category", width: 14 },
      { key: "disposalType", label: "Disposal Type", type: "badge", width: 14 },
      { key: "disposalValue", label: "Recovered ($)", type: "currency", align: "right", width: 14 },
      { key: "approvedBy", label: "Approved By", width: 16 },
      { key: "reason", label: "Reason", width: 24 },
    ],
  },

  "audit-log": {
    id: "audit-log",
    title: "Audit Log",
    category: "Financial & Ops",
    description: "Enterprise system audit trail tracking all actions, users, timestamps, previous/new values, and IP addresses.",
    iconName: "Clock",
    supportsDateFilter: true,
    columns: [
      { key: "timestamp", label: "Date & Time", type: "date", width: 16 },
      { key: "user", label: "User", width: 14 },
      { key: "module", label: "Module", width: 12 },
      { key: "action", label: "Action", type: "badge", width: 12 },
      { key: "entityName", label: "Target / Entity", width: 18 },
      { key: "ipAddress", label: "IP Address", width: 14 },
      { key: "details", label: "Event Details", width: 28 },
    ],
  },
};
