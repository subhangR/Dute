# Requirements Analysis - Compliance Reminder Application

## 1. Executive Summary

**Application Name**: Clockwork (Compliance Automation System)

**Purpose**: Automated compliance reminder system for CA/CS professionals managing multiple clients with varying statutory obligations.

**Tech Stack**:
- Frontend: React 18 + Vite + TypeScript
- Backend: Firebase (Firestore, Cloud Functions, Authentication)
- Email: TBD (SendGrid/Resend/Firebase Email Extension)
- Hosting: Firebase Hosting

---

## 2. Functional Requirements

### 2.1 Authentication & User Management

#### FR-AUTH-001: User Registration
- **Priority**: P0 (Must Have)
- **Description**: Users can register using email/password
- **Acceptance Criteria**:
  - Email validation required
  - Password minimum 8 characters with complexity rules
  - Email verification required before first login
  - User profile created in Firestore on successful registration

#### FR-AUTH-002: OAuth Login
- **Priority**: P1 (Should Have)
- **Description**: Users can login via Google OAuth
- **Acceptance Criteria**:
  - Google Sign-In integration
  - Auto-create user profile on first OAuth login
  - Merge accounts if email already exists

#### FR-AUTH-003: Password Reset
- **Priority**: P0 (Must Have)
- **Description**: Users can reset forgotten passwords
- **Acceptance Criteria**:
  - Email-based password reset link
  - Link expires in 24 hours
  - Success/failure feedback

#### FR-AUTH-004: User Profile
- **Priority**: P1 (Should Have)
- **Description**: Users can manage their profile
- **Fields**:
  - Name (required)
  - Email (required, immutable)
  - Mobile (required)
  - Firm Name (optional)
  - Professional Registration (CA/CS number, optional)
  - Address (optional)

---

### 2.2 Client Management

#### FR-CLIENT-001: Add Client
- **Priority**: P0 (Must Have)
- **Description**: User can manually add a client
- **Required Fields**:
  - Client Name
  - Email (validated format)
  - Mobile (10 digits, Indian format)
  - Organization Type (dropdown)
- **Optional Fields**:
  - PAN (10 characters, validated format)
  - CIN/LLPIN/Registration Number
  - Address
  - Contact Person Name
  - Financial Year End Date (default: 31-March)
- **Acceptance Criteria**:
  - Form validation with error messages
  - Duplicate email check with warning
  - Success notification on save
  - Client saved to Firestore with userId reference

#### FR-CLIENT-002: List Clients
- **Priority**: P0 (Must Have)
- **Description**: User can view all their clients
- **Acceptance Criteria**:
  - Paginated list (20 per page)
  - Search by name, email, PAN
  - Filter by organization type
  - Sort by name, created date
  - Shows: Name, Email, Organization Type, Active Compliances Count

#### FR-CLIENT-003: Edit Client
- **Priority**: P0 (Must Have)
- **Description**: User can edit client details
- **Acceptance Criteria**:
  - All fields editable except system fields
  - Validation same as add
  - Confirmation before save
  - Audit trail (modified date/time)

#### FR-CLIENT-004: Delete Client
- **Priority**: P1 (Should Have)
- **Description**: User can delete a client
- **Acceptance Criteria**:
  - Soft delete (mark as inactive, not physical delete)
  - Confirmation dialog with warning
  - Associated compliance mappings preserved but inactive
  - Can be restored (Phase 2 feature)

#### FR-CLIENT-005: Bulk Import
- **Priority**: P1 (Should Have)
- **Description**: User can import clients via Excel/CSV
- **Acceptance Criteria**:
  - Download template button
  - Template includes: all client fields + compliance selection columns
  - Upload validation with error report
  - Preview before final import
  - Batch create in Firestore (max 500 per batch)
  - Import summary (success/failed count)

---

### 2.3 Organization Types

#### FR-ORG-001: Organization Type Master
- **Priority**: P0 (Must Have)
- **Supported Types** (Phase 1):
  1. Private Limited Company
  2. Public Limited Company
  3. One Person Company (OPC)
  4. Partnership Firm
  5. Limited Liability Partnership (LLP)
  6. Section 8 Company
  7. Trust
  8. Society
  9. Individual/Proprietorship
  10. Foreign Company
