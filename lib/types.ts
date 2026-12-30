import type { Desk } from "./desk";
import type { Theme } from "./theme";

// ---------- Shared types ----------

export type Paged<TData> = { count: number; results: TData[] };

// ---------- Auth types ----------

export type LoginType = { email: string; password: string };

export type SetupCodeInput = { email: string; code: string };

export type SetupCodeResponse =
  { status: "verified"; setup_token: string } | { status: "ready" };

export type SchoolInput = {
  setup_token: string;
  school_name: string;
  city: string;
  campuses: { name: string; area: string }[];
};

export type UserType = {
  id: number;
  name: string;
  email: string;
  role: string;
  desk: Desk | null;
  photo_url: string | null;
};

export type CurrentUserResponse = {
  user: UserType;
  school: { id: number; name: string } | null;
  campus: { id: number; name: string } | null;
};

// ---------- Upload types ----------

export type UploadKind =
  | "campus_logo"
  | "campus_photo"
  | "staff_photo"
  | "fee_policy"
  | "brand_image"
  | "visitor_photo"
  | "visitor_id";

export type SignedUpload = {
  key: string;
  content_type: string;
  upload_url: string;
};

// ---------- Campus types ----------

export type CampusType = {
  id: number;
  name: string;
  address: string;
  latitude: string | null;
  longitude: string | null;
  vr_link: string | null;
  logo: string;
  photo: string;
  payment_methods: string[];
};

export type CampusInput = Omit<
  CampusType,
  "id" | "logo" | "photo" | "payment_methods"
> & {
  logo_key?: string;
  photo_key?: string;
};

// ---------- Gate types ----------

export type GateType = { id: number; campus: number; name: string };

// ---------- Academic year types ----------

export type AcademicYearType = {
  id: number;
  campus: number;
  campus_name: string;
  name: string;
  from_date: string;
  to_date: string;
  is_active: boolean;
  is_admission_closed: boolean;
  is_admission_fee_accepted: boolean;
};

export type AcademicYearInput = Omit<AcademicYearType, "id" | "campus_name">;

export type AcademicYearFilters = {
  q?: string;
  campus?: string;
  status?: string;
};

// ---------- Grade types ----------

export type GradeType = {
  id: number;
  campus: number;
  campus_name: string;
  name: string;
  label: string;
  stage: string;
  order: number;
  is_active: boolean;
};

export type GradeInput = Omit<GradeType, "id" | "campus_name" | "order">;

export type GradeFilters = { q?: string; campus?: string; stage?: string };

// ---------- Seat types ----------

export type SeatFigure =
  | "seats"
  | "extra_seats"
  | "transfer_in"
  | "carry_forward"
  | "new_admission"
  | "withdrawal"
  | "transfer_out";

export type SeatBucket =
  | "applying"
  | "visited"
  | "offers_open"
  | "waitlisted"
  | "rejected"
  | "accepted"
  | "paid";

export type SeatChildType = {
  id: number;
  family: number;
  name: string;
  step: string;
  bucket: SeatBucket;
};

export type SeatFiguresInput = Record<SeatFigure, number>;

export type SeatInput = SeatFiguresInput & {
  campus: number;
  academic_year: number;
  grade: number;
};

export type SeatType = Omit<SeatInput, "seats"> &
  Record<SeatBucket, number> & {
    id: number | null;
    seats: number | null;
    left: number | null;
    campus_name: string;
    grade_name: string;
    children: SeatChildType[];
  };

export type SeatFilters = { year: string; campus?: string };

// ---------- Staff types ----------

export type StaffKind = "counsellor" | "guard" | "reception" | "finance";

export type StaffType = {
  id: number;
  kind: StaffKind;
  email: string;
  campus: number;
  campus_name: string;
  gate: number | null;
  gate_name: string;
  honorific: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  phone_number: string;
  employee_id: string;
  staff_type: number | null;
  photo: string;
  gender: string;
  joining_date: string | null;
  languages: string[];
};

export type StaffInput = Omit<
  StaffType,
  | "id"
  | "campus_name"
  | "gate_name"
  | "gate"
  | "staff_type"
  | "photo"
  | "languages"
> & {
  gate?: number;
  staff_type?: number;
  languages?: string[];
  photo_key?: string;
};

