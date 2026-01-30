# Domain Model & TypeScript Types

## 1. Overview

This document defines the domain entities, their relationships, and TypeScript type definitions for the Clockwork application.

---

## 2. Entity Relationship Diagram

```
┌─────────────┐
│    User     │
└──────┬──────┘
       │ 1
       │
       │ *
┌──────┴──────────┐
│     Client      │
└──────┬──────────┘
       │ 1
       │
       │ *
┌──────┴────────────────┐
│ ClientCompliance      │
└──────┬────────────────┘
       │ *              1
       │      ┌─────────┴──────────┐
       │      │   Compliance       │
       │      └─────────┬──────────┘
       │                │ *
       │                │
       │                │ 1
       │      ┌─────────┴──────────┐
       │      │ OrganizationType   │
       │      └────────────────────┘
       │
       │ 1
┌──────┴──────────┐
│    DueDate      │
└──────┬──────────┘
       │ 1
       │
       │ *
┌──────┴──────────┐
│  ReminderLog    │
└─────────────────┘
```

---

## 3. Firestore Collections Structure

```
/users/{userId}
/clients/{clientId}
/organizationTypes/{orgTypeId}
/compliances/{complianceId}
/clientCompliances/{clientComplianceId}
/dueDates/{dueDateId}
/reminderLogs/{reminderLogId}
/emailSettings/{userId}
```

---

## 4. TypeScript Type Definitions

### 4.1 Core Enums

```typescript
// src/types/enums.ts

export enum UserRole {
  ADMIN = 'ADMIN',
  PROFESSIONAL = 'PROFESSIONAL',
  STAFF = 'STAFF', // Future
}

export enum OrganizationType {
  PRIVATE_LIMITED = 'PRIVATE_LIMITED',
  PUBLIC_LIMITED = 'PUBLIC_LIMITED',
  ONE_PERSON_COMPANY = 'ONE_PERSON_COMPANY',
  PARTNERSHIP_FIRM = 'PARTNERSHIP_FIRM',
  LIMITED_LIABILITY_PARTNERSHIP = 'LIMITED_LIABILITY_PARTNERSHIP',
  SECTION_8_COMPANY = 'SECTION_8_COMPANY',
  TRUST = 'TRUST',
  SOCIETY = 'SOCIETY',
  PROPRIETORSHIP = 'PROPRIETORSHIP',
  FOREIGN_COMPANY = 'FOREIGN_COMPANY',
}

export enum ComplianceCategory {
  TAX_MONTHLY = 'TAX_MONTHLY',
  TAX_QUARTERLY = 'TAX_QUARTERLY',
  TAX_ANNUAL = 'TAX_ANNUAL',
  GST = 'GST',
  TDS = 'TDS',
  PAYROLL = 'PAYROLL',
  ROC_MCA = 'ROC_MCA',
  FEMA = 'FEMA',
  OTHER = 'OTHER',
}

export enum ComplianceFrequency {
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  ANNUAL = 'ANNUAL',
  HALF_YEARLY = 'HALF_YEARLY',
  EVENT_BASED = 'EVENT_BASED',
}

export enum DueDateStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  OVERDUE = 'OVERDUE',
  UPCOMING = 'UPCOMING',
}

export enum ReminderStatus {
  SCHEDULED = 'SCHEDULED',
  SENT = 'SENT',
  FAILED = 'FAILED',
  BOUNCED = 'BOUNCED',
}

export enum Month {
  JANUARY = 1,
  FEBRUARY = 2,
  MARCH = 3,
  APRIL = 4,
  MAY = 5,
  JUNE = 6,
  JULY = 7,
  AUGUST = 8,
  SEPTEMBER = 9,
  OCTOBER = 10,
  NOVEMBER = 11,
  DECEMBER = 12,
}

export enum Quarter {
  Q1 = 'Q1', // Apr-Jun
  Q2 = 'Q2', // Jul-Sep
  Q3 = 'Q3', // Oct-Dec
  Q4 = 'Q4', // Jan-Mar
}
```

### 4.2 User Entity