- **Acceptance Criteria**:
  - Stored in Firestore collection
  - Each type has unique ID and display name
  - Compliance mappings defined per type

---

### 2.4 Compliance Management

#### FR-COMP-001: Compliance Master List
- **Priority**: P0 (Must Have)
- **Description**: System maintains master compliance list
- **Compliance Categories**:
  - Monthly (TDS, GSTR-1, GSTR-3B, PF, ESI, PT)
  - Quarterly (TDS Returns, Advance Tax)
  - Annual (ITR, Tax Audit, Transfer Pricing, etc.)
  - MCA/ROC (MGT-7, AOC-4, DIN KYC, etc.)
  - FEMA (FCRA, etc.)
- **Compliance Attributes**:
  - Compliance ID (unique)
  - Name
  - Description
  - Category
  - Frequency (MONTHLY, QUARTERLY, ANNUAL, EVENT_BASED)
  - Due Date Rule (function/config)
  - Applicable Organization Types (array)
  - Active/Inactive status
- **Acceptance Criteria**:
  - Stored in Firestore `compliances` collection
  - Indexed by organization type for fast queries
  - Admin can add/edit (future scope - hardcoded in Phase 1)

#### FR-COMP-002: Assign Compliances to Client
- **Priority**: P0 (Must Have)
- **Description**: User selects applicable compliances for a client
- **Flow**:
  1. User selects organization type during client creation
  2. System fetches applicable compliances
  3. User selects/deselects compliances (checkboxes)
  4. User saves selections
- **Acceptance Criteria**:
  - Only show compliances applicable to selected org type
  - Visual indication of selected vs available
  - Save to `clientCompliances` collection
  - Each compliance mapping has: clientId, complianceId, active, createdAt

#### FR-COMP-003: Edit Client Compliances
- **Priority**: P0 (Must Have)
- **Description**: User can modify compliance selections for existing client
- **Acceptance Criteria**:
  - View current selections
  - Add/remove compliances
  - Changes reflected immediately in reminder calculations

---

### 2.5 Due Date Calculation

#### FR-DUE-001: Due Date Engine
- **Priority**: P0 (Must Have)
- **Description**: System calculates due dates for assigned compliances
- **Rules**:
  - **Monthly Compliances**: Due date based on month (e.g., GSTR-3B: 20th of next month)
  - **Quarterly Compliances**: Based on quarter end (e.g., Q1 ends June 30, due July 31)
  - **Annual Compliances**: Based on financial year end date
  - **Event-based**: Manual trigger or date input
- **Acceptance Criteria**:
  - Due dates calculated on compliance assignment
  - Recalculated if client FY date changes
  - Stored in `dueDates` collection with: clientId, complianceId, dueDate, period, status

#### FR-DUE-002: Holiday Handling
- **Priority**: P2 (Nice to Have)
- **Description**: Adjust due dates for weekends/holidays
- **Phase 2 Scope**

#### FR-DUE-003: Multiple Occurrences
- **Priority**: P0 (Must Have)
- **Description**: Generate due dates for next 12 months on assignment
- **Acceptance Criteria**:
  - Monthly: 12 records
  - Quarterly: 4 records
  - Annual: 1 record (recurring each year)
  - Auto-generate next occurrence after marking complete

---

### 2.6 Reminder System

#### FR-REM-001: Reminder Scheduling
- **Priority**: P0 (Must Have)
- **Description**: System sends email reminders 7 days before due date
- **Acceptance Criteria**:
  - Daily cron job checks upcoming due dates
  - Identifies due dates occurring in 7 days
  - Creates reminder task for each
  - Reminder sent only once per due date

#### FR-REM-002: Email Composition
- **Priority**: P0 (Must Have)
- **Description**: System generates reminder email content
- **Email Template Fields**:
  - To: Client email
  - From: User's configured email or noreply
  - Subject: "Reminder: [Compliance Name] due on [Due Date]"
  - Body:
    - Client name
    - Compliance name
    - Due date
    - Period (e.g., "March 2025")
    - Brief description
    - Professional's contact info (optional)
- **Acceptance Criteria**:
  - HTML email template
  - Personalized with client/compliance data
  - Professional branding (Phase 2)

