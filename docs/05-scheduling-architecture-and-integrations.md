# Scheduling Architecture & Email Integration

## 1. Overview

This document outlines the backend architecture for automated compliance reminder scheduling and email delivery using Firebase Cloud Functions.

---

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React Web Application                    │
│  (Firestore SDK for CRUD operations)                        │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                      Firebase Firestore                      │
│  Collections: clients, compliances, clientCompliances,       │
│               dueDates, reminderLogs, emailSettings          │
└────────┬────────────────────────┬───────────────────────────┘
         │                        │
         │ Triggers               │ Scheduled Function (Cron)
         ▼                        ▼
┌──────────────────┐    ┌─────────────────────────────────────┐
│ Firestore        │    │  Daily Reminder Scheduler           │
│ Triggers         │    │  (Cloud Function - runs at 6 AM IST)│
│                  │    │                                     │
│ onCreate         │    │  1. Query due dates for D+7        │
│ onUpdate         │    │  2. Check if reminder sent         │
│ onDelete         │    │  3. Create reminder tasks          │
└──────────────────┘    └──────────────┬──────────────────────┘
                                       │
                                       ▼
                        ┌──────────────────────────────────────┐
                        │  Reminder Queue (Firestore)          │
                        │  OR Cloud Tasks Queue                │
                        └──────────────┬───────────────────────┘
                                       │
                                       ▼
                        ┌──────────────────────────────────────┐
                        │  Email Sender Function               │
                        │  (Triggered by queue or Firestore)   │
                        │                                      │
                        │  1. Fetch email template             │
                        │  2. Personalize content              │
                        │  3. Send via email provider          │
                        │  4. Log delivery status              │
                        └──────────────┬───────────────────────┘
                                       │
                                       ▼
                        ┌──────────────────────────────────────┐
                        │  Email Service Provider              │
                        │  (SendGrid / Resend / AWS SES)       │
                        └──────────────────────────────────────┘
```

---

## 3. Due Date Generation Strategy

### 3.1 When to Generate Due Dates

Due dates are generated in the following scenarios:

1. **On Client Compliance Assignment**:
   - When user assigns compliances to a client
   - Generate next 12 occurrences for each compliance
   - Firestore trigger: `onCreate` on `clientCompliances/{id}`

2. **On Compliance Completion**:
   - When user marks a due date as complete
   - Auto-generate next occurrence
   - Firestore trigger: `onUpdate` on `dueDates/{id}` (status changed to COMPLETED)

3. **Monthly Batch Job** (optional future enhancement):
   - Generate future due dates for next 3 months
   - Ensures continuity

### 3.2 Due Date Calculation Logic

```typescript
// Cloud Function: generateDueDates

export interface DueDateGenerator {
  compliance: Compliance;
  client: Client;
  startDate: Date; // Reference date to calculate from
  occurrences: number; // How many to generate
}

export async function generateDueDates(
  params: DueDateGenerator
): Promise<DueDate[]> {
  const { compliance, client, startDate, occurrences } = params;
  const dueDates: DueDate[] = [];

  switch (compliance.frequency) {
    case ComplianceFrequency.MONTHLY:
      dueDates.push(...generateMonthlyDueDates(params));
      break;

    case ComplianceFrequency.QUARTERLY:
      dueDates.push(...generateQuarterlyDueDates(params));
      break;

    case ComplianceFrequency.ANNUAL:
      dueDates.push(...generateAnnualDueDates(params));
      break;

    case ComplianceFrequency.HALF_YEARLY:
      dueDates.push(...generateHalfYearlyDueDates(params));
      break;
  }

  return dueDates;
}

