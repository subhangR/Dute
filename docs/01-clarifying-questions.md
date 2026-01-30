# Clarifying Questions - Compliance Due Date Reminder Application

## Decisions Made

✅ **Database**: Firestore only (no Realtime Database)
✅ **Scheduling**: Firebase Cloud Functions with scheduled triggers, multiple times per day
✅ **Email Service**: Firebase email solution
✅ **Time Zone**: IST (Indian Standard Time) only for Phase 1
✅ **User Model**: Single-user accounts (multi-user in Phase 2)
✅ **Multiple Contacts**: Yes, support multiple contact persons per client
✅ **Reminder Schedule**: Multiple reminders support (configurable per compliance/client/global)
✅ **Financial Year**: Configurable per client
✅ **Holidays**: Don't consider holidays for due date calculation
✅ **Compliance Management**: Each CA/firm manages their own compliances (not global master list)

---

## Questions Still Needing Clarification

### 1. Client Management

#### Q1.1: Multiple Contact Persons - Reminder Distribution
- You confirmed multiple contacts per client are supported
- **Question**: Who receives the reminders?
  - [ ] All contact persons receive reminders
  - [ ] Primary contact only (designate one as primary)
  - [ ] Selectable per contact (checkbox: "Send reminders to this contact")

**Recommendation**: Primary contact + optional additional recipients

#### Q1.2: Multiple Email Addresses per Contact
- Should each contact person support multiple email addresses?
- Use case: Personal email + work email
- **Options**:
  - [ ] Single email per contact person
  - [ ] Multiple emails per contact (all receive reminders)
  - [ ] Multiple emails with primary designation

**Recommendation**: Single email per contact for Phase 1

---

### 2. Compliance Management

#### Q2.1: Compliance Variations
You mentioned each firm manages their own compliances. Need clarity on:

**Q2.1.1**: Should professionals be able to create variations of the same compliance?
- Example: "GSTR-1 Monthly" vs "GSTR-1 Quarterly" as separate compliances
- Or: Single "GSTR-1" compliance with frequency as a parameter during client assignment?

**Options**:
- [ ] Separate compliance entries (GSTR-1 Monthly, GSTR-1 Quarterly)
- [ ] Single compliance with configurable frequency per client
- [ ] Template system (base compliance + variants)

**Impact**: Affects compliance master structure and client assignment UI

**Q2.1.2**: Can professionals create custom compliances from scratch?
- [ ] Yes - fully custom (name, frequency, due date rules)
- [ ] Yes - from predefined templates only
- [ ] No - must use system-provided compliances only

**Recommendation**: Provide 25+ pre-configured compliances + ability to create custom ones

#### Q2.2: Conditional Compliances
- Example: Tax audit only applies if turnover > ₹1 crore
- **Question**: How to handle?
  - [ ] Professional manually selects applicable compliances (no automation)
  - [ ] Ask for parameters (turnover, etc.) during client setup
  - [ ] Show all, professional deselects non-applicable ones

**Recommendation**: Manual selection for Phase 1 (professional knows what applies)

---

### 3. Reminder Configuration

#### Q3.1: Multiple Reminder Timing
You confirmed multiple reminders should be supported. Need specifics:

**Q3.1.1**: Default reminder schedule?
- [ ] 15 days, 7 days, 1 day before due date
- [ ] 7 days, 3 days, 1 day before due date
- [ ] 10 days, 5 days before due date
- [ ] User configurable (define their own schedule)

**Q3.1.2**: Reminder configuration hierarchy?
- Global default (applies to all clients/compliances)
- Per compliance type override (e.g., different schedule for annual vs monthly)
- Per client override (e.g., one client wants more frequent reminders)

**Question**: Which takes precedence?
```
Client-level > Compliance-level > Global default
```
Is this the right hierarchy?

**Q3.1.3**: Can users disable specific reminders in the sequence?
- Example: Enable 7-day and 1-day reminders, but skip 15-day
- [ ] Yes, each reminder in sequence can be toggled
- [ ] No, it's all or nothing per schedule

**Recommendation**:
- Default: 7, 3, 1 days before
- Hierarchy: Client > Compliance > Global
- Each reminder toggleable

#### Q3.2: Reminder Stop Condition
**Question**: When should reminders stop?
- [ ] All scheduled reminders sent (even if compliance not marked complete)
- [ ] When compliance marked as "Completed"
- [ ] When due date passes (no more reminders after due date)
- [ ] Combination: Stop after due date OR when marked complete