export type StaffFilters = { kind: StaffKind; q?: string; campus?: string };

// ---------- Visit slot types ----------

export type VisitSlotType = {
  id: number;
  campus: number;
  campus_name: string;
  gate: number;
  gate_name: string;
  date: string;
  start_time: string;
  duration_minutes: number;
  capacity: number;
  stage: string;
  hosts: number[];
  host_names: string[];
  booked: number;
};

export type VisitSlotInput = Omit<
  VisitSlotType,
  "id" | "campus_name" | "gate_name" | "host_names" | "booked"
>;

export type VisitSlotBulkInput = Omit<VisitSlotInput, "date" | "start_time"> & {
  dates: string[];
  times: string[];
};

export type VisitSlotFilters = { q?: string; campus?: string };

// ---------- Branding types ----------

export type BrandType = {
  logo: string;
  logo_key: string;
  hero_image: string;
  hero_image_key: string;
  primary: string;
  accent: string;
  font: string;
  login_title: string;
  login_intro: string;
  login_highlights: string[];
  help_phone: string;
  help_email: string;
  website: string;
  footer_text: string;
  privacy_url: string;
  email_from_name: string;
  reply_to: string;
};

export type SchoolBrandType = BrandType & {
  code: string;
  subdomain: string | null;
  is_subdomain: boolean;
  portal_url: string;
};

export type CampusBrandType = BrandType & { campus: number };

export type BrandInput = Omit<BrandType, "logo" | "hero_image">;

export type SchoolBrandInput = BrandInput &
  Pick<SchoolBrandType, "subdomain" | "is_subdomain">;

export type BrandingType = {
  school: SchoolBrandType;
  campuses: CampusBrandType[];
  domain: string;
  fonts: Choice[];
};

// ---------- Finance types ----------

export type FeeItemType = {
  fee_type: string;
  label: string;
  amount: string;
  frequency: string;
  is_optional: boolean;
  is_refundable: boolean;
};

export type FeePlanType = {
  id: number;
  kind: string;
  kind_label: string;
  campus: number;
  campus_name: string;
  academic_year: number;
  academic_year_name: string;
  grades: number[];
  grade_names: string[];
  terms_per_year: number;
  notes: string;
  items: (FeeItemType & { id: number })[];
  updated_at: string;
};

export type FeePlanInput = Pick<
  FeePlanType,
  "kind" | "campus" | "academic_year" | "grades" | "terms_per_year" | "notes"
> & { items: (FeeItemType & { sequence: number })[] };

export type Choice = { value: string; label: string };

export type FeeOptionsType = {
  // only_in is the one kind of plan the fee type fits, or null when it fits any.
  fee_types: (Choice & { only_in: string | null })[];
  fee_plan_kinds: Choice[];
  frequencies: Choice[];
  payment_ways: Choice[];
};

export type FeePlanFilters = { q?: string; kind?: string; campus?: string };

export type PaymentType = {
  payment_gateway: "" | "icici";
  merchant_id: string;
  aggregator_id: string;
  has_secret_key: boolean;
  invoice_bank_account_name: string;
  invoice_bank_account_number: string;
  invoice_bank_ifsc: string;
  invoice_bank_name: string;
  invoice_bank_branch: string;
  invoice_payment_note: string;
  fee_policy_pdf: string;
  fee_policy_pdf_url: string;
  invoice_title: string;
  invoice_receipt_prefix: string;
  invoice_contact_number: string;
  invoice_email: string;
  invoice_website: string;
  invoice_fee_policy: string;
  invoice_footer_note: string;
  invoice_signature_label: string;
};

// The secret key is only ever sent, never returned.
export type PaymentInput = Partial<
  Omit<PaymentType, "has_secret_key" | "fee_policy_pdf_url">
> & { secret_key?: string };

export type FinanceFilters = {
  kind?: string;
  grade?: string;
  year?: string;
  q?: string;
};

export type FeePaymentFilters = FinanceFilters & {
  status?: string;
  gateway?: string;
  date_from?: string;
  date_to?: string;
};