// Example: Monthly due dates
function generateMonthlyDueDates(
  params: DueDateGenerator
): DueDate[] {
  const { compliance, client, startDate, occurrences } = params;
  const dueDates: DueDate[] = [];
  const config = compliance.dueDateConfig;

  for (let i = 0; i < occurrences; i++) {
    const referenceMonth = addMonths(startDate, i);
    let dueDate: Date;

    if (config.calculationType === 'FIXED_DAY') {
      // E.g., GSTR-3B due on 20th of next month
      dueDate = new Date(
        referenceMonth.getFullYear(),
        referenceMonth.getMonth() + 1, // Next month
        config.dayOfMonth!
      );
    } else if (config.calculationType === 'OFFSET_FROM_PERIOD_END') {
      // E.g., TDS return due 30 days after month end
      const monthEnd = endOfMonth(referenceMonth);
      dueDate = addDays(monthEnd, config.offsetDays!);
    }

    dueDates.push({
      clientId: client.id,
      complianceId: compliance.id,
      dueDate: Timestamp.fromDate(dueDate),
      period: {
        type: ComplianceFrequency.MONTHLY,
        year: referenceMonth.getFullYear(),
        month: referenceMonth.getMonth() + 1,
        label: format(referenceMonth, 'MMMM yyyy'), // "January 2025"
      },
      status: DueDateStatus.PENDING,
      reminderSent: false,
      // ... other fields
    });
  }

  return dueDates;
}

// Similar functions for quarterly, annual, half-yearly
```

### 3.3 Financial Year Handling

For annual compliances (ITR, Tax Audit, etc.):

```typescript
function generateAnnualDueDates(
  params: DueDateGenerator
): DueDate[] {
  const { compliance, client, startDate, occurrences } = params;
  const dueDates: DueDate[] = [];
  const fyEnd = client.financialYearEnd; // { day: 31, month: 3 }

  for (let i = 0; i < occurrences; i++) {
    const currentYear = startDate.getFullYear() + i;

    // FY end date
    const fyEndDate = new Date(currentYear, fyEnd.month - 1, fyEnd.day);

    // Due date calculation (e.g., ITR due on 31 July after FY end)
    const config = compliance.dueDateConfig;
    const dueDate = addDays(
      addMonths(fyEndDate, config.offsetMonths!),
      config.offsetDays!
    );

    dueDates.push({
      clientId: client.id,
      complianceId: compliance.id,
      dueDate: Timestamp.fromDate(dueDate),
      period: {
        type: ComplianceFrequency.ANNUAL,
        year: currentYear,
        label: `FY ${currentYear - 1}-${currentYear}`,
      },
      status: DueDateStatus.PENDING,
      reminderSent: false,
    });
  }

  return dueDates;
}
```

---

## 4. Reminder Scheduling System

### 4.1 Scheduled Cloud Function (Cron Job)

```typescript
// functions/src/scheduledReminders.ts

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { addDays, startOfDay, endOfDay } from 'date-fns';

/**
 * Runs daily at 6:00 AM IST
 * Checks for due dates occurring in 7 days
 * Creates reminder tasks for each
 */
