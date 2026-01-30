# UI Flows & Screen Architecture

## 1. Overview

This document defines all screens, user flows, and UI components for the Clockwork application.

---

## 2. Application Structure

### 2.1 Route Hierarchy

```
/
├── /auth
│   ├── /login
│   ├── /signup
│   ├── /forgot-password
│   └── /verify-email
├── /dashboard (protected)
├── /clients (protected)
│   ├── / (list)
│   ├── /new
│   ├── /:clientId
│   ├── /:clientId/edit
│   └── /import
├── /compliances (protected)
│   ├── / (list - view all)
│   └── /client/:clientId (manage client compliances)
├── /due-dates (protected)
│   ├── / (list/calendar)
│   └── /:dueDateId
├── /reminders (protected)
│   └── / (log/history)
├── /reports (protected)
│   ├── /upcoming
│   └── /reminder-history
├── /settings (protected)
│   ├── /profile
│   ├── /email
│   └── /preferences
└── /help
```

---

## 3. Authentication Flows

### 3.1 Signup Flow

**Route**: `/auth/signup`

**Steps**:
1. User lands on signup page
2. Form displays:
   - Email (required, validated)
   - Password (required, min 8 chars, show strength indicator)
   - Confirm Password (must match)
   - Full Name (required)
   - Mobile Number (required, 10 digits)
   - Firm Name (optional)
   - Checkbox: Agree to Terms & Privacy Policy (required)
3. User submits form
4. Frontend validation
5. Firebase Auth createUserWithEmailAndPassword()
6. Create user profile document in Firestore
7. Send email verification
8. Redirect to `/auth/verify-email` page
9. User checks email and clicks verification link
10. Redirect to `/dashboard` on verification

**UI Components**:
- AuthLayout (centered card, no navbar)
- SignupForm
- PasswordStrengthIndicator
- FormField with validation errors
- "Already have an account? Login" link

**Error Handling**:
- Email already exists → Show error with login link
- Weak password → Show requirements
- Network error → Retry button

---

### 3.2 Login Flow

**Route**: `/auth/login`

**Steps**:
1. User lands on login page
2. Form displays:
   - Email
   - Password
   - "Remember me" checkbox
   - "Forgot password?" link
3. User enters credentials
4. Firebase Auth signInWithEmailAndPassword()
5. Check email verification status
6. If verified → Redirect to `/dashboard`
7. If not verified → Show warning with resend verification button

**Alternative**: Google OAuth
1. User clicks "Sign in with Google"
2. Firebase Auth signInWithPopup(GoogleAuthProvider)
3. Check if user exists in Firestore
4. If new user → Create profile with Google data
5. Redirect to `/dashboard`

**UI Components**:
- AuthLayout
- LoginForm
- GoogleSignInButton
- "Don't have an account? Sign up" link

---

### 3.3 Forgot Password Flow

**Route**: `/auth/forgot-password`

**Steps**:
1. User clicks "Forgot password?" on login page
2. Form displays: Email input
3. User enters email
4. Firebase Auth sendPasswordResetEmail()
5. Show success message: "Check your email for reset link"
6. User clicks link in email
7. Firebase handles reset page
8. User sets new password
9. Redirect to login page with success message

---

## 4. Dashboard

### 4.1 Main Dashboard

**Route**: `/dashboard`

**Layout**:
```
┌─────────────────────────────────────────────────────┐
│ Header: Logo | Dashboard | Clients | ... | Profile │
├─────────────────────────────────────────────────────┤
│ Dashboard                                           │
│                                                     │
│ ┌───────────┐ ┌───────────┐ ┌──────────┐ ┌───────┐│
│ │  Total    │ │ Due This  │ │ Due This │ │Overdue││
│ │ Clients   │ │   Week    │ │  Month   │ │       ││
│ │   150     │ │    12     │ │    45    │ │   3   ││
│ └───────────┘ └───────────┘ └──────────┘ └───────┘│
│                                                     │
│ Upcoming Due Dates                        [Filters]│
│ ┌───────────────────────────────────────────────┐  │
│ │ Client Name | Compliance | Due Date | Status │  │
│ │─────────────────────────────────────────────│  │
│ │ ABC Pvt Ltd | GSTR-3B   | 15 Jan   | Pending│  │
│ │ XYZ LLP     | TDS Pay   | 17 Jan   | Pending│  │
│ │ ...                                         │  │
│ └───────────────────────────────────────────────┘  │
│ [View All]                                         │
└─────────────────────────────────────────────────────┘
```