export type FeePaymentType = FamilyPaymentType & {
  breakdown: { label: string; annual_amount: string }[];
  application: number;
  reference: string;
  child_name: string;
  family_name: string;
  family_phone: string;
  family_email: string;
  campus_name: string;
  grade_name: string;
  academic_year_name: string;
  step_title: string;
  received_by_name: string;
  gateway_label: string;
  // The form's answers and the child's other payments come only when one payment is loaded.
  form: {
    date_of_birth: string | null;
    gender: string | null;
    nationality: string | null;
    current_school: string | null;
    wants_transport: boolean | null;
    sibling_name: string | null;
    address: string;
    parents: {
      relationship: string;
      name: string;
      mobile: string;
      email: string;
      occupation: string;
      organisation: string;
      is_primary: boolean | "";
      is_alumnus: boolean | "";
    }[];
    current_step: string;
    application_status: string;
  } | null;
  history:
    | (Omit<
        FamilyPaymentType,
        "kind" | "step_id" | "failure_reason" | "receipt_url"
      > & { gateway_label: string })[]
    | null;
};

export type FeeDueType = {
  id: number;
  reference: string;
  child_name: string;
  family_name: string;
  family_phone: string;
  family_email: string;
  campus_name: string;
  grade_name: string;
  academic_year_name: string;
  step_id: string;
  step_title: string;
  kind: string;
  kind_label: string;
  amount: string;
  lines: { label: string; amount: string }[];
  since: string;
  is_rejected: boolean;
};

export type MoneyType = { count: number; amount: string };

export type FinanceSummaryType = Record<
  "received" | "to_check" | "rejected" | "to_collect" | "today",
  MoneyType
> &
  Record<"kinds" | "methods" | "heads", (MoneyType & { label: string })[]> & {
    score: ScoreType;
    by_month: boolean;
    days: (MoneyType & { date: string })[];
    classes: {
      label: string;
      received: string;
      to_check: string;
      to_collect: string;
    }[];
  };

// ---------- Overview types ----------

export type NavCountsType = Record<
  "leads" | "applications" | "visits" | "joining",
  number
>;

export type ScoreType = {
  value: number | null;
  calibrating: boolean;
  pending: number;
  of: number;
  owners: { label: string; n: number }[];
};

export type ClassCounts = Record<
  "applied" | "offered" | "accepted" | "enrolled",
  number
>;

export type MetricsType = {
  score: ScoreType;
  leads: {
    total: number;
    applied: number;
    not_started: number;
    no_campus: number;
    today: number;
    last7: number;
  };
  applications: number;
  offered: number;
  accepted: number;
  enrolled: number;
  visits_booked: number;
  visited: number;
  fees: { received: string; payments: number };
  synopsis: { visits_tomorrow: number; offers_open: number; quiet: number };
  pipeline: { step: string; label: string; here: number; moved: number }[];
  week: { date: string; visits: number }[];
  classes: { year: string; grades: (ClassCounts & { grade: string })[] }[];
};

export type CampusMetricsType = MetricsType & {
  campus_id: number;
  name: string;
};

export type OverviewType = {
  now: string;
  scope: MetricsType;
  campuses: CampusMetricsType[];
};

export type CampusReportType = {
  campus_id: number;
  name: string;
  new_admissions: number;
  enquiry: { today: number; total: number };
  form_sold: { today: number; total: number };
  tour: {
    today: number;
    done: number;
    booked: number;
    booked_dates: string[];
  };
  offers_open: number;
  admission: { done: number; fee_pending: number };
  withdrawn_today: number;
  pending: { label: string; n: number }[];
  fees_received: string;
};

export type DailyReportType = { date: string; campuses: CampusReportType[] };

// ---------- Lead types ----------

export type LeadStatus =
  "new" | "trying" | "interested" | "applying" | "joined" | "later" | "dropped";

export type LeadType = {
  source: string;
  status: LeadStatus;
  status_label: string;
  points: number;
  heat: "hot" | "warm" | "cool";
  counsellor: number | null;
  counsellor_name: string;
  next_call_at: string | null;
  overdue: boolean;
  missed_calls: number;
  drop_type_label: string;
  drop_reason: string;
  can_work: boolean;
};

