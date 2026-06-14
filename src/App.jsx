import { useState, useEffect, useRef } from 'react'

// ── STATIC DATA ──────────────────────────────────────────────────────────────

const MAILBOXES_STATIC = [
  { id: 'cx-care',    name: 'Customer Support',    email: 'support@sharpcommerce.in' },
  { id: 'billing',    name: 'Billing & Finance',   email: 'billing@sharpcommerce.in' },
  { id: 'ops',        name: 'Operations',          email: 'ops@sharpcommerce.in' },
  { id: 'enterprise', name: 'Enterprise Success',  email: 'enterprise@sharpcommerce.in' },
  { id: 'vendor',     name: 'Vendor & Procurement',email: 'vendors@sharpcommerce.in' },
]

const MAILBOX_TAGS_INIT = {
  'cx-care':    ['Shipment-Status','VIP','Refund','Damaged','Urgent','Address-Change','Warranty','Returns','Bulk-Order','First-Time-Buyer'],
  'billing':    ['Invoice-Query','Payment-Failed','Overdue','Tax-Issue','Subscription','Dispute','Credit-Note','GST-Correction'],
  'ops':        ['Vendor-Delay','Stock-Out','Returns-Processing','Damaged-Goods','Quality-Issue','PO-Pending'],
  'enterprise': ['SLA-Breach','Escalation','Renewal','Onboarding','Platinum','Gold','Feature-Request','Churn-Risk'],
  'vendor':     ['New-Vendor','Contract-Review','PO-Raised','Compliance','Approved','Blocked'],
}

const MAILBOX_AGENTS = {
  'cx-care':    ['Ravi Kumar','Priya Sharma','Amit Singh','Neha Patel','None'],
  'billing':    ['Kiran Mehta','Sunita Rao','Rajesh Pillai','None'],
  'ops':        ['Deepak Joshi','Ananya Bose','None'],
  'enterprise': ['Priya Sharma','Rohan Verma','Meera Nair','None'],
  'vendor':     ['Deepak Joshi','Meera Nair','None'],
}

const MAILBOX_GROUPS = {
  'cx-care':    ['Tier 1 Support','Tier 2 Escalation','Billing & Refunds'],
  'billing':    ['Accounts Payable','Accounts Receivable','Tax Team'],
  'ops':        ['Fulfillment','Returns','Quality Control'],
  'enterprise': ['Platinum CSMs','Gold CSMs','Technical Success'],
  'vendor':     ['Procurement','Legal & Compliance'],
}

const EMAIL_TEMPLATES = [
  { id: 'tpl-1', name: 'Shipment Status Update', body: 'Hi [P],\n\nThank you for reaching out. I have flagged your shipment for our logistics team and you should receive an update within 2 hours.\n\nBest,\nSupport Team\nSharp Commerce' },
  { id: 'tpl-2', name: 'Refund Acknowledgement', body: 'Hi [P],\n\nWe have received your refund request. Our billing team will review and process it within 1–2 business days. You will receive a confirmation once the refund is initiated.\n\nBest,\nSupport Team\nSharp Commerce' },
  { id: 'tpl-3', name: 'VIP Escalation Notice', body: 'Hi [P],\n\nAs a valued enterprise customer, your case has been immediately escalated to our senior support team. A dedicated account manager will contact you within 30 minutes.\n\nThank you for your patience.\nEnterprise Success Team\nSharp Commerce' },
  { id: 'tpl-4', name: 'Address Change Confirmation', body: 'Hi [P],\n\nWe have updated your delivery address as requested. Your order will be dispatched to the new address. Please allow 24 hours for our logistics partner to reflect this change.\n\nBest,\nSupport Team\nSharp Commerce' },
  { id: 'tpl-5', name: 'General Follow-up', body: 'Hi [P],\n\nI wanted to follow up on your recent query. Could you please provide additional details so we can assist you better?\n\nBest,\nSupport Team\nSharp Commerce' },
  { id: 'tpl-6', name: 'Invoice Dispute Acknowledgement', body: 'Hi [P],\n\nThank you for writing in. We have received your invoice dispute and our billing team will review the details within 2 business days.\n\nWe will issue a revised invoice or a credit note as applicable. Please reference this ticket number in future correspondence.\n\nBest,\nBilling Team\nSharp Commerce' },
  { id: 'tpl-7', name: 'Payment Failure — Action Required', body: 'Hi [P],\n\nWe noticed that your recent payment did not go through. This may be due to an expired card, insufficient funds, or a bank restriction.\n\nTo avoid any service interruption, please update your payment method from your account dashboard under Billing → Payment Methods.\n\nOur billing team is available to assist if you face any issues.\n\nBest,\nBilling Team\nSharp Commerce' },
  { id: 'tpl-8', name: 'Subscription Cancellation Confirmation', body: 'Hi [P],\n\nWe have received your cancellation request. Your account will remain active until the end of your current billing period.\n\nIf you change your mind, you can reactivate your plan any time before the period ends. We also offer a Starter plan if cost is a concern.\n\nThank you for being a Sharp Commerce customer.\nCustomer Success Team' },
  { id: 'tpl-9', name: 'Enterprise Onboarding Welcome', body: 'Hi [P],\n\nWelcome to Sharp Commerce Enterprise! We are thrilled to have your team on board.\n\nYour dedicated Customer Success Manager will reach out within 24 hours to schedule your kickoff call. Here is what to expect:\n\n• Week 1: Account configuration & team invitations\n• Week 2: Workflow setup & integrations\n• Week 3: Agent training & go-live\n\nLooking forward to a great partnership.\nEnterprise Success Team\nSharp Commerce' },
  { id: 'tpl-10', name: 'Account Renewal — Early Bird Offer', body: 'Hi [P],\n\nYour Sharp Commerce subscription renews in 30 days. We would love to continue supporting your team!\n\nAs a valued customer, we are offering an exclusive 15% early-bird discount if you renew this week. This also applies to any seat upgrades.\n\nReply to this email or schedule a call with your account manager to take advantage of this offer.\n\nBest,\nAccount Management Team\nSharp Commerce' },
]

const TAG_COLORS = {
  // cx-care
  'Shipment-Status':  '#D97706',
  'VIP':              '#7C3AED',
  'Urgent':           '#DC2626',
  'Refund':           '#EA580C',
  'Bulk-Order':       '#059669',
  'Address-Change':   '#2563EB',
  'Damaged':          '#B91C1C',
  'Warranty':         '#92400E',
  'Returns':          '#C2410C',
  'First-Time-Buyer': '#0D9488',
  // billing
  'Invoice-Query':    '#475569',
  'Payment-Failed':   '#DC2626',
  'Overdue':          '#C2410C',
  'Tax-Issue':        '#7C3AED',
  'Subscription':     '#3730A3',
  'Dispute':          '#991B1B',
  'Credit-Note':      '#1D4ED8',
  'GST-Correction':   '#6D28D9',
  // ops
  'Vendor-Delay':     '#D97706',
  'Stock-Out':        '#C2410C',
  'Returns-Processing':'#B45309',
  'Damaged-Goods':    '#9B1C1C',
  'Quality-Issue':    '#78350F',
  'PO-Pending':       '#D97706',
  // enterprise
  'SLA-Breach':       '#DC2626',
  'Escalation':       '#DB2777',
  'Renewal':          '#1D4ED8',
  'Onboarding':       '#059669',
  'Platinum':         '#B45309',
  'Gold':             '#D97706',
  'Feature-Request':  '#1A73E8',
  'Churn-Risk':       '#9D174D',
  // vendor
  'New-Vendor':       '#0D9488',
  'Contract-Review':  '#0369A1',
  'PO-Raised':        '#047857',
  'Compliance':       '#5B21B6',
  'Approved':         '#15803D',
  'Blocked':          '#B91C1C',
}

const INITIAL_MACROS = [
  // ── Customer Support
  { id: 'macro-1', name: 'Shipment Status Query', mailboxId: 'cx-care', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Ravi Kumar', status: 'Pending', tags: ['Shipment-Status'], priority: 'High', template: EMAIL_TEMPLATES[0].body },
    usageCount: 22, createdAt: '2026-05-12', lastUsed: '2026-06-13', active: true, uneditedPct: 12,
    description: 'Routes to logistics team, sets Pending while investigation runs' },
  { id: 'macro-2', name: 'VIP Escalation', mailboxId: 'cx-care', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Priya Sharma', status: 'Open', tags: ['VIP', 'Urgent'], priority: 'Urgent', template: EMAIL_TEMPLATES[2].body },
    usageCount: 8, createdAt: '2026-05-15', lastUsed: '2026-06-12', active: true, uneditedPct: 68,
    description: 'For Gold/Platinum accounts — escalates to senior agent immediately' },
  { id: 'macro-3', name: 'Refund Request', mailboxId: 'cx-care', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Amit Singh', status: 'Pending', tags: ['Refund'], priority: 'High', template: EMAIL_TEMPLATES[1].body },
    usageCount: 17, createdAt: '2026-05-18', lastUsed: '2026-06-11', active: true, uneditedPct: 34,
    description: 'Routes to billing specialist, sends refund acknowledgement' },
  { id: 'macro-4', name: 'Damaged Goods — Return & Refund', mailboxId: 'cx-care', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Amit Singh', status: 'Pending', tags: ['Damaged', 'Returns'], priority: 'High', template: EMAIL_TEMPLATES[1].body },
    usageCount: 11, createdAt: '2026-05-20', lastUsed: '2026-06-10', active: true, uneditedPct: 51,
    description: 'Tags as Damaged + Returns, routes to fulfilment specialist' },
  { id: 'macro-5', name: 'Address Change Request', mailboxId: 'cx-care', distribution: 'groups', distributedTo: [], distributedGroups: ['Tier 1 Support'],
    actions: { assign: 'Neha Patel', status: 'Open', tags: ['Address-Change'], priority: 'Medium', template: EMAIL_TEMPLATES[3].body },
    usageCount: 9, createdAt: '2026-05-25', lastUsed: '2026-06-09', active: true, uneditedPct: 23,
    description: 'Confirms address update and notifies logistics' },
  { id: 'macro-6', name: 'Warranty Claim', mailboxId: 'cx-care', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Ravi Kumar', status: 'Pending', tags: ['Warranty'], priority: 'Medium', template: null },
    usageCount: 5, createdAt: '2026-06-01', lastUsed: '2026-06-08', active: true, uneditedPct: null,
    description: 'Opens warranty investigation with logistics team' },
  { id: 'macro-7', name: 'Bulk Order Follow-up', mailboxId: 'cx-care', distribution: 'groups', distributedTo: [], distributedGroups: ['Tier 2 Escalation'],
    actions: { assign: 'Priya Sharma', status: 'Open', tags: ['Bulk-Order'], priority: 'Medium', template: EMAIL_TEMPLATES[4].body },
    usageCount: 4, createdAt: '2026-06-02', lastUsed: '2026-06-07', active: true, uneditedPct: 78,
    description: 'Routes B2B bulk orders to senior sales agent' },
  // ── Billing & Finance
  { id: 'macro-8', name: 'Invoice Dispute', mailboxId: 'billing', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Kiran Mehta', status: 'Pending', tags: ['Invoice-Query', 'Dispute'], priority: 'High', template: EMAIL_TEMPLATES[5].body },
    usageCount: 13, createdAt: '2026-05-10', lastUsed: '2026-06-12', active: true, uneditedPct: 29,
    description: 'Acknowledges dispute, routes to senior billing analyst' },
  { id: 'macro-9', name: 'Payment Failure Follow-up', mailboxId: 'billing', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Sunita Rao', status: 'Pending', tags: ['Payment-Failed'], priority: 'High', template: EMAIL_TEMPLATES[6].body },
    usageCount: 19, createdAt: '2026-05-14', lastUsed: '2026-06-13', active: true, uneditedPct: 61,
    description: 'Sends payment failure notice with update instructions' },
  { id: 'macro-10', name: 'Subscription Cancellation', mailboxId: 'billing', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Kiran Mehta', status: 'Open', tags: ['Subscription'], priority: 'Medium', template: EMAIL_TEMPLATES[7].body },
    usageCount: 6, createdAt: '2026-05-22', lastUsed: '2026-06-05', active: true, uneditedPct: 44,
    description: 'Confirms cancellation and offers downgrade alternative' },
  { id: 'macro-11', name: 'Overdue Invoice Reminder', mailboxId: 'billing', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Rajesh Pillai', status: 'Open', tags: ['Overdue'], priority: 'Urgent', template: null },
    usageCount: 8, createdAt: '2026-05-28', lastUsed: '2026-06-11', active: true, uneditedPct: null,
    description: 'Escalates overdue accounts to collections follow-up' },
  // ── Operations
  { id: 'macro-12', name: 'Vendor Delay Alert', mailboxId: 'ops', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Deepak Joshi', status: 'Open', tags: ['Vendor-Delay', 'Urgent'], priority: 'High', template: null },
    usageCount: 7, createdAt: '2026-05-16', lastUsed: '2026-06-10', active: true, uneditedPct: null,
    description: 'Flags vendor delay and routes to ops lead for escalation' },
  { id: 'macro-13', name: 'Stock Out Escalation', mailboxId: 'ops', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Ananya Bose', status: 'Pending', tags: ['Stock-Out'], priority: 'Urgent', template: null },
    usageCount: 3, createdAt: '2026-05-30', lastUsed: '2026-06-06', active: true, uneditedPct: null,
    description: 'Triggers urgent restock request to warehouse team' },
  { id: 'macro-14', name: 'Returns Processing', mailboxId: 'ops', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Deepak Joshi', status: 'Pending', tags: ['Returns-Processing'], priority: 'Medium', template: null },
    usageCount: 11, createdAt: '2026-05-19', lastUsed: '2026-06-09', active: true, uneditedPct: null,
    description: 'Routes to returns team for pickup coordination' },
  // ── Enterprise Success
  { id: 'macro-15', name: 'SLA Breach Response', mailboxId: 'enterprise', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Priya Sharma', status: 'Open', tags: ['SLA-Breach', 'Platinum'], priority: 'Urgent', template: EMAIL_TEMPLATES[2].body },
    usageCount: 4, createdAt: '2026-05-13', lastUsed: '2026-06-13', active: true, uneditedPct: 82,
    description: 'Immediate escalation for Platinum SLA breach — 30 min response' },
  { id: 'macro-16', name: 'Enterprise Onboarding', mailboxId: 'enterprise', distribution: 'groups', distributedTo: [], distributedGroups: ['Platinum CSMs'],
    actions: { assign: 'Rohan Verma', status: 'Open', tags: ['Onboarding'], priority: 'High', template: EMAIL_TEMPLATES[8].body },
    usageCount: 6, createdAt: '2026-05-21', lastUsed: '2026-06-08', active: true, uneditedPct: 55,
    description: 'Sends welcome email and schedules CSM kickoff call' },
  { id: 'macro-17', name: 'Renewal Reminder', mailboxId: 'enterprise', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Meera Nair', status: 'Open', tags: ['Renewal'], priority: 'High', template: EMAIL_TEMPLATES[9].body },
    usageCount: 9, createdAt: '2026-05-24', lastUsed: '2026-06-12', active: true, uneditedPct: 37,
    description: 'Early-bird renewal offer — 15% discount this week' },
  { id: 'macro-18', name: 'Churn Risk Escalation', mailboxId: 'enterprise', distribution: 'all', distributedTo: [], distributedGroups: [],
    actions: { assign: 'Priya Sharma', status: 'Open', tags: ['Churn-Risk', 'Escalation'], priority: 'Urgent', template: null },
    usageCount: 2, createdAt: '2026-06-01', lastUsed: '2026-06-10', active: true, uneditedPct: null,
    description: 'Flags at-risk accounts to CSM lead for intervention' },
]

const INITIAL_SUGGESTIONS = [
  { id: 'sug-1', mailboxId: 'cx-care', text: 'Account escalation for VIP delay',    convRef: 'Arun Menon — Account #ZPT-00042',   submittedBy: 'Ravi Kumar',   submittedAt: '2026-06-13' },
  { id: 'sug-2', mailboxId: 'cx-care', text: 'Wrong item received — swap + return',  convRef: 'Fatima Sheikh — Order #SC-2026-3301', submittedBy: 'Neha Patel',   submittedAt: '2026-06-12' },
  { id: 'sug-3', mailboxId: 'cx-care', text: 'Enterprise licence enquiry follow-up', convRef: 'Nikhil Gupta — 80-seat licence',      submittedBy: 'Priya Sharma', submittedAt: '2026-06-11' },
]