```typescript
// src/types/user.ts

import { Timestamp } from 'firebase/firestore';
import { UserRole } from './enums';

export interface User {
  id: string; // Firebase Auth UID
  email: string;
  displayName: string;
  role: UserRole;
  profile: UserProfile;
  emailVerified: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastLoginAt: Timestamp | null;
  isActive: boolean;
}

export interface UserProfile {
  mobile: string;
  firmName?: string;
  professionalRegistration?: string; // CA/CS membership number
  address?: Address;
  photoURL?: string;
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

// Firestore document structure
export interface UserDocument extends Omit<User, 'id'> {
  // id is stored as document ID
}

// Create User DTO
export interface CreateUserDTO {
  email: string;
  password: string;
  displayName: string;
  mobile: string;
  firmName?: string;
}

// Update User Profile DTO
export interface UpdateUserProfileDTO {
  displayName?: string;
  mobile?: string;
  firmName?: string;
  professionalRegistration?: string;
  address?: Address;
  photoURL?: string;
}
```

### 4.3 Client Entity

```typescript
// src/types/client.ts

import { Timestamp } from 'firebase/firestore';
import { OrganizationType } from './enums';
import { Address } from './user';

export interface Client {
  id: string;
  userId: string; // Owner of this client
  name: string;
  email: string;
  mobile: string;
  organizationType: OrganizationType;
  pan?: string;
  registrationNumber?: string; // CIN/LLPIN/etc
  address?: Address;
  contactPerson?: ContactPerson;
  financialYearEnd: FinancialYearEnd;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  metadata: ClientMetadata;
}

export interface ContactPerson {
  name: string;
  email?: string;
  mobile?: string;
  designation?: string;
}

export interface FinancialYearEnd {
  day: number; // 1-31
  month: number; // 1-12
}

export interface ClientMetadata {
  totalCompliances: number; // Count of active compliances
  lastReminderSent?: Timestamp;
  source?: 'MANUAL' | 'BULK_IMPORT'; // How client was added
}

// Firestore document
export interface ClientDocument extends Omit<Client, 'id'> {}

// Create Client DTO
export interface CreateClientDTO {
  name: string;
  email: string;
  mobile: string;
  organizationType: OrganizationType;
  pan?: string;
  registrationNumber?: string;
  address?: Address;
  contactPerson?: ContactPerson;
  financialYearEnd?: FinancialYearEnd; // Default to March 31
}

// Update Client DTO
export interface UpdateClientDTO extends Partial<Omit<CreateClientDTO, 'email'>> {
  // Email cannot be changed after creation
}

// Client List View (for displaying in tables)
export interface ClientListItem {
  id: string;
  name: string;
  email: string;
  organizationType: OrganizationType;
  totalCompliances: number;
  isActive: boolean;
  createdAt: Timestamp;
}

// Client Search Filters
export interface ClientFilters {
  search?: string; // Name, email, PAN
  organizationType?: OrganizationType;
  isActive?: boolean;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  startAfter?: string; // For pagination
}
```

### 4.4 Organization Type Entity

```typescript
// src/types/organizationType.ts

import { OrganizationType } from './enums';

export interface OrganizationTypeConfig {
  id: string;
  type: OrganizationType;
  displayName: string;
  description: string;
  applicableCompliances: string[]; // Array of compliance IDs
  isActive: boolean;
  sortOrder: number; // For display ordering
}

// Firestore document
export interface OrganizationTypeDocument extends Omit<OrganizationTypeConfig, 'id'> {}

// Display labels for UI
export const ORGANIZATION_TYPE_LABELS: Record<OrganizationType, string> = {
  [OrganizationType.PRIVATE_LIMITED]: 'Private Limited Company',
  [OrganizationType.PUBLIC_LIMITED]: 'Public Limited Company',
  [OrganizationType.ONE_PERSON_COMPANY]: 'One Person Company (OPC)',
  [OrganizationType.PARTNERSHIP_FIRM]: 'Partnership Firm',
  [OrganizationType.LIMITED_LIABILITY_PARTNERSHIP]: 'Limited Liability Partnership (LLP)',
  [OrganizationType.SECTION_8_COMPANY]: 'Section 8 Company',
  [OrganizationType.TRUST]: 'Trust',
  [OrganizationType.SOCIETY]: 'Society',
  [OrganizationType.PROPRIETORSHIP]: 'Individual / Proprietorship',
  [OrganizationType.FOREIGN_COMPANY]: 'Foreign Company',
};
```

### 4.5 Compliance Entity