#### FR-REM-003: Email Delivery
- **Priority**: P0 (Must Have)
- **Description**: System sends emails reliably
- **Options**:
  - Firebase Email Extension (Trigger Email from Firestore)
  - SendGrid API
  - Resend API
  - AWS SES
- **Acceptance Criteria**:
  - Batch sending for multiple reminders
  - Retry on failure (3 attempts)
  - Log delivery status
  - Handle bounces/invalid emails

#### FR-REM-004: Reminder Log
- **Priority**: P1 (Should Have)
- **Description**: System logs all sent reminders
- **Acceptance Criteria**:
  - Store in `reminderLogs` collection
  - Fields: clientId, complianceId, dueDate, sentAt, status, deliveryStatus
  - Queryable by date range, client, status

#### FR-REM-005: Multiple Reminders
- **Priority**: P2 (Nice to Have)
- **Description**: Send reminders at 15, 7, and 1 day before due date
- **Phase 2 Scope**

---

### 2.7 Compliance Tracking

#### FR-TRACK-001: Mark Compliance Complete
- **Priority**: P1 (Should Have)
- **Description**: User can mark a compliance as filed/completed
- **Acceptance Criteria**:
  - Update `dueDates` status to "COMPLETED"
  - Record completion date
  - Stop further reminders for this occurrence
  - Auto-generate next occurrence if recurring

#### FR-TRACK-002: Compliance Status View
- **Priority**: P1 (Should Have)
- **Description**: User can view compliance status per client
- **Acceptance Criteria**:
  - List of all compliances with due dates
  - Status: Pending, Completed, Overdue
  - Filter by status, date range
  - Mark complete action

---

### 2.8 Dashboard

#### FR-DASH-001: Main Dashboard
- **Priority**: P0 (Must Have)
- **Description**: Landing page after login
- **Widgets**:
  1. Total Clients count
  2. Due This Week count
  3. Due This Month count
  4. Overdue count
  5. Reminders Sent (this month)
- **Acceptance Criteria**:
  - Real-time counts
  - Clickable widgets navigate to detailed view

#### FR-DASH-002: Upcoming Due Dates
- **Priority**: P0 (Must Have)
- **Description**: List of upcoming compliances
- **Acceptance Criteria**:
  - Table with: Client Name, Compliance, Due Date, Status
  - Sort by due date
  - Filter by date range
  - Quick action: Mark Complete, View Client

#### FR-DASH-003: Calendar View
- **Priority**: P2 (Nice to Have)
- **Description**: Monthly calendar showing due dates
- **Phase 2 Scope**

---

### 2.9 Reporting

#### FR-RPT-001: Upcoming Compliances Report
- **Priority**: P1 (Should Have)
- **Description**: Generate report of upcoming compliances
- **Filters**:
  - Date range
  - Client
  - Compliance type
  - Organization type
- **Acceptance Criteria**:
  - Display in table
  - Export to CSV
  - Export to PDF (Phase 2)

#### FR-RPT-002: Reminder History
- **Priority**: P1 (Should Have)
- **Description**: View history of sent reminders
- **Acceptance Criteria**:
  - Filter by date range, client
  - Shows: Date sent, Client, Compliance, Status
  - Export to CSV

---

### 2.10 Email Configuration

#### FR-EMAIL-001: Configure Sender Email
- **Priority**: P0 (Must Have)
- **Description**: User configures email settings
- **Options**:
  - Use default noreply@clockwork.app
  - Use custom domain (requires DNS setup)
  - Use third-party SMTP (future)
- **Acceptance Criteria**:
  - Settings page
  - Test email button
  - Validation and error handling

---

## 3. Non-Functional Requirements

### 3.1 Performance

#### NFR-PERF-001: Page Load Time
- Dashboard loads in < 2 seconds
- Client list loads in < 1 second (with pagination)

#### NFR-PERF-002: Scalability
- Support up to 1000 clients per user
- Support up to 50 compliances per client
- Support up to 100 concurrent users (Phase 1)

#### NFR-PERF-003: Email Throughput
- Send up to 1000 emails per day per user
- Batch processing for multiple reminders

### 3.2 Security

#### NFR-SEC-001: Authentication
- Firebase Authentication with session management
- Secure password hashing
- OAuth 2.0 for Google login

