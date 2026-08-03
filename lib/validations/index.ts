import { z } from "zod";
import { sanitizeInput } from "../security/xss";

// --- Custom String Sanitizer Preprocessor ---
const cleanString = (schema: z.ZodString) =>
  z.preprocess((val) => (typeof val === "string" ? sanitizeInput(val) : val), schema);

const optionalCleanString = () =>
  z.preprocess(
    (val) => (typeof val === "string" ? sanitizeInput(val) : val),
    z.string().nullable().optional()
  );

// ==========================================
// AUTH & USERS
// ==========================================
export const LoginSchema = z.object({
  email: z.string().email("Invalid email address format").toLowerCase().trim(),
  password: z.string().min(1, "Password is required"),
});

export const UserCreateSchema = z.object({
  email: z.string().email("Invalid email address format").toLowerCase().trim(),
  name: cleanString(z.string().min(2, "Name must be at least 2 characters")),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  role: z.enum(["ADMIN", "MANAGER", "OPERATOR", "AUDITOR", "READONLY"]).default("OPERATOR"),
  department: optionalCleanString(),
});

export const UserUpdateSchema = z.object({
  email: z.string().email("Invalid email address format").toLowerCase().trim().optional(),
  name: z.preprocess((val) => (typeof val === "string" ? sanitizeInput(val) : val), z.string().min(2).optional()),
  password: z.string().min(8).optional().or(z.literal("")),
  role: z.enum(["ADMIN", "MANAGER", "OPERATOR", "AUDITOR", "READONLY"]).optional(),
  department: optionalCleanString(),
  isActive: z.boolean().optional(),
});

// ==========================================
// ASSETS
// ==========================================
export const AssetCreateSchema = z.object({
  name: cleanString(z.string().min(1, "Asset name is required")),
  categoryId: z.string().min(1, "Category ID is required"),
  departmentId: z.string().min(1, "Department ID is required"),
  purchaseDate: z.coerce.date({ required_error: "Purchase date is required" }),
  purchaseCost: z.coerce.number().min(0, "Purchase cost cannot be negative"),
  status: z.string().default("In Use"),
  brand: optionalCleanString(),
  model: optionalCleanString(),
  serialNumber: optionalCleanString(),
  supplierId: optionalCleanString(),
  warrantyStart: z.coerce.date().nullable().optional(),
  warrantyEnd: z.coerce.date().nullable().optional(),
  officeLocation: optionalCleanString(),
  assignedEmployee: optionalCleanString(),
  condition: optionalCleanString(),
  description: optionalCleanString(),
  photoUrl: optionalCleanString(),
  invoiceUrl: optionalCleanString(),
  warrantyDocUrl: optionalCleanString(),
});

export const AssetUpdateSchema = AssetCreateSchema.partial();

// ==========================================
// ASSIGNMENTS & CUSTODY
// ==========================================
export const AssignmentCreateSchema = z.object({
  action: z.enum(["Assign", "Return", "Replace", "Transfer"]),
  assignedTo: optionalCleanString(),
  previousAssignee: optionalCleanString(),
  notes: optionalCleanString(),
});

// ==========================================
// TRANSFERS
// ==========================================
export const TransferCreateSchema = z.object({
  assetId: z.string().min(1, "Asset ID is required"),
  fromDepartmentId: optionalCleanString(),
  toDepartmentId: z.string().min(1, "Destination Department is required"),
  fromEmployee: optionalCleanString(),
  toEmployee: optionalCleanString(),
  transferDate: z.coerce.date().default(() => new Date()),
  reason: cleanString(z.string().min(1, "Transfer reason is required")),
  approvedBy: cleanString(z.string().min(1, "Approver name is required")),
  notes: optionalCleanString(),
});