**Widgets**:
1. **Stats Cards** (4 cards):
   - Total Clients (clickable → /clients)
   - Due This Week (clickable → /due-dates?filter=week)
   - Due This Month (clickable → /due-dates?filter=month)
   - Overdue (clickable → /due-dates?filter=overdue, red badge)

2. **Upcoming Due Dates Table**:
   - Shows next 10 due dates
   - Columns: Client Name, Compliance, Due Date, Days Until Due, Status, Actions
   - Row actions: Mark Complete, View Details
   - Colored indicators: Green (>7 days), Yellow (3-7 days), Red (< 3 days)
   - [View All] button → /due-dates

3. **Quick Actions** (floating action button or sidebar):
   - Add Client
   - Import Clients
   - View Reports

**Data Fetching**:
- Real-time Firestore listeners for stats
- Query `dueDates` collection: `where('userId', '==', uid).where('status', '==', 'PENDING').orderBy('dueDate').limit(10)`

---

## 5. Client Management Flows

### 5.1 Client List

**Route**: `/clients`

**Layout**:
```
┌─────────────────────────────────────────────────────┐
│ Clients                          [+ Add Client]     │
│                                                     │
│ Search: [____________]  Filters: [Org Type ▼] [🔍] │
│                                                     │
│ ┌───────────────────────────────────────────────┐  │
│ │ Name | Email | Org Type | Compliances | ⚙️  │  │
│ │─────────────────────────────────────────────│  │
│ │ ABC Pvt Ltd | abc@... | Pvt Ltd | 8 | Edit │  │
│ │ XYZ LLP | xyz@... | LLP | 5 | Edit │  │
│ │ ...                                         │  │
│ └───────────────────────────────────────────────┘  │
│ [← Previous] Page 1 of 10 [Next →]                 │
└─────────────────────────────────────────────────────┘
```

**Features**:
- Search bar (searches name, email, PAN)
- Filters: Organization Type, Active/Inactive
- Sort: Name (A-Z, Z-A), Date Added (newest/oldest)
- Pagination: 20 per page
- Row actions dropdown:
  - View Details
  - Edit
  - Manage Compliances
  - View Due Dates
  - Deactivate
- Bulk actions (checkbox selection):
  - Export selected to CSV
  - Deactivate selected

**Empty State**:
- "No clients yet"
- Illustration
- [Add Your First Client] button
- [Import Clients from Excel] button

---

### 5.2 Add Client Flow

**Route**: `/clients/new`

**Step 1: Client Details Form**

```
┌─────────────────────────────────────────────────────┐
│ ← Back to Clients                                   │
│                                                     │
│ Add New Client                                      │
│                                                     │
│ Step 1 of 2: Client Information                     │
│                                                     │
│ Basic Information                                   │
│ ─────────────────                                   │
│ Client Name *       [__________________________]    │
│ Email Address *     [__________________________]    │
│ Mobile Number *     [__________________________]    │
│                                                     │
│ Organization Details                                │
│ ─────────────────────                               │
│ Organization Type * [Select type ▼             ]    │
│ PAN                 [__________________________]    │
│ CIN/LLPIN/Reg No.   [__________________________]    │
│                                                     │
│ Contact Person (Optional)                           │
│ ─────────────────────────────                       │
│ Name                [__________________________]    │
│ Email               [__________________________]    │
│ Mobile              [__________________________]    │
│                                                     │
│ Address (Optional)                                  │
│ ───────────────────                                 │
│ Address Line 1      [__________________________]    │
│ Address Line 2      [__________________________]    │
│ City                [__________________________]    │
│ State               [Select state ▼            ]    │
│ Pincode             [__________________________]    │
│                                                     │
│ Financial Year End                                  │
│ ──────────────────                                  │
│ Day [31 ▼] Month [March ▼]                          │
│                                                     │
│                        [Cancel] [Next: Compliances →]│
└─────────────────────────────────────────────────────┘
```

**Validation**:
- Real-time validation as user types
- Email format check
- Mobile: 10 digits
- PAN: AAAAA9999A format (if provided)
- Required fields marked with *
- Duplicate email warning (check before submit)