const INITIAL_CONVERSATIONS = [
  // ── Customer Support (visible in agent view)
  {
    id: 'conv-1', mailboxId: 'cx-care',
    from: 'Marcus Chen', email: 'marcus.chen@flexport.com',
    subject: 'Shipment #SH-2024-9934 — No update since Tuesday, demurrage risk',
    preview: 'We have been tracking shipment #SH-2024-9934 on the Rotterdam–Mumbai route and...',
    time: '11:34 AM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `Hi Support Team,

We have been tracking shipment #SH-2024-9934 on the Rotterdam–Mumbai route and have had no status update since Tuesday 10th June.

Our client, Precision Auto Parts, expects delivery at Nhava Sheva port by 16th June. If this shipment misses the customs window we face a 10-day demurrage penalty of $12,000.

Could you please:
1. Confirm current vessel position and ETA
2. Flag any port congestion or delay notices on this route
3. Assign this to the Atlantic line owner as a single point of contact

This is time-sensitive. Please respond within 2 hours.

Marcus Chen
Freight Operations Lead, Flexport`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '11:34 AM', agent: 'System' }]
  },
  {
    id: 'conv-2', mailboxId: 'cx-care',
    from: 'Preet Kaur', email: 'preet.kaur@shopnow.in',
    subject: 'Refund request — Order #ORD-7821 — 3 of 5 items damaged on arrival',
    preview: 'I received my order yesterday and three of the five items arrived with visible damage...',
    time: '10:58 AM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `Hello,

I received my order #ORD-7821 yesterday and three of the five items arrived with visible damage — cracked packaging and a broken seal on the primary unit.

I have attached photos of the damage for reference.

I would like a full refund for the three damaged items totalling Rs 4,250. I am happy to return the items if a pickup can be arranged from my address.

Please process this at the earliest. I have been a customer for 3 years and this is the first time I have had an issue.

Regards,
Preet Kaur | Order date: 9 June 2026`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '10:58 AM', agent: 'System' }]
  },
  {
    id: 'conv-3', mailboxId: 'cx-care',
    from: 'Amanda Reyes', email: 'amanda.reyes@gmail.com',
    subject: 'Wrong delivery address on Order #SC-2026-4421 — update before dispatch',
    preview: 'I accidentally typed in the wrong delivery address when checking out last night...',
    time: '10:22 AM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `Hey,

I accidentally entered the wrong delivery address when checking out last night. My order #SC-2026-4421 is scheduled for dispatch today and I need to update the address before it ships.

Current (wrong): 12, MG Road, Bengaluru 560001
Correct address: 47, Lavelle Road, Indiranagar, Bengaluru 560038

Could you please update this before the order goes out? I will be home all day at the correct address.

Thank you!
Amanda`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '10:22 AM', agent: 'System' }]
  },
  {
    id: 'conv-4', mailboxId: 'cx-care',
    from: 'Rohit Nair', email: 'rohit.nair@designstudio.co',
    subject: 'Warranty claim — Laptop screen cracked after 4 months, Order #SC-2026-1183',
    preview: 'I purchased a Dell XPS 15 four months ago and the screen has developed a crack...',
    time: '9:47 AM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `Hi,

I purchased a Dell XPS 15 (Order #SC-2026-1183) four months ago through your platform. This morning I noticed a crack running along the lower-left corner of the screen. I have not dropped the device or subjected it to any physical impact.

The crack appeared overnight while the laptop was closed on my desk. This appears to be a manufacturing defect.

The product is within its 1-year manufacturer warranty. I raised this with Dell directly but they are pointing back to the retailer as the purchase point.

I need:
1. Confirmation this falls under warranty coverage
2. A repair or replacement within 10 business days
3. Pickup arranged from my Bengaluru office

Order: SC-2026-1183 | Dell XPS 15 i7/32GB | Purchased: Feb 2026

Rohit Nair, Senior Designer, Design Studio Co.`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '9:47 AM', agent: 'System' }]
  },
  {
    id: 'conv-5', mailboxId: 'cx-care',
    from: 'Shreya Kapoor', email: 's.kapoor@capgemini-gifting.com',
    subject: 'Bulk order — 200 units SKU-9834 for Q3 corporate gifting campaign',
    preview: 'I am the Corporate Gifting Coordinator at Capgemini India and we want to place a bulk order...',
    time: '9:12 AM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `Hi Sharp Commerce Team,

I am the Corporate Gifting Coordinator at Capgemini India. We are planning our Q3 client gifting campaign and want to order 200 units of the JBL Clip 4 Bluetooth Speaker (SKU-9834).

Please confirm:
1. Availability of 200 units for dispatch by 15 July 2026
2. Bulk pricing — our standard PO threshold is Rs 5 lakh
3. Custom sleeve packaging with Capgemini logo
4. Split delivery to Mumbai, Bengaluru, and Hyderabad

Our finance team is ready to issue a PO once we confirm the above. We have worked with your platform on two previous campaigns.

Shreya Kapoor
Corporate Gifting | Capgemini India | +91 98700 34521`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '9:12 AM', agent: 'System' }]
  },
  {
    id: 'conv-6', mailboxId: 'cx-care',
    from: 'Arun Menon', email: 'a.menon@zepto.in',
    subject: 'Account #ZPT-00042 — No dedicated agent 3 months after Gold onboarding',
    preview: 'We are a Gold tier account with 400 users and still have no dedicated support agent...',
    time: '10:05 AM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `Hi,

This is Arun Menon, Head of Vendor Operations at Zepto. We are a Gold tier account (ID: ZPT-00042) with 400 active users.

We were promised a dedicated support agent within 30 days of onboarding — it has now been 3 months and every ticket still enters the generic queue. We receive automated 48-hour responses that do not reflect our Gold tier SLA.

Current situation:
• 7 open tickets unresolved for 5+ days
• No dedicated point of contact
• Auto-reply on every query

I have escalated twice via email with no resolution. I am formally notifying you: if a dedicated agent is not assigned and open tickets resolved by EOD today, this will be escalated to our procurement team for contract review.

Arun Menon | Head of Vendor Operations, Zepto | +91 99200 78123`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '10:05 AM', agent: 'System' }]
  },
  {
    id: 'conv-7', mailboxId: 'cx-care',
    from: 'Fatima Sheikh', email: 'fatimashk@gmail.com',
    subject: 'Wrong item received — ordered Blue headphones, received Red — Order #SC-2026-3301',
    preview: 'I placed my first order and received the wrong colour variant of the product...',
    time: '8:55 AM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `Hello,

I placed my first order on Sharp Commerce last week (Order #SC-2026-3301) and am disappointed with what arrived.

I ordered the Sony WH-1000XM5 Wireless Headphones in Midnight Blue, but received the Red variant. The box seal was intact, so this appears to be a packing error.

I specifically needed Blue as it is a birthday gift. Red will not work as a replacement.

Could you please:
1. Arrange pickup of the wrong item
2. Dispatch the correct Blue variant on priority

I hope this can be sorted quickly. I was excited to buy from you but this experience has been disheartening.

Fatima`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '8:55 AM', agent: 'System' }]
  },
  {
    id: 'conv-8', mailboxId: 'cx-care',
    from: 'Nikhil Gupta', email: 'n.gupta@infosys.com',
    subject: 'Enterprise plan enquiry — 80-seat licence, custom SLA + SSO — decision by 30 June',
    preview: 'I am the IT Procurement Lead at Infosys evaluating an 80-seat enterprise licence...',
    time: '8:30 AM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `Hi,

I am the IT Procurement Lead at Infosys (BU: Digital Platforms). We are evaluating collaboration tools for an 80-person customer success team.

I need clarity on your Enterprise plan:
1. Per-seat pricing for 80 licences, annual commitment
2. Dedicated CSM — included or add-on?
3. Custom SLA: 2-hour response, 8-hour resolution for P1 issues
4. SSO/SAML integration with Okta
5. Data residency: India AWS region only?

We are shortlisting 2 vendors and deciding by 30 June. Could you schedule an enterprise sales call this week?

Nikhil Gupta | IT Procurement Lead, Infosys | Ext: 8823`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '8:30 AM', agent: 'System' }]
  },
  // ── Billing & Finance
  {
    id: 'b-conv-1', mailboxId: 'billing',
    from: 'Suresh Patil', email: 's.patil@tataprojects.com',
    subject: 'Invoice #INV-2026-0891 — Amount mismatch vs PO #PO-2026-1104',
    preview: 'Invoice shows Rs 84,000 but our approved PO is for Rs 78,500 inclusive of GST...',
    time: '3:20 PM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `Hello Billing Team,

Invoice #INV-2026-0891 dated 5 June 2026 shows a total of Rs 84,000 inclusive of GST. Our approved PO #PO-2026-1104 is for Rs 78,500 (ex-GST Rs 66,525 + 18% GST Rs 11,975).

The Rs 5,500 discrepancy has not been approved by our finance controller. We cannot process payment against the invoice as raised.

Please:
1. Issue a revised invoice or credit note for Rs 5,500
2. Confirm the correct GST breakdown
3. Resend the corrected invoice to billing@tataprojects.com

Our 30-day payment window closes 5 July. Please resolve before then.

Suresh Patil | Finance Controller, Tata Projects Ltd`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '3:20 PM', agent: 'System' }]
  },
  {
    id: 'b-conv-2', mailboxId: 'billing',
    from: 'Jennifer Wong', email: 'jenny.w@growthlabs.io',
    subject: 'Payment failure on subscription renewal — card expired, 2nd month',
    preview: 'For the second month our subscription renewal has failed due to an expired card...',
    time: '2:05 PM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `Hi,

For the second month running, our subscription renewal has failed. I have received two "Payment failed" notices for our Pro plan (Account: GRL-2026-004, 15 seats).

The card on file ends in 4421 and expired 05/26. I have tried to update payment details in the dashboard but keep hitting a "Session expired" error after entering new card details.

Please either:
1. Manually retry payment OR send a payment link for Rs 18,000 (2 months)
2. Fix the dashboard issue so I can update the card
3. Confirm our account will not be suspended while this is resolved

We have been on the Pro plan for 2 years — I hope this is a quick fix.

Jennifer Wong | Operations Manager, GrowthLabs`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '2:05 PM', agent: 'System' }]
  },
  {
    id: 'b-conv-3', mailboxId: 'billing',
    from: 'Harsh Vardhan', email: 'h.vardhan@wipro.com',
    subject: 'GST correction needed — Invoices INV-0842, INV-0856, INV-0871',
    preview: 'Our GST registration number is incorrectly printed on the last three invoices...',
    time: '1:10 PM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `Hello,

Our accounts team has flagged an incorrect GSTIN on the last three invoices:

Wrong GSTIN on invoices: 29AABCW0000A1Z9
Correct GSTIN: 29AABCW9878A1ZX

Invoices affected: INV-2026-0842, INV-2026-0856, INV-2026-0871

This will cause issues in our GST filing for Q1 FY2027. We need corrected invoices before our filing date of 20 July 2026.

Our vendor management policy requires matching GSTIN for payment processing, so this is blocking our payments team.

Harsh Vardhan | Senior Finance Analyst, Wipro Limited`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '1:10 PM', agent: 'System' }]
  },
  // ── Enterprise Success
  {
    id: 'e-conv-1', mailboxId: 'enterprise',
    from: 'David Okonkwo', email: 'd.okonkwo@techcorp-enterprise.com',
    subject: 'CRITICAL — Platinum outage TC-00291, SLA breach in progress since 10:45 AM',
    preview: 'We are a Platinum tier customer experiencing a complete outage across 3 sub-accounts...',
    time: '11:31 AM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `This is David from TechCorp Enterprise.

We are a Platinum tier customer (Account ID: TC-00291) and have experienced a complete outage across all three sub-accounts since 10:45 AM.

Our customer support operation — 80 agents across Mumbai, Pune, and Bengaluru — cannot access the dashboard. This is directly impacting our SLA commitments to our own clients.

I need immediately:
• Escalation to a senior technical account manager
• Status update within 30 minutes
• Incident report by end of day

Our contract includes a 4-hour SLA for Platinum accounts. We are already 46 minutes in.

David Okonkwo | VP Customer Success, TechCorp Enterprise | +91 98200 11234`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '11:31 AM', agent: 'System' }]
  },
  {
    id: 'e-conv-2', mailboxId: 'enterprise',
    from: 'Lisa Park', email: 'l.park@healthfirstindia.com',
    subject: 'Onboarding kickoff request — 200-seat Enterprise account EF-2026-009',
    preview: 'We completed our contract signing and are ready to begin onboarding. Go-live target is 1 July...',
    time: '10:15 AM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `Hi,

I am Lisa Park, Head of Digital at HealthFirst India. We completed our contract signing last week for a 200-seat Enterprise account (Account ID: EF-2026-009).

Our onboarding champion from sales mentioned we would receive a dedicated CSM and a kickoff session within the first week.

We have 5 department heads ready for initial configuration workshops. Our go-live target is 1 July 2026 — 3 weeks from today.

Please:
1. Confirm our dedicated CSM and their direct contact
2. Schedule kickoff call (preferred: this week, mornings IST)
3. Share onboarding checklist and any pre-work

Thank you,
Lisa Park | Head of Digital Transformation, HealthFirst India`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '10:15 AM', agent: 'System' }]
  },
  {
    id: 'e-conv-3', mailboxId: 'enterprise',
    from: 'Vikram Ahuja', email: 'v.ahuja@paytm.com',
    subject: 'Account renewal in 14 days — multi-year pricing + seat expansion discussion',
    preview: 'Our Enterprise contract PTM-2024-117 renews on 30 June and we want to discuss terms...',
    time: '9:30 AM', tags: [], assign: 'None', status: 'Open', priority: '--', dueDate: '',
    body: `Hi,

Our Enterprise contract (Account: PTM-2024-117, 120 seats) renews on 30 June 2026. With 14 days remaining I want to initiate a renewal discussion.

We are happy to continue with Sharp Commerce and have been largely satisfied. However, we have received competitive pricing from alternative vendors and would like to discuss:

1. Multi-year deal pricing (2 or 3 year commitment)
2. Seat expansion — we need ~30 more seats in Q3
3. SLA tier upgrade from Gold to Platinum

Could we schedule a 30-minute call with your enterprise account team this week? Decision is being made by our executive committee on 27 June.

Vikram Ahuja | VP Technology, Paytm`,
    activityLog: [{ icon: '📧', action: 'Conversation created', time: '9:30 AM', agent: 'System' }]
  },
]

const AGENT_PERSONAS = [
  { id: 'ravi',   name: 'Ravi Kumar',   initials: 'RK', mailboxes: ['cx-care'] },
  { id: 'priya',  name: 'Priya Sharma', initials: 'PS', mailboxes: ['cx-care', 'enterprise'] },
  { id: 'kiran',  name: 'Kiran Mehta',  initials: 'KM', mailboxes: ['billing'] },
  { id: 'deepak', name: 'Deepak Joshi', initials: 'DJ', mailboxes: ['ops', 'vendor'] },
  { id: 'meera',  name: 'Meera Nair',   initials: 'MN', mailboxes: ['enterprise', 'vendor'] },
]

const DEMO_STEPS = [
  { id: 1, title: 'The Problem', body: 'Every inbound email needs tagging, assignment, and a status update. For high-volume teams — hundreds of these per day, all manual.', target: '[data-tour="conv-list"]', placement: 'right', onEnter: { mode: 'agent', convId: 'conv-1', composerOpen: false, macroPickerOpen: 'none' } },
  { id: 2, title: 'Mailbox-Scoped Access', body: 'Each agent only sees mailboxes they belong to. Switch the agent in the top bar — Kiran Mehta sees Billing only, Priya Sharma sees CX Care and Enterprise. Scoping is the core multi-mailbox safety guarantee.', target: '[data-tour="agent-switcher"]', placement: 'bottom', onEnter: { mode: 'agent', convId: 'conv-1', composerOpen: false, macroPickerOpen: 'none' }, actionHint: 'Switch to a different agent', autoWhen: 'agentChanged' },
  { id: 3, title: 'Bulk Triage — Actions or Reply', body: 'Check conversations and apply a macro to all at once. If the macro includes a template, you choose: apply actions only, or apply actions and send the reply to every selected conversation in one go.', target: '[data-tour="conv-list"]', placement: 'right', onEnter: { mode: 'agent', convId: 'conv-1', composerOpen: false, macroPickerOpen: 'none' }, actionHint: 'Check one or more conversations', autoWhen: 'anyChecked' },
  { id: 4, title: 'Path B: Triage Flow', body: 'Open a conversation and click "Apply Macro ▾" in the Hiver panel. Panel actions fire immediately. If the macro has a template, the composer auto-opens pre-filled — no manual Reply click needed.', target: '[data-tour="apply-macro-btn"]', placement: 'left', onEnter: { mode: 'agent', convId: 'conv-1', composerOpen: false, macroPickerOpen: 'none' }, actionHint: 'Click "Apply Macro ▾"', autoWhen: 'macroPickerOpen=pathB' },
  { id: 5, title: 'One Click — Five Actions', body: 'Select a macro. Assignee + Status + Tags + Priority fire simultaneously. The activity feed logs the entry point and every action taken. Changed your mind? Hit Undo in the toast — you have 10 seconds to revert every field the macro touched.', target: '[data-tour="hiver-panel"]', placement: 'left', onEnter: null, actionHint: 'Select a macro', autoWhen: 'tagsChanged' },
  { id: 6, title: 'Path A: Reply Flow', body: 'Click Reply to open the composer. Pick a macro from the ⚡ toolbar button — it pre-fills the template and holds all panel actions until Send. Actions only fire when the reply goes out.', target: '[data-tour="reply-btn"]', placement: 'top', onEnter: { composerOpen: false }, actionHint: 'Click Reply', autoWhen: 'composerOpen' },
  { id: 7, title: 'Admin Creates, Agent Applies', body: 'Admins author and distribute macros. Agents only apply them. Switch to Admin View to see the other side of the loop.', target: '[data-tour="admin-toggle"]', placement: 'bottom', onEnter: { mode: 'agent', composerOpen: false }, actionHint: 'Click "Admin View"', autoWhen: 'mode=admin' },
  { id: 8, title: 'The Closed Loop', body: 'Admin sees all 5 mailboxes — each with its own macro library. Unedited % flags templates agents send without editing — high rates signal templates that need more personalisation prompts. The Agent Suggestions section (🔴 New) collects macro ideas from your team; convert one to a macro in a single click.', target: '[data-tour="macro-table"]', placement: 'top', onEnter: { mode: 'admin', adminView: 'settings', adminTab: 'macros' } },
]

// ── UTILITIES ─────────────────────────────────────────────────────────────────

let _uid = 0
function uid() { return `id-${++_uid}-${Date.now()}` }

function timeNow() {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function renderTokens(template, name) {
  const firstName = (name || '').split(' ')[0] || 'Customer'
  return template
    .replace(/\[P\]/g, firstName)
    .replace(/\{\{Name\}\}/g, firstName)
    .replace(/\{\{CustomerName\}\}/g, firstName)
}

function buildRichLogEntry(macroName, path, mutations, skippedTags) {
  const { tagsToAdd, newAssign, newStatus, newPriority } = mutations
  const parts = []
  if (newAssign) parts.push(`Assigned → ${newAssign}`)
  if (newStatus) parts.push(`Status → ${newStatus}`)
  if (tagsToAdd.length) parts.push(`Tags +${tagsToAdd.join(', ')}`)
  if (newPriority) parts.push(`Priority → ${newPriority}`)
  const skippedNote = skippedTags.length ? ` · ⚠ Skipped: ${skippedTags.join(', ')} (tag deleted)` : ''
  const pathLabel = path === 'pathA' ? 'Reply Flow' : 'Triage'
  const summary = parts.length ? parts.join(' · ') : 'no actions'
  return {
    icon: skippedTags.length ? '⚠' : '⚡',
    action: `Macro '${macroName}' via ${pathLabel}: ${summary}${skippedNote}`,
    time: timeNow(),
    agent: 'Kavya H'
  }
}

function macroSummary(actions) {
  const parts = []
  if (actions.assign && actions.assign !== 'None') parts.push(`→ ${actions.assign.split(' ')[0]}`)
  if (actions.status) parts.push(actions.status)
  if (actions.tags?.length) parts.push(actions.tags.join(', '))
  if (actions.priority && actions.priority !== '--') parts.push(actions.priority)
  if (actions.template) parts.push('Template')
  return parts.join(' · ') || 'No actions'
}

// ── DESIGN TOKENS ─────────────────────────────────────────────────────────────

const C = {
  gmailBg:    '#F6F8FC',
  white:      '#FFFFFF',
  border:     '#E0E0E0',
  blue:       '#1A73E8',
  green:      '#1E7E34',
  navy:       '#1F3864',
  selectedBg: '#D3E3FD',
  tagBg:      '#E8F0FE',
  tagText:    '#1967D2',
  toastBg:    '#323232',
  flashYellow:'#FFF9C4',
  amber:      '#F9AB00',
  hiver:      '#F9AB00',
  hiverLight: '#FFF8E1',
  hiverDark:  '#E09600',
}

const STATUS_STYLES = {
  Open:    { bg: '#FFF8E1', color: '#B45309', border: '#F9AB00', icon: '●' },
  Pending: { bg: '#EFF6FF', color: '#1D4ED8', border: '#93C5FD', icon: '◔' },
  Closed:  { bg: '#F0FDF4', color: '#15803D', border: '#86EFAC', icon: '✓' },
}

// ── SHARED MICRO-COMPONENTS ───────────────────────────────────────────────────

function HintBubble({ text, onDismiss, style = {} }) {
  return (
    <div style={{ position: 'absolute', zIndex: 300, background: C.navy, color: '#fff', borderRadius: 8, padding: '8px 12px', fontSize: 12, lineHeight: 1.4, maxWidth: 220, boxShadow: '0 4px 16px rgba(0,0,0,0.25)', display: 'flex', alignItems: 'flex-start', gap: 8, ...style }}>
      <span style={{ flex: 1 }}>💡 {text}</span>
      <button onClick={onDismiss} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: 0, flexShrink: 0, marginTop: 1 }}>✕</button>
    </div>
  )
}

function Avatar({ name }) {
  const AVCOLORS = ['#1A73E8', '#34A853', '#EA4335', '#9334E6', '#00ACC1', '#E67E22', '#F39C12']
  const color = AVCOLORS[(name || 'A').charCodeAt(0) % AVCOLORS.length]
  return (
    <div style={{
      width: 34, height: 34, borderRadius: '50%', background: color,
      color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 13, fontWeight: 700, flexShrink: 0
    }}>{(name || 'A')[0].toUpperCase()}</div>
  )
}

function StatusPill({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.Open
  return (
    <span style={{
      background: s.bg, color: s.color,
      border: `1px solid ${s.border}`,
      borderRadius: 12, padding: '3px 10px',
      fontSize: 12, fontWeight: 600,
      display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap'
    }}>{s.icon} {status}</span>
  )
}

function TagPill({ tag, onRemove, isNew }) {
  const color = TAG_COLORS[tag] || '#1967D2'
  return (
    <span className={isNew ? 'tag-pop' : ''} style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: '#F0F4FF',
      border: `1px solid ${color}55`,
      borderLeft: `3px solid ${color}`,
      color, borderRadius: 4, padding: '2px 8px',
      fontSize: 11, fontWeight: 600, letterSpacing: 0.2, whiteSpace: 'nowrap'
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, flexShrink: 0 }} />
      {tag}
      {onRemove && (
        <span onClick={e => { e.stopPropagation(); onRemove(tag) }}
          style={{ cursor: 'pointer', fontSize: 10, fontWeight: 800, lineHeight: 1, marginLeft: 2 }}>✕</span>
      )}
    </span>
  )
}

function Btn({ onClick, disabled, children, variant = 'primary', style: sx }) {
  const base = {
    padding: '8px 16px', border: 'none', borderRadius: 4,
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: 13, fontWeight: 600, transition: 'opacity 0.15s'
  }
  const variants = {
    primary: { backgroundColor: disabled ? '#ccc' : C.hiver, color: '#fff' },
    green:   { backgroundColor: C.green, color: '#fff' },
    ghost:   { backgroundColor: '#fff', color: C.blue, border: `1px solid ${C.blue}` },
    muted:   { backgroundColor: '#fff', color: '#666', border: `1px solid ${C.border}` },
    danger:  { backgroundColor: '#e74c3c', color: '#fff' },
  }
  return (
    <button onClick={disabled ? undefined : onClick} disabled={disabled}
      style={{ ...base, ...variants[variant], ...sx }}>
      {children}
    </button>
  )
}

// ── TOAST ─────────────────────────────────────────────────────────────────────

function ToastContainer({ toasts, dismiss }) {
  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} className="toast-anim" style={{
          backgroundColor: C.toastBg, color: '#fff',
          borderRadius: 6, padding: '10px 16px', fontSize: 13,
          display: 'flex', alignItems: 'center', gap: 10,
          boxShadow: '0 4px 16px rgba(0,0,0,0.3)', maxWidth: 400,
          borderLeft: `4px solid ${t.type === 'warning' ? C.amber : '#34A853'}`
        }}>
          <span style={{ flex: 1 }}>{t.message}</span>
          {t.action && (
            <button onClick={() => { t.action.onClick(); dismiss(t.id) }}
              style={{ background: 'none', border: '1px solid rgba(255,255,255,0.5)', color: '#fff', borderRadius: 4, padding: '2px 8px', cursor: 'pointer', fontSize: 12, fontWeight: 600, flexShrink: 0 }}>
              {t.action.label}
            </button>
          )}
          <span onClick={() => dismiss(t.id)} style={{ cursor: 'pointer', opacity: 0.6, fontSize: 14 }}>✕</span>
        </div>
      ))}
    </div>
  )
}

// ── CONFIRM MODAL ─────────────────────────────────────────────────────────────

function ConfirmModal({ modal, onConfirm, onCancel }) {
  if (!modal?.show) return null
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998 }}>
      <div style={{ backgroundColor: C.white, borderRadius: 8, padding: 24, width: 400, maxWidth: '95vw', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8, color: C.navy }}>{modal.title}</div>
        <div style={{ color: '#555', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>{modal.message}</div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Btn variant="muted" onClick={onCancel}>Cancel</Btn>
          <Btn onClick={onConfirm}>Continue & Apply</Btn>
        </div>
      </div>
    </div>
  )
}

// ── SUGGEST MODAL ─────────────────────────────────────────────────────────────

function SuggestModal({ context, onSubmit, onClose }) {
  const [desc, setDesc] = useState(context.query)
  const [convRef, setConvRef] = useState(context.convRef || '')
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998 }}>
      <div style={{ backgroundColor: '#fff', borderRadius: 8, padding: 24, width: 420, maxWidth: '95vw', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4, color: '#1A1A3E' }}>💡 Suggest a macro</div>
        <div style={{ fontSize: 12, color: '#888', marginBottom: 18 }}>Your suggestion will be reviewed by the admin. They can convert it into a macro with one click.</div>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#555', display: 'block', marginBottom: 4 }}>Description</label>
          <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={3}
            style={{ width: '100%', border: '1px solid #E0E0E0', borderRadius: 4, padding: '8px 10px', fontSize: 13, resize: 'vertical', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}
            placeholder="e.g. Account escalation for VIP delay" />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#555', display: 'block', marginBottom: 4 }}>Conversation reference</label>
          <input value={convRef} onChange={e => setConvRef(e.target.value)}
            style={{ width: '100%', border: '1px solid #E0E0E0', borderRadius: 4, padding: '8px 10px', fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: '#888', padding: '8px 12px' }}>Cancel</button>
          <button onClick={() => onSubmit({ desc: desc.trim() || context.query, convRef })} disabled={!desc.trim()}
            style={{ padding: '8px 18px', border: 'none', borderRadius: 4, backgroundColor: desc.trim() ? '#F9AB00' : '#ccc', color: '#fff', cursor: desc.trim() ? 'pointer' : 'not-allowed', fontSize: 13, fontWeight: 600 }}>
            Send suggestion
          </button>
        </div>
      </div>
    </div>
  )
}

// ── DEMO TOOLTIP ──────────────────────────────────────────────────────────────

function DemoTooltip({ step, totalSteps, onNext, onSkip, autoSignal }) {
  const [rect, setRect] = useState(null)

  useEffect(() => {
    function measureTarget() {
      if (!step.target) { setRect(null); return }
      const el = document.querySelector(step.target)
      if (el) setRect(el.getBoundingClientRect())
      else setRect(null)
    }
    measureTarget()
    const t = setTimeout(measureTarget, 200)
    return () => clearTimeout(t)
  }, [step.id, step.target])

  useEffect(() => {
    if (!autoSignal) return
    const t = setTimeout(onNext, 900)
    return () => clearTimeout(t)
  }, [autoSignal])

  function getTooltipStyle() {
    if (!rect) return { top: '30%', right: 360 }
    const gap = 16
    const W = window.innerWidth, H = window.innerHeight
    const clampL = l => Math.max(12, Math.min(l, W - 296))
    const clampT = t => Math.max(12, Math.min(t, H - 320))
    if (step.placement === 'right') return { top: clampT(rect.top), left: Math.min(rect.right + gap, W - 296) }
    if (step.placement === 'left')  return { top: clampT(rect.top), right: Math.max(W - rect.left + gap, 12) }
    if (step.placement === 'bottom') return { top: rect.bottom + gap, left: clampL(rect.left) }
    if (step.placement === 'top')    return { bottom: H - rect.top + gap, left: clampL(rect.left) }
    return { top: '30%', right: 360 }
  }

  const isInteractive = !!step.actionHint
  return (
    <>
      {rect && (
        <div style={{
          position: 'fixed', zIndex: 9991, pointerEvents: 'none',
          top: rect.top - 5, left: rect.left - 5,
          width: rect.width + 10, height: rect.height + 10,
          borderRadius: 8,
          boxShadow: '0 0 0 9999px rgba(0,0,0,0.50)',
          border: '2px solid rgba(26,115,232,0.8)',
          transition: 'all 0.28s ease',
        }} />
      )}
      {!rect && <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.40)', zIndex: 9990, pointerEvents: 'none' }} />}
      <div style={{ position: 'fixed', zIndex: 9992, background: 'white', borderRadius: 12, padding: '18px 20px', width: 280, boxShadow: '0 8px 32px rgba(0,0,0,0.22)', ...getTooltipStyle() }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span style={{ fontSize: 11, color: '#999', fontWeight: 700, letterSpacing: 0.5 }}>STEP {step.id} OF {totalSteps}</span>
          <button onClick={onSkip} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#bbb', fontSize: 16, lineHeight: 1, padding: 0 }}>✕</button>
        </div>
        <div style={{ background: '#F0F0F0', borderRadius: 4, height: 3, marginBottom: 14 }}>
          <div style={{ width: `${(step.id / totalSteps) * 100}%`, background: 'linear-gradient(90deg,#1A73E8,#6C63FF)', height: '100%', borderRadius: 4, transition: 'width 0.4s ease' }} />
        </div>
        <h3 style={{ margin: '0 0 8px', fontSize: 15, color: '#1F3864', fontWeight: 700 }}>{step.title}</h3>
        <p style={{ margin: '0 0 12px', fontSize: 13, color: '#444', lineHeight: 1.65 }}>{step.body}</p>
        {isInteractive && !autoSignal && (
          <div style={{ background: '#EBF3FE', borderRadius: 6, padding: '7px 10px', marginBottom: 12, fontSize: 12, color: '#1565C0', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>👆</span><span>{step.actionHint}</span>
          </div>
        )}
        {autoSignal && (
          <div style={{ background: '#E8F5E9', borderRadius: 6, padding: '7px 10px', marginBottom: 12, fontSize: 12, color: '#2E7D32', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>✓</span><span>Done! Moving to next step…</span>
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={onSkip} style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: 13 }}>Skip demo</button>
          <button onClick={onNext} style={{ background: 'linear-gradient(135deg,#1A73E8,#6C63FF)', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 8px rgba(26,115,232,0.3)' }}>
            {step.id === totalSteps ? 'Finish ✓' : isInteractive && !autoSignal ? 'I did it →' : 'Next →'}
          </button>
        </div>
      </div>
    </>
  )
}

// ── MACRO PICKER (Path A) ─────────────────────────────────────────────────────

function MacroPicker({ macros, mailboxId, onSelect, onClose, onSuggest }) {
  const [query, setQuery] = useState('')
  const ref = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    function handleClick(e) { if (ref.current && !ref.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [onClose])

  const filtered = macros
    .filter(m => m.mailboxId === mailboxId && m.active !== false)
    .filter(m => m.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (b.lastUsed || '') > (a.lastUsed || '') ? 1 : -1)

  return (
    <div ref={ref} className="picker-anim" style={{
      position: 'absolute', bottom: '100%', left: 0, zIndex: 1000,
      backgroundColor: C.white, border: `1px solid ${C.border}`,
      borderRadius: 8, boxShadow: '0 4px 24px rgba(0,0,0,0.14)',
      width: 380, marginBottom: 6, overflow: 'hidden'
    }}>
      <div style={{ padding: '9px 12px', borderBottom: `1px solid #f0f0f0`, background: '#FAFBFF' }}>
        <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)}
          placeholder="🔍  Search macros..."
          style={{ width: '100%', border: 'none', outline: 'none', fontSize: 13, color: '#333', backgroundColor: 'transparent' }} />
      </div>
      <div style={{ maxHeight: 300, overflowY: 'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '28px 16px', textAlign: 'center', color: '#888', fontSize: 13 }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>⚡</div>
            {query ? (
              <>
                <div>No macros match your search.</div>
                {onSuggest && (
                  <button onClick={() => onSuggest(query)} style={{ marginTop: 10, background: 'none', border: 'none', cursor: 'pointer', color: '#1967D2', fontSize: 12, textDecoration: 'underline', padding: 0 }}>
                    Suggest "{query}" as a macro →
                  </button>
                )}
              </>
            ) : 'No macros available for this mailbox.'}
          </div>
        ) : filtered.map(macro => <MacroPickerRow key={macro.id} macro={macro} onSelect={onSelect} />)}
      </div>
    </div>
  )
}