// ==========================================
// DISPOSALS
// ==========================================
export const DisposalCreateSchema = z.object({
  assetId: z.string().min(1, "Asset ID is required"),
  disposalType: z.enum(["Sold", "Damaged", "Lost", "Stolen", "Donated", "Recycled"]),
  disposalDate: z.coerce.date().default(() => new Date()),
  disposalValue: z.coerce.number().min(0, "Disposal proceeds cannot be negative").default(0),
  disposalReason: cleanString(z.string().min(1, "Disposal reason is required")),
  approvedBy: cleanString(z.string().min(1, "Approver is required")),
  documentUrl: optionalCleanString(),
  documentName: optionalCleanString(),
  notes: optionalCleanString(),
});

// ==========================================
// SOFTWARE LICENSES
// ==========================================
export const LicenseCreateSchema = z.object({
  product: cleanString(z.string().min(1, "Product name is required")),
  version: optionalCleanString(),
  licenseType: cleanString(z.string().min(1, "License type is required")),
  key: z.string().optional(),
  encryptedKey: z.string().optional(),
  seats: z.coerce.number().int().min(1, "Seats must be at least 1"),
  purchaseDate: z.coerce.date({ required_error: "Purchase date is required" }),
  expiryDate: z.coerce.date().nullable().optional(),
  renewalCost: z.coerce.number().min(0).nullable().optional(),
  supplierId: optionalCleanString(),
  notes: optionalCleanString(),
});

export const LicenseUpdateSchema = LicenseCreateSchema.partial();

export const LicenseAssignSchema = z.object({
  assetId: z.string().min(1, "Asset ID is required"),
  action: z.enum(["assign", "return"]).default("assign"),
});

// ==========================================
// MAINTENANCE
// ==========================================
export const MaintenanceCreateSchema = z.object({
  assetId: z.string().min(1, "Asset ID is required"),
  type: cleanString(z.string().min(1, "Maintenance type is required")),
  serviceProvider: cleanString(z.string().min(1, "Service provider is required")),
  supplierId: optionalCleanString(),
  date: z.coerce.date({ required_error: "Maintenance date is required" }),
  cost: z.coerce.number().min(0, "Cost cannot be negative"),
  description: cleanString(z.string().min(1, "Description is required")),
  spareParts: optionalCleanString(),
  nextMaintenanceDate: z.coerce.date().nullable().optional(),
  technician: optionalCleanString(),
  attachmentUrl: optionalCleanString(),
});

export const MaintenanceUpdateSchema = MaintenanceCreateSchema.partial().omit({ assetId: true });

// ==========================================
// SUPPLIERS
// ==========================================
export const SupplierCreateSchema = z.object({
  name: cleanString(z.string().min(1, "Supplier name is required")),
  company: optionalCleanString(),
  contactPerson: optionalCleanString(),
  email: z.string().email("Invalid email format").nullable().optional().or(z.literal("")),
  phone: optionalCleanString(),
  website: optionalCleanString(),
  address: optionalCleanString(),
  warrantyContact: optionalCleanString(),
  notes: optionalCleanString(),
});

export const SupplierUpdateSchema = SupplierCreateSchema.partial();

// ==========================================
// DEPARTMENTS & CATEGORIES
// ==========================================
export const DepartmentCreateSchema = z.object({
  name: cleanString(z.string().min(1, "Department name is required")),
  description: optionalCleanString(),
});

export const CategoryCreateSchema = z.object({
  name: cleanString(z.string().min(1, "Category name is required")),
  description: optionalCleanString(),
});

// ==========================================
// VALIDATION UTILITY HELPER
// ==========================================
export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; errors: Record<string, string[]>; firstError: string };

export function validatePayload<T>(schema: z.ZodSchema<T>, payload: unknown): ValidationResult<T> {
  const result = schema.safeParse(payload);
  if (result.success) {
    return { success: true, data: result.data };
  }

  const formatted = result.error.flatten();
  const fieldErrors = formatted.fieldErrors as Record<string, string[]>;
  const firstError =
    formatted.formErrors[0] ||
    Object.values(fieldErrors)[0]?.[0] ||
    "Invalid input data provided.";

  return {
    success: false,
    errors: fieldErrors,
    firstError,
  };
}