**Step 2: Select Compliances**

```
┌─────────────────────────────────────────────────────┐
│ ← Back                                              │
│                                                     │
│ Add New Client: ABC Pvt Ltd                         │
│                                                     │
│ Step 2 of 2: Select Applicable Compliances          │
│                                                     │
│ Organization Type: Private Limited Company          │
│                                                     │
│ Select all compliances that apply to this client    │
│                                                     │
│ [Select All] [Deselect All]  Search: [________] 🔍 │
│                                                     │
│ ✓ GST Compliances                                   │
│   ├─ ☑ GSTR-1 Filing (Monthly)                      │
│   ├─ ☑ GSTR-3B Filing & Payment (Monthly)           │
│   └─ ☐ GSTR-9 Annual Return (Annual)                │
│                                                     │
│ ✓ TDS Compliances                                   │
│   ├─ ☑ TDS Payment (Monthly)                        │
│   ├─ ☑ TDS Return - 24Q (Quarterly)                 │
│   └─ ☐ TDS Return - 26Q (Quarterly)                 │
│                                                     │
│ ✓ ROC/MCA Compliances                               │
│   ├─ ☑ MGT-7/MGT-7A (Annual)                        │
│   ├─ ☑ AOC-4 (Annual)                               │
│   └─ ☑ DIN KYC (Annual)                             │
│                                                     │
│ ✓ Annual Compliances                                │
│   ├─ ☑ Income Tax Return Filing (Annual)            │
│   └─ ☐ Tax Audit Report (Annual)                    │
│                                                     │
│                              [← Back] [Save Client] │
└─────────────────────────────────────────────────────┘
```

**Features**:
- Grouped by category (collapsible sections)
- Each compliance shows: Name, Frequency, Brief description (tooltip)
- Select all / Deselect all within category
- Search filter
- Pre-selected common compliances (suggested defaults)
- Count of selected: "12 compliances selected"

**On Save**:
1. Create client document in Firestore
2. Create clientCompliance documents for each selected compliance
3. Generate due dates for next 12 months
4. Show success toast: "Client added successfully"
5. Redirect to `/clients/:clientId` with "Generate reminders" notification

---

### 5.3 Client Detail View

**Route**: `/clients/:clientId`