**Recommendation**: Stop after due date OR when marked complete (whichever comes first)

---

### 4. Compliance Tracking

#### Q4.1: Mark Compliance as Completed
You mentioned "not needed for now" but this affects recurring compliance logic.

**Question**: If a professional cannot mark a compliance as complete, how do we handle recurring compliances?
- Example: After GSTR-3B for January is filed, should system automatically create February occurrence?

**Options**:
- [ ] Auto-generate next occurrence on due date + 1 day (assumes filed)
- [ ] Auto-generate next occurrence 30 days after due date
- [ ] Never auto-generate (professional manually re-assigns)
- [ ] Wait for "Mark Complete" feature in Phase 2

**Recommendation**: Auto-generate based on frequency (monthly = next month, quarterly = next quarter) regardless of completion status. Add "Mark Complete" in Phase 2 to improve this.

---

### 5. Email Configuration

#### Q5.1: Email Template Customization
**Q5.1.1**: Should email templates be customizable in Phase 1?
- [ ] Yes - rich text editor for email body
- [ ] Yes - only signature customizable
- [ ] No - fixed template with placeholders (firm name, logo)

**Q5.1.2**: What information should default email include?
- [ ] Basic: Client name, Compliance name, Due date, Period
- [ ] Detailed: + Penalty info, Required documents, Filing portal link
- [ ] Minimal: Just compliance name and due date

**Recommendation**:
- Fixed template for Phase 1
- Include: Client name, Compliance, Due date, Period, Brief description
- Customizable signature (text only)
- Rich editor in Phase 2

#### Q5.2: Email Sender Configuration
**Question**: Should reminders be sent from:
- [ ] Generic no-reply email (e.g., noreply@clockwork.app)
- [ ] Professional's custom email (requires SMTP/domain setup)
- [ ] Professional's email as "Reply-To" with system email as "From"

**Recommendation**: System email as From, professional's email as Reply-To (best deliverability)

---

### 6. Bulk Import

#### Q6.1: Import Template Structure
**Q6.1.1**: Excel template format?
- [ ] Single sheet: Client info + Yes/No columns for each compliance
- [ ] Multiple sheets: Sheet 1 = Clients, Sheet 2 = Compliance assignments
- [ ] CSV: Simple format with compliance codes

**Q6.1.2**: How to represent multiple contact persons in import?
- [ ] Separate rows for same client (one per contact)
- [ ] Multiple columns: Contact1_Name, Contact1_Email, Contact2_Name...
- [ ] JSON format in single cell
- [ ] Not supported in import (add manually after import)

**Recommendation**:
- Single sheet with client info + compliance columns
- Primary contact in main columns, additional contacts added manually post-import
- Phase 2: Support multiple contacts in import

#### Q6.2: Import Error Handling
**Question**: If 50 rows uploaded and 5 have errors:
- [ ] Import 45 valid rows, show error report for 5
- [ ] Fail entire import, fix all errors first
- [ ] Import valid rows, quarantine invalid rows for review/fix

**Recommendation**: Import valid rows + detailed error report (user-friendly)

---

### 7. Dashboard & Reporting

#### Q7.1: Dashboard Default View
**Question**: Main dashboard should show:
- [ ] Due dates for next 7 days
- [ ] Due dates for next 30 days
- [ ] This week + This month (separate widgets)
- [ ] Configurable date range

**Recommendation**:
- This Week (next 7 days)
- This Month (current calendar month)
- Overdue
- User can click to see custom date range

#### Q7.2: Export Formats
**Question**: Priority for export functionality?
- [ ] CSV only (simple, fast)
- [ ] Excel (.xlsx) only
- [ ] Both CSV and Excel
- [ ] PDF reports (formatted)

**Recommendation**: CSV for Phase 1 (covers 80% use cases), Excel/PDF in Phase 2

---

### 8. Due Date Calculation Specifics

#### Q8.1: Financial Year End - Generic Handling
You mentioned this should be "generically handled". Need clarity:

**Question**: What does "generic handling" mean?
- [ ] System supports any FY end date (31-Mar, 31-Dec, 30-Jun, etc.)
- [ ] Client can set custom FY end date during setup
- [ ] Compliance due date rules adapt to client's FY end

**Assumption**: Client has FY end date field (day + month), annual compliance due dates calculated relative to this date.

