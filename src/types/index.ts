// Enums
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

export enum ComplianceFrequency {
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  ANNUAL = 'ANNUAL',
  HALF_YEARLY = 'HALF_YEARLY',
}

export enum DueDateStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  OVERDUE = 'OVERDUE',
}

// Organization Type Labels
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
}

// Interfaces
export interface Client {
  id: string
  name: string
  email: string
  mobile: string
  organizationType: OrganizationType
  pan?: string
  registrationNumber?: string
  address?: Address
  contactPerson?: ContactPerson
  totalCompliances: number
  isActive: boolean
  createdAt: string
}

export interface Address {
  line1: string
  line2?: string
  city: string
  state: string
  pincode: string
}

export interface ContactPerson {
  name: string
  email?: string
  mobile?: string
}

export interface Compliance {
  id: string
  code: string
  name: string
  description: string
  category: string
  frequency: ComplianceFrequency
  isActive: boolean
}

export interface DueDate {
  id: string
  clientId: string
  clientName: string
  complianceId: string
  complianceName: string
  dueDate: string
  period: string
  status: DueDateStatus
  reminderSent: boolean
  daysUntilDue?: number
}

export interface ReminderLog {
  id: string
  clientName: string
  complianceName: string
  dueDate: string
  sentAt: string
  status: 'SENT' | 'FAILED' | 'BOUNCED'
  recipientEmail: string
}

export interface User {
  id: string
  email: string
  displayName: string
  firmName?: string
  mobile: string
}

// Form Types
export interface CreateClientDTO {
  name: string
  email: string
  mobile: string
  organizationType: OrganizationType
  pan?: string
  registrationNumber?: string
  address?: Address
  contactPerson?: ContactPerson
}