**Layout**:
```
┌─────────────────────────────────────────────────────┐
│ ← Back to Clients                  [Edit] [⋮ More] │
│                                                     │
│ ABC Private Limited                                 │
│ abc@example.com | +91 9876543210                    │
│ PAN: AAAAA1234A | CIN: U12345MH2020PTC123456        │
│                                                     │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │
│ │ Organization│ │   Active    │ │  Financial  │   │
│ │ Pvt Limited │ │ Compliances │ │  Year End   │   │
│ │             │ │      12     │ │  31-Mar     │   │
│ └─────────────┘ └─────────────┘ └─────────────┘   │
│                                                     │
│ Tabs: [Overview] [Compliances] [Due Dates]         │
│                                                     │
│ ─── Overview Tab ───                                │
│                                                     │
│ Contact Person                                      │
│ Name: John Doe                                      │
│ Email: john@abc.com                                 │
│                                                     │
│ Address                                             │
│ 123 Main Street, Mumbai, MH 400001                  │
│                                                     │
│ Recent Activity                                     │
│ • GSTR-3B reminder sent - 2 days ago                │
│ • TDS Payment marked complete - 5 days ago          │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Tabs**:

**1. Overview Tab**:
- Client details (read-only)
- Contact info
- Address
- Recent activity log

**2. Compliances Tab**:
- List of active compliances
- Grouped by category
- Each row: Compliance Name, Frequency, Last Filed, Next Due
- Actions: View Due Dates, Deactivate
- [+ Add More Compliances] button

**3. Due Dates Tab**:
- Table of all due dates for this client
- Filters: Upcoming / Completed / Overdue
- Columns: Compliance, Due Date, Period, Status, Actions
- Actions: Mark Complete, View Details
- Calendar view toggle

**More Menu**:
- Manage Compliances
- View All Due Dates
- Export Client Data
- Deactivate Client
- Delete Client (with confirmation)

---

### 5.4 Edit Client Flow

**Route**: `/clients/:clientId/edit`

**Same form as Add Client Step 1**, but:
- Pre-filled with existing data
- Email field disabled (cannot change)
- Save button updates existing document
- On save → Redirect to `/clients/:clientId`

---

### 5.5 Bulk Import Flow

**Route**: `/clients/import`

**Layout**:
```
┌─────────────────────────────────────────────────────┐
│ ← Back to Clients                                   │
│                                                     │
│ Import Clients from Excel/CSV                       │
│                                                     │
│ Step 1: Download Template                           │
│ ─────────────────────────                           │
│ Download our Excel template with sample data        │
│ [📥 Download Template]                              │
│                                                     │
│ Step 2: Upload Filled Template                      │
│ ─────────────────────────────                       │
│ ┌─────────────────────────────────────────────┐    │
│ │  Drag and drop file here                    │    │
│ │  or [Browse Files]                          │    │
│ │                                             │    │
│ │  Supported: .xlsx, .xls, .csv               │    │
│ │  Max size: 5 MB, Max rows: 500              │    │
│ └─────────────────────────────────────────────┘    │
│                                                     │
│ Step 3: Review and Import                           │
│ ─────────────────────────                           │
│ (Shows after file upload)                           │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**After Upload - Validation Screen**:
```
┌─────────────────────────────────────────────────────┐
│ Import Preview                                      │
│                                                     │
│ ✓ File uploaded: clients.xlsx                       │
│ ✓ Total rows: 50                                    │
│ ✓ Valid rows: 48                                    │
│ ⚠ Rows with errors: 2                               │
│                                                     │
│ Errors:                                             │
│ • Row 15: Invalid email format                      │
│ • Row 32: Missing required field 'Client Name'      │
│                                                     │
│ [Download Error Report] [Fix and Re-upload]         │
│                                                     │
│ Preview (first 5 rows):                             │
│ ┌───────────────────────────────────────────────┐  │
│ │ Name | Email | Org Type | Compliances       │  │
│ │─────────────────────────────────────────────│  │
│ │ ABC Ltd | abc@... | Pvt Ltd | 8 selected    │  │
│ │ ...                                         │  │
│ └───────────────────────────────────────────────┘  │
│                                                     │
│              [Cancel] [Import 48 Valid Clients]     │
└─────────────────────────────────────────────────────┘
```

**After Import Success**:
```
┌─────────────────────────────────────────────────────┐
│ ✓ Import Successful                                 │
│                                                     │
│ 48 clients imported successfully                    │
│ 2 clients failed (see error report)                 │
│                                                     │
│ What's next?                                        │
│ • Due dates are being generated in the background   │
│ • Reminders will be sent automatically              │
│ • View all clients in the Clients page              │
│                                                     │
│                        [View Clients] [Import More] │
└─────────────────────────────────────────────────────┘
```

**Template Structure** (Excel):
- Sheet 1: Instructions
- Sheet 2: Client Data
  - Columns: Client Name*, Email*, Mobile*, Organization Type*, PAN, CIN, Address, City, State, Pincode, Contact Person, FY End Day, FY End Month
  - Columns for compliances: GSTR_3B (Yes/No), TDS_PAYMENT (Yes/No), etc.
- Sheet 3: Organization Types Reference (dropdown values)
- Sheet 4: Compliances Reference (codes and names)

---

## 6. Compliance Management

### 6.1 All Compliances View

**Route**: `/compliances`