export type LeadFamilyType = {
  id: number;
  name: string;
  email: string;
  phone: string;
  channel: string;
  created_at: string;
  campus: number | null;
  campus_name: string;
  grade_name: string;
  last_call?: { outcome: string; label: string; at: string } | null;
  children: {
    id: number;
    child_name: string;
    status: string;
    status_label: string;
    step: string;
  }[];
  lead: LeadType;
};

export type LeadFilters = {
  campus?: string;
  view?: string;
  counsellor?: string;
  status?: string;
  heat?: string;
  source?: string;
  q?: string;
};

export type LeadSummaryType = {
  to_call: number;
  overdue: number;
  done_today: number;
  hot: number;
  unassigned: number;
  total: number;
  today: number;
  started: number;
  no_campus: number;
};

export type LeadOptionsType = {
  outcomes: Choice[];
  drop_types: (Choice & { hint: string; reasons: string[] })[];
  statuses: Choice[];
  sources: Choice[];
  counsellors: {
    id: number;
    name: string;
    campus: number;
    campus_name: string;
    open_leads: number;
  }[];
};

export type LeadInput = {
  name: string;
  email: string;
  phone: string;
  campus: number | null;
  channel: string;
  grade?: null;
  note?: string;
};

export type LeadImportType = {
  added: number;
  failed: { row: number; name: string; message: string }[];
};

export type ChildInput = {
  child_name: string;
  campus: number;
  academic_year: number | null;
  grade: number | null;
};

export type LeadCallInput = {
  outcome: string;
  next_call_at: string | null;
  note: string;
};

export type LeadLaterInput = { review_on: string; note: string };

export type LeadDropInput = { type: string; reason: string; note: string };

export type FamilyType = {
  family: Omit<LeadFamilyType, "children" | "lead">;
  lead: LeadType & {
    breakdown: { label: string; points: number }[];
    same_phone: { id: number; name: string }[];
    calls: {
      id: number;
      label: string;
      note: string;
      by: string;
      at: string;
    }[];
  };
  applications: ApplicationDetailType[];
  notes: {
    id: number;
    body: string;
    application: number | null;
    author: string;
    created_at: string;
  }[];
  activity: {
    id: number;
    text: string;
    application: number | null;
    by: string;
    at: string;
  }[];
};

export type FamilyCardType = {
  id: number;
  parent: string;
  locality: string;
  last_activity: string;
  children: {
    id: number;
    child: string;
    grade: string;
    campus_name: string;
    label: string;
    status: string;
    step: number;
    steps_total: number;
  }[];
};

export type FamilyCardsType = Paged<FamilyCardType> & {
  children_total: number;
};

export type NoteInput = { body: string; application: number | null };

export type LeadNumbers = {
  leads: number;
  open: number;
  interested: number;
  joined: number;
  dropped: number;
  invalid: number;
  overdue: number;
  first_call_minutes: number | null;
};

export type LeadReportType = {
  sources: (LeadNumbers & { source: string; label: string })[];
  counsellors: (LeadNumbers & {
    id: number;
    name: string;
    campus_name: string;
  })[];
  reasons: { type: string; reason: string; n: number }[];
};

export type LeadRuleType = {
  key: string;
  group: "source" | "recent" | "action" | "call";
  label: string;
  points: number;
  start: number;
};

export type LeadSettingsType = { rules: LeadRuleType[]; away: number[] };

export type LeadSettingsInput = {
  points?: Record<string, number>;
  away?: number[];
};

// ---------- Needs you types ----------

export type NeedItemType = {
  application: number;
  family: number;
  child_name: string;
  parent_name: string;
  phone: string;
  grade: string;
  campus_name: string;
  detail: string;
  since: string | null;
  visit: Pick<VisitType, "id" | "status"> | null;
};

export type NeedGroupType = {
  key: string;
  title: string;
  items: NeedItemType[];
};

export type NeedsType = {
  school: NeedGroupType[];
  family: NeedGroupType[];
  calls: LeadFamilyType[];
};

// ---------- Application types ----------

export type ApplicationType = {
  id: number;
  reference: string;
  child_name: string;
  family: number;
  family_name: string;
  family_email: string;
  family_phone: string;
  campus_name: string;
  academic_year_name: string;
  grade_name: string;
  current_step: string;
  status: string;
  status_label: string;
  created_at: string;
  step_since: string;
  receipt_pending: boolean;
  fee_paid: boolean;
  visit_at: string | null;
  last_activity: string;
  risks: { level: "bad" | "warn"; text: string }[];
  remark: string;
  remark_message: string;
};

