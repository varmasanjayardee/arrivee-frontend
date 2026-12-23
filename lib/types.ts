import type { Desk } from "./desk";
import type { Theme } from "./theme";

// ---------- Auth types ----------

export type LoginType = { email: string; password: string };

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

export type UploadKind = "campus_logo" | "campus_photo" | "staff_photo" | "fee_policy";

export type SignedUpload = { key: string; content_type: string; upload_url: string };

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

export type VisitSlotBulkInput = Omit<
  VisitSlotInput,
  "date" | "start_time"
> & { dates: string[]; times: string[] };

export type VisitSlotFilters = { q?: string; campus?: string };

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

type Choice = { value: string; label: string };

export type FeeOptionsType = {
  // only_in is the one kind of plan the fee type fits, or null when it fits any.
  fee_types: (Choice & { only_in: string | null })[];
  fee_plan_kinds: Choice[];
  frequencies: Choice[];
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