**Layout**:
```
┌─────────────────────────────────────────────────────┐
│ Compliances Master List                             │
│                                                     │
│ Filter: [All Categories ▼] [All Frequencies ▼] 🔍  │
│                                                     │
│ ✓ GST Compliances (3)                               │
│   GSTR-1 Filing                                     │
│   Monthly | Due: 11th of next month                 │
│   Applicable to: Pvt Ltd, Public Ltd, OPC, LLP...   │
│   ────────────────────────────────────────────      │
│   GSTR-3B Filing & Payment                          │
│   Monthly | Due: 20th of next month                 │
│   ...                                               │
│                                                     │
│ ✓ TDS Compliances (5)                               │
│   ...                                               │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Features**:
- Grouped by category (collapsible)
- Each compliance shows: Name, Frequency, Due date rule, Applicable org types
- Click to expand for full description and details
- Search functionality
- Info-only (no edit in Phase 1 - hardcoded)

---

### 6.2 Manage Client Compliances

**Route**: `/compliances/client/:clientId`

**Same as Add Client Step 2**, but:
- Shows current selections
- Can add/remove compliances
- Changes are saved immediately
- Adding a compliance generates due dates
- Removing a compliance soft-deletes mapping and cancels future reminders

---

## 7. Due Dates Management

### 7.1 Due Dates List

**Route**: `/due-dates`

**Layout**:
```
┌─────────────────────────────────────────────────────┐
│ Due Dates                        [Toggle: List|📅]  │
│                                                     │
│ Filters:                                            │
│ Status: [All ▼] Date: [This Month ▼] Client: [All ▼]│
│ Search: [____________] 🔍                            │
│                                                     │
│ ┌───────────────────────────────────────────────┐  │
│ │Client|Compliance|Due Date|Period|Status|Action│  │
│ │─────────────────────────────────────────────│  │
│ │ABC Ltd|GSTR-3B|15 Jan 25|Dec 24|⚠️ 3 days|✓│  │
│ │XYZ LLP|TDS Pay|17 Jan 25|Dec 24|⏳ 5 days|✓│  │
│ │ABC Ltd|PF Pay |15 Jan 25|Dec 24|⚠️ 3 days|✓│  │
│ │...                                          │  │
│ └───────────────────────────────────────────────┘  │
│ [← Prev] Page 1 of 5 [Next →]                       │
└─────────────────────────────────────────────────────┘
```

**Features**:
- Color-coded status:
  - Green: > 7 days
  - Yellow: 3-7 days
  - Red: < 3 days or overdue
- Quick action: ✓ Mark Complete (opens modal)
- Click row → Due Date Detail page
- Filters: Status (All/Pending/Completed/Overdue), Date range, Client
- Sort: Due Date (ascending/descending)

**Calendar View** (toggle):
```
┌─────────────────────────────────────────────────────┐
│ Due Dates - Calendar                    [List View] │
│                                                     │
│                    January 2025                      │
│ ┌───────────────────────────────────────────────┐  │
│ │ Sun  Mon  Tue  Wed  Thu  Fri  Sat           │  │
│ │                    1    2    3    4         │  │
│ │  5    6    7    8    9   10   11           │  │
│ │                         🔴2  🔵3            │  │
│ │ 12   13   14  [15]  16   17   18           │  │
│ │           🟡1  🔴4       🟢2                │  │
│ │ ...                                         │  │
│ └───────────────────────────────────────────────┘  │
│                                                     │
│ Selected: 15 January 2025                           │
│ • GSTR-3B - ABC Ltd                                 │
│ • PF Payment - ABC Ltd                              │
│ • GSTR-3B - XYZ LLP                                 │
│ • ESI Payment - PQR Ltd                             │
└─────────────────────────────────────────────────────┘
```

---

### 7.2 Due Date Detail

**Route**: `/due-dates/:dueDateId`

**Layout**:
```
┌─────────────────────────────────────────────────────┐
│ ← Back to Due Dates                                 │
│                                                     │
│ GSTR-3B Filing - December 2024                      │
│ Due Date: 20 January 2025 (3 days from now)         │
│ Status: ⚠️ Pending                                   │
│                                                     │
│ Client Details                                      │
│ ──────────────                                      │
│ ABC Private Limited                                 │
│ abc@example.com | +91 9876543210                    │
│ [View Client Profile →]                             │
│                                                     │
│ Compliance Details                                  │
│ ──────────────────                                  │
│ Name: GSTR-3B Filing & Payment                      │
│ Category: GST                                       │
│ Frequency: Monthly                                  │
│ Period: December 2024                               │
│ [View All GSTR-3B Due Dates for this Client →]      │
│                                                     │
│ Reminder Status                                     │
│ ───────────────                                     │
│ ✓ Reminder sent on 13 January 2025                  │
│ Email delivered successfully                        │
│                                                     │
│ Actions                                             │
│ ───────                                             │
│ [✓ Mark as Completed]                               │
│ [📧 Resend Reminder]                                │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Mark Complete Modal**:
```
┌─────────────────────────────────────────────────────┐
│ Mark Compliance as Completed                        │
│                                                     │
│ GSTR-3B - ABC Ltd - December 2024                   │
│                                                     │
│ Filing Date (Optional)                              │
│ [📅 15/01/2025]                                     │
│                                                     │
│ Notes (Optional)                                    │
│ ┌─────────────────────────────────────────────┐    │
│ │ ARN: AB1234567890123                        │    │
│ │                                             │    │
│ └─────────────────────────────────────────────┘    │
│                                                     │
│ ℹ️ Next occurrence (January 2025) will be           │
│   automatically scheduled with due date 20 Feb 2025 │
│                                                     │
│                              [Cancel] [Mark Complete]│
└─────────────────────────────────────────────────────┘
```