```typescript
// src/types/compliance.ts

import { Timestamp } from 'firebase/firestore';
import {
  ComplianceCategory,
  ComplianceFrequency,
  OrganizationType,
} from './enums';

export interface Compliance {
  id: string;
  code: string; // Unique code (e.g., "GST_3B", "TDS_PAYMENT")
  name: string;
  description: string;
  category: ComplianceCategory;
  frequency: ComplianceFrequency;
  applicableOrgTypes: OrganizationType[];
  dueDateConfig: DueDateConfig;
  reminderConfig: ReminderConfig;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  metadata: ComplianceMetadata;
}

export interface DueDateConfig {
  calculationType: 'FIXED_DAY' | 'OFFSET_FROM_PERIOD_END' | 'CUSTOM_RULE';

  // For FIXED_DAY (e.g., 20th of every month)
  dayOfMonth?: number; // 1-31

  // For OFFSET_FROM_PERIOD_END (e.g., 30 days after quarter end)
  offsetDays?: number;
  offsetMonths?: number;

  // For CUSTOM_RULE (complex calculations)
  customRuleName?: string; // Reference to custom calculation function

  // Common settings
  considerHolidays?: boolean;
  holidayExtensionRule?: 'NEXT_WORKING_DAY' | 'SAME_DAY';
}

export interface ReminderConfig {
  defaultReminderDays: number; // Default: 7
  allowMultipleReminders: boolean; // Future: false in Phase 1
  reminderDays?: number[]; // Future: [15, 7, 1]
}

export interface ComplianceMetadata {
  lawReference?: string; // E.g., "Section 37 of CGST Act"
  penaltyInfo?: string;
  documentationUrl?: string;
  tags?: string[]; // For search/filtering
}

// Firestore document
export interface ComplianceDocument extends Omit<Compliance, 'id'> {}

// Compliance with selection state (for UI)
export interface SelectableCompliance extends Compliance {
  isSelected: boolean;
}
```

### 4.6 Client Compliance Mapping

```typescript
// src/types/clientCompliance.ts

import { Timestamp } from 'firebase/firestore';

export interface ClientCompliance {
  id: string;
  clientId: string;
  complianceId: string;
  userId: string; // For security rules
  isActive: boolean;
  createdAt: Timestamp;
  deactivatedAt?: Timestamp;
  notes?: string; // Professional's notes about this compliance for this client
}

// Firestore document
export interface ClientComplianceDocument extends Omit<ClientCompliance, 'id'> {}

// Create mapping DTO
export interface CreateClientComplianceDTO {
  clientId: string;
  complianceId: string;
  notes?: string;
}

// Bulk assign DTO
export interface BulkAssignCompliancesDTO {
  clientId: string;
  complianceIds: string[];
}

// Client compliance with details (for display)
export interface ClientComplianceDetail extends ClientCompliance {
  complianceName: string;
  complianceCode: string;
  category: string;
  frequency: string;
}
```

### 4.7 Due Date Entity

```typescript
// src/types/dueDate.ts

import { Timestamp } from 'firebase/firestore';
import { DueDateStatus, ComplianceFrequency } from './enums';

export interface DueDate {
  id: string;
  clientId: string;
  complianceId: string;
  clientComplianceId: string; // Reference to mapping
  userId: string; // For queries

  dueDate: Timestamp;
  period: CompliancePeriod; // E.g., "March 2025", "Q1 FY2025"
  status: DueDateStatus;

  reminderSent: boolean;
  reminderSentAt?: Timestamp;

  completedAt?: Timestamp;
  completedBy?: string; // User ID who marked complete
  filingDate?: Timestamp; // Actual date of filing (if different from completion)

  notes?: string;

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CompliancePeriod {
  type: ComplianceFrequency;
  year: number; // Calendar or financial year
  month?: number; // For monthly (1-12)
  quarter?: string; // For quarterly (Q1, Q2, Q3, Q4)
  label: string; // Human-readable: "March 2025", "Q1 FY2025-26"
}

// Firestore document
export interface DueDateDocument extends Omit<DueDate, 'id'> {}

// Create Due Date DTO
export interface CreateDueDateDTO {
  clientId: string;
  complianceId: string;
  clientComplianceId: string;
  dueDate: Date;
  period: CompliancePeriod;
}

// Mark Complete DTO
export interface MarkCompleteDTO {
  dueDateId: string;
  filingDate?: Date;
  notes?: string;
}

// Due Date with details (for display)
export interface DueDateDetail extends DueDate {
  clientName: string;
  clientEmail: string;
  complianceName: string;
  complianceCode: string;
  category: string;
  daysUntilDue?: number; // Calculated field
}

// Dashboard filters
export interface DueDateFilters {
  userId: string; // Required
  status?: DueDateStatus;
  dateFrom?: Date;
  dateTo?: Date;
  clientId?: string;
  complianceId?: string;
  reminderSent?: boolean;
  sortBy?: 'dueDate' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
}
```