export const dailyReminderScheduler = functions
  .region('asia-south1')
  .pubsub.schedule('0 6 * * *') // Cron: Every day at 6 AM
  .timeZone('Asia/Kolkata')
  .onRun(async (context) => {
    const db = admin.firestore();

    // Calculate target date (today + 7 days)
    const targetDate = addDays(new Date(), 7);
    const targetStart = startOfDay(targetDate);
    const targetEnd = endOfDay(targetDate);

    console.log(`Running reminder scheduler for date: ${targetDate}`);

    // Query due dates for target date
    const dueDatesSnapshot = await db
      .collection('dueDates')
      .where('dueDate', '>=', admin.firestore.Timestamp.fromDate(targetStart))
      .where('dueDate', '<=', admin.firestore.Timestamp.fromDate(targetEnd))
      .where('status', '==', DueDateStatus.PENDING)
      .where('reminderSent', '==', false)
      .get();

    console.log(`Found ${dueDatesSnapshot.size} due dates`);

    // Create reminder tasks
    const batch = db.batch();
    const reminders: CreateReminderDTO[] = [];

    for (const dueDateDoc of dueDatesSnapshot.docs) {
      const dueDate = dueDateDoc.data() as DueDateDocument;

      // Fetch client and compliance details
      const [clientDoc, complianceDoc] = await Promise.all([
        db.collection('clients').doc(dueDate.clientId).get(),
        db.collection('compliances').doc(dueDate.complianceId).get(),
      ]);

      if (!clientDoc.exists || !complianceDoc.exists) {
        console.warn(`Missing client or compliance for due date ${dueDateDoc.id}`);
        continue;
      }

      const client = clientDoc.data() as ClientDocument;
      const compliance = complianceDoc.data() as ComplianceDocument;

      // Fetch user email settings
      const emailSettings = await db
        .collection('emailSettings')
        .doc(dueDate.userId)
        .get();

      // Create reminder log
      const reminderLog: Partial<ReminderLog> = {
        dueDateId: dueDateDoc.id,
        clientId: dueDate.clientId,
        complianceId: dueDate.complianceId,
        userId: dueDate.userId,
        scheduledFor: admin.firestore.Timestamp.now(),
        recipientEmail: client.email,
        emailSubject: generateEmailSubject(compliance, dueDate),
        emailBody: generateEmailBody(
          client,
          compliance,
          dueDate,
          emailSettings.data() as EmailSettingsDocument
        ),
        status: ReminderStatus.SCHEDULED,
        retryCount: 0,
        createdAt: admin.firestore.Timestamp.now(),
        updatedAt: admin.firestore.Timestamp.now(),
      };

      const reminderRef = db.collection('reminderLogs').doc();
      batch.set(reminderRef, reminderLog);

      // Mark due date as reminder sent
      batch.update(dueDateDoc.ref, {
        reminderSent: true,
        reminderSentAt: admin.firestore.Timestamp.now(),
        updatedAt: admin.firestore.Timestamp.now(),
      });

      reminders.push(reminderLog as CreateReminderDTO);
    }

    // Commit batch
    await batch.commit();
    console.log(`Created ${reminders.length} reminder tasks`);

    return { success: true, remindersCreated: reminders.length };
  });
```

### 4.2 Email Content Generation

```typescript
// functions/src/emailTemplates.ts

export function generateEmailSubject(
  compliance: Compliance,
  dueDate: DueDate
): string {
  const dueDateStr = format(dueDate.dueDate.toDate(), 'dd MMMM yyyy');
  return `Reminder: ${compliance.name} due on ${dueDateStr}`;
}