---

## 8. Reminders & Reports

### 8.1 Reminder History

**Route**: `/reminders`

**Layout**:
```
┌─────────────────────────────────────────────────────┐
│ Reminder History                                    │
│                                                     │
│ Filters:                                            │
│ Date Range: [Last 30 days ▼] Status: [All ▼]        │
│ Client: [All ▼] Search: [____________] 🔍            │
│                                                     │
│ ┌───────────────────────────────────────────────┐  │
│ │Sent On |Client|Compliance|Due Date|Status    │  │
│ │─────────────────────────────────────────────│  │
│ │13 Jan  |ABC   |GSTR-3B  |20 Jan  |✓ Delivered│  │
│ │12 Jan  |XYZ   |TDS Pay  |17 Jan  |✓ Delivered│  │
│ │10 Jan  |PQR   |PF Pay   |15 Jan  |⚠️ Bounced │  │
│ │...                                          │  │
│ └───────────────────────────────────────────────┘  │
│ [← Prev] Page 1 of 10 [Next →]   [Export CSV]      │
└─────────────────────────────────────────────────────┘
```

**Features**:
- Filter by date range, status, client
- Status icons: ✓ Delivered, ⏳ Pending, ⚠️ Failed/Bounced
- Click row → Show email preview in modal
- Export to CSV

---

### 8.2 Upcoming Compliances Report

**Route**: `/reports/upcoming`

**Layout**:
```
┌─────────────────────────────────────────────────────┐
│ Upcoming Compliances Report                         │
│                                                     │
│ Report Parameters                                   │
│ ─────────────────                                   │
│ Date Range: From [01/02/2025] To [28/02/2025]       │
│ Client: [All Clients ▼]                             │
│ Org Type: [All Types ▼]                             │
│ Compliance: [All Compliances ▼]                     │
│ Status: [Pending Only ▼]                            │
│                                                     │
│ [Generate Report]                                   │
│                                                     │
│ Results (45 compliances)                            │
│ ─────────────────────────                           │
│ ┌───────────────────────────────────────────────┐  │
│ │Due Date|Client|Org Type|Compliance|Status    │  │
│ │─────────────────────────────────────────────│  │
│ │01 Feb  |ABC   |Pvt Ltd |GSTR-1   |Pending   │  │
│ │...                                          │  │
│ └───────────────────────────────────────────────┘  │
│                                                     │
│ [📊 Export to Excel] [📄 Export to CSV]             │
└─────────────────────────────────────────────────────┘
```

---

## 9. Settings

### 9.1 User Profile Settings

**Route**: `/settings/profile`

**Layout**:
```
┌─────────────────────────────────────────────────────┐
│ Settings                                            │
│                                                     │
│ Tabs: [Profile] [Email] [Preferences]              │
│                                                     │
│ ─── Profile Tab ───                                 │
│                                                     │
│ Profile Photo                                       │
│ [Avatar] [Change Photo]                             │
│                                                     │
│ Personal Information                                │
│ ────────────────────                                │
│ Full Name        [____________________________]     │
│ Email            john@example.com (cannot change)   │
│ Mobile Number    [____________________________]     │
│                                                     │
│ Professional Details                                │
│ ────────────────────                                │
│ Firm Name        [____________________________]     │
│ CA/CS Number     [____________________________]     │
│                                                     │
│ Address                                             │
│ ───────                                             │
│ [Same as Client Add form]                           │
│                                                     │
│                              [Cancel] [Save Changes]│
└─────────────────────────────────────────────────────┘
```

---

### 9.2 Email Settings

**Route**: `/settings/email`