export type RemarkInput = { remark: string; remark_message: string };

export type DownloadedFile = { blob: Blob; name: string };

export type ApplicationFilters = {
  campus?: string;
  step?: string;
  grade?: string;
  status?: string;
  q?: string;
  sort?: string;
};

export type JourneyStageType = {
  id: string;
  label: string;
  steps: { id: string; title: string; owner: string; n: number }[];
};

export type Answers = Record<string, unknown>;

export type StepProgressType = {
  step_id: string;
  status: "in_progress" | "submitted" | "done" | "skipped";
  answers: Answers;
  submitted_at: string | null;
  completed_at: string | null;
  note: string;
};

export type StepInput = { answers: Answers; submit?: boolean; skip?: boolean };

export type FamilyDocumentType = {
  id: number;
  step_id: string;
  field_key: string;
  original_name: string;
  status: "submitted" | "approved" | "reupload_requested";
  reupload_note: string;
  url: string;
};

export type FamilyPaymentType = {
  id: number;
  kind: string;
  kind_label: string;
  step_id: string;
  amount: string;
  status: string;
  gateway: string;
  gateway_payment_mode: string;
  gateway_transaction_id: string;
  failure_reason: string;
  receipt_url: string;
  paid_at: string | null;
  created_at: string;
};

export type DeskPaymentInput = {
  step_id: string;
  method: string;
  reference: string;
};

export type ApplicationDetailType = Omit<
  ApplicationType,
  | `family${string}`
  | "step_since"
  | "receipt_pending"
  | "fee_paid"
  | "visit_at"
  | "last_activity"
  | "risks"
> & {
  journey: JourneyDefinition;
  steps: StepProgressType[];
  documents: FamilyDocumentType[];
  payments: FamilyPaymentType[];
  visits: {
    id: number;
    expected_at: string;
    status: string;
    pass_code: string;
    gate: string;
  }[];
  fees: Record<
    string,
    { amount: string; lines: { label: string; amount: string }[] }
  >;
};

// ---------- Analytics types ----------

export type AnalyticsBar = { label: string; value: number };

export type AnalyticsType = {
  applications: number;
  enrolled: number;
  steps: {
    step: string;
    stage: string;
    label: string;
    reached: number;
    here: number;
  }[];
  classes: AnalyticsBar[];
  programmes: AnalyticsBar[];
  heard: AnalyticsBar[];
  sources: AnalyticsBar[];
  fees: {
    amount: string;
    approved: number;
    to_check: number;
    not_accepted: number;
    methods: AnalyticsBar[];
  };
  campuses:
    | {
        campus_id: number;
        name: string;
        leads: number;
        applications: number;
        submitted: number;
        fee: number;
        visit: number;
        enrolled: number;
        dropped: number;
      }[]
    | null;
};

// ---------- Email types ----------

export type MessageChannel = "emails" | "whatsapp";

export type SuggestInput = {
  channel: MessageChannel;
  step_id: string;
  step: string;
  trigger: MessageTrigger;
  body: string;
  ask: string;
};

// An email's suggestion also has its subject and heading.
export type SuggestionType = { body: string; subject?: string; title?: string };

export type EmailType = {
  id: number;
  channel: MessageChannel;
  family: number;
  family_name: string;
  application: number | null;
  child_name: string;
  step: string;
  trigger_label: string;
  to: string;
  subject: string;
  status: "queued" | "sent" | "failed" | "cancelled";
  status_label: string;
  error: string;
  attempts: number;
  send_at: string;
  sent_at: string | null;
  updated_at: string;
  sent_by: string;
};

export type EmailDetailType = EmailType & { html: string };

export type EmailFilters = { status?: string; q?: string };

export type MessageTrigger = "start" | "done" | "reminder" | "staff";

export type MessageUnit = "minutes" | "hours" | "days";

export type MessageTiming = {
  step_id: string;
  on: boolean;
  trigger: MessageTrigger;
  after: number;
  unit: MessageUnit;
};