### 4.8 Reminder Log Entity

```typescript
// src/types/reminderLog.ts

import { Timestamp } from 'firebase/firestore';
import { ReminderStatus } from './enums';

export interface ReminderLog {
  id: string;
  dueDateId: string;
  clientId: string;
  complianceId: string;
  userId: string;

  scheduledFor: Timestamp; // When reminder should be sent
  sentAt?: Timestamp; // When actually sent
  status: ReminderStatus;

  recipientEmail: string;
  emailSubject: string;
  emailBody: string; // Store for audit trail

  deliveryStatus?: EmailDeliveryStatus;
  errorMessage?: string;
  retryCount: number;

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface EmailDeliveryStatus {
  messageId?: string; // From email provider
  deliveredAt?: Timestamp;
  openedAt?: Timestamp; // If tracking enabled
  bouncedAt?: Timestamp;
  bounceReason?: string;
}

// Firestore document
export interface ReminderLogDocument extends Omit<ReminderLog, 'id'> {}

// Create Reminder DTO
export interface CreateReminderDTO {
  dueDateId: string;
  clientId: string;
  complianceId: string;
  scheduledFor: Date;
  recipientEmail: string;
  emailSubject: string;
  emailBody: string;
}

// Reminder with details (for reports)
export interface ReminderLogDetail extends ReminderLog {
  clientName: string;
  complianceName: string;
  dueDate: Timestamp;
}

// Reminder filters
export interface ReminderFilters {
  userId: string;
  status?: ReminderStatus;
  dateFrom?: Date;
  dateTo?: Date;
  clientId?: string;
  limit?: number;
}
```

### 4.9 Email Settings Entity

```typescript
// src/types/emailSettings.ts

import { Timestamp } from 'firebase/firestore';

export interface EmailSettings {
  userId: string; // Document ID
  senderEmail: string; // Email address to send from
  senderName: string; // Display name

  provider: EmailProvider;
  providerConfig: EmailProviderConfig;

  emailSignature?: string; // HTML signature
  includeSignature: boolean;

  isVerified: boolean; // Email domain verified
  verifiedAt?: Timestamp;

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export enum EmailProvider {
  SENDGRID = 'SENDGRID',
  RESEND = 'RESEND',
  AWS_SES = 'AWS_SES',
  FIREBASE_EMAIL = 'FIREBASE_EMAIL',
}

export interface EmailProviderConfig {
  apiKey?: string; // Encrypted
  domain?: string;
  fromEmail?: string;
  // Provider-specific settings
  [key: string]: any;
}

// Firestore document
export interface EmailSettingsDocument extends Omit<EmailSettings, 'userId'> {}

// Update Email Settings DTO
export interface UpdateEmailSettingsDTO {
  senderEmail?: string;
  senderName?: string;
  provider?: EmailProvider;
  emailSignature?: string;
  includeSignature?: boolean;
}
```

### 4.10 Bulk Import Types

```typescript
// src/types/bulkImport.ts

import { OrganizationType } from './enums';

export interface BulkImportRow {
  // Client details
  clientName: string;
  email: string;
  mobile: string;
  organizationType: OrganizationType;
  pan?: string;
  registrationNumber?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  contactPersonName?: string;
  contactPersonEmail?: string;
  contactPersonMobile?: string;

  // Compliance selections (dynamic columns)
  [complianceCode: string]: boolean | string;
}

export interface BulkImportResult {
  totalRows: number;
  successCount: number;
  failureCount: number;
  errors: BulkImportError[];
  importedClients: string[]; // Array of client IDs
}

export interface BulkImportError {
  row: number;
  field?: string;
  message: string;
  data?: any;
}

export interface BulkImportValidation {
  isValid: boolean;
  errors: BulkImportError[];
  warnings: BulkImportError[]; // Non-fatal issues
}
```