**Layout**:
```
┌─────────────────────────────────────────────────────┐
│ Settings > Email Configuration                      │
│                                                     │
│ Sender Information                                  │
│ ──────────────────                                  │
│ From Name        [____________________________]     │
│                  (e.g., "John Doe, CA")             │
│                                                     │
│ From Email       [____________________________]     │
│                  (Current: noreply@clockwork.app)   │
│                                                     │
│ Email Provider   [Firebase Email Extension ▼]       │
│                                                     │
│ Email Signature                                     │
│ ───────────────                                     │
│ Include signature in reminders ☑                    │
│ ┌─────────────────────────────────────────────┐    │
│ │ [Rich text editor]                          │    │
│ │ Best regards,                               │    │
│ │ John Doe, CA                                │    │
│ │ ABC Associates                              │    │
│ │ +91 9876543210                              │    │
│ └─────────────────────────────────────────────┘    │
│                                                     │
│ Test Configuration                                  │
│ ──────────────────                                  │
│ Send test email to: [____________________________]  │
│ [📧 Send Test Email]                                │
│                                                     │
│                              [Cancel] [Save Settings]│
└─────────────────────────────────────────────────────┘
```

---

## 10. UI Component Library

### 10.1 Core Components

```typescript
// Design system components needed

1. Layout Components:
   - AppLayout (with sidebar/header)
   - AuthLayout (centered card)
   - PageHeader
   - Sidebar
   - Header/Navbar

2. Form Components:
   - FormField (with label, error, help text)
   - TextInput
   - EmailInput
   - PhoneInput
   - Select/Dropdown
   - Checkbox
   - Radio
   - DatePicker
   - RichTextEditor (for email signature)

3. Data Display:
   - Table (with sorting, pagination)
   - Card
   - StatCard
   - Badge
   - Tag
   - Chip
   - Avatar
   - EmptyState

4. Feedback:
   - Toast/Notification
   - Alert
   - Modal/Dialog
   - ConfirmDialog
   - LoadingSpinner
   - ProgressBar
   - Skeleton

5. Navigation:
   - Breadcrumbs
   - Tabs
   - Pagination
   - DropdownMenu

6. Actions:
   - Button (variants: primary, secondary, ghost, danger)
   - IconButton
   - FloatingActionButton
   - DropdownMenu
```

### 10.2 Recommended UI Library

**Suggestion**: Use **shadcn/ui** with **Tailwind CSS**

**Reasons**:
- TypeScript-first
- Accessible (Radix UI primitives)
- Customizable (copy components, not npm install)
- Modern design
- Works well with Vite + React

**Alternative**: **Ant Design** or **Material-UI** (more opinionated)

---

## 11. Responsive Design Breakpoints

```css
/* Mobile */
@media (max-width: 640px) {
  - Single column layout
  - Stack stat cards vertically
  - Hamburger menu for navigation
  - Hide less important columns in tables
}

/* Tablet */
@media (min-width: 641px) and (max-width: 1024px) {
  - Two-column layouts
  - Condensed sidebar
}

/* Desktop */
@media (min-width: 1025px) {
  - Full sidebar
  - Multi-column layouts
  - All table columns visible
}
```

---

## 12. Loading States & Skeletons

```typescript
// Example loading states

1. Dashboard: Show skeleton cards for stats
2. Client List: Show table with skeleton rows
3. Forms: Show spinner on submit button
4. Page transitions: Top progress bar (nprogress)
5. Data fetching: Spinner in empty state area
```

---

## 13. Error Handling & Validation

```typescript
// Form validation patterns

1. Real-time validation (on blur)
2. Submit-time validation (all fields)
3. Server-side error display (below field or toast)
4. Network error: Retry button + error message
5. 404: "Page not found" with navigation
6. 403: "Access denied" with explanation
7. 500: "Something went wrong" with support contact
```

---

## 14. Accessibility Considerations

1. **Keyboard Navigation**: All actions accessible via Tab/Enter
2. **Screen Readers**: Proper ARIA labels
3. **Focus States**: Visible focus indicators
4. **Color Contrast**: WCAG AA compliance
5. **Alt Text**: For all icons and images
6. **Form Labels**: Explicitly associated with inputs
7. **Error Announcements**: Use aria-live regions

---

**Document Version**: 1.0
**Last Updated**: 2025-12-31