Example:
- Client A: FY ends 31-Mar → ITR due 31-Jul
- Client B: FY ends 31-Dec → ITR due 30-Apr (next year)

**Confirm**: Is this correct?

#### Q8.2: Compliance Due Date Rules
For each compliance, who defines the due date calculation rule?
- [ ] System admin (hardcoded in compliance master)
- [ ] Professional (when creating compliance)
- [ ] Mix: System provides default, professional can override

**Example**: GSTR-3B default rule = "20th of next month"
- Can professional change this to "15th of next month" for their firm?

**Recommendation**: Default rules provided, professional can override per compliance

---

### 9. Data Retention & Cleanup

#### Q9.1: Reminder Logs
**Question**: How long to keep reminder logs?
- [ ] Forever (never delete)
- [ ] 1 year (delete older logs automatically)
- [ ] 3 years (compliance with audit requirements)
- [ ] Configurable per user

**Recommendation**: 2 years retention (aligns with tax audit requirements)

#### Q9.2: Old Due Dates
**Question**: What happens to due dates that are 6+ months overdue?
- [ ] Keep forever (for history)
- [ ] Auto-archive (hide from main views but accessible)
- [ ] Auto-delete after 1 year

**Recommendation**: Keep forever, add status filter to hide overdue from default views

---

## Summary of Clarifications Needed (Priority Order)

### 🔴 HIGH PRIORITY (Need answers to proceed with development)

1. **Q3.1.1**: Default reminder schedule (7, 3, 1 days OR 15, 7, 1 days?)
2. **Q1.1**: Multiple contacts - who receives reminders? (All or primary only?)
3. **Q2.1.1**: Compliance variations - separate entries or configurable frequency?
4. **Q2.1.2**: Can professionals create custom compliances?
5. **Q4.1**: How to handle recurring compliances without "Mark Complete" feature?
6. **Q8.1**: Confirm financial year end generic handling approach
7. **Q8.2**: Can professionals override compliance due date rules?

### 🟡 MEDIUM PRIORITY (Affects UI/UX but can use defaults)

8. **Q3.1.2**: Reminder configuration hierarchy (confirm precedence)
9. **Q5.1**: Email template customization level for Phase 1
10. **Q5.2**: Email sender configuration (no-reply vs professional's email)
11. **Q6.1**: Bulk import format (single sheet vs multi-sheet)
12. **Q7.1**: Dashboard default view (7 days vs 30 days)

### 🟢 LOW PRIORITY (Can decide during development)

13. **Q3.1.3**: Toggle individual reminders in sequence?
14. **Q6.2**: Import error handling preference
15. **Q7.2**: Export format priority
16. **Q9.1**: Reminder log retention period
17. **Q1.2**: Multiple emails per contact person?

---

## Updated Recommendations Based on Your Answers

1. ✅ **Use Firestore only** - Confirmed
2. ✅ **Firebase Cloud Functions** with scheduled triggers - Confirmed
3. ⚠️ **Email Service**: You selected "Firebase" - Need to clarify:
   - Firebase Email Extension (Trigger Email from Firestore)?
   - Or integrate third-party (SendGrid/Resend) via Cloud Functions?
   - **Recommendation**: Use Firebase Email Extension for Phase 1 (simpler setup)
4. ✅ **Multiple reminders** - Confirmed (suggest 7, 3, 1 days before)
5. ✅ **IST timezone only** - Confirmed
6. ✅ **Single-user accounts** - Confirmed (multi-user Phase 2)
7. ✅ **Configurable FY end date** - Confirmed
8. ✅ **Each firm manages own compliances** - Important change from original design
9. ⚠️ **Compliance completion tracking** - Need to decide on recurring logic
10. ✅ **Multiple contacts per client** - Need to clarify reminder distribution

---

## Action Items

**For You (User)**:
- [ ] Answer HIGH PRIORITY questions (1-7)
- [ ] Review MEDIUM PRIORITY questions (8-12)
- [ ] Decide on email service specifics (Firebase Extension vs SendGrid)

**For Development Team**:
- [ ] Wait for answers before finalizing domain model
- [ ] Update architecture docs based on "each firm manages own compliances" decision
- [ ] Prepare compliance master seeding strategy per user/firm

---

**Next Steps**: Once high-priority questions are answered, I'll update the domain model and other docs to reflect your decisions.