---

## 5. Firestore Security Rules Structure

```typescript
// Conceptual structure for security rules

interface SecurityContext {
  userId: string;
  role: UserRole;
}

// All documents must have userId field for security
interface SecuredDocument {
  userId: string;
  // ... other fields
}

// Rule: Users can only access their own data
// Implemented in firestore.rules:
// match /clients/{clientId} {
//   allow read, write: if request.auth.uid == resource.data.userId;
// }
```

---

## 6. Composite Indexes Required

```typescript
// Firestore composite indexes needed for queries

export const REQUIRED_INDEXES = [
  // Clients
  {
    collection: 'clients',
    fields: ['userId', 'isActive', 'createdAt'],
  },
  {
    collection: 'clients',
    fields: ['userId', 'organizationType', 'isActive'],
  },

  // Due Dates
  {
    collection: 'dueDates',
    fields: ['userId', 'status', 'dueDate'],
  },
  {
    collection: 'dueDates',
    fields: ['userId', 'dueDate', 'reminderSent'],
  },
  {
    collection: 'dueDates',
    fields: ['clientId', 'status', 'dueDate'],
  },

  // Reminder Logs
  {
    collection: 'reminderLogs',
    fields: ['userId', 'scheduledFor', 'status'],
  },
  {
    collection: 'reminderLogs',
    fields: ['userId', 'sentAt', 'status'],
  },

  // Client Compliances
  {
    collection: 'clientCompliances',
    fields: ['clientId', 'isActive'],
  },
  {
    collection: 'clientCompliances',
    fields: ['userId', 'isActive'],
  },
];
```

---

## 7. Data Relationships Summary

### 7.1 One-to-Many Relationships
- **User → Clients**: One user has many clients
- **Client → ClientCompliances**: One client has many compliance assignments
- **ClientCompliance → DueDates**: One compliance assignment generates many due dates
- **DueDate → ReminderLogs**: One due date can have multiple reminder attempts

### 7.2 Many-to-Many Relationships
- **Clients ↔ Compliances**: Via `clientCompliances` join table
- **OrganizationTypes ↔ Compliances**: Defined in `organizationTypes.applicableCompliances`

### 7.3 Lookup Relationships
- **Client → OrganizationType**: Enum value, details in `organizationTypes` collection
- **DueDate → Client**: `clientId` reference
- **DueDate → Compliance**: `complianceId` reference

---

## 8. Calculated Fields

```typescript
// Fields that are computed, not stored

export interface CalculatedFields {
  // Client
  'client.metadata.totalCompliances': () => number; // Count from clientCompliances

  // DueDate
  'dueDate.daysUntilDue': (dueDate: Date) => number; // Date diff
  'dueDate.isOverdue': (dueDate: Date, status: DueDateStatus) => boolean;

  // Dashboard aggregations
  'dashboard.totalClients': (userId: string) => Promise<number>;
  'dashboard.dueThisWeek': (userId: string) => Promise<number>;
  'dashboard.overdue': (userId: string) => Promise<number>;
}
```

---

## 9. Data Migration Considerations

### 9.1 Version Field
All documents should include a `version` field for schema migrations:

```typescript
export interface VersionedDocument {
  version: number; // Schema version
  // ... other fields
}
```

### 9.2 Soft Delete Pattern
Instead of deleting documents, mark as inactive:

```typescript
export interface SoftDeletable {
  isActive: boolean;
  deletedAt?: Timestamp;
  deletedBy?: string;
}
```

---

## 10. Constants & Default Values

```typescript
// src/types/constants.ts

export const DEFAULT_FINANCIAL_YEAR_END = {
  day: 31,
  month: 3, // March
};

export const DEFAULT_REMINDER_DAYS = 7;

export const PAGINATION_LIMIT = 20;

export const MAX_BULK_IMPORT_ROWS = 500;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
export const MOBILE_REGEX = /^[6-9]\d{9}$/;
export const PINCODE_REGEX = /^\d{6}$/;
```

---

**Document Version**: 1.0
**Last Updated**: 2025-12-31