export type EmailTemplateType = MessageTiming & {
  id: number;
  subject: string;
  section: string;
  title: string;
  body: string;
  rows: string[];
  button: string;
  signoff: string;
  team: string;
};

export type EmailTemplateInput = Omit<EmailTemplateType, "id"> & {
  id?: number;
};

export type EmailBrandType = {
  portal: string;
  accent: string;
  button: string;
  phone: string;
  website: string;
  tagline: string;
  from_name: string;
  reply_to: string;
};

export type EmailSetupType = {
  templates: EmailTemplateType[];
  brand: EmailBrandType;
};

// The server takes off every template that is left out.
export type EmailSetupInput = {
  templates: EmailTemplateInput[];
  brand?: EmailBrandType;
};

export type TestEmailInput = {
  to: string;
  template: EmailTemplateInput;
  brand: EmailBrandType;
  values: Record<string, string>;
};

export type EmailInput = {
  family: number;
  application: number;
  template: number;
};

// ---------- WhatsApp types ----------

export type WhatsAppInput = MessageTiming & { body: string; submit: boolean };

export type WhatsAppTemplateType = MessageTiming & {
  id: number;
  body: string;
  status: "draft" | "pending" | "approved" | "rejected";
  status_label: string;
  live_body: string;
  review_note: string;
  submitted_at: string | null;
};

export type TestWhatsAppInput = { to: string; values: Record<string, string> };

// ---------- Visit types ----------

export type VisitType = {
  id: number;
  gate_name: string;
  status: string;
  status_label: string;
  name: string;
  phone_number: string;
  expected_at: string;
  family: number | null;
  application: number | null;
  child_name: string;
};

export type VisitAction =
  "approve" | "reject" | "check_in" | "check_out" | "cancel" | "no_show";

// ---------- Visitor desk types (gate and reception) ----------

export type DeskArea = "gate" | "reception";

export type DeskVisitType = VisitType & {
  campus_name: string;
  slot: number | null;
  purpose_label: string;
  source_label: string;
  email: string;
  company: string;
  party_size: number;
  host: number | null;
  host_name: string;
  id_type_label: string;
  id_last4: string;
  vehicle_number: string;
  badge_number: string;
  notes: string;
  pass_code: string;
  decision_note: string;
  created_at: string;
  checked_in_at: string | null;
  host_alerted_at: string | null;
  met_at: string | null;
  checked_out_at: string | null;
  photo: string;
  id_document: string;
  // Why the watch list says to check this person. Reception only.
  watch: string;
};

export type VisitPassType = DeskVisitType & { qr: string };

export type DeskVisitFilters = {
  when?: string;
  status?: string;
  purpose?: string;
  q?: string;
};

export type DeskInfoType = {
  campuses: { id: number; name: string }[];
  gate: number | null;
  gate_name: string;
  gates: { id: number; name: string }[];
};

export type DeskTodayType = Record<
  | "expected"
  | "pending"
  | "on_site"
  | "checked_out"
  | "turned_away"
  | "admissions"
  | "total",
  number
>;

export type ReceptionTodayType = DeskTodayType & {
  enquiries: number;
  score: ScoreType;
};

export type DeskOptionsType = {
  purposes: Choice[];
  all_purposes: Choice[];
  statuses: Choice[];
  id_types: Choice[];
  hosts: { id: number; name: string }[];
};

export type FamilyMatchType = {
  id: number;
  name: string;
  email: string;
  phone: string;
  children: { id: number; name: string; grade: string; status: string }[];
};

export type VisitEditInput = {
  host?: number | null;
  party_size: number;
  vehicle_number?: string;
  badge_number?: string;
  notes?: string;
  photo_key?: string;
  id_document_key?: string;
};

export type VisitorInput = VisitEditInput & {
  campus?: number;
  gate?: number | null;
  purpose: string;
  name: string;
  phone_number: string;
  email?: string;
  company?: string;
  id_type?: string;
  id_last4?: string;
  expected_at?: string;
  application?: number;
};

// ---------- Reception types ----------

export type OpenSlotType = {
  id: number;
  date: string;
  start_time: string;
  gate: string;
  left: number;
};