export function generateEmailBody(
  client: Client,
  compliance: Compliance,
  dueDate: DueDate,
  emailSettings: EmailSettingsDocument
): string {
  const dueDateStr = format(dueDate.dueDate.toDate(), 'dd MMMM yyyy');
  const periodLabel = dueDate.period.label;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #2563eb; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #f9fafb; padding: 20px; }
    .footer { background: #e5e7eb; padding: 15px; border-radius: 0 0 8px 8px; font-size: 12px; color: #6b7280; }
    .highlight { background: #fef3c7; padding: 15px; border-left: 4px solid #f59e0b; margin: 15px 0; }
    table { width: 100%; border-collapse: collapse; margin: 15px 0; }
    td { padding: 8px; border-bottom: 1px solid #e5e7eb; }
    td:first-child { font-weight: bold; width: 40%; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2 style="margin: 0;">Compliance Reminder</h2>
    </div>

    <div class="content">
      <p>Dear ${client.contactPerson?.name || client.name},</p>

      <div class="highlight">
        <strong>⏰ Upcoming Compliance Due</strong>
      </div>

      <table>
        <tr>
          <td>Compliance:</td>
          <td>${compliance.name}</td>
        </tr>
        <tr>
          <td>Due Date:</td>
          <td><strong style="color: #dc2626;">${dueDateStr}</strong></td>
        </tr>
        <tr>
          <td>Period:</td>
          <td>${periodLabel}</td>
        </tr>
        <tr>
          <td>Category:</td>
          <td>${compliance.category}</td>
        </tr>
      </table>

      <p style="margin-top: 20px;">
        This is a friendly reminder that the above compliance is due in <strong>7 days</strong>.
        Please ensure timely filing to avoid penalties.
      </p>

      ${compliance.metadata.penaltyInfo ? `
      <p style="color: #dc2626; font-size: 14px;">
        <strong>⚠️ Penalty for late filing:</strong> ${compliance.metadata.penaltyInfo}
      </p>
      ` : ''}

      ${emailSettings.includeSignature && emailSettings.emailSignature ? `
      <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #e5e7eb;">
        ${emailSettings.emailSignature}
      </div>
      ` : ''}
    </div>

    <div class="footer">
      <p style="margin: 0;">
        This is an automated reminder sent via Clockwork Compliance System.<br>
        If you have already filed this compliance, please disregard this message.
      </p>
    </div>
  </div>
</body>
</html>
  `;

  return html;
}
```

---

## 5. Email Delivery Integration

### 5.1 Option 1: SendGrid Integration (Recommended)

**Setup**:
1. Sign up for SendGrid account
2. Verify sender domain
3. Create API key
4. Store API key in Firebase environment config

```typescript
// functions/src/emailSender.ts

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import sgMail from '@sendgrid/mail';

// Initialize SendGrid
const SENDGRID_API_KEY = functions.config().sendgrid.api_key;
sgMail.setApiKey(SENDGRID_API_KEY);

/**
 * Triggered when a new reminder log is created
 * Sends email via SendGrid
 */
export const sendReminderEmail = functions
  .region('asia-south1')
  .firestore.document('reminderLogs/{reminderId}')
  .onCreate(async (snap, context) => {
    const reminder = snap.data() as ReminderLogDocument;

    // Skip if already sent
    if (reminder.status === ReminderStatus.SENT) {
      return;
    }

    try {
      // Fetch email settings
      const emailSettingsDoc = await admin
        .firestore()
        .collection('emailSettings')
        .doc(reminder.userId)
        .get();

      const emailSettings = emailSettingsDoc.data() as EmailSettingsDocument;

      // Prepare email
      const msg = {
        to: reminder.recipientEmail,
        from: {
          email: emailSettings.senderEmail || 'noreply@clockwork.app',
          name: emailSettings.senderName || 'Clockwork Reminders',
        },
        subject: reminder.emailSubject,
        html: reminder.emailBody,
        trackingSettings: {
          clickTracking: { enable: true },
          openTracking: { enable: true },
        },
      };

      // Send email
      const response = await sgMail.send(msg);

      // Update reminder log
      await snap.ref.update({
        status: ReminderStatus.SENT,
        sentAt: admin.firestore.Timestamp.now(),
        deliveryStatus: {
          messageId: response[0].headers['x-message-id'],
          deliveredAt: admin.firestore.Timestamp.now(),
        },
        updatedAt: admin.firestore.Timestamp.now(),
      });

      console.log(`Email sent successfully to ${reminder.recipientEmail}`);
    } catch (error: any) {
      console.error('Email send failed:', error);

      // Update reminder log with error
      await snap.ref.update({
        status: ReminderStatus.FAILED,
        errorMessage: error.message || 'Unknown error',
        retryCount: reminder.retryCount + 1,
        updatedAt: admin.firestore.Timestamp.now(),
      });

      // Retry logic (max 3 attempts)
      if (reminder.retryCount < 2) {
        // Re-create reminder with scheduled retry (after 1 hour)
        const retryTime = new Date(Date.now() + 60 * 60 * 1000);
        await admin.firestore().collection('reminderLogs').add({
          ...reminder,
          retryCount: reminder.retryCount + 1,
          scheduledFor: admin.firestore.Timestamp.fromDate(retryTime),
          status: ReminderStatus.SCHEDULED,
        });
      }
    }

    return null;
  });

/**
 * Webhook handler for SendGrid events (delivery, bounce, etc.)
 */
export const sendgridWebhook = functions
  .region('asia-south1')
  .https.onRequest(async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).send('Method Not Allowed');
      return;
    }

    const events = req.body as SendGridEvent[];

    for (const event of events) {
      const messageId = event.sg_message_id;

      // Find reminder log by message ID
      const remindersSnapshot = await admin
        .firestore()
        .collection('reminderLogs')
        .where('deliveryStatus.messageId', '==', messageId)
        .limit(1)
        .get();

      if (remindersSnapshot.empty) continue;

      const reminderDoc = remindersSnapshot.docs[0];
      const updates: any = { updatedAt: admin.firestore.Timestamp.now() };

      switch (event.event) {
        case 'delivered':
          updates['deliveryStatus.deliveredAt'] = admin.firestore.Timestamp.fromDate(
            new Date(event.timestamp * 1000)
          );
          break;

        case 'open':
          updates['deliveryStatus.openedAt'] = admin.firestore.Timestamp.fromDate(
            new Date(event.timestamp * 1000)
          );
          break;

        case 'bounce':
        case 'dropped':
          updates.status = ReminderStatus.BOUNCED;
          updates['deliveryStatus.bouncedAt'] = admin.firestore.Timestamp.fromDate(
            new Date(event.timestamp * 1000)
          );
          updates['deliveryStatus.bounceReason'] = event.reason || 'Unknown';
          break;
      }

      await reminderDoc.ref.update(updates);
    }

    res.status(200).send('OK');
  });

interface SendGridEvent {
  email: string;
  event: 'delivered' | 'open' | 'bounce' | 'dropped' | 'click';
  sg_message_id: string;
  timestamp: number;
  reason?: string;
}
```

**SendGrid Configuration**:
```bash
# Set Firebase config
firebase functions:config:set sendgrid.api_key="SG.xxxxxxxxxxxxx"
```

---

### 5.2 Option 2: Resend Integration (Modern Alternative)

```typescript
// functions/src/emailSender-resend.ts

import { Resend } from 'resend';
import * as functions from 'firebase-functions';

const RESEND_API_KEY = functions.config().resend.api_key;
const resend = new Resend(RESEND_API_KEY);

export const sendReminderEmailResend = functions
  .region('asia-south1')
  .firestore.document('reminderLogs/{reminderId}')
  .onCreate(async (snap, context) => {
    const reminder = snap.data() as ReminderLogDocument;

    try {
      const emailSettings = await getEmailSettings(reminder.userId);

      const { data, error } = await resend.emails.send({
        from: `${emailSettings.senderName} <${emailSettings.senderEmail}>`,
        to: reminder.recipientEmail,
        subject: reminder.emailSubject,
        html: reminder.emailBody,
      });

      if (error) throw error;

      await snap.ref.update({
        status: ReminderStatus.SENT,
        sentAt: admin.firestore.Timestamp.now(),
        deliveryStatus: {
          messageId: data.id,
          deliveredAt: admin.firestore.Timestamp.now(),
        },
        updatedAt: admin.firestore.Timestamp.now(),
      });
    } catch (error) {
      // Handle error (same as SendGrid)
    }
  });
```

---

### 5.3 Option 3: Firebase Email Extension

**Setup**:
1. Install Firebase Extension: Trigger Email from Firestore
2. Configure SMTP settings (or use SendGrid/Mailgun)
3. No code needed - automatic trigger

**Configuration**:
- Collection: `emailQueue`
- Document structure:
```typescript
{
  to: 'client@example.com',
  message: {
    subject: 'Reminder: ...',
    html: '<html>...</html>',
  },
  from: 'noreply@clockwork.app',
}
```

**Modified Scheduler**:
```typescript
// Instead of creating reminderLogs directly,
// create documents in emailQueue collection

const emailQueueRef = db.collection('emailQueue').doc();
batch.set(emailQueueRef, {
  to: client.email,
  message: {
    subject: generateEmailSubject(compliance, dueDate),
    html: generateEmailBody(client, compliance, dueDate, emailSettings),
  },
  from: emailSettings.senderEmail || 'noreply@clockwork.app',
});
```

**Pros**:
- No code for email sending
- Automatic retry
- Delivery logs

**Cons**:
- Less control
- Limited customization

---

## 6. Cloud Functions Structure

```
functions/
├── src/
│   ├── index.ts                     # Export all functions
│   ├── scheduledReminders.ts        # Daily cron job
│   ├── emailSender.ts               # Email delivery
│   ├── emailTemplates.ts            # Email generation
│   ├── dueDateGenerator.ts          # Due date calculation
│   ├── triggers/
│   │   ├── onClientComplianceCreate.ts  # Auto-generate due dates
│   │   ├── onDueDateComplete.ts         # Generate next occurrence
│   │   └── onClientUpdate.ts            # Recalculate if FY changes
│   ├── utils/
│   │   ├── dateHelpers.ts
│   │   ├── validators.ts
│   │   └── logger.ts
│   └── types/
│       └── index.ts                 # Shared types
├── package.json
├── tsconfig.json
└── .env.local
```

### 6.1 Main Index File

```typescript
// functions/src/index.ts

import * as admin from 'firebase-admin';

admin.initializeApp();

// Scheduled functions
export { dailyReminderScheduler } from './scheduledReminders';
export { monthlyDueDateGenerator } from './scheduledReminders'; // Optional

// Firestore triggers
export { onClientComplianceCreate } from './triggers/onClientComplianceCreate';
export { onDueDateComplete } from './triggers/onDueDateComplete';
export { onClientUpdate } from './triggers/onClientUpdate';

// Email functions
export { sendReminderEmail } from './emailSender';
export { sendgridWebhook } from './emailSender';

// HTTP functions
export { testEmailFunction } from './testEmail';
```

---

## 7. Firestore Triggers

### 7.1 On Client Compliance Create

```typescript
// functions/src/triggers/onClientComplianceCreate.ts

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { generateDueDates } from '../dueDateGenerator';

export const onClientComplianceCreate = functions
  .region('asia-south1')
  .firestore.document('clientCompliances/{clientComplianceId}')
  .onCreate(async (snap, context) => {
    const clientCompliance = snap.data() as ClientComplianceDocument;

    // Fetch client and compliance
    const [clientDoc, complianceDoc] = await Promise.all([
      admin.firestore().collection('clients').doc(clientCompliance.clientId).get(),
      admin.firestore().collection('compliances').doc(clientCompliance.complianceId).get(),
    ]);

    if (!clientDoc.exists || !complianceDoc.exists) {
      console.error('Client or compliance not found');
      return;
    }

    const client = { id: clientDoc.id, ...clientDoc.data() } as Client;
    const compliance = { id: complianceDoc.id, ...complianceDoc.data() } as Compliance;

    // Generate next 12 occurrences
    const dueDates = await generateDueDates({
      compliance,
      client,
      startDate: new Date(),
      occurrences: 12,
    });

    // Batch write
    const batch = admin.firestore().batch();
    dueDates.forEach((dueDate) => {
      const ref = admin.firestore().collection('dueDates').doc();
      batch.set(ref, {
        ...dueDate,
        clientComplianceId: snap.id,
        userId: clientCompliance.userId,
        createdAt: admin.firestore.Timestamp.now(),
        updatedAt: admin.firestore.Timestamp.now(),
      });
    });

    await batch.commit();
    console.log(`Generated ${dueDates.length} due dates for compliance ${compliance.name}`);

    return null;
  });
```

### 7.2 On Due Date Complete

```typescript
// functions/src/triggers/onDueDateComplete.ts

export const onDueDateComplete = functions
  .region('asia-south1')
  .firestore.document('dueDates/{dueDateId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data() as DueDateDocument;
    const after = change.after.data() as DueDateDocument;

    // Check if status changed to COMPLETED
    if (
      before.status !== DueDateStatus.COMPLETED &&
      after.status === DueDateStatus.COMPLETED
    ) {
      // Fetch compliance to determine frequency
      const complianceDoc = await admin
        .firestore()
        .collection('compliances')
        .doc(after.complianceId)
        .get();

      const compliance = { id: complianceDoc.id, ...complianceDoc.data() } as Compliance;

      // Only generate next if recurring (not event-based)
      if (compliance.frequency !== ComplianceFrequency.EVENT_BASED) {
        const clientDoc = await admin
          .firestore()
          .collection('clients')
          .doc(after.clientId)
          .get();

        const client = { id: clientDoc.id, ...clientDoc.data() } as Client;

        // Generate next occurrence
        const nextDueDates = await generateDueDates({
          compliance,
          client,
          startDate: after.dueDate.toDate(),
          occurrences: 1,
        });

        if (nextDueDates.length > 0) {
          await admin
            .firestore()
            .collection('dueDates')
            .add({
              ...nextDueDates[0],
              clientComplianceId: after.clientComplianceId,
              userId: after.userId,
              createdAt: admin.firestore.Timestamp.now(),
              updatedAt: admin.firestore.Timestamp.now(),
            });

          console.log(`Generated next occurrence for ${compliance.name}`);
        }
      }
    }

    return null;
  });
```

---

## 8. Error Handling & Monitoring

### 8.1 Logging Strategy

```typescript
// functions/src/utils/logger.ts

import * as functions from 'firebase-functions';

export class Logger {
  static info(message: string, data?: any) {
    functions.logger.info(message, data);
  }

  static error(message: string, error?: any) {
    functions.logger.error(message, {
      error: error.message,
      stack: error.stack,
      ...error,
    });
  }

  static warn(message: string, data?: any) {
    functions.logger.warn(message, data);
  }
}
```

### 8.2 Error Notifications

```typescript
// Send error notifications to admin

export async function notifyAdminOfError(error: Error, context: string) {
  // Option 1: Send email to admin
  // Option 2: Write to Firestore 'errors' collection for dashboard
  // Option 3: Send Slack notification

  await admin.firestore().collection('systemErrors').add({
    error: error.message,
    stack: error.stack,
    context,
    timestamp: admin.firestore.Timestamp.now(),
  });
}
```

### 8.3 Monitoring

- **Firebase Console**: View function logs, execution count, errors
- **Cloud Monitoring**: Set up alerts for:
  - Function execution failures
  - High error rate
  - Email bounce rate > 5%
- **Custom Dashboard**: Create admin page showing:
  - Reminders sent today
  - Failed reminders
  - Email bounce rate
  - System errors

---

## 9. Performance Optimization

### 9.1 Batch Processing

```typescript
// Process reminders in batches to avoid timeout

async function processRemindersInBatches(
  dueDates: DueDateDocument[],
  batchSize = 100
) {
  for (let i = 0; i < dueDates.length; i += batchSize) {
    const batch = dueDates.slice(i, i + batchSize);
    await Promise.all(batch.map(createReminderForDueDate));
  }
}
```

### 9.2 Caching

```typescript
// Cache compliance and org type data to reduce reads

const complianceCache = new Map<string, Compliance>();

async function getCompliance(id: string): Promise<Compliance> {
  if (complianceCache.has(id)) {
    return complianceCache.get(id)!;
  }

  const doc = await admin.firestore().collection('compliances').doc(id).get();
  const compliance = { id: doc.id, ...doc.data() } as Compliance;
  complianceCache.set(id, compliance);

  return compliance;
}
```

### 9.3 Pagination for Large Queries

```typescript
// Use cursor-based pagination for large datasets

async function processAllPendingDueDates() {
  let lastDoc = null;
  const batchSize = 100;

  while (true) {
    let query = admin
      .firestore()
      .collection('dueDates')
      .where('status', '==', 'PENDING')
      .limit(batchSize);

    if (lastDoc) {
      query = query.startAfter(lastDoc);
    }

    const snapshot = await query.get();

    if (snapshot.empty) break;

    // Process batch
    await processBatch(snapshot.docs);

    lastDoc = snapshot.docs[snapshot.docs.length - 1];
  }
}
```

---

## 10. Testing Strategy

### 10.1 Unit Tests

```typescript
// functions/src/__tests__/dueDateGenerator.test.ts

import { generateMonthlyDueDates } from '../dueDateGenerator';

describe('Due Date Generator', () => {
  it('should generate 12 monthly due dates', () => {
    const result = generateMonthlyDueDates({
      compliance: mockCompliance,
      client: mockClient,
      startDate: new Date('2025-01-01'),
      occurrences: 12,
    });

    expect(result).toHaveLength(12);
    expect(result[0].period.month).toBe(1);
    expect(result[11].period.month).toBe(12);
  });
});
```

### 10.2 Integration Tests

```typescript
// Test email sending with test mode

export const testEmailFunction = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    // Verify authenticated user
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
    }

    const { recipientEmail } = data;

    // Send test email
    await sgMail.send({
      to: recipientEmail,
      from: 'noreply@clockwork.app',
      subject: 'Test Email from Clockwork',
      html: '<p>This is a test email.</p>',
    });

    return { success: true };
  });
```

---

## 11. Deployment

### 11.1 Deploy Functions

```bash
# Install dependencies
cd functions
npm install

# Build TypeScript
npm run build

# Deploy all functions
firebase deploy --only functions

# Deploy specific function
firebase deploy --only functions:dailyReminderScheduler

# View logs
firebase functions:log
```

### 11.2 Environment Configuration

```bash
# Set environment variables
firebase functions:config:set \
  sendgrid.api_key="SG.xxxxxxxxx" \
  app.name="Clockwork" \
  app.url="https://clockwork.app"

# View config
firebase functions:config:get

# For local development
firebase functions:config:get > functions/.runtimeconfig.json
```

---

## 12. Cost Estimation

### 12.1 Firebase Cloud Functions (Blaze Plan)

Assumptions:
- 100 users
- Average 20 clients per user = 2,000 clients
- Average 10 compliances per client = 20,000 active compliance mappings
- Average 3 reminders per client per month = 6,000 emails/month

**Function Invocations**:
- Daily scheduler: 30/month (free tier: 2M invocations)
- Email sender: 6,000/month
- Firestore triggers: ~10,000/month
- **Total**: ~16,000/month (well within free tier)

**Compute Time** (estimated):
- Scheduler: 30 × 10s = 300s
- Email sender: 6,000 × 2s = 12,000s = 3.33 hours
- **Total**: ~4 hours/month × $0.40/hour = **$1.60/month**

### 12.2 SendGrid Costs

- Free tier: 100 emails/day
- For 6,000 emails/month: **Free** (200/day average)
- If exceeded: Essentials plan at $19.95/month (50k emails)

### 12.3 Firestore Costs

- Reads: ~50k/month (mostly from scheduler)
- Writes: ~26k/month (due dates + reminder logs)
- **Estimated**: **$0.50/month** (within free tier for Phase 1)

**Total Estimated Monthly Cost**: **$2-5** for 100 users

---

## 13. Scalability Considerations

### 13.1 Handling 1,000+ Users

- Use Cloud Tasks instead of direct Firestore triggers for email sending
- Implement queue-based processing
- Shard scheduler by user batches (multiple cron jobs)

### 13.2 Rate Limiting

```typescript
// Implement rate limiting for email sending

const EMAILS_PER_MINUTE = 100;

export const rateLimitedEmailSender = functions
  .region('asia-south1')
  .runWith({ memory: '256MB', timeoutSeconds: 540 })
  .pubsub.schedule('* * * * *') // Every minute
  .onRun(async () => {
    const db = admin.firestore();

    // Get pending reminders (limit to rate)
    const pendingReminders = await db
      .collection('reminderLogs')
      .where('status', '==', ReminderStatus.SCHEDULED)
      .where('scheduledFor', '<=', admin.firestore.Timestamp.now())
      .limit(EMAILS_PER_MINUTE)
      .get();

    // Send emails
    await Promise.all(
      pendingReminders.docs.map((doc) => sendEmail(doc))
    );
  });
```

---

**Document Version**: 1.0
**Last Updated**: 2025-12-31