function MacroPickerRow({ macro, onSelect }) {
  return (
    <div onClick={() => onSelect(macro.id)} className="macro-picker-row"
      style={{
        padding: '10px 14px',
        borderBottom: `1px solid #f5f5f5`,
        backgroundColor: 'transparent',
        borderLeft: '3px solid transparent',
      }}>
      <div style={{ fontWeight: 600, fontSize: 13, color: C.navy, marginBottom: 2 }}>⚡ {macro.name}</div>
      <div style={{ fontSize: 11.5, color: '#666', marginBottom: macro.description ? 2 : 0 }}>{macroSummary(macro.actions)}</div>
      {macro.description && <div style={{ fontSize: 11, color: '#aaa', fontStyle: 'italic' }}>{macro.description}</div>}
    </div>
  )
}

// ── PANEL MACRO PICKER (Path B) ───────────────────────────────────────────────

function PanelMacroPicker({ macros, mailboxId, onSelect, onClose, onSuggest }) {
  const [query, setQuery] = useState('')
  const ref = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    function handleClick(e) { if (ref.current && !ref.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [onClose])

  const filtered = macros
    .filter(m => m.mailboxId === mailboxId && m.active !== false)
    .filter(m => m.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (b.lastUsed || '') > (a.lastUsed || '') ? 1 : -1)

  return (
    <div ref={ref} className="picker-anim" style={{
      position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 500,
      backgroundColor: C.white, border: `1px solid ${C.border}`,
      borderRadius: 8, boxShadow: '0 4px 24px rgba(0,0,0,0.14)',
      marginTop: 4, overflow: 'hidden'
    }}>
      <div style={{ padding: '9px 12px', borderBottom: `1px solid #f0f0f0`, background: '#FAFBFF' }}>
        <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)}
          placeholder="🔍  Search macros..."
          style={{ width: '100%', border: 'none', outline: 'none', fontSize: 13, color: '#333', backgroundColor: 'transparent' }} />
      </div>
      <div style={{ maxHeight: 300, overflowY: 'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '28px 16px', textAlign: 'center', color: '#888', fontSize: 13 }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>⚡</div>
            {query ? (
              <>
                <div>No macros match your search.</div>
                {onSuggest && (
                  <button onClick={() => onSuggest(query)} style={{ marginTop: 10, background: 'none', border: 'none', cursor: 'pointer', color: '#1967D2', fontSize: 12, textDecoration: 'underline', padding: 0 }}>
                    Suggest "{query}" as a macro →
                  </button>
                )}
              </>
            ) : 'No macros available for this mailbox.'}
          </div>
        ) : filtered.map(macro => <MacroPickerRow key={macro.id} macro={macro} onSelect={onSelect} />)}
      </div>
    </div>
  )
}

// ── BULK MACRO PICKER ─────────────────────────────────────────────────────────

function BulkMacroPicker({ macros, mailboxId, onSelect, onClose, anchorRef }) {
  const [query, setQuery] = useState('')
  const ref = useRef(null)
  const inputRef = useRef(null)
  const [pos, setPos] = useState({ top: 0, left: 0 })

  useEffect(() => {
    if (anchorRef?.current) {
      const rect = anchorRef.current.getBoundingClientRect()
      setPos({ top: rect.bottom + 4, left: rect.left })
    }
    inputRef.current?.focus()
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target) &&
          anchorRef?.current && !anchorRef.current.contains(e.target)) onClose()
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [onClose, anchorRef])

  const filtered = macros
    .filter(m => m.mailboxId === mailboxId && m.active !== false)
    .filter(m => m.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (b.lastUsed || '') > (a.lastUsed || '') ? 1 : -1)

  return (
    <div ref={ref} className="picker-anim" style={{
      position: 'fixed', top: pos.top, left: pos.left, width: 320, zIndex: 9000,
      backgroundColor: '#fff', border: '1px solid #E0E0E0',
      borderRadius: 8, boxShadow: '0 4px 24px rgba(0,0,0,0.14)',
      overflow: 'hidden'
    }}>
      <div style={{ padding: '9px 12px', borderBottom: '1px solid #f0f0f0', background: '#FAFBFF' }}>
        <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)}
          placeholder="🔍  Search macros..."
          style={{ width: '100%', border: 'none', outline: 'none', fontSize: 13, color: '#333', backgroundColor: 'transparent' }} />
      </div>
      <div style={{ maxHeight: 280, overflowY: 'auto' }}>
        {filtered.length === 0
          ? <div style={{ padding: '24px 16px', textAlign: 'center', color: '#888', fontSize: 13 }}>No macros available.</div>
          : filtered.map(macro => <MacroPickerRow key={macro.id} macro={macro} onSelect={onSelect} />)}
      </div>
    </div>
  )
}

// ── CREATE / EDIT MACRO MODAL ─────────────────────────────────────────────────

const selectSx = {
  border: `1px solid ${C.border}`, borderRadius: 4,
  padding: '4px 8px', fontSize: 13, outline: 'none', cursor: 'pointer',
  backgroundColor: C.white
}

function ActionRow({ enabled, onToggle, label, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '9px 0', borderBottom: `1px solid #f5f5f5` }}>
      <input type="checkbox" checked={enabled} onChange={onToggle}
        style={{ marginTop: 3, cursor: 'pointer', accentColor: C.blue, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: enabled ? 600 : 400, fontSize: 13, color: enabled ? C.navy : '#aaa', marginBottom: enabled && children ? 6 : 0 }}>
          {label}
        </div>
        {enabled && children}
      </div>
    </div>
  )
}