export type EnquiryInput = {
  name: string;
  phone: string;
  email: string;
  campus?: number;
  note: string;
};

export type WatchInput = { name: string; phone: string; reason: string };

export type WatchType = WatchInput & {
  id: number;
  added_by_name: string;
  created_at: string;
};

export type DeliveryInput = {
  campus?: number;
  courier: string;
  tracking_number: string;
  parcels: number;
  recipient: number | null;
  recipient_name: string;
  notes: string;
};

export type DeliveryType = Omit<DeliveryInput, "campus"> & {
  id: number;
  recipient_label: string;
  received_by_name: string;
  created_at: string;
  collected_at: string | null;
  collected_by: string;
};

type LabelCount = { label: string; count: number };

export type DeskAnalyticsType = {
  total: number;
  came: number;
  no_show: number;
  turned_away: number;
  host_alerts: number;
  avg_wait: number | null;
  avg_stay: number | null;
  by_purpose: LabelCount[];
  by_gate: LabelCount[];
  by_hour: { hour: number; count: number }[];
  by_day: { day: string; count: number }[];
};

// ---------- Notification types ----------

export type NotificationType = {
  id: number;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
};

export type NotificationPage = {
  results: NotificationType[];
  next: string | null;
};

// ---------- Preferences types ----------

export type PreferencesType = { theme: Theme; accent: string };

// ---------- Profile types ----------

type ProfileValues<TField extends string> = Record<TField, string | null>;

export type ProfileType = {
  name: string;
  email: string;
  role: string;
  school: string | null;
  campus: string | null;
  photo_url: string | null;
  work: ProfileValues<
    | "employee_id"
    | "designation"
    | "department"
    | "joining_date"
    | "reporting_authority"
  >;
  personal: ProfileValues<
    | "salutation"
    | "gender"
    | "date_of_birth"
    | "blood_group"
    | "marital_status"
    | "nationality"
  >;
  contact: ProfileValues<
    "mobile_no" | "phone_no" | "address" | "city" | "state" | "country"
  >;
  choices: Record<
    "salutation" | "gender" | "blood_group" | "marital_status",
    string[]
  >;
  editable: boolean;
};

export type ProfileInput = ProfileType["personal"] & ProfileType["contact"];

// ---------- Journey types ----------

export type JourneyFieldType =
  | "text"
  | "textarea"
  | "email"
  | "tel"
  | "number"
  | "date"
  | "select"
  | "seg"
  | "chips"
  | "tags"
  | "toggle"
  | "file"
  | "note"
  | "slot"
  | "payment";

// Linked fields take their choices from the school's set-up.
export type JourneySource =
  | "campus"
  | "academic_year"
  | "grade"
  | "visit_slot"
  | "registration_fee"
  | "admission_fee";

export type JourneyCondition = {
  field: string;
  op: "on" | "off" | "is" | "not" | "has";
  value: string;
};

export type JourneyField = {
  id: string;
  source?: JourneySource;
  key: string;
  keyLocked: boolean;
  label: string;
  type: JourneyFieldType;
  required: boolean;
  help: string;
  placeholder: string;
  options: string[];
  width: "half" | "full";
  when: JourneyCondition | null;
  accept: string;
  maxMb: number;
  min: string;
  max: string;
};

export type JourneySection = {
  id: string;
  title: string;
  repeat: { one: string; add: string; min: number } | null;
  fields: JourneyField[];
};

export type JourneyOwner = "family" | "admissions" | "auto";

export type JourneyStep = {
  id: string;
  stage: string;
  title: string;
  desc: string;
  action: string;
  cta: string;
  owner: JourneyOwner;
  details: string[];
  ready: string[];
  sections: JourneySection[];
  enabled: boolean;
  skippable: boolean;
  requires: string[];
  handledBy: string[];
  lock?: boolean;
};

export type JourneyDefinition = {
  stages: { id: string; label: string }[];
  steps: JourneyStep[];
};

export type JourneyType = {
  name: string;
  template: string;
  draft: JourneyDefinition | null;
  draft_updated_at: string | null;
  published: { number: number; published_at: string } | null;
  unpublished_changes: boolean;
};

export type JourneyInput = Pick<JourneyType, "name" | "template"> & {
  draft: JourneyDefinition;
};