#### NFR-SEC-002: Authorization
- Row-level security: Users can only access their own data
- Firestore security rules enforce userId checks

#### NFR-SEC-003: Data Encryption
- HTTPS for all API calls
- Firestore encrypts data at rest by default

#### NFR-SEC-004: Email Security
- SPF/DKIM configuration for email deliverability
- No sensitive data in email body (optional: secure client portal for details)

### 3.3 Availability

#### NFR-AVAIL-001: Uptime
- Target: 99.5% uptime (Phase 1)
- Firebase infrastructure SLA

#### NFR-AVAIL-002: Backup
- Firestore automatic daily backups
- Point-in-time recovery capability

### 3.4 Usability

#### NFR-USE-001: Responsive Design
- Mobile-friendly (responsive, not native)
- Works on tablets and desktops
- Minimum viewport: 360px width

#### NFR-USE-002: Browser Support
- Chrome (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Edge (latest 2 versions)

#### NFR-USE-003: Accessibility
- WCAG 2.1 Level A compliance (Phase 2: Level AA)
- Keyboard navigation
- Screen reader friendly

### 3.5 Maintainability

#### NFR-MAIN-001: Code Quality
- TypeScript for type safety
- ESLint + Prettier for code standards
- Minimum 60% test coverage (Phase 2)

#### NFR-MAIN-002: Documentation
- API documentation (JSDoc)
- User guide
- README with setup instructions

### 3.6 Compliance & Legal

#### NFR-COMP-001: Data Privacy
- GDPR compliance (if targeting EU users)
- Privacy policy and terms of service
- User consent for data processing

#### NFR-COMP-002: Data Residency
- Firebase project region: asia-south1 (Mumbai) for Indian users

---

## 4. Assumptions & Constraints

### 4.1 Assumptions
1. All users are in Indian timezone (IST)
2. All compliances follow Indian statutory calendar
3. Users have basic computer literacy
4. Clients have valid email addresses
5. Email delivery is reliable (99%+ deliverability)

### 4.2 Constraints
1. Firebase free tier limitations:
   - 10GB Firestore storage
   - 50K reads/day, 20K writes/day
   - 1GB outbound bandwidth
   - Plan to upgrade to Blaze (pay-as-you-go) for production
2. Email sending limits (varies by provider)
3. No offline mode in Phase 1
4. Single currency (INR) if any payment features

---

## 5. Out of Scope (Phase 1)

1. Multi-user firm access
2. Client portal (client login)
3. SMS/WhatsApp reminders
4. Mobile apps (Android/iOS)
5. Document management
6. Invoice generation
7. Payment tracking
8. Advanced analytics
9. Customizable reminder schedules per client
10. Multi-language support

---

## 6. Success Metrics

### 6.1 User Adoption
- 100 active users in first 6 months
- Average 20 clients per user

### 6.2 Engagement
- 80% of users login weekly
- 90% reminder delivery success rate
- < 5% email bounce rate

### 6.3 Technical
- < 2 second average page load
- 99.5% uptime
- Zero data loss incidents

---

## 7. Phased Delivery Plan

### Phase 1 (MVP - 8-10 weeks)
- User authentication
- Client management (CRUD)
- Compliance selection
- Due date calculation
- Email reminders (7-day)
- Basic dashboard
- Bulk import

### Phase 2 (3-4 months post-MVP)
- Multi-user firm access
- Compliance completion tracking
- Multiple reminder schedules
- Advanced reporting
- Calendar view
- Email customization

### Phase 3 (6+ months)
- Client portal
- SMS/WhatsApp integration
- Mobile apps
- Advanced analytics
- AI-powered insights

---

## 8. Risk Assessment

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Email deliverability issues | High | Medium | Use reputable service (SendGrid), monitor bounce rates |
| Compliance law changes | High | High | Admin panel for quick updates, regular review |
| Firebase cost overruns | Medium | Low | Monitor usage, implement pagination, set budget alerts |
| User adoption slow | Medium | Medium | Focus on UX, provide migration support from Excel |
| Security breach | High | Low | Follow security best practices, regular audits |

---

**Document Version**: 1.0
**Last Updated**: 2025-12-31
**Next Review**: After clarifying questions answered