function MacroModal({ mailboxId, mailboxes, onSave, onClose, editMacro, prefillName }) {
  const isEdit = !!editMacro
  const mailbox = mailboxes.find(m => m.id === mailboxId)
  const availableTags = mailbox?.tags || []
  const agents = MAILBOX_AGENTS[mailboxId] || ['None']

  const [name, setName] = useState(editMacro?.name || prefillName || '')
  const [act, setAct] = useState(() => {
    const a = editMacro?.actions
    const existingTplId = a?.template
      ? (EMAIL_TEMPLATES.find(t => t.body === a.template)?.id || null)
      : null
    return {
      assign:   { on: !!(a?.assign && a.assign !== 'None'), val: a?.assign || agents[0] || 'None' },
      status:   { on: !!a?.status, val: a?.status || 'Open' },
      tags:     { on: !!(a?.tags?.length), vals: a?.tags || [] },
      priority: { on: !!(a?.priority && a.priority !== '--'), val: a?.priority || 'High' },
      template: { on: !!a?.template, selectedId: existingTplId, val: a?.template || '' }
    }
  })
  const [distribution, setDist] = useState(editMacro?.distribution || 'all')
  const [distAgents, setDistAgents] = useState(editMacro?.distributedTo || [])
  const [distGroups, setDistGroups] = useState(editMacro?.distributedGroups || [])

  const hasAction = act.assign.on || act.status.on || act.tags.on || act.priority.on || act.template.on
  const canSave = name.trim().length > 0 && hasAction

  function toggle(key) { setAct(p => ({ ...p, [key]: { ...p[key], on: !p[key].on } })) }
  function setVal(key, val) { setAct(p => ({ ...p, [key]: { ...p[key], val } })) }
  function toggleTag(tag) {
    setAct(p => {
      const cur = p.tags.vals
      return { ...p, tags: { ...p.tags, vals: cur.includes(tag) ? cur.filter(t => t !== tag) : [...cur, tag] } }
    })
  }

  // Warn about tags in edit macro that no longer exist in mailbox
  const phantomTags = isEdit ? (editMacro.actions.tags || []).filter(t => !availableTags.includes(t)) : []

  function handleSave() {
    onSave({
      ...(editMacro || {}),
      id: editMacro?.id || uid(),
      name: name.trim(),
      mailboxId,
      distribution,
      distributedTo: distAgents,
      actions: {
        assign: act.assign.on ? act.assign.val : null,
        status: act.status.on ? act.status.val : null,
        tags: act.tags.on ? act.tags.vals : [],
        priority: act.priority.on ? act.priority.val : null,
        template: act.template.on && act.template.val.trim() ? act.template.val.trim() : null
      },
      usageCount: editMacro?.usageCount || 0,
      createdAt: editMacro?.createdAt || today(),
      lastUsed: editMacro?.lastUsed || null,
      active: editMacro?.active !== false ? true : editMacro.active,
      description: editMacro?.description || '',
      distributedGroups: distGroups,
      uneditedPct: editMacro?.uneditedPct ?? null,
    })
  }

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9997 }}>
      <div style={{ backgroundColor: C.white, borderRadius: 8, width: 580, maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
        <div style={{ backgroundColor: C.navy, color: '#fff', padding: '14px 20px', borderRadius: '8px 8px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 1 }}>
          <span style={{ fontWeight: 700, fontSize: 15 }}>{isEdit ? 'Edit Macro' : 'Create Macro'} — {mailbox?.name}</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}>✕</button>
        </div>

        <div style={{ padding: 24 }}>
          {/* Broken-ref warning (edit mode) */}
          {phantomTags.length > 0 && (
            <div style={{ background: '#FFF8E1', border: `1px solid ${C.amber}`, borderRadius: 6, padding: '10px 14px', marginBottom: 16 }}>
              <div style={{ fontWeight: 600, fontSize: 13, color: '#B45309', marginBottom: 4 }}>⚠ Broken tag references</div>
              <div style={{ fontSize: 12, color: '#555' }}>
                The following tags were deleted from this mailbox and will not apply:&nbsp;
                {phantomTags.map(t => <TagPill key={t} tag={t} />)}
              </div>
              <div style={{ fontSize: 11, color: '#888', marginTop: 6 }}>Remove them from the Tags action below to resolve this warning.</div>
            </div>
          )}

          {/* Name */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontWeight: 600, fontSize: 13, display: 'block', marginBottom: 6, color: C.navy }}>
              Macro Name <span style={{ color: '#e74c3c' }}>*</span>
            </label>
            <input value={name} onChange={e => setName(e.target.value.slice(0, 60))}
              placeholder="e.g. Refund Request"
              style={{ width: '100%', border: `1px solid ${C.border}`, borderRadius: 4, padding: '8px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
            <div style={{ fontSize: 11, color: name.length > 50 ? '#e74c3c' : '#999', textAlign: 'right', marginTop: 3 }}>{name.length}/60</div>
          </div>

          {/* Actions */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 11, color: '#888', marginBottom: 4, letterSpacing: 0.8, textTransform: 'uppercase' }}>
              ACTIONS <span style={{ fontWeight: 400, color: '#bbb' }}>(add at least one)</span>
            </div>
            <ActionRow enabled={act.assign.on} onToggle={() => toggle('assign')} label="Assign to">
              <select value={act.assign.val} onChange={e => setVal('assign', e.target.value)} style={selectSx}>
                {agents.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </ActionRow>
            <ActionRow enabled={act.status.on} onToggle={() => toggle('status')} label="Set Status">
              <select value={act.status.val} onChange={e => setVal('status', e.target.value)} style={selectSx}>
                {['Open', 'Pending', 'Closed'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </ActionRow>
            <ActionRow enabled={act.tags.on} onToggle={() => toggle('tags')} label="Add Tags">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                {availableTags.map(tag => (
                  <span key={tag} onClick={() => toggleTag(tag)} style={{
                    padding: '3px 10px', borderRadius: 12, fontSize: 12, cursor: 'pointer',
                    backgroundColor: act.tags.vals.includes(tag) ? C.blue : C.tagBg,
                    color: act.tags.vals.includes(tag) ? '#fff' : C.tagText,
                    border: `1px solid ${act.tags.vals.includes(tag) ? C.blue : C.tagText}`,
                    transition: 'all 0.15s', fontWeight: 500
                  }}>{tag}</span>
                ))}
                {availableTags.length === 0 && <span style={{ fontSize: 12, color: '#aaa' }}>No tags in this mailbox</span>}
              </div>
            </ActionRow>
            <ActionRow enabled={act.priority.on} onToggle={() => toggle('priority')} label="Set Priority">
              <select value={act.priority.val} onChange={e => setVal('priority', e.target.value)} style={selectSx}>
                {['--', 'Low', 'Medium', 'High', 'Urgent'].map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </ActionRow>
            <ActionRow enabled={act.template.on} onToggle={() => toggle('template')} label="Apply Email Template">
              <div>
                <select value={act.template.selectedId || ''} onChange={e => {
                  const tpl = EMAIL_TEMPLATES.find(t => t.id === e.target.value)
                  setAct(p => ({ ...p, template: { ...p.template, selectedId: e.target.value, val: tpl?.body || '' } }))
                }} style={{ ...selectSx, width: '100%' }}>
                  <option value="">— Select from Email Templates library —</option>
                  {EMAIL_TEMPLATES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                {act.template.val && (
                  <div style={{ marginTop: 8, background: '#F8F9FA', border: `1px solid ${C.border}`, borderRadius: 4, padding: '8px 10px', fontSize: 12, color: '#555', whiteSpace: 'pre-wrap', lineHeight: 1.6, maxHeight: 120, overflowY: 'auto' }}>
                    {act.template.val}
                  </div>
                )}
                <div style={{ fontSize: 11, color: '#aaa', marginTop: 4 }}>
                  Token <code style={{ background: '#f5f5f5', padding: '1px 4px', borderRadius: 3 }}>[P]</code> → customer first name · Applied to composer draft on macro execution
                </div>
              </div>
            </ActionRow>
          </div>

          {/* Distribution */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontWeight: 700, fontSize: 11, color: '#888', marginBottom: 10, letterSpacing: 0.8, textTransform: 'uppercase' }}>DISTRIBUTION</div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, cursor: 'pointer', fontSize: 13 }}>
              <input type="radio" checked={distribution === 'all'} onChange={() => setDist('all')} style={{ accentColor: C.blue }} />
              Entire mailbox — {mailbox?.name}
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, cursor: 'pointer', fontSize: 13 }}>
              <input type="radio" checked={distribution === 'specific'} onChange={() => setDist('specific')} style={{ accentColor: C.blue }} />
              Specific agents
            </label>
            {distribution === 'specific' && (
              <div style={{ marginTop: 8, marginLeft: 20, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {agents.filter(a => a !== 'None').map(agent => (
                  <span key={agent} onClick={() => setDistAgents(p => p.includes(agent) ? p.filter(a => a !== agent) : [...p, agent])}
                    style={{
                      padding: '4px 12px', borderRadius: 12, fontSize: 12, cursor: 'pointer',
                      backgroundColor: distAgents.includes(agent) ? C.blue : '#f0f0f0',
                      color: distAgents.includes(agent) ? '#fff' : '#555',
                      border: `1px solid ${distAgents.includes(agent) ? C.blue : '#ddd'}`, fontWeight: 500
                    }}>{agent}</span>
                ))}
              </div>
            )}
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, cursor: 'pointer', fontSize: 13 }}>
              <input type="radio" checked={distribution === 'groups'} onChange={() => setDist('groups')} style={{ accentColor: C.blue }} />
              Specific groups
            </label>
            {distribution === 'groups' && (
              <div style={{ marginTop: 8, marginLeft: 20, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(MAILBOX_GROUPS[mailboxId] || []).map(group => (
                  <span key={group}
                    onClick={() => setDistGroups(p => p.includes(group) ? p.filter(g => g !== group) : [...p, group])}
                    style={{ padding: '4px 12px', borderRadius: 12, fontSize: 12, cursor: 'pointer',
                      backgroundColor: distGroups.includes(group) ? '#6C63FF' : '#F0F0F0',
                      color: distGroups.includes(group) ? '#fff' : '#555',
                      border: `1px solid ${distGroups.includes(group) ? '#6C63FF' : '#ddd'}`, fontWeight: 500
                    }}>{group}</span>
                ))}
                {(MAILBOX_GROUPS[mailboxId] || []).length === 0 && <span style={{ fontSize: 12, color: '#aaa' }}>No groups in this mailbox</span>}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
            <Btn variant="muted" onClick={onClose}>Cancel</Btn>
            <Btn disabled={!canSave} onClick={handleSave}>{isEdit ? 'Save Changes →' : 'Save Macro →'}</Btn>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── CLONE TARGET MODAL ────────────────────────────────────────────────────────

function CloneTargetModal({ macro, mailboxes, currentMailboxId, onSelect, onClose }) {
  const targets = mailboxes.filter(m => m.id !== currentMailboxId)
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998 }}>
      <div style={{ backgroundColor: C.white, borderRadius: 8, padding: 24, width: 420, maxWidth: '95vw', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6, color: C.navy }}>Clone "{macro?.name}"</div>
        <div style={{ fontSize: 13, color: '#666', marginBottom: 16 }}>Select the destination mailbox. Missing tags and agents will be flagged before confirming.</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
          {targets.map(mb => (
            <div key={mb.id} onClick={() => onSelect(mb.id)} className="clone-mb-row"
              style={{
                padding: '12px 16px', border: `1px solid ${C.border}`, borderRadius: 8,
                display: 'flex', alignItems: 'center', gap: 12,
              }}>
              <span style={{ fontSize: 20 }}>📥</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, color: C.navy }}>{mb.name}</div>
                <div style={{ fontSize: 12, color: '#888' }}>{mb.email}</div>
              </div>
              <span style={{ marginLeft: 'auto', color: '#ccc', fontSize: 16 }}>→</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Btn variant="muted" onClick={onClose}>Cancel</Btn>
        </div>
      </div>
    </div>
  )
}

// ── CLONE WARNING MODAL ───────────────────────────────────────────────────────

function CloneWarningModal({ warning, mailboxes, onConfirm, onClose }) {
  const [tagRes, setTagRes] = useState({})   // { tagName: 'create' | 'skip' }
  const [agentRes, setAgentRes] = useState('')

  useEffect(() => { setTagRes({}); setAgentRes('') }, [warning?.show])

  if (!warning?.show) return null
  const targetMb = mailboxes.find(m => m.id === warning.targetMailboxId)
  const sourceMb = mailboxes.find(m => m.id === warning.sourceMailboxId)
  const targetAgents = (MAILBOX_AGENTS[warning.targetMailboxId] || []).filter(a => a !== 'None')
  const hasMissing = warning.missingTags.length > 0 || warning.missingAgents.length > 0
  const allResolved = warning.missingTags.every(t => tagRes[t]) &&
    (warning.missingAgents.length === 0 || agentRes)

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998 }}>
      <div style={{ backgroundColor: C.white, borderRadius: 8, padding: 24, width: 520, maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6, color: C.navy }}>Clone to {targetMb?.name}</div>
        <div style={{ fontSize: 12, color: '#888', marginBottom: 16 }}>Source: {sourceMb?.name}</div>

        {/* All tags OK */}
        {warning.sourceTags.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#888', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.6 }}>Tags</div>
            {warning.sourceTags.map(t => {
              const missing = warning.missingTags.includes(t)
              const res = tagRes[t]
              return (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, padding: '8px 10px', background: '#F8F9FA', borderRadius: 6, border: `1px solid ${missing ? (res ? '#81C784' : '#FFB74D') : '#E0E0E0'}` }}>
                  <TagPill tag={t} />
                  {!missing && <span style={{ fontSize: 11, color: '#2E7D32', fontWeight: 600, marginLeft: 'auto' }}>✓ Available</span>}
                  {missing && !res && (
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                      <span style={{ fontSize: 10, color: '#e74c3c', fontWeight: 700 }}>✕ Missing in {targetMb?.name}</span>
                      <button onClick={() => setTagRes(p => ({ ...p, [t]: 'create' }))}
                        style={{ fontSize: 11, padding: '2px 8px', background: C.blue, color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>＋ Create</button>
                      <button onClick={() => setTagRes(p => ({ ...p, [t]: 'skip' }))}
                        style={{ fontSize: 11, padding: '2px 8px', background: '#F0F0F0', color: '#555', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>✕ Remove</button>
                    </div>
                  )}
                  {missing && res === 'create' && <span style={{ marginLeft: 'auto', fontSize: 11, color: C.blue, fontWeight: 700 }}>＋ Will be created in {targetMb?.name}</span>}
                  {missing && res === 'skip' && <span style={{ marginLeft: 'auto', fontSize: 11, color: '#888', fontWeight: 700 }}>Removed from macro</span>}
                </div>
              )
            })}
          </div>
        )}

        {/* Agent */}
        {warning.sourceAgent && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#888', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.6 }}>Assignee</div>
            <div style={{ padding: '10px 12px', background: '#F8F9FA', borderRadius: 6, border: `1px solid ${warning.missingAgents.length ? (agentRes ? '#81C784' : '#FFB74D') : '#E0E0E0'}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13 }}>👤</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>{warning.sourceAgent}</span>
                {!warning.missingAgents.length && <span style={{ marginLeft: 'auto', fontSize: 11, color: '#2E7D32', fontWeight: 600 }}>✓ Available</span>}
                {warning.missingAgents.length > 0 && <span style={{ marginLeft: 'auto', fontSize: 10, color: '#e74c3c', fontWeight: 700 }}>✕ Not in {targetMb?.name}</span>}
              </div>
              {warning.missingAgents.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>Reassign to:</div>
                  <select value={agentRes} onChange={e => setAgentRes(e.target.value)}
                    style={{ border: `1px solid ${C.border}`, borderRadius: 4, padding: '4px 8px', fontSize: 12, outline: 'none', cursor: 'pointer', width: '100%' }}>
                    <option value="">— Select agent or remove —</option>
                    {targetAgents.map(a => <option key={a} value={a}>{a}</option>)}
                    <option value="skip">Remove assignment</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        )}

        {hasMissing && !allResolved && (
          <div style={{ background: '#FFF8E1', border: `1px solid ${C.amber}`, borderRadius: 6, padding: '10px 14px', marginBottom: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 13, color: '#B45309' }}>⚠ Resolve all missing dependencies to continue</div>
            <div style={{ fontSize: 11, color: '#888', marginTop: 3 }}>Each missing entity must be created in the target mailbox or removed from the macro.</div>
          </div>
        )}
        {(!hasMissing || allResolved) && (
          <div style={{ background: '#E8F5E9', border: '1px solid #81C784', borderRadius: 6, padding: '10px 14px', marginBottom: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 13, color: '#2E7D32' }}>✓ Ready to clone — all dependencies resolved</div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Btn variant="muted" onClick={onClose}>Cancel</Btn>
          <Btn disabled={hasMissing && !allResolved} onClick={() => onConfirm({ tags: tagRes, agent: agentRes })}>
            Clone to {targetMb?.name} →
          </Btn>
        </div>
      </div>
    </div>
  )
}

// ── DEACTIVATE CONFIRM ────────────────────────────────────────────────────────

function DeactivateModal({ macro, onConfirm, onClose }) {
  if (!macro) return null
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998 }}>
      <div style={{ backgroundColor: C.white, borderRadius: 8, padding: 24, width: 400, maxWidth: '95vw', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8, color: C.navy }}>Deactivate "{macro.name}"?</div>
        <div style={{ color: '#555', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
          Agents will no longer see this macro in the picker. It stays in the admin list and can be reactivated at any time.
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Btn variant="muted" onClick={onClose}>Cancel</Btn>
          <Btn variant="danger" onClick={onConfirm}>Deactivate</Btn>
        </div>
      </div>
    </div>
  )
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────

export default function App() {
  const [macros, setMacros] = useState(INITIAL_MACROS)
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS)
  const [mailboxes, setMailboxes] = useState(
    MAILBOXES_STATIC.map(mb => ({ ...mb, tags: [...MAILBOX_TAGS_INIT[mb.id]] }))
  )

  const [mode, setMode] = useState('agent')
  const [currentAgentId, setCurrentAgentId] = useState('ravi')
  const [selectedConvId, setSelectedConvId] = useState('conv-1')
  const [selectedMailboxId, setSelectedMailboxId] = useState('cx-care')
  const [adminMailboxId, setAdminMailboxId] = useState('cx-care')
  const [adminTab, setAdminTab] = useState('macros')
  const [adminView, setAdminView] = useState('settings')
  const [adminConvId, setAdminConvId] = useState(null)
  const [panelTab, setPanelTab] = useState('inbox')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editMacro, setEditMacro] = useState(null)
  const [cloneTarget, setCloneTarget] = useState(null)
  const [cloneWarning, setCloneWarning] = useState(null)
  const [deactivateMacro, setDeactivateMacro] = useState(null)
  const [confirmModal, setConfirmModal] = useState(null)
  const [pendingMacro, setPendingMacro] = useState(null)
  const [macroPickerOpen, setMacroPickerOpen] = useState('none')
  const bulkBtnRef = useRef(null)
  const [draftContent, setDraftContent] = useState('')
  const [composerOpen, setComposerOpen] = useState(false)
  const [flashFields, setFlashFields] = useState([])
  const [toasts, setToasts] = useState([])
  const [dotMenu, setDotMenu] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState({ 'cx-care': true, 'billing': false, 'ops': false, 'enterprise': false, 'vendor': false })
  const [newTags, setNewTags] = useState([])
  const [showHint, setShowHint] = useState(true)
  const [demoStep, setDemoStep] = useState(null)
  const [newestMacroId, setNewestMacroId] = useState(null)
  const [statusDropdown, setStatusDropdown] = useState(false)
  const [adminLog, setAdminLog] = useState([])
  const [checkedConvIds, setCheckedConvIds] = useState(new Set())
  const [bulkTemplateModal, setBulkTemplateModal] = useState(null)
  const [seenHints, setSeenHints] = useState(new Set())
  const dismissHint = (id) => setSeenHints(p => new Set([...p, id]))
  const [suggestions, setSuggestions] = useState(INITIAL_SUGGESTIONS)
  const [suggestModal, setSuggestModal] = useState(null)
  const [createPrefill, setCreatePrefill] = useState('')
  const [convertingSuggestionId, setConvertingSuggestionId] = useState(null)
  const [hasNewSuggestions, setHasNewSuggestions] = useState(true)
  const [demoBtnPulsing, setDemoBtnPulsing] = useState(true)

  const currentAgent = AGENT_PERSONAS.find(a => a.id === currentAgentId) || AGENT_PERSONAS[0]
  const agentMailboxIds = currentAgent.mailboxes
  const visibleMailboxes = mode === 'admin' ? mailboxes : mailboxes.filter(mb => agentMailboxIds.includes(mb.id))

  const selectedConv = conversations.find(c => c.id === selectedConvId)
  const selectedMailbox = mailboxes.find(m => m.id === selectedMailboxId)
  const adminMailbox = mailboxes.find(m => m.id === adminMailboxId)
  const adminSelectedConv = conversations.find(c => c.id === adminConvId)

  useEffect(() => { setPanelTab('inbox') }, [selectedConvId])
  useEffect(() => {
    const t = setTimeout(() => setDemoBtnPulsing(false), 8000)
    return () => clearTimeout(t)
  }, [])

  function addToast(message, type = 'success', action = null) {
    const id = uid()
    setToasts(p => [...p, { id, message, type, action }])
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), action ? 10000 : 3500)
  }
  function dismissToast(id) { setToasts(p => p.filter(t => t.id !== id)) }

  function undoMacro({ macroName, convSnapshots, path }) {
    setConversations(prev => prev.map(c => {
      const snap = convSnapshots[c.id]
      if (!snap) return c
      return {
        ...c,
        assign: snap.assign,
        status: snap.status,
        priority: snap.priority,
        tags: snap.tags,
        activityLog: [...c.activityLog, {
          icon: '↩',
          action: `Macro undone: ${macroName} by ${currentAgent.name}`,
          time: timeNow(), agent: currentAgent.name
        }]
      }
    }))
    addToast(
      path === 'pathA' || path === 'bulk-with-reply'
        ? `↩ Macro undone: ${macroName} · Reply already sent — cannot be recalled`
        : `↩ Macro undone: ${macroName}`,
      'warning'
    )
  }

  function addAdminLog(entry) { setAdminLog(p => [entry, ...p].slice(0, 50)) }

  function triggerFlash(fields) {
    setFlashFields(fields)
    setTimeout(() => setFlashFields([]), 1400)
  }

  function buildMutations(macro) {
    const mbTags = selectedMailbox?.tags || []
    const tagsToAdd = [], skippedTags = []
    ;(macro.actions.tags || []).forEach(t => {
      if (mbTags.includes(t)) tagsToAdd.push(t); else skippedTags.push(t)
    })
    const mutations = { tagsToAdd }
    if (macro.actions.assign && macro.actions.assign !== 'None') mutations.newAssign = macro.actions.assign
    if (macro.actions.status) mutations.newStatus = macro.actions.status
    if (macro.actions.priority && macro.actions.priority !== '--') mutations.newPriority = macro.actions.priority
    return { mutations, skippedTags }
  }

  function applyMacroImmediate(macroId, macroName, mutations, skippedTags, path) {
    const { tagsToAdd, newAssign, newStatus, newPriority } = mutations
    const changed = []

    // Snapshot pre-apply state for Undo
    const preConv = conversations.find(c => c.id === selectedConvId)
    const undoData = preConv
      ? { macroName, path, convSnapshots: { [selectedConvId]: { assign: preConv.assign, status: preConv.status, priority: preConv.priority, tags: [...preConv.tags] } } }
      : null

    setConversations(prev => prev.map(c => {
      if (c.id !== selectedConvId) return c
      const updatedTags = tagsToAdd.length > 0 ? [...new Set([...c.tags, ...tagsToAdd])] : c.tags
      if (tagsToAdd.length > 0) changed.push('tags')
      if (newAssign !== undefined) changed.push('assign')
      if (newStatus !== undefined) changed.push('status')
      if (newPriority !== undefined) changed.push('priority')

      const logEntry = buildRichLogEntry(macroName, path, mutations, skippedTags)

      return {
        ...c,
        tags: updatedTags,
        assign: newAssign !== undefined ? newAssign : c.assign,
        status: newStatus !== undefined ? newStatus : c.status,
        priority: newPriority !== undefined ? newPriority : c.priority,
        activityLog: [...c.activityLog, logEntry]
      }
    }))

    setMacros(p => p.map(m => m.id === macroId ? { ...m, usageCount: m.usageCount + 1, lastUsed: today() } : m))

    if (tagsToAdd.length > 0) {
      setNewTags(tagsToAdd)
      setTimeout(() => setNewTags([]), 600)
    }

    if (skippedTags.length > 0) {
      addToast(`Macro applied with ${skippedTags.length} skipped action — tag no longer exists.`, 'warning', undoData ? { label: 'Undo', onClick: () => undoMacro(undoData) } : null)
    } else {
      addToast(
        `✓ Macro applied: ${macroName}`,
        'success',
        undoData ? { label: 'Undo', onClick: () => undoMacro(undoData) } : null
      )
    }

    triggerFlash(changed)
  }

  function applyMacro(macroId, path) {
    const macro = macros.find(m => m.id === macroId)
    if (!macro) return
    const { mutations, skippedTags } = buildMutations(macro)
    setMacroPickerOpen('none')

    if (path === 'pathA') {
      setPendingMacro({ macroId, macroName: macro.name, mutations, skippedTags })
      if (macro.actions.template) {
        const rendered = renderTokens(macro.actions.template, selectedConv?.from || '')
        setDraftContent(p => p ? `${p}\n\n${rendered}` : rendered)
      }
    } else {
      // Collision detection handled server-side; client optimistically applies
      const doApply = () => {
        applyMacroImmediate(macroId, macro.name, mutations, skippedTags, path)
        if (macro.actions.template) {
          const rendered = renderTokens(macro.actions.template, selectedConv?.from || '')
          setDraftContent(rendered)
          setComposerOpen(true)
        }
      }

      // Edge case 5: confirm before reopening a Closed conversation
      if (mutations.newStatus && mutations.newStatus !== 'Closed' && selectedConv?.status === 'Closed') {
        setConfirmModal({
          show: true,
          title: 'Reopen this conversation?',
          message: `This macro will change the status from Closed to ${mutations.newStatus}. The conversation will be reopened and re-queued for the assigned agent.`,
          onConfirm: () => { setConfirmModal(null); doApply() }
        })
      } else {
        doApply()
      }
    }
  }

  function onSend(closeAfter = false) {
    if (!selectedConv) return
    if (pendingMacro) {
      applyMacroImmediate(pendingMacro.macroId, pendingMacro.macroName, pendingMacro.mutations, pendingMacro.skippedTags, 'pathA')
      setPendingMacro(null)
    }
    if (draftContent.trim()) {
      setConversations(p => p.map(c =>
        c.id !== selectedConvId ? c : {
          ...c,
          status: closeAfter ? 'Closed' : c.status,
          activityLog: [...c.activityLog, { icon: '↩', action: 'Reply sent by Kavya H', time: timeNow(), agent: 'Kavya H' }]
        }
      ))
      addToast(closeAfter ? '✓ Reply sent & conversation closed' : '✓ Reply sent')
    }
    setDraftContent('')
    setPendingMacro(null)
    setComposerOpen(false)
  }

  // Per PRD 5.5.3: closing composer discards pending macro actions
  function closeComposer() {
    setPendingMacro(null)
    setDraftContent('')
    setComposerOpen(false)
  }

  function deleteTag(mailboxId, tagName) {
    setMailboxes(p => p.map(mb =>
      mb.id !== mailboxId ? mb : { ...mb, tags: mb.tags.filter(t => t !== tagName) }
    ))
    addToast(`Tag "${tagName}" deleted from mailbox.`, 'warning')
  }

  function changeConvStatus(newStatus) {
    setConversations(p => p.map(c =>
      c.id !== selectedConvId ? c : {
        ...c, status: newStatus,
        activityLog: [...c.activityLog, { icon: '📋', action: `Status changed to ${newStatus} by Kavya H`, time: timeNow(), agent: 'Kavya H' }]
      }
    ))
    setStatusDropdown(false)
  }

  function toggleCheck(convId, e) {
    e.stopPropagation()
    setCheckedConvIds(p => { const n = new Set(p); n.has(convId) ? n.delete(convId) : n.add(convId); return n })
  }
  function checkAll() {
    const ids = conversations.filter(c => c.mailboxId === selectedMailboxId).map(c => c.id)
    setCheckedConvIds(p => p.size === ids.length ? new Set() : new Set(ids))
  }
  function applyMacroBulk(macroId) {
    const macro = macros.find(m => m.id === macroId)
    if (!macro) return
    setMacroPickerOpen('none')
    // If macro has a template, ask agent whether to include it
    if (macro.actions.template) {
      setBulkTemplateModal({ macroId, macroName: macro.name, convIds: new Set(checkedConvIds) })
      return
    }
    executeBulkApply(macroId, false, checkedConvIds)
  }

  function executeBulkApply(macroId, withTemplate, targetIds) {
    const macro = macros.find(m => m.id === macroId)
    if (!macro) return
    setBulkTemplateModal(null)
    const allMbTags = selectedMailbox?.tags || []
    const tagsToAdd = (macro.actions.tags || []).filter(t => allMbTags.includes(t))
    const skippedTags = (macro.actions.tags || []).filter(t => !allMbTags.includes(t))
    // Count before setState — updater runs async so incrementing inside it races with addToast
    const appliedCount = conversations.filter(c => targetIds.has(c.id)).length

    // Snapshot pre-apply state for Undo
    const convSnapshots = {}
    conversations.forEach(c => {
      if (targetIds.has(c.id)) convSnapshots[c.id] = { assign: c.assign, status: c.status, priority: c.priority, tags: [...c.tags] }
    })
    const undoData = { macroName: macro.name, path: withTemplate ? 'bulk-with-reply' : 'bulk', convSnapshots }

    const logEntry = () => ({
      icon: skippedTags.length ? '⚠' : '⚡',
      action: `Macro '${macro.name}' via Bulk Triage: ${[
        macro.actions.assign && macro.actions.assign !== 'None' ? `Assigned → ${macro.actions.assign}` : null,
        macro.actions.status ? `Status → ${macro.actions.status}` : null,
        tagsToAdd.length ? `Tags +${tagsToAdd.join(', ')}` : null,
        macro.actions.priority && macro.actions.priority !== '--' ? `Priority → ${macro.actions.priority}` : null,
      ].filter(Boolean).join(' · ')}${skippedTags.length ? ` · ⚠ Skipped: ${skippedTags.join(', ')}` : ''}`,
      time: timeNow(), agent: 'Kavya H'
    })
    setConversations(prev => prev.map(c => {
      if (!targetIds.has(c.id)) return c
      return {
        ...c,
        tags: tagsToAdd.length ? [...new Set([...c.tags, ...tagsToAdd])] : c.tags,
        assign: macro.actions.assign && macro.actions.assign !== 'None' ? macro.actions.assign : c.assign,
        status: macro.actions.status || c.status,
        priority: macro.actions.priority && macro.actions.priority !== '--' ? macro.actions.priority : c.priority,
        activityLog: [...c.activityLog, logEntry()]
      }
    }))
    setMacros(p => p.map(m => m.id === macroId ? { ...m, usageCount: m.usageCount + appliedCount, lastUsed: today() } : m))
    setCheckedConvIds(new Set())
    if (withTemplate && macro.actions.template) {
      // Auto-send reply to every checked conv with personalised template
      setConversations(prev => prev.map(c => {
        if (!targetIds.has(c.id)) return c
        return {
          ...c,
          activityLog: [...c.activityLog, {
            icon: '↩',
            action: `Reply sent via Macro '${macro.name}' (Bulk)`,
            time: timeNow(), agent: 'Kavya H'
          }]
        }
      }))
      addToast(
        skippedTags.length
          ? `⚡ Macro applied & reply sent to ${appliedCount} conversation${appliedCount !== 1 ? 's' : ''} · ${skippedTags.length} tag(s) skipped`
          : `⚡ Macro applied & reply sent to ${appliedCount} conversation${appliedCount !== 1 ? 's' : ''}`,
        'success',
        { label: 'Undo', onClick: () => undoMacro(undoData) }
      )
    } else {
      addToast(
        skippedTags.length
          ? `⚡ Macro applied to ${appliedCount} conversation${appliedCount !== 1 ? 's' : ''} · ${skippedTags.length} tag(s) skipped`
          : `⚡ Macro applied to ${appliedCount} conversation${appliedCount !== 1 ? 's' : ''}`,
        'success',
        { label: 'Undo', onClick: () => undoMacro(undoData) }
      )
    }
  }

  // Clone — step 1: open mailbox picker
  function startClone(macroId) {
    const macro = macros.find(m => m.id === macroId)
    if (!macro) return
    setCloneTarget({ macro })
    setDotMenu(null)
  }

  // Clone — step 2: mailbox selected, compute diff, show warning
  function selectCloneTarget(targetMailboxId) {
    const { macro } = cloneTarget
    const targetMb = mailboxes.find(m => m.id === targetMailboxId)
    if (!macro || !targetMb) return
    const missingTags = (macro.actions.tags || []).filter(t => !targetMb.tags.includes(t))
    const targetAgents = MAILBOX_AGENTS[targetMailboxId] || []
    const missingAgents = macro.actions.assign && macro.actions.assign !== 'None' && !targetAgents.includes(macro.actions.assign)
      ? [macro.actions.assign] : []
    setCloneTarget(null)
    setCloneWarning({
      show: true,
      macroId: macro.id,
      sourceMailboxId: macro.mailboxId,
      targetMailboxId,
      sourceTags: macro.actions.tags || [],
      sourceAgent: macro.actions.assign && macro.actions.assign !== 'None' ? macro.actions.assign : null,
      missingTags,
      missingAgents
    })
  }

  function confirmClone(resolutions) {
    const { macroId, targetMailboxId } = cloneWarning
    const macro = macros.find(m => m.id === macroId)
    const targetMb = mailboxes.find(m => m.id === targetMailboxId)
    if (!macro || !targetMb) return

    const tagsToCreate = cloneWarning.missingTags.filter(t => resolutions.tags[t] === 'create')
    if (tagsToCreate.length > 0) {
      setMailboxes(p => p.map(mb => mb.id === targetMailboxId
        ? { ...mb, tags: [...new Set([...mb.tags, ...tagsToCreate])] } : mb))
    }
    const resolvedTags = (macro.actions.tags || []).filter(t =>
      !cloneWarning.missingTags.includes(t) || resolutions.tags[t] === 'create'
    )
    const resolvedAssign = cloneWarning.missingAgents.length > 0
      ? (resolutions.agent === 'skip' || !resolutions.agent ? null : resolutions.agent)
      : macro.actions.assign

    const cloned = {
      ...macro, id: uid(), mailboxId: targetMailboxId,
      usageCount: 0, createdAt: today(), lastUsed: null, active: true,
      actions: { ...macro.actions, tags: resolvedTags, assign: resolvedAssign || null }
    }
    setMacros(p => [...p, cloned])
    setNewestMacroId(cloned.id)
    setTimeout(() => setNewestMacroId(null), 700)
    setCloneWarning(null)
    addAdminLog({ icon: '📋', action: `Cloned '${macro.name}' → ${targetMb.name}${tagsToCreate.length ? ` · Created tags: ${tagsToCreate.join(', ')}` : ''}`, time: timeNow(), agent: 'Kavya H' })
    addToast(`Macro cloned to ${targetMb.name}.`)
  }

  function saveMacro(newMacro) {
    const isEdit = macros.some(m => m.id === newMacro.id)
    if (isEdit) {
      setMacros(p => p.map(m => m.id === newMacro.id ? newMacro : m))
      setEditMacro(null)
      addAdminLog({ icon: '✏', action: `Macro '${newMacro.name}' edited — ${macroSummary(newMacro.actions)}`, time: timeNow(), agent: 'Kavya H' })
      addToast(`Macro '${newMacro.name}' updated.`)
    } else {
      setMacros(p => [...p, newMacro])
      setNewestMacroId(newMacro.id)
      setTimeout(() => setNewestMacroId(null), 700)
      setShowCreateModal(false)
      if (convertingSuggestionId) {
        setSuggestions(p => p.filter(x => x.id !== convertingSuggestionId))
        setConvertingSuggestionId(null)
      }
      setCreatePrefill('')
      addAdminLog({ icon: '✨', action: `Macro '${newMacro.name}' created — ${macroSummary(newMacro.actions)}`, time: timeNow(), agent: 'Kavya H' })
      addToast(`Macro '${newMacro.name}' created and available to ${adminMailbox?.name} agents.`)
    }
  }

  function toggleActive(macroId) {
    const macro = macros.find(m => m.id === macroId)
    if (!macro) return
    if (macro.active !== false) {
      setDeactivateMacro(macro)
    } else {
      setMacros(p => p.map(m => m.id === macroId ? { ...m, active: true } : m))
      addAdminLog({ icon: '▶', action: `Macro '${macro.name}' reactivated`, time: timeNow(), agent: 'Kavya H' })
      addToast(`Macro '${macro.name}' reactivated.`)
    }
    setDotMenu(null)
  }

  function confirmDeactivate() {
    if (!deactivateMacro) return
    setMacros(p => p.map(m => m.id === deactivateMacro.id ? { ...m, active: false } : m))
    addAdminLog({ icon: '⏸', action: `Macro '${deactivateMacro.name}' deactivated`, time: timeNow(), agent: 'Kavya H' })
    addToast(`Macro '${deactivateMacro.name}' deactivated. Agents can no longer apply it.`, 'warning')
    setDeactivateMacro(null)
  }

  function macroHasPhantom(macro) {
    const mb = mailboxes.find(m => m.id === macro.mailboxId)
    return (macro.actions.tags || []).some(t => !mb?.tags.includes(t))
  }

  function advanceDemoStep(nextStep) {
    if (nextStep === null || nextStep > DEMO_STEPS.length) { setDemoStep(null); return }
    const step = DEMO_STEPS[nextStep - 1]
    if (step.onEnter) {
      if (step.onEnter.mode !== undefined) setMode(step.onEnter.mode)
      if (step.onEnter.convId) setSelectedConvId(step.onEnter.convId)
      if (step.onEnter.composerOpen !== undefined) setComposerOpen(step.onEnter.composerOpen)
      if (step.onEnter.macroPickerOpen !== undefined) setMacroPickerOpen(step.onEnter.macroPickerOpen)
      if (step.onEnter.adminView !== undefined) setAdminView(step.onEnter.adminView)
      if (step.onEnter.adminTab !== undefined) setAdminTab(step.onEnter.adminTab)
    }
    setDemoStep(nextStep)
  }

  const demoAutoSignal = demoStep ? (() => {
    const step = DEMO_STEPS[demoStep - 1]
    if (!step?.autoWhen) return false
    if (step.autoWhen === 'anyChecked') return checkedConvIds.size > 0
    if (step.autoWhen === 'agentChanged') return currentAgentId !== 'ravi'
    if (step.autoWhen === 'macroPickerOpen=pathB') return macroPickerOpen === 'pathB'
    if (step.autoWhen === 'tagsChanged') return (selectedConv?.tags?.length || 0) > 0
    if (step.autoWhen === 'composerOpen') return composerOpen
    if (step.autoWhen === 'mode=admin') return mode === 'admin'
    return false
  })() : false

  const adminMailboxMacros = macros
    .filter(m => m.mailboxId === adminMailboxId)
    .sort((a, b) => (b.lastUsed || '') > (a.lastUsed || '') ? 1 : -1)
  const atMacroCap = adminMailboxMacros.length >= 50

  // ── RENDER ─────────────────────────────────────────────────────────────────

  return (
    <div style={{ fontFamily: '"Google Sans", "Segoe UI", system-ui, sans-serif', backgroundColor: C.gmailBg, height: '100vh', display: 'flex', flexDirection: 'column', fontSize: 14, color: '#202124' }}>

      <style>{`
        @keyframes pickerIn   { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes tagPop     { 0% { opacity:0; transform:scale(0.5); } 70% { transform:scale(1.15); } 100% { opacity:1; transform:scale(1); } }
        @keyframes fieldFlash { 0% { background:#FFF8E1; } 60% { background:#FFFDE7; } 100% { background:#FAFAFA; } }
        @keyframes toastIn    { from { opacity:0; transform:translateX(100px); } to { opacity:1; transform:translateX(0); } }
        @keyframes badgeIn    { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }
        @keyframes rowSlideIn { from { opacity:0; transform:translateX(-16px); } to { opacity:1; transform:translateX(0); } }
        @keyframes rowFlashAmber { 0%,100% { background:transparent } 45% { background:#FFF8E1 } }
        @keyframes demoPulse { 0%,100% { box-shadow:0 2px 8px rgba(26,115,232,0.35); } 50% { box-shadow:0 0 0 7px rgba(26,115,232,0.18),0 2px 8px rgba(26,115,232,0.35); } }
        .demo-btn-pulse { animation: demoPulse 1.4s ease-in-out infinite; }
        .picker-anim  { animation: pickerIn 0.2s ease; }
        .tag-pop      { animation: tagPop 0.35s cubic-bezier(0.175,0.885,0.32,1.275); }
        .field-flash  { animation: fieldFlash 1.2s ease-out forwards; }
        .toast-anim   { animation: toastIn 0.3s ease; }
        .badge-anim   { animation: badgeIn 0.2s ease; }
        .row-new      { animation: rowSlideIn 0.4s ease; }
        .row-new td   { animation: rowFlashAmber 0.65s ease-out; }
        .conv-row     { transition: background 0.12s; }
        .conv-row:hover { background: #F5F7FF !important; }
        .conv-row.is-checked { background: #FFF8E1 !important; }
        .macro-row    { transition: background 0.1s; }
        .macro-row:hover td { background: #FAFBFE; }
        .btn-hiver    { transition: background 0.15s, box-shadow 0.15s !important; }
        .btn-hiver:hover { background: #E09600 !important; box-shadow: 0 3px 10px rgba(249,171,0,0.4) !important; }
        .btn-ghost-hiver { transition: background 0.12s !important; }
        .btn-ghost-hiver:hover { background: #FFF8E1 !important; border-color: #E09600 !important; }
        .sidebar-mb-item { transition: background 0.1s; }
        .sidebar-mb-item:hover { background: #F5F5F5 !important; }
        .panel-tab    { transition: border-color 0.15s, color 0.15s; cursor: pointer; }
        .panel-tab:hover { color: #F9AB00 !important; }
        .macro-picker-row { transition: background 0.1s, border-left-color 0.1s; cursor: pointer; }
        .macro-picker-row:hover { background: #FFFBF0 !important; border-left-color: #F9AB00 !important; }
        .clone-mb-row { transition: border-color 0.12s, background 0.12s; cursor: pointer; }
        .clone-mb-row:hover { border-color: #F9AB00 !important; background: #FFFBF0 !important; }
      `}</style>

      {/* ── Top Bar ─────────────────────────────────────────────────────────── */}
      <div style={{ backgroundColor: C.white, height: 64, flexShrink: 0, display: 'flex', alignItems: 'center', padding: '0 20px', gap: 14, borderBottom: `1px solid #E8EAED`, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 170, userSelect: 'none' }}>
          {[['G','#4285F4'],['m','#EA4335'],['a','#FBBC05'],['i','#4285F4'],['l','#34A853']].map(([ch,col]) => (
            <span key={ch+col} style={{ fontSize: 22, fontWeight: 700, color: col }}>{ch}</span>
          ))}
        </div>
        <div style={{ flex: 1, maxWidth: 560, backgroundColor: '#EAF1FB', borderRadius: 24, padding: '9px 16px', color: '#888', fontSize: 14, cursor: 'default' }}>
          🔍  Search mail
        </div>
        <div style={{ flex: 1 }} />
        <button onClick={() => { setDemoBtnPulsing(false); advanceDemoStep(1) }} className={demoBtnPulsing ? 'demo-btn-pulse' : undefined} style={{ background: 'linear-gradient(135deg,#1A73E8,#6C63FF)', color: 'white', border: 'none', borderRadius: 20, padding: '6px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer', ...(demoBtnPulsing ? {} : { boxShadow: '0 2px 8px rgba(26,115,232,0.35)' }), flexShrink: 0 }}>
          ▶ Demo Mode
        </button>
        <div data-tour="admin-toggle" style={{ display: 'flex', border: `1px solid ${C.border}`, borderRadius: 6, overflow: 'hidden', flexShrink: 0 }}>
          {[['agent','Agent View'],['admin','Admin View']].map(([val,label]) => (
            <button key={val} onClick={() => { setMode(val); setMacroPickerOpen('none') }} style={{ padding: '7px 16px', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, backgroundColor: mode === val ? C.blue : C.white, color: mode === val ? '#fff' : '#555', transition: 'all 0.15s' }}>{label}</button>
          ))}
        </div>
        <div data-tour="agent-switcher" style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, position: 'relative' }}>
          {!seenHints.has('agent-switcher') && demoStep === null && mode === 'agent' && (
            <HintBubble text="Switch personas to see mailbox-scoped access" onDismiss={() => dismissHint('agent-switcher')}
              style={{ top: '110%', right: 0, marginTop: 6 }} />
          )}
          <select value={currentAgentId}
            onChange={e => {
              const persona = AGENT_PERSONAS.find(a => a.id === e.target.value)
              setCurrentAgentId(e.target.value)
              dismissHint('agent-switcher')
              const firstMb = persona?.mailboxes[0] || 'cx-care'
              setSelectedMailboxId(firstMb)
              setSelectedConvId(null)
              setCheckedConvIds(new Set())
              setSidebarOpen(p => ({ ...p, [firstMb]: true }))
            }}
            style={{ border: `1px solid ${C.border}`, borderRadius: 6, padding: '5px 10px', fontSize: 12, fontWeight: 600, color: C.navy, cursor: 'pointer', backgroundColor: C.white }}>
            {AGENT_PERSONAS.map(a => <option key={a.id} value={a.id}>{a.name} ({a.mailboxes.length === 5 ? 'All' : a.mailboxes.length} {a.mailboxes.length === 1 ? 'mailbox' : 'mailboxes'})</option>)}
          </select>
          <div style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: C.blue, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}>{currentAgent.initials}</div>
        </div>
      </div>

      {/* ── Body ────────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* ── Sidebar ─────────────────────────────────────────────────────── */}
        <div style={{ width: 'clamp(185px, 17vw, 255px)', flexShrink: 0, backgroundColor: C.white, borderRight: `1px solid ${C.border}`, overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '12px 0 0' }}>
          <div style={{ padding: '0 16px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: C.hiver, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 900, color: '#fff', flexShrink: 0 }}>h</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.navy, lineHeight: 1 }}>HIVER</div>
              {mode === 'admin' && <div style={{ fontSize: 10, color: '#888', marginTop: 1 }}>Admin Panel</div>}
            </div>
          </div>
          <hr style={{ border: 'none', borderTop: `1px solid #f0f0f0`, margin: '0 0 6px' }} />
          {[['🏠','Home'],['📊','Analytics'],['📝','Shared Drafts','New'],['📧','Email Templates'],['👥','Contacts']].map(([icon,label,badge]) => (
            <NavItem key={label} icon={icon} label={label} badge={badge} />
          ))}
          <hr style={{ border: 'none', borderTop: `1px solid #f0f0f0`, margin: '6px 0' }} />
          <div style={{ padding: '2px 16px 6px', fontSize: 11, fontWeight: 700, color: '#aaa', letterSpacing: 0.8, textTransform: 'uppercase' }}>Shared Inboxes</div>
          <div style={{ flex: 1 }}>
            {visibleMailboxes.map(mb => {
              const unassignedCount = conversations.filter(c => c.mailboxId === mb.id && c.assign === 'None' && c.status !== 'Closed').length
              const isActiveMb = mode === 'admin' ? mb.id === adminMailboxId : mb.id === selectedMailboxId
              return (
                <div key={mb.id}>
                  <div onClick={() => {
                    setSidebarOpen(p => ({ ...p, [mb.id]: !p[mb.id] }))
                    if (mode === 'admin') { setAdminMailboxId(mb.id); setAdminConvId(null) }
                    else { setSelectedMailboxId(mb.id); setSelectedConvId(null); setCheckedConvIds(new Set()) }
                  }}
                    className="sidebar-mb-item"
                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: isActiveMb ? C.hiver : C.navy, backgroundColor: isActiveMb ? C.hiverLight : 'transparent' }}>
                    <span style={{ fontSize: 10, color: '#aaa', width: 10 }}>{sidebarOpen[mb.id] ? '▼' : '▶'}</span>
                    <span>📥</span><span style={{ flex: 1 }}>{mb.name}</span>
                    {unassignedCount > 0 && <span style={{ backgroundColor: isActiveMb ? C.hiver : '#ddd', color: '#fff', borderRadius: 10, fontSize: 10, padding: '1px 5px' }}>{unassignedCount}</span>}
                  </div>
                  {sidebarOpen[mb.id] && ['Unassigned','Mine','Team','All views','Tags'].map(item => {
                    const isSelected = isActiveMb && item === 'Unassigned'
                    return (
                      <div key={item}
                        onClick={() => {
                          if (mode === 'admin') { setAdminMailboxId(mb.id); setAdminConvId(null) }
                          else { setSelectedMailboxId(mb.id); setSelectedConvId(null); setCheckedConvIds(new Set()) }
                        }}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '5px 16px 5px 36px', cursor: 'pointer', fontSize: 12, color: isSelected ? C.navy : '#555', backgroundColor: isSelected ? C.hiverLight : 'transparent', borderRadius: 4, margin: '1px 6px', fontWeight: isSelected ? 600 : 400 }}>
                        <span>{item}</span>
                        {item === 'Unassigned' && unassignedCount > 0 && (
                          <span style={{ backgroundColor: isSelected ? C.hiver : '#ccc', color: '#fff', borderRadius: 10, fontSize: 10, padding: '1px 5px' }}>{unassignedCount}</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
          {/* Book a Demo CTA */}
          <div style={{ position: 'sticky', bottom: 0, background: C.white, borderTop: `1px solid ${C.border}`, padding: '10px 12px', marginTop: 'auto' }}>
            <div style={{ background: C.hiverLight, border: `1px solid ${C.hiver}`, borderRadius: 8, padding: '10px 12px', cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.style.background = '#FFF3CC'}
              onMouseLeave={e => e.currentTarget.style.background = C.hiverLight}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.navy }}>📅 Book a Demo ›</div>
              <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>1:1 call with a Hiver expert</div>
            </div>
          </div>
        </div>

        {/* ── Main ────────────────────────────────────────────────────────── */}
        {mode === 'agent' ? (
          <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

            {/* Conversation list */}
            <div data-tour="conv-list" style={{ width: 'clamp(240px, 22vw, 300px)', flexShrink: 0, borderRight: `1px solid ${C.border}`, backgroundColor: C.white, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {/* Header — not inside scrollable area so dropdowns can overflow freely */}
              {checkedConvIds.size > 0 ? (
                <div style={{ padding: '8px 14px', background: C.hiverLight, borderBottom: `1px solid ${C.hiver}40`, display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, position: 'relative', zIndex: 20 }}>
                  <input type="checkbox" checked onChange={checkAll} style={{ width: 14, height: 14, cursor: 'pointer', accentColor: C.hiver }} onClick={e => e.stopPropagation()} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#B45309', flex: 1 }}>{checkedConvIds.size} selected</span>
                  <div ref={bulkBtnRef} style={{ position: 'relative' }}>
                    {!seenHints.has('bulk-template') && demoStep === null && (
                      <HintBubble text="Macros with templates will ask: actions only, or send reply to all?" onDismiss={() => dismissHint('bulk-template')}
                        style={{ bottom: '110%', left: 0, marginBottom: 6, width: 210 }} />
                    )}
                    <button onClick={() => setMacroPickerOpen(p => p === 'bulk' ? 'none' : 'bulk')} className="btn-hiver"
                      style={{ background: C.hiver, color: 'white', border: 'none', borderRadius: 6, padding: '5px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                      ⚡ Apply Macro <span style={{ opacity: 0.7 }}>▾</span>
                    </button>
                    {macroPickerOpen === 'bulk' && (
                      <BulkMacroPicker macros={macros} mailboxId={selectedMailboxId}
                        onSelect={applyMacroBulk} onClose={() => setMacroPickerOpen('none')} anchorRef={bulkBtnRef} />
                    )}
                  </div>
                  <button onClick={() => setCheckedConvIds(new Set())}
                    style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>✕</button>
                </div>
              ) : (
                <div style={{ padding: '8px 14px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <input type="checkbox"
                    checked={conversations.filter(c => c.mailboxId === selectedMailboxId).length > 0 && checkedConvIds.size === conversations.filter(c => c.mailboxId === selectedMailboxId).length}
                    onChange={checkAll} onClick={e => e.stopPropagation()}
                    style={{ width: 14, height: 14, cursor: 'pointer', accentColor: C.hiver }} />
                  <span style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{selectedMailbox?.name || 'Inbox'} · Unassigned</span>
                </div>
              )}
              {/* Scrollable conv rows */}
              <div style={{ flex: 1, overflowY: 'auto' }}>
                {conversations.filter(c => c.mailboxId === selectedMailboxId).map(conv => (
                  <div key={conv.id}
                    className={`conv-row${checkedConvIds.has(conv.id) ? ' is-checked' : ''}`}
                    onClick={() => { setSelectedConvId(conv.id); setComposerOpen(false); setPendingMacro(null); setDraftContent(''); setMacroPickerOpen('none') }}
                    style={{ padding: '11px 14px', borderBottom: `1px solid #F1F3F4`, backgroundColor: conv.id === selectedConvId ? C.selectedBg : 'transparent', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    <input type="checkbox"
                      checked={checkedConvIds.has(conv.id)}
                      onChange={e => toggleCheck(conv.id, e)}
                      onClick={e => e.stopPropagation()}
                      style={{ width: 14, height: 14, cursor: 'pointer', flexShrink: 0, accentColor: C.hiver, marginTop: 2 }} />
                    <Avatar name={conv.from} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                        <span style={{ fontWeight: 700, fontSize: 12, color: C.navy, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{conv.from}</span>
                        <span style={{ fontSize: 10, color: '#aaa', flexShrink: 0, marginLeft: 8 }}>{conv.time}</span>
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 500, color: '#333', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 3 }}>{conv.subject}</div>
                      <div style={{ fontSize: 11, color: '#aaa', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 5 }}>{conv.preview}</div>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
                        <StatusPill status={conv.status} />
                        {conv.tags.map(t => <TagPill key={t} tag={t} />)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Thread + Composer */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: C.white }}>
              {selectedConv ? (
                <>
                  <div style={{ padding: '14px 20px', borderBottom: `1px solid #f0f0f0`, flexShrink: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 15, color: C.navy, marginBottom: 6, lineHeight: 1.3 }}>{selectedConv.subject}</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <StatusPill status={selectedConv.status} />
                      {selectedConv.tags.map(t => <TagPill key={t} tag={t} />)}
                    </div>
                  </div>

                  <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
                    <div style={{ backgroundColor: C.gmailBg, border: `1px solid ${C.border}`, borderRadius: 8, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, alignItems: 'flex-start', gap: 10 }}>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          <Avatar name={selectedConv.from} />
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{selectedConv.from}</div>
                            <div style={{ fontSize: 11, color: '#aaa', marginTop: 1 }}>{selectedConv.email}</div>
                          </div>
                        </div>
                        <span style={{ fontSize: 11, color: '#aaa', flexShrink: 0 }}>{selectedConv.time}</span>
                      </div>
                      <div style={{ fontSize: 13, color: '#333', whiteSpace: 'pre-line', lineHeight: 1.75 }}>{selectedConv.body}</div>
                    </div>
                  </div>

                  {composerOpen ? (
                    <div style={{ borderTop: `1px solid ${C.border}`, backgroundColor: C.white, flexShrink: 0, padding: '10px 16px' }}>
                      <div style={{ position: 'relative' }}>
                        {macroPickerOpen === 'pathA' && (
                          <MacroPicker macros={macros} mailboxId={selectedMailboxId}
                            onSelect={id => applyMacro(id, 'pathA')} onClose={() => setMacroPickerOpen('none')}
                            onSuggest={(q) => { setMacroPickerOpen('none'); setSuggestModal({ query: q, convRef: `${selectedConv?.from} — ${(selectedConv?.subject || '').slice(0, 50)}`, mailboxId: selectedMailboxId }) }} />
                        )}
                        {pendingMacro && (
                          <div className="badge-anim" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, backgroundColor: C.tagBg, color: C.tagText, borderRadius: 4, padding: '4px 10px', fontSize: 12, fontWeight: 600, marginBottom: 8, border: `1px solid ${C.tagText}40` }}>
                            ⚡ {pendingMacro.macroName}
                            <span onClick={() => setPendingMacro(null)} style={{ cursor: 'pointer', fontSize: 11, fontWeight: 800 }}>✕</span>
                          </div>
                        )}
                        <textarea value={draftContent} onChange={e => setDraftContent(e.target.value)}
                          placeholder="Reply to this email..."
                          style={{ width: '100%', minHeight: 90, border: `1px solid ${C.border}`, borderRadius: 4, padding: '8px 12px', fontSize: 13, resize: 'vertical', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', lineHeight: 1.5 }} />
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, gap: 8 }}>
                          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                            {[['↩','Reply'],['🕐','Snooze'],['📧','Templates'],['#','Tags'],['🌐','Translate']].map(([icon,label]) => (
                              <button key={label} title={label} style={{ width: 30, height: 30, border: `1px solid ${C.border}`, borderRadius: 4, backgroundColor: C.white, cursor: 'pointer', fontSize: 13 }}>{icon}</button>
                            ))}
                            <button data-tour="composer-macro-btn" title="Macros" onClick={() => setMacroPickerOpen(p => p === 'pathA' ? 'none' : 'pathA')}
                              style={{ padding: '0 10px', height: 30, border: `1px solid ${C.blue}`, borderRadius: 4, backgroundColor: macroPickerOpen === 'pathA' ? C.selectedBg : C.white, color: C.blue, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>⚡ Macros</button>
                            <button title="AI" style={{ width: 30, height: 30, border: `1px solid ${C.border}`, borderRadius: 4, backgroundColor: C.white, cursor: 'pointer', fontSize: 13 }}>✨</button>
                          </div>
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            <Btn onClick={() => onSend(false)}>Send</Btn>
                            <Btn variant="green" onClick={() => onSend(true)}>Send & Close</Btn>
                            <button onClick={closeComposer} title="Discard draft" style={{ width: 28, height: 28, border: `1px solid #ccc`, borderRadius: 4, backgroundColor: C.white, cursor: 'pointer', fontSize: 14, color: '#666' }}>✕</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ padding: '10px 16px', borderTop: `1px solid ${C.border}`, flexShrink: 0 }}>
                      <span data-tour="reply-btn"><Btn variant="ghost" onClick={() => setComposerOpen(true)}>↩ Reply</Btn></span>
                    </div>
                  )}
                </>
              ) : (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa', fontSize: 13 }}>Select a conversation to view</div>
              )}
            </div>

            {/* ── Hiver Panel ───────────────────────────────────────────── */}
            <div data-tour="hiver-panel" style={{ width: 'clamp(260px, 23vw, 320px)', flexShrink: 0, borderLeft: `1px solid ${C.border}`, backgroundColor: C.white, display: 'flex', flexDirection: 'column', boxShadow: '-1px 0 4px rgba(0,0,0,0.05)' }}>
              {/* Panel tab bar */}
              <div style={{ display: 'flex', borderBottom: `1px solid ${C.border}`, flexShrink: 0, backgroundColor: '#FAFBFF' }}>
                {[['inbox','📥'],['contact','👤'],['apps','🧩']].map(([t,icon]) => (
                  <button key={t} className="panel-tab" onClick={() => setPanelTab(t)}
                    style={{ flex: 1, padding: '11px 0', border: 'none', background: 'transparent', fontSize: 18,
                      borderBottom: t === panelTab ? `2px solid ${C.hiver}` : '2px solid transparent',
                      color: t === panelTab ? C.hiver : '#bbb' }}>{icon}</button>
                ))}
                <button style={{ padding: '11px 12px', border: 'none', background: 'transparent', cursor: 'pointer', color: '#bbb', fontSize: 16 }}>✕</button>
              </div>

              {/* Mailbox label row */}
              <div style={{ padding: '8px 14px', borderBottom: `1px solid #f0f0f0`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FAFBFF', flexShrink: 0 }}>
                <span style={{ fontWeight: 700, fontSize: 12, color: C.navy }}>📥 {selectedMailbox?.name}</span>
                <span style={{ cursor: 'pointer', color: '#bbb', fontSize: 16 }}>⋮</span>
              </div>

              {/* Tab: Inbox */}
              {panelTab === 'inbox' && (
                <div style={{ overflowY: 'auto', flex: 1, padding: '12px 14px', display: 'flex', flexDirection: 'column' }}>
                  {showHint && (
                    <div style={{ background: C.hiverLight, border: `1px solid ${C.hiver}55`, borderRadius: 8, padding: '8px 12px', marginBottom: 10, fontSize: 12, color: '#B45309', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>⚡ <strong>New:</strong> Apply action bundles in one click</span>
                      <button onClick={() => setShowHint(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.hiver, fontSize: 16, lineHeight: 1, padding: 0 }}>✕</button>
                    </div>
                  )}

                  {/* Apply Macro button (Path B) */}
                  <div style={{ position: 'relative', marginBottom: 10 }}>
                    <button data-tour="apply-macro-btn" onClick={() => setMacroPickerOpen(p => p === 'pathB' ? 'none' : 'pathB')} className="btn-hiver"
                      style={{ width: '100%', padding: '10px 16px', background: macroPickerOpen === 'pathB' ? C.hiverDark : C.hiver, color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 2px 8px rgba(249,171,0,0.3)' }}>
                      ⚡ Apply Macro ▾
                    </button>
                    {macroPickerOpen === 'pathB' && (
                      <div data-tour="panel-macro-picker">
                        <PanelMacroPicker macros={macros} mailboxId={selectedMailboxId}
                          onSelect={id => applyMacro(id, 'pathB')} onClose={() => setMacroPickerOpen('none')}
                          onSuggest={(q) => { setMacroPickerOpen('none'); setSuggestModal({ query: q, convRef: `${selectedConv?.from} — ${(selectedConv?.subject || '').slice(0, 50)}`, mailboxId: selectedMailboxId }) }} />
                      </div>
                    )}
                  </div>

                  {/* SLA row */}
                  <div style={{ margin: '0 -14px', padding: '8px 14px', background: '#F8F9FA', borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#666', marginBottom: 10 }}>
                    <span style={{ fontSize: 13 }}>⚡</span>
                    <span style={{ flex: 1 }}>First response not due currently</span>
                    <span style={{ color: '#aaa', fontSize: 11, cursor: 'pointer' }}>ℹ ▾</span>
                  </div>

                  {selectedConv && (
                    <>
                      {/* Assignee + Status */}
                      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                        <div className={flashFields.includes('assign') ? 'field-flash' : ''} style={{ flex: 1, background: '#FAFAFA', border: '1px solid #F0F0F0', borderRadius: 8, padding: '10px 12px' }}>
                          <div style={{ fontSize: 10, color: '#999', marginBottom: 5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6 }}>Assigned to</div>
                          <div style={{ fontSize: 12, fontWeight: 600, color: C.navy, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                            👤 {selectedConv.assign || 'None'} <span style={{ opacity: 0.4, fontSize: 10 }}>∨</span>
                          </div>
                        </div>
                        <div className={flashFields.includes('status') ? 'field-flash' : ''} style={{ flex: 1, background: '#FAFAFA', border: '1px solid #F0F0F0', borderRadius: 8, padding: '10px 12px', position: 'relative' }}>
                          <div style={{ fontSize: 10, color: '#999', marginBottom: 5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6 }}>Status</div>
                          <div onClick={() => setStatusDropdown(p => !p)} style={{ cursor: 'pointer' }}>
                            <StatusPill status={selectedConv.status} />
                          </div>
                          {statusDropdown && (
                            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: C.white, border: `1px solid ${C.border}`, borderRadius: 6, boxShadow: '0 4px 12px rgba(0,0,0,0.12)', zIndex: 100, overflow: 'hidden', marginTop: 2 }}>
                              {['Open','Pending','Closed'].map(s => (
                                <div key={s} onClick={() => changeConvStatus(s)} style={{ padding: '8px 12px', cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', gap: 8 }}
                                  onMouseEnter={e => e.currentTarget.style.background = '#F8F9FA'}
                                  onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                                  <StatusPill status={s} />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Tags */}
                      <div className={flashFields.includes('tags') ? 'field-flash' : ''} style={{ background: '#FAFAFA', border: '1px solid #F0F0F0', borderRadius: 8, padding: '10px 12px', marginBottom: 8 }}>
                        <div style={{ fontSize: 10, color: '#999', marginBottom: 6, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6 }}>Tags</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, minHeight: 24 }}>
                          {selectedConv.tags.length === 0
                            ? <span style={{ fontSize: 11, color: '#ccc' }}>No tags</span>
                            : selectedConv.tags.map(t => <TagPill key={t} tag={t} isNew={newTags.includes(t)} />)}
                        </div>
                        <div style={{ fontSize: 11, color: C.hiver, marginTop: 8, cursor: 'pointer', fontWeight: 600 }}>+ Add a tag</div>
                      </div>

                      {/* Priority */}
                      <div className={flashFields.includes('priority') ? 'field-flash' : ''} style={{ background: '#FAFAFA', border: '1px solid #F0F0F0', borderRadius: 8, padding: '10px 12px', marginBottom: 8 }}>
                        <div style={{ fontSize: 10, color: '#999', marginBottom: 5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6 }}>Priority</div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: selectedConv.priority !== '--' ? C.navy : '#bbb', display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                          {selectedConv.priority || '--'} <span style={{ opacity: 0.4, fontSize: 10 }}>∨</span>
                        </div>
                      </div>

                      {/* Due Date */}
                      <div style={{ background: '#FAFAFA', border: '1px solid #F0F0F0', borderRadius: 8, padding: '10px 12px', marginBottom: 8 }}>
                        <div style={{ fontSize: 10, color: '#999', marginBottom: 5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6 }}>Due Date</div>
                        <input type="date" value={selectedConv.dueDate || ''}
                          onChange={e => setConversations(p => p.map(c => c.id === selectedConvId ? { ...c, dueDate: e.target.value } : c))}
                          style={{ border: 'none', background: 'transparent', fontSize: 12, color: selectedConv.dueDate ? C.navy : '#bbb', cursor: 'pointer', outline: 'none', fontFamily: 'inherit' }} />
                      </div>

                      <div style={{ fontSize: 12, color: '#aaa', padding: '8px 2px', cursor: 'pointer', borderTop: `1px solid #f0f0f0`, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>⚡</span><span style={{ flex: 1 }}>Linked conversations</span><span>›</span>
                      </div>
                      <div style={{ fontSize: 12, color: '#aaa', padding: '8px 2px', cursor: 'pointer', borderTop: `1px solid #f0f0f0`, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>+</span><span style={{ flex: 1, color: C.hiver, fontWeight: 600 }}>Add a custom field</span>
                      </div>

                      {/* Notes & Activity */}
                      <div style={{ marginTop: 12, borderTop: `1px solid #f0f0f0`, paddingTop: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: C.navy }}>🕐 Notes & Activity ({selectedConv.activityLog.length})</span>
                          <span style={{ fontSize: 11, color: '#aaa', cursor: 'pointer' }}>↗</span>
                        </div>
                        <div style={{ border: `1px solid ${C.border}`, borderRadius: 6, overflow: 'hidden', marginBottom: 10 }}>
                          <div style={{ padding: '9px 12px', fontSize: 12, color: '#bbb' }}>Add a note...</div>
                          <div style={{ padding: '6px 10px', borderTop: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FAFAFA' }}>
                            <div style={{ display: 'flex', gap: 8, color: '#aaa', fontSize: 14, cursor: 'pointer' }}>
                              {['@','😊','📎','👤'].map(ic => <span key={ic}>{ic}</span>)}
                            </div>
                            <button style={{ background: '#E5E7EB', border: 'none', borderRadius: 4, padding: '3px 10px', fontSize: 12, color: '#555', cursor: 'pointer' }}>Add</button>
                          </div>
                        </div>
                        {[...selectedConv.activityLog].reverse().map((log, i) => (
                          <div key={i} style={{ display: 'flex', gap: 8, padding: '6px 0', borderBottom: '1px solid #F5F5F5' }}>
                            <span style={{ fontSize: 14, flexShrink: 0 }}>{log.icon || '📌'}</span>
                            <div>
                              <div style={{ fontSize: 11.5, color: log.icon === '⚡' ? '#B45309' : log.icon === '⚠' ? '#B45309' : '#333', lineHeight: 1.4 }}>{log.action}</div>
                              <div style={{ fontSize: 10.5, color: '#aaa', marginTop: 2 }}>{log.time} · {log.agent}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {!selectedConv && <div style={{ color: '#ccc', fontSize: 12, textAlign: 'center', marginTop: 20 }}>Select a conversation</div>}
                </div>
              )}

              {/* Tab: Contact */}
              {panelTab === 'contact' && selectedConv && (
                <div style={{ overflowY: 'auto', flex: 1, padding: '16px 14px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#aaa', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12 }}>Contact</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, padding: '12px', background: '#FAFAFA', borderRadius: 8, border: `1px solid ${C.border}` }}>
                    <Avatar name={selectedConv.from} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>{selectedConv.from}</div>
                      <div style={{ fontSize: 11, color: '#888', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selectedConv.email}</div>
                      <div style={{ fontSize: 10, color: '#aaa' }}>🌐 {selectedConv.email.split('@')[1]}</div>
                    </div>
                    <span style={{ marginLeft: 'auto', cursor: 'pointer', color: '#aaa', fontSize: 16, flexShrink: 0 }}>⋮</span>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#aaa', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>Recent Conversations</div>
                  {conversations.filter(c => c.email === selectedConv.email && c.id !== selectedConv.id).slice(0, 5).map(c => (
                    <div key={c.id} onClick={() => setSelectedConvId(c.id)}
                      style={{ padding: '8px 0', borderBottom: `1px solid #F5F5F5`, cursor: 'pointer' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#FAFAFA'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div style={{ fontWeight: 500, fontSize: 12, color: C.navy, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.subject}</div>
                      <div style={{ fontSize: 11, color: '#aaa', marginTop: 2 }}>{c.time}</div>
                    </div>
                  ))}
                  {conversations.filter(c => c.email === selectedConv.email && c.id !== selectedConv.id).length === 0 && (
                    <div style={{ fontSize: 12, color: '#ccc', marginTop: 8 }}>No other conversations from this contact.</div>
                  )}
                </div>
              )}
              {panelTab === 'contact' && !selectedConv && (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc', fontSize: 12 }}>Select a conversation</div>
              )}

              {/* Tab: Apps */}
              {panelTab === 'apps' && (
                <div style={{ overflowY: 'auto', flex: 1, padding: '16px 14px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#aaa', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12 }}>Integrations</div>
                  {[
                    { name: 'Salesforce', icon: '☁', status: 'connected', action: 'View record →', color: '#00A1E0' },
                    { name: 'Shopify', icon: '🛍', status: 'connected', action: 'View order →', color: '#96BF48' },
                    { name: 'Jira', icon: '🔷', status: 'disconnected', action: '+ Connect', color: '#0052CC' },
                  ].map(app => (
                    <div key={app.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px', background: '#FAFAFA', border: `1px solid ${C.border}`, borderRadius: 8, marginBottom: 8, opacity: app.status === 'disconnected' ? 0.55 : 1 }}>
                      <span style={{ fontSize: 20 }}>{app.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 13, color: C.navy }}>{app.name}</div>
                        <div style={{ fontSize: 11, color: app.status === 'connected' ? '#059669' : '#aaa' }}>{app.status === 'connected' ? '● Connected' : '○ Not connected'}</div>
                      </div>
                      <span style={{ fontSize: 11, color: app.status === 'connected' ? C.blue : '#aaa', cursor: 'pointer', fontWeight: 600, flexShrink: 0 }}>{app.action}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        ) : (
          /* ── Admin View ────────────────────────────────────────────────── */
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ backgroundColor: C.navy, color: '#fff', padding: '14px 24px', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
              {adminView === 'inbox'
                ? <span style={{ fontWeight: 700, fontSize: 16 }}>{adminMailbox?.name} — Inbox</span>
                : <span style={{ fontWeight: 700, fontSize: 16 }}>{adminMailbox?.name} — Shared Inbox Settings</span>
              }
              <div style={{ position: 'relative' }}>
                {!seenHints.has('admin-mailbox') && demoStep === null && (
                  <HintBubble text="Switch mailboxes — each has its own macro library and inbox" onDismiss={() => dismissHint('admin-mailbox')}
                    style={{ top: '110%', left: 0, marginTop: 6, maxWidth: 220 }} />
                )}
                <select value={adminMailboxId} onChange={e => { setAdminMailboxId(e.target.value); setAdminConvId(null); dismissHint('admin-mailbox') }}
                  style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 4, color: '#fff', padding: '4px 10px', fontSize: 13, cursor: 'pointer' }}>
                  {mailboxes.map(mb => <option key={mb.id} value={mb.id} style={{ background: C.navy }}>{mb.name}</option>)}
                </select>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 4, overflow: 'hidden' }}>
                {[['inbox','📥 Inbox'],['settings','⚙ Settings']].map(([v,l]) => (
                  <button key={v} onClick={() => setAdminView(v)}
                    style={{ background: v === adminView ? 'rgba(255,255,255,0.25)' : 'transparent', border: 'none', color: '#fff', padding: '5px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>{l}</button>
                ))}
              </div>
            </div>

            {adminView === 'settings' && (
            <div style={{ display: 'flex', borderBottom: `1px solid ${C.border}`, backgroundColor: C.white, overflowX: 'auto', flexShrink: 0 }}>
              {['Participants','Auto Assignment','Custom Fields','AI','Automations','Tags','Macros','Auto Responder','CSAT'].map(tab => {
                const isActive = (tab === 'Macros' && adminTab === 'macros') || (tab === 'Tags' && adminTab === 'tags')
                const adminMbSuggestions = suggestions.filter(s => s.mailboxId === adminMailboxId)
                return (
                  <button key={tab} onClick={() => { if (tab === 'Macros') { setAdminTab('macros'); setHasNewSuggestions(false) } else if (tab === 'Tags') setAdminTab('tags') }}
                    style={{ padding: '12px 18px', border: 'none', cursor: 'pointer', borderBottom: `2px solid ${isActive ? C.hiver : 'transparent'}`, backgroundColor: 'transparent', fontSize: 13, fontWeight: isActive ? 600 : 400, color: isActive ? C.hiver : '#666', whiteSpace: 'nowrap', flexShrink: 0 }}>
                    {tab === 'Macros' && hasNewSuggestions && adminMbSuggestions.length > 0
                      ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          Macros
                          <span style={{ background: '#EF4444', color: '#fff', fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 10, lineHeight: 1.6 }}>New</span>
                        </span>
                      : tab}
                  </button>
                )
              })}
            </div>
            )}

            {/* Admin Inbox View */}
            {adminView === 'inbox' && (
              <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                {/* Conv list */}
                <div style={{ width: 'clamp(240px, 22vw, 300px)', flexShrink: 0, borderRight: `1px solid ${C.border}`, backgroundColor: C.white, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ padding: '8px 14px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <span style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{adminMailbox?.name} · All</span>
                  </div>
                  {conversations.filter(c => c.mailboxId === adminMailboxId).map(conv => (
                    <div key={conv.id}
                      className={`conv-row${adminConvId === conv.id ? ' is-checked' : ''}`}
                      onClick={() => setAdminConvId(conv.id)}
                      style={{ padding: '11px 14px', borderBottom: `1px solid #F1F3F4`, backgroundColor: conv.id === adminConvId ? C.selectedBg : 'transparent', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <Avatar name={conv.from} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                          <span style={{ fontWeight: 700, fontSize: 12, color: C.navy, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{conv.from}</span>
                          <span style={{ fontSize: 10, color: '#aaa', flexShrink: 0, marginLeft: 8 }}>{conv.time}</span>
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 500, color: '#333', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 3 }}>{conv.subject}</div>
                        <div style={{ fontSize: 11, color: '#aaa', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 5 }}>{conv.preview}</div>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
                          <StatusPill status={conv.status} />
                          {conv.tags.map(t => <TagPill key={t} tag={t} />)}
                        </div>
                      </div>
                    </div>
                  ))}
                  {conversations.filter(c => c.mailboxId === adminMailboxId).length === 0 && (
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc', fontSize: 13 }}>No conversations in this inbox</div>
                  )}
                </div>
                {/* Thread viewer */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: C.white }}>
                  {adminSelectedConv ? (
                    <>
                      <div style={{ padding: '14px 20px', borderBottom: `1px solid #f0f0f0`, flexShrink: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 15, color: C.navy, marginBottom: 6 }}>{adminSelectedConv.subject}</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                          <StatusPill status={adminSelectedConv.status} />
                          {adminSelectedConv.tags.map(t => <TagPill key={t} tag={t} />)}
                          <span style={{ marginLeft: 'auto', fontSize: 12, color: '#888' }}>Assigned: {adminSelectedConv.assign}</span>
                        </div>
                      </div>
                      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
                        <div style={{ backgroundColor: C.gmailBg, border: `1px solid ${C.border}`, borderRadius: 8, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, alignItems: 'flex-start', gap: 10 }}>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                              <Avatar name={adminSelectedConv.from} />
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{adminSelectedConv.from}</div>
                                <div style={{ fontSize: 11, color: '#aaa', marginTop: 1 }}>{adminSelectedConv.email}</div>
                              </div>
                            </div>
                            <span style={{ fontSize: 11, color: '#aaa', flexShrink: 0 }}>{adminSelectedConv.time}</span>
                          </div>
                          <div style={{ fontSize: 13, color: '#333', whiteSpace: 'pre-line', lineHeight: 1.75 }}>{adminSelectedConv.body}</div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa', fontSize: 13 }}>Select a conversation to view</div>
                  )}
                </div>
              </div>
            )}

            {adminView === 'settings' && <div style={{ flex: 1, overflowY: 'auto', padding: 24, backgroundColor: C.gmailBg }}>

              {adminTab === 'macros' && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 17, color: C.navy }}>Macros</div>
                      <div style={{ fontSize: 12, color: '#888', marginTop: 3 }}>
                        {adminMailboxMacros.filter(m => m.active !== false).length} active · {adminMailboxMacros.filter(m => m.active === false).length} inactive · {adminMailboxMacros.length}/50 total · Sorted by most recently used
                      </div>
                    </div>
                    <span title={atMacroCap ? 'Maximum 50 macros. Deactivate one to create a new macro.' : undefined}>
                      <button data-tour="create-macro-btn" onClick={atMacroCap ? undefined : () => setShowCreateModal(true)} disabled={atMacroCap}
                        style={{ padding: '9px 18px', border: 'none', borderRadius: 4, backgroundColor: atMacroCap ? '#ccc' : C.hiver, color: '#fff', cursor: atMacroCap ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 600 }}>
                        + Create Macro
                      </button>
                    </span>
                  </div>

                  <div style={{ backgroundColor: C.white, borderRadius: 8, border: `1px solid ${C.border}`, overflow: 'visible', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                    <table data-tour="macro-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#FAFBFF' }}>
                          {['Name','Actions','Distribution','Status','Last used','Unedited %',''].map(h => (
                            <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#aaa', letterSpacing: 0.8, textTransform: 'uppercase', borderBottom: `1px solid ${C.border}` }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {adminMailboxMacros.map(macro => {
                          const hasPhantom = macroHasPhantom(macro)
                          const isInactive = macro.active === false
                          return (
                            <tr key={macro.id} className={`macro-row${macro.id === newestMacroId ? ' row-new' : ''}`} style={{ borderBottom: `1px solid #f5f5f5`, opacity: isInactive ? 0.55 : 1 }}>
                              <td style={{ padding: '13px 14px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                  <span style={{ fontWeight: 600, fontSize: 13, color: C.navy }}>⚡ {macro.name}</span>
                                  {hasPhantom && (
                                    <span title="This macro references a deleted tag — edit to fix" style={{ backgroundColor: '#FFF8E1', color: '#B45309', border: `1px solid ${C.amber}`, borderRadius: 4, padding: '1px 6px', fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap' }}>⚠ broken ref</span>
                                  )}
                                </div>
                                {macro.description && <div style={{ fontSize: 11, color: '#aaa', marginTop: 3, fontStyle: 'italic' }}>{macro.description}</div>}
                              </td>
                              <td style={{ padding: '13px 14px', maxWidth: 220 }}>
                                <div style={{ fontSize: 11.5, color: '#555', marginBottom: 4 }}>
                                  {[
                                    macro.actions.assign && macro.actions.assign !== 'None' && `→ ${macro.actions.assign.split(' ')[0]}`,
                                    macro.actions.status,
                                    macro.actions.priority && macro.actions.priority !== '--' && macro.actions.priority,
                                    macro.actions.template && 'Template'
                                  ].filter(Boolean).join(' · ')}
                                </div>
                                {macro.actions.tags?.length > 0 && (
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                                    {macro.actions.tags.map(t => <TagPill key={t} tag={t} />)}
                                  </div>
                                )}
                              </td>
                              <td style={{ padding: '13px 14px', fontSize: 12, color: '#555' }}>
                                {macro.distribution === 'all' ? 'All agents' : macro.distribution === 'groups' ? `${(macro.distributedGroups || []).join(', ') || 'Groups'}` : `${macro.distributedTo.length} agent(s)`}
                              </td>
                              <td style={{ padding: '13px 14px' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 10, backgroundColor: isInactive ? '#F0F0F0' : '#E8F5E9', color: isInactive ? '#888' : '#2E7D32', border: `1px solid ${isInactive ? '#DDD' : '#81C784'}` }}>
                                  {isInactive ? '○ Inactive' : '● Active'}
                                </span>
                              </td>
                              <td style={{ padding: '13px 14px', fontSize: 12, color: '#aaa' }}>
                                {macro.lastUsed ? macro.lastUsed : <span style={{ color: '#ddd' }}>Never</span>}
                              </td>
                              <td style={{ padding: '13px 14px', fontSize: 12 }}>
                                {macro.uneditedPct == null
                                  ? <span style={{ color: '#ddd' }}>—</span>
                                  : <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                      <span style={{ color: macro.uneditedPct > 50 ? '#B45309' : '#555', fontWeight: macro.uneditedPct > 50 ? 600 : 400 }}>{macro.uneditedPct}%</span>
                                      {macro.uneditedPct > 50 && (
                                        <span title="High unedited rate — consider adding personalization prompts to this template." style={{ cursor: 'help', fontSize: 13 }}>⚠️</span>
                                      )}
                                    </span>
                                }
                              </td>
                              <td style={{ padding: '13px 14px', position: 'relative' }}>
                                <button onClick={() => setDotMenu(p => p === macro.id ? null : macro.id)}
                                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#aaa', padding: '0 4px' }}>⋮</button>
                                {dotMenu === macro.id && (
                                  <DotMenu
                                    items={[
                                      { label: 'Edit', action: () => { setEditMacro(macro); setDotMenu(null) } },
                                      isInactive
                                        ? { label: 'Reactivate', action: () => toggleActive(macro.id) }
                                        : { label: 'Deactivate', action: () => toggleActive(macro.id), danger: true },
                                      { label: 'Clone to another mailbox', action: () => startClone(macro.id) }
                                    ]}
                                    onClose={() => setDotMenu(null)}
                                  />
                                )}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                    {adminMailboxMacros.length === 0 && (
                      <div style={{ padding: 40, textAlign: 'center', color: '#aaa', fontSize: 13 }}>No macros yet. Create your first macro to save your agents time.</div>
                    )}
                  </div>

                  {(() => {
                    const adminMbSuggestions = suggestions.filter(s => s.mailboxId === adminMailboxId)
                    return adminMbSuggestions.length > 0 ? (
                      <div style={{ marginTop: 24, backgroundColor: C.white, borderRadius: 8, border: `1px solid ${C.border}`, padding: '16px 20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                          <span style={{ fontWeight: 700, fontSize: 11, color: '#aaa', letterSpacing: 0.8, textTransform: 'uppercase' }}>Agent Suggestions</span>
                          <span style={{ background: '#EF4444', color: '#fff', fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 10, lineHeight: 1.6 }}>{adminMbSuggestions.length} new</span>
                        </div>
                        {adminMbSuggestions.map((s, i) => (
                          <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: i < adminMbSuggestions.length - 1 ? `1px solid #F5F5F5` : 'none', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 15, flexShrink: 0 }}>💡</span>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>{s.text}</div>
                              <div style={{ fontSize: 11, color: '#aaa', marginTop: 2 }}>{s.convRef} · {s.submittedBy} · {s.submittedAt}</div>
                            </div>
                            <button onClick={() => { setCreatePrefill(s.text); setConvertingSuggestionId(s.id); setShowCreateModal(true) }}
                              style={{ padding: '5px 12px', border: `1px solid ${C.hiver}`, borderRadius: 4, background: 'none', color: C.hiver, cursor: 'pointer', fontSize: 12, fontWeight: 600, flexShrink: 0 }}>
                              Convert to macro ▶
                            </button>
                            <button onClick={() => setSuggestions(p => p.filter(x => x.id !== s.id))}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', fontSize: 14, padding: '2px 4px', flexShrink: 0 }} title="Dismiss">✕</button>
                          </div>
                        ))}
                      </div>
                    ) : null
                  })()}

                  {adminLog.length > 0 && (
                    <div style={{ marginTop: 24, backgroundColor: C.white, borderRadius: 8, border: `1px solid ${C.border}`, padding: '16px 20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                      <div style={{ fontWeight: 700, fontSize: 11, color: '#aaa', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 12 }}>Admin Activity</div>
                      {adminLog.slice(0, 10).map((entry, i) => (
                        <div key={i} style={{ display: 'flex', gap: 10, padding: '7px 0', borderBottom: i < Math.min(adminLog.length, 10) - 1 ? '1px solid #F5F5F5' : 'none', alignItems: 'flex-start' }}>
                          <span style={{ fontSize: 15, flexShrink: 0 }}>{entry.icon}</span>
                          <div>
                            <div style={{ fontSize: 12.5, color: '#333', lineHeight: 1.4 }}>{entry.action}</div>
                            <div style={{ fontSize: 11, color: '#999', marginTop: 2 }}>{entry.time} · {entry.agent}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {adminTab === 'tags' && (
                <>
                  <div style={{ fontWeight: 700, fontSize: 17, color: C.navy, marginBottom: 6 }}>Tags — {adminMailbox?.name}</div>
                  <div style={{ fontSize: 12, color: '#888', marginBottom: 16 }}>
                    <strong>Demo:</strong> Delete a tag here to trigger PRD Edge Case 1 — then go to Agent View and apply a macro that references that tag.
                  </div>
                  <div style={{ backgroundColor: C.white, borderRadius: 8, border: `1px solid ${C.border}`, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                      {(adminMailbox?.tags || []).map(tag => {
                        const color = TAG_COLORS[tag] || '#1967D2'
                        return (
                          <div key={tag} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#F0F4FF', border: `1px solid ${color}55`, borderLeft: `3px solid ${color}`, borderRadius: 6, padding: '6px 12px' }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
                            <span style={{ color, fontSize: 13, fontWeight: 600 }}>{tag}</span>
                            <button onClick={() => deleteTag(adminMailboxId, tag)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#e74c3c', fontSize: 13, fontWeight: 700, lineHeight: 1, padding: 0 }} title="Delete tag">🗑</button>
                          </div>
                        )
                      })}
                      {(adminMailbox?.tags || []).length === 0 && (
                        <div style={{ color: '#aaa', fontSize: 13 }}>All tags deleted. Macros referencing these tags will show ⚠ in the Macros tab.</div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>}
          </div>
        )}
      </div>

      {/* ── Modals ──────────────────────────────────────────────────────────── */}
      {(showCreateModal || editMacro) && (
        <MacroModal
          mailboxId={adminMailboxId}
          mailboxes={mailboxes}
          onSave={saveMacro}
          onClose={() => { setShowCreateModal(false); setEditMacro(null); setCreatePrefill(''); setConvertingSuggestionId(null) }}
          editMacro={editMacro || null}
          prefillName={createPrefill}
        />
      )}
      {suggestModal && (
        <SuggestModal
          context={suggestModal}
          onSubmit={({ desc, convRef }) => {
            setSuggestions(p => [...p, { id: `sug-${Date.now()}`, mailboxId: suggestModal.mailboxId, text: desc, convRef, submittedBy: currentAgent.name, submittedAt: today() }])
            setHasNewSuggestions(true)
            addToast('Suggestion sent to admins.')
            setSuggestModal(null)
          }}
          onClose={() => setSuggestModal(null)}
        />
      )}
      {cloneTarget && (
        <CloneTargetModal
          macro={cloneTarget.macro}
          mailboxes={mailboxes}
          currentMailboxId={cloneTarget.macro.mailboxId}
          onSelect={selectCloneTarget}
          onClose={() => setCloneTarget(null)}
        />
      )}
      <CloneWarningModal
        warning={cloneWarning}
        mailboxes={mailboxes}
        onConfirm={confirmClone}
        onClose={() => setCloneWarning(null)}
      />
      <DeactivateModal
        macro={deactivateMacro}
        onConfirm={confirmDeactivate}
        onClose={() => setDeactivateMacro(null)}
      />
      <ConfirmModal
        modal={confirmModal}
        onConfirm={confirmModal?.onConfirm}
        onCancel={() => setConfirmModal(null)}
      />
      {bulkTemplateModal && (() => {
        const btMacro = macros.find(m => m.id === bulkTemplateModal.macroId)
        const firstConvId = [...bulkTemplateModal.convIds][0]
        const firstConv = conversations.find(c => c.id === firstConvId)
        const previewText = btMacro?.actions?.template
          ? renderTokens(btMacro.actions.template, firstConv?.from || 'Customer')
          : ''
        return (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: '#fff', borderRadius: 12, padding: 28, width: 480, maxWidth: '95vw', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 8px 40px rgba(0,0,0,0.18)' }}>
              <div style={{ fontWeight: 700, fontSize: 15, color: C.navy, marginBottom: 4 }}>⚡ {bulkTemplateModal.macroName}</div>
              <div style={{ fontSize: 13, color: '#555', marginBottom: 14 }}>
                This macro includes an email template. Apply to <strong>{bulkTemplateModal.convIds.size} conversation{bulkTemplateModal.convIds.size !== 1 ? 's' : ''}</strong>?
              </div>
              {previewText && (
                <div style={{ background: '#F8F9FA', border: `1px solid ${C.border}`, borderRadius: 8, padding: '12px 14px', marginBottom: 16, fontSize: 12, color: '#444', whiteSpace: 'pre-line', lineHeight: 1.6, maxHeight: 180, overflowY: 'auto' }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#999', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Template preview</div>
                  {previewText}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button onClick={() => executeBulkApply(bulkTemplateModal.macroId, false, bulkTemplateModal.convIds)}
                  style={{ padding: '10px 16px', borderRadius: 8, border: `1px solid ${C.border}`, background: C.white, cursor: 'pointer', textAlign: 'left', fontSize: 13 }}>
                  <div style={{ fontWeight: 600, color: C.navy, marginBottom: 2 }}>Actions only</div>
                  <div style={{ color: '#888', fontSize: 12 }}>Apply assign, status, tags, priority. Skip template.</div>
                </button>
                <button onClick={() => executeBulkApply(bulkTemplateModal.macroId, true, bulkTemplateModal.convIds)}
                  style={{ padding: '10px 16px', borderRadius: 8, border: `1px solid ${C.hiver}`, background: C.hiverLight, cursor: 'pointer', textAlign: 'left', fontSize: 13 }}>
                  <div style={{ fontWeight: 600, color: C.navy, marginBottom: 2 }}>Actions + send reply</div>
                  <div style={{ color: '#888', fontSize: 12 }}>Apply actions and send the template above as a reply to all {bulkTemplateModal.convIds.size} conversations.</div>
                </button>
              </div>
              <button onClick={() => setBulkTemplateModal(null)}
                style={{ marginTop: 16, width: '100%', padding: '8px', border: 'none', background: 'none', color: '#aaa', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
            </div>
          </div>
        )
      })()}

      {demoStep !== null && (
        <DemoTooltip
          step={DEMO_STEPS[demoStep - 1]}
          totalSteps={DEMO_STEPS.length}
          onNext={() => advanceDemoStep(demoStep < DEMO_STEPS.length ? demoStep + 1 : null)}
          onSkip={() => setDemoStep(null)}
          autoSignal={demoAutoSignal}
        />
      )}

      <ToastContainer toasts={toasts} dismiss={dismissToast} />

      <div style={{ textAlign: 'center', padding: '5px 16px', fontSize: 11, color: '#bbb', backgroundColor: C.gmailBg, borderTop: `1px solid ${C.border}`, flexShrink: 0 }}>
        This is a candidate PM assignment prototype. Not affiliated with or endorsed by Hiver. UI references Hiver's product for demonstration purposes only.
      </div>
    </div>
  )
}

// ── SMALL HELPERS ─────────────────────────────────────────────────────────────

function NavItem({ icon, label, badge }) {
  const [hov, setHov] = useState(false)
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 16px', cursor: 'pointer', fontSize: 13, color: '#444', borderRadius: 4, margin: '1px 6px', backgroundColor: hov ? '#f0f4ff' : 'transparent', transition: 'background-color 0.12s' }}>
      <span>{icon}</span><span style={{ flex: 1 }}>{label}</span>
      {badge && <span style={{ fontSize: 10, backgroundColor: C.blue, color: '#fff', borderRadius: 10, padding: '1px 6px' }}>{badge}</span>}
    </div>
  )
}

function DotMenu({ items, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    function handler(e) { if (ref.current && !ref.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  return (
    <div ref={ref} style={{ position: 'absolute', right: 0, top: '100%', zIndex: 200, backgroundColor: C.white, border: `1px solid ${C.border}`, borderRadius: 6, boxShadow: '0 4px 16px rgba(0,0,0,0.12)', minWidth: 200, overflow: 'hidden' }}>
      {items.map(item => <DotMenuItem key={item.label} label={item.label} danger={item.danger} onClick={item.action} />)}
    </div>
  )
}

function DotMenuItem({ label, danger, onClick }) {
  const [hov, setHov] = useState(false)
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ padding: '9px 16px', fontSize: 13, cursor: 'pointer', color: danger ? '#e74c3c' : '#333', backgroundColor: hov ? '#f8f8f8' : 'transparent' }}>
      {label}
    </div>
  )
}
