import axios from "axios";
import API from "./axios-client";
import type { Theme } from "./theme";
import type {
  AcademicYearFilters,
  AcademicYearInput,
  AcademicYearType,
  AnalyticsType,
  ApplicationFilters,
  ApplicationType,
  BrandingType,
  BrandInput,
  CampusInput,
  CampusType,
  ChildInput,
  CurrentUserResponse,
  DailyReportType,
  DeskPaymentInput,
  DownloadedFile,
  EmailDetailType,
  EmailFilters,
  EmailInput,
  EmailTemplateType,
  EmailType,
  FamilyCardsType,
  FamilyType,
  FeeOptionsType,
  FeePlanFilters,
  FeePlanInput,
  FeePlanType,
  GateType,
  GradeFilters,
  GradeInput,
  GradeType,
  JourneyStageType,
  LeadCallInput,
  LeadDropInput,
  LeadFamilyType,
  LeadFilters,
  LeadInput,
  LeadLaterInput,
  LeadOptionsType,
  LeadReportType,
  LeadSettingsInput,
  LeadSettingsType,
  LeadSummaryType,
  LoginType,
  NavCountsType,
  NoteInput,
  OverviewType,
  Paged,
  PaymentInput,
  PaymentType,
  PreferencesType,
  ProfileInput,
  ProfileType,
  RemarkInput,
  SchoolBrandInput,
  SchoolBrandType,
  SchoolInput,
  SetupCodeInput,
  SetupCodeResponse,
  SignedUpload,
  StaffFilters,
  StaffInput,
  StaffType,
  StepInput,
  UploadKind,
  VisitAction,
  VisitSlotBulkInput,
  VisitSlotFilters,
  VisitSlotInput,
  VisitSlotType,
  VisitType,
} from "./types";

// ---------- Auth API ----------

export const loginMutationFn = async (data: LoginType) => {
  const response = await API.post<{ mfa_required?: boolean }>("/login/", data);
  if (response.data.mfa_required) {
    throw new Error(
      "This account uses two-step sign-in, which Arrivee doesn't support yet. Contact support.",
    );
  }
};

export const sendSetupCodeMutationFn = async (email: string) => {
  await API.post("/arrivee/setup/send-code/", { email });
};

export const verifySetupCodeMutationFn = async (data: SetupCodeInput) => {
  const response = await API.post<SetupCodeResponse>(
    "/arrivee/setup/verify-code/",
    data,
  );
  return response.data;
};

export const createSchoolMutationFn = async (data: SchoolInput) => {
  await API.post("/arrivee/setup/school/", data);
};

export const logoutMutationFn = async () => {
  await API.post("/logout/");
};

export const getCurrentUserQueryFn = async () => {
  const response = await API.get<CurrentUserResponse>("/arrivee/me/");
  return response.data;
};

// ---------- Upload API ----------

export const uploadFileMutationFn = async (kind: UploadKind, file: File) => {
  const { data } = await API.post<SignedUpload>("/arrivee/uploads/sign/", {
    kind,
    filename: file.name,
    content_type: file.type,
    size: file.size,
  });
  try {
    await axios.put(data.upload_url, file, {
      headers: { "Content-Type": data.content_type },
    });
  } catch {
    throw new Error("The file couldn't be uploaded. Please try again.");
  }
  return data.key;
};

// ---------- Campus API ----------

export const campusesQueryFn = async () => {
  const response = await API.get<CampusType[]>("/arrivee/campuses/");
  return response.data;
};

export const createCampusMutationFn = async (data: CampusInput) => {
  await API.post("/arrivee/campuses/", data);
};

export const updateCampusMutationFn = async (id: number, data: CampusInput) => {
  await API.patch(`/arrivee/campuses/${id}/`, data);
};

export const deleteCampusMutationFn = async (id: number) => {
  await API.delete(`/arrivee/campuses/${id}/`);
};

// ---------- Gate API ----------

export const gatesQueryFn = async () => {
  const response = await API.get<GateType[]>("/arrivee/gates/");
  return response.data;
};

export const createGateMutationFn = async (campus: number, name: string) => {
  await API.post("/arrivee/gates/", { campus, name });
};

export const updateGateMutationFn = async (id: number, name: string) => {
  await API.patch(`/arrivee/gates/${id}/`, { name });
};

export const deleteGateMutationFn = async (id: number) => {
  await API.delete(`/arrivee/gates/${id}/`);
};

// ---------- Academic year API ----------

export const academicYearsQueryFn = async (filters: AcademicYearFilters) => {
  const response = await API.get<AcademicYearType[]>(
    "/arrivee/academic-years/",
    { params: filters },
  );
  return response.data;
};

export const createAcademicYearMutationFn = async (data: AcademicYearInput) => {
  await API.post("/arrivee/academic-years/", data);
};

export const updateAcademicYearMutationFn = async (
  id: number,
  data: AcademicYearInput,
) => {
  await API.patch(`/arrivee/academic-years/${id}/`, data);
};

export const deleteAcademicYearMutationFn = async (id: number) => {
  await API.delete(`/arrivee/academic-years/${id}/`);
};

// ---------- Grade API ----------

export const gradesQueryFn = async (filters: GradeFilters) => {
  const response = await API.get<GradeType[]>("/arrivee/grades/", {
    params: filters,
  });
  return response.data;
};

export const createGradeMutationFn = async (data: GradeInput) => {
  await API.post("/arrivee/grades/", data);
};

export const updateGradeMutationFn = async (id: number, data: GradeInput) => {
  await API.patch(`/arrivee/grades/${id}/`, data);
};

export const deleteGradeMutationFn = async (id: number) => {
  await API.delete(`/arrivee/grades/${id}/`);
};

export const reorderGradesMutationFn = async (
  campus: number,
  gradeIds: number[],
) => {
  await API.post("/arrivee/grades/reorder/", { campus, grade_ids: gradeIds });
};

// ---------- Staff API ----------

export const staffQueryFn = async (filters: StaffFilters) => {
  const response = await API.get<StaffType[]>("/arrivee/staff/", {
    params: filters,
  });
  return response.data;
};

export const createStaffMutationFn = async (data: StaffInput) => {
  await API.post("/arrivee/staff/", data);
};

export const updateStaffMutationFn = async (id: number, data: StaffInput) => {
  await API.patch(`/arrivee/staff/${id}/`, data);
};

export const deleteStaffMutationFn = async (id: number) => {
  await API.delete(`/arrivee/staff/${id}/`);
};

// ---------- Visit slot API ----------

export const visitSlotsQueryFn = async (filters: VisitSlotFilters) => {
  const response = await API.get<VisitSlotType[]>("/arrivee/visit-slots/", {
    params: filters,
  });
  return response.data;
};

export const createVisitSlotsMutationFn = async (data: VisitSlotBulkInput) => {
  const response = await API.post<{
    created: VisitSlotType[];
    skipped: number;
  }>("/arrivee/visit-slots/bulk/", data);
  return { created: response.data.created.length, skipped: response.data.skipped };
};

export const updateVisitSlotMutationFn = async (
  id: number,
  data: VisitSlotInput,
) => {
  await API.patch(`/arrivee/visit-slots/${id}/`, data);
};

export const deleteVisitSlotMutationFn = async (id: number) => {
  await API.delete(`/arrivee/visit-slots/${id}/`);
};

// ---------- Branding API ----------

export const brandingQueryFn = async () => {
  const response = await API.get<BrandingType>("/arrivee/branding/");
  return response.data;
};

export const updateSchoolBrandMutationFn = async (data: SchoolBrandInput) => {
  const response = await API.patch<SchoolBrandType>("/arrivee/branding/", data);
  return response.data;
};

export const updateCampusBrandMutationFn = async (
  campusId: number,
  data: BrandInput,
) => {
  await API.patch(`/arrivee/branding/campuses/${campusId}/`, data);
};

export const resetCampusBrandMutationFn = async (campusId: number) => {
  await API.delete(`/arrivee/branding/campuses/${campusId}/`);
};

// ---------- Finance API ----------

export const feePlansQueryFn = async (filters: FeePlanFilters) => {
  const response = await API.get<FeePlanType[]>("/arrivee/fee-plans/", {
    params: filters,
  });
  return response.data;
};

export const feeOptionsQueryFn = async () => {
  const response = await API.get<FeeOptionsType>("/arrivee/fee-plans/options/");
  return response.data;
};

export const createFeePlanMutationFn = async (data: FeePlanInput) => {
  await API.post("/arrivee/fee-plans/", data);
};

export const updateFeePlanMutationFn = async (
  id: number,
  data: FeePlanInput,
) => {
  await API.patch(`/arrivee/fee-plans/${id}/`, data);
};

export const deleteFeePlanMutationFn = async (id: number) => {
  await API.delete(`/arrivee/fee-plans/${id}/`);
};

export const paymentQueryFn = async (campusId: number) => {
  const response = await API.get<PaymentType>(
    `/arrivee/campuses/${campusId}/payment/`,
  );
  return response.data;
};

export const updatePaymentMutationFn = async (
  campusId: number,
  data: PaymentInput,
) => {
  const response = await API.patch<PaymentType>(
    `/arrivee/campuses/${campusId}/payment/`,
    data,
  );
  return response.data;
};

// ---------- Overview API ----------

export const navCountsQueryFn = async (campus: string) => {
  const response = await API.get<NavCountsType>("/arrivee/admissions/counts/", {
    params: { campus_id: campus || undefined },
  });
  return response.data;
};

export const overviewQueryFn = async (campus: string) => {
  const response = await API.get<OverviewType>(
    "/arrivee/admissions/overview/",
    { params: { campus_id: campus || undefined } },
  );
  return response.data;
};

export const dailyReportQueryFn = async (campus: string) => {
  const response = await API.get<DailyReportType>(
    "/arrivee/admissions/daily-report/",
    { params: { campus_id: campus || undefined } },
  );
  return response.data;
};

// ---------- Lead API ----------

export const leadsQueryFn = async (
  filters: LeadFilters,
  page: number,
  pageSize: number,
) => {
  const response = await API.get<Paged<LeadFamilyType>>(
    "/arrivee/admissions/families/",
    { params: { ...filters, page, page_size: pageSize } },
  );
  return response.data;
};

export const leadSummaryQueryFn = async (campus: string) => {
  const response = await API.get<LeadSummaryType>(
    "/arrivee/admissions/families/summary/",
    { params: { campus: campus || undefined } },
  );
  return response.data;
};

export const leadOptionsQueryFn = async () => {
  const response = await API.get<LeadOptionsType>(
    "/arrivee/admissions/families/lead-options/",
  );
  return response.data;
};

export const createLeadMutationFn = async (data: LeadInput) => {
  const response = await API.post<{ id: number }>(
    "/arrivee/admissions/families/",
    data,
  );
  return response.data.id;
};

export const updateLeadMutationFn = async (id: number, data: LeadInput) => {
  await API.patch(`/arrivee/admissions/families/${id}/`, data);
  return id;
};

export const deleteLeadMutationFn = async (id: number) => {
  await API.delete(`/arrivee/admissions/families/${id}/`);
};

export const createChildMutationFn = async (
  familyId: number,
  data: ChildInput,
) => {
  const response = await API.post<{ id: number }>(
    `/arrivee/admissions/families/${familyId}/children/`,
    data,
  );
  return response.data.id;
};

export const callLeadMutationFn = async (id: number, data: LeadCallInput) => {
  await API.post(`/arrivee/admissions/families/${id}/call/`, data);
};

export const postponeLeadMutationFn = async (
  id: number,
  data: LeadLaterInput,
) => {
  await API.post(`/arrivee/admissions/families/${id}/later/`, data);
};

export const dropLeadMutationFn = async (id: number, data: LeadDropInput) => {
  await API.post(`/arrivee/admissions/families/${id}/drop/`, data);
};

export const reopenLeadMutationFn = async (id: number) => {
  await API.post(`/arrivee/admissions/families/${id}/reopen/`);
};

export const takeLeadMutationFn = async (id: number) => {
  await API.post(`/arrivee/admissions/families/${id}/take/`);
};

export const assignLeadsMutationFn = async (
  ids: number[],
  counsellor: number | null,
) => {
  const response = await API.post<{ moved: number; skipped: string[] }>(
    "/arrivee/admissions/families/assign/",
    { ids, counsellor },
  );
  return response.data;
};

export const leadReportQueryFn = async (campus: string) => {
  const response = await API.get<LeadReportType>(
    "/arrivee/admissions/families/report/",
    { params: { campus: campus || undefined } },
  );
  return response.data;
};

export const leadSettingsQueryFn = async () => {
  const response = await API.get<LeadSettingsType>(
    "/arrivee/admissions/families/lead-settings/",
  );
  return response.data;
};

export const updateLeadSettingsMutationFn = async (data: LeadSettingsInput) => {
  await API.patch("/arrivee/admissions/families/lead-settings/", data);
};

// ---------- Family API ----------

export const familyCardsQueryFn = async (
  filters: { campus?: string; q?: string },
  page: number,
  pageSize: number,
) => {
  const response = await API.get<FamilyCardsType>(
    "/arrivee/admissions/families/profiles/",
    { params: { ...filters, page, page_size: pageSize } },
  );
  return response.data;
};

export const familyQueryFn = async (id: number) => {
  const response = await API.get<FamilyType>(
    `/arrivee/admissions/families/${id}/`,
  );
  return response.data;
};

export const createNoteMutationFn = async (
  familyId: number,
  data: NoteInput,
) => {
  await API.post(`/arrivee/admissions/families/${familyId}/notes/`, data);
};

export const deleteNoteMutationFn = async (
  familyId: number,
  noteId: number,
) => {
  await API.delete(
    `/arrivee/admissions/families/${familyId}/notes/${noteId}/`,
  );
};

// ---------- Application API ----------

export const applicationsQueryFn = async (
  filters: ApplicationFilters,
  page: number,
  pageSize: number,
) => {
  const response = await API.get<Paged<ApplicationType>>(
    "/arrivee/applications/",
    { params: { ...filters, page, page_size: pageSize } },
  );
  return response.data;
};

const downloadFile = async (
  url: string,
  params?: ApplicationFilters,
): Promise<DownloadedFile> => {
  const { data, headers } = await API.get<Blob>(url, {
    params,
    responseType: "blob",
    timeout: 60000,
  });
  const name = /filename="(.+?)"/.exec(headers["content-disposition"])?.[1];
  return { blob: data, name: name ?? "download" };
};

export const applicationPdfQueryFn = (id: number) =>
  downloadFile(`/arrivee/applications/${id}/pdf/`);

export const applicationsExportQueryFn = (filters: ApplicationFilters) =>
  downloadFile("/arrivee/applications/export/", filters);

export const journeyStagesQueryFn = async (campus: string) => {
  const response = await API.get<JourneyStageType[]>(
    "/arrivee/applications/stages/",
    { params: { campus: campus || undefined } },
  );
  return response.data;
};

export const deleteApplicationMutationFn = async (id: number) => {
  await API.delete(`/arrivee/applications/${id}/`);
};

export const updateApplicationMutationFn = async (
  id: number,
  data: { status: string } | RemarkInput,
) => {
  await API.patch(`/arrivee/applications/${id}/`, data);
};

export const saveStepMutationFn = async (
  id: number,
  stepId: string,
  data: StepInput,
) => {
  await API.post(`/arrivee/applications/${id}/steps/${stepId}/`, data);
};

export const reviewDocumentMutationFn = async (
  id: number,
  documentId: number,
  decision: "approve" | "reupload",
  note: string,
) => {
  await API.post(
    `/arrivee/applications/${id}/documents/${documentId}/${decision}/`,
    { note },
  );
};

export const reviewPaymentMutationFn = async (
  id: number,
  paymentId: number,
  decision: "approve" | "reject",
  note: string,
) => {
  await API.post(
    `/arrivee/applications/${id}/payments/${paymentId}/${decision}/`,
    { note },
  );
};

export const createDeskPaymentMutationFn = async (
  id: number,
  data: DeskPaymentInput,
) => {
  await API.post(`/arrivee/applications/${id}/desk-payment/`, data);
};

// ---------- Analytics API ----------

export const analyticsQueryFn = async (campus: string) => {
  const response = await API.get<AnalyticsType>(
    "/arrivee/admissions/analytics/",
    { params: { campus_id: campus || undefined } },
  );
  return response.data;
};

// ---------- Email API ----------

export const emailsQueryFn = async (
  filters: EmailFilters,
  page: number,
  pageSize: number,
) => {
  const response = await API.get<Paged<EmailType>>("/arrivee/emails/", {
    params: { ...filters, page, page_size: pageSize },
  });
  return response.data;
};

export const familyEmailsQueryFn = async (family: number) => {
  const response = await API.get<EmailType[]>("/arrivee/emails/", {
    params: { family },
  });
  return response.data;
};

export const emailQueryFn = async (id: number) => {
  const response = await API.get<EmailDetailType>(`/arrivee/emails/${id}/`);
  return response.data;
};

export const emailTemplatesQueryFn = async () => {
  const response = await API.get<{ templates: EmailTemplateType[] }>(
    "/arrivee/email-setup/",
  );
  return response.data.templates;
};

export const sendEmailMutationFn = async (data: EmailInput) => {
  await API.post("/arrivee/emails/", data);
};

export const resendEmailMutationFn = async (id: number) => {
  await API.post(`/arrivee/emails/${id}/resend/`);
};

// ---------- Visit API ----------

export const visitsQueryFn = async (date: string, campus: string) => {
  const response = await API.get<VisitType[]>("/arrivee/visits/", {
    params: { date, campus: campus || undefined, purpose: "admission" },
  });
  return response.data;
};

export const visitActionMutationFn = async (
  id: number,
  action: VisitAction,
) => {
  await API.post(`/arrivee/visits/${id}/${action}/`);
};

// ---------- Preferences API ----------

export const preferencesQueryFn = async (): Promise<PreferencesType> => {
  const { data } = await API.get<{ theme: Theme | ""; accent: string }>(
    "/preferences/arrivee/",
  );
  return { theme: data.theme || "light", accent: data.accent };
};

export const updatePreferencesMutationFn = async (data: PreferencesType) => {
  await API.patch("/preferences/arrivee/", data);
};

// ---------- Profile API ----------

export const profileQueryFn = async () => {
  const response = await API.get<ProfileType>("/arrivee/profile/");
  return response.data;
};

export const updateProfileMutationFn = async (data: Partial<ProfileInput>) => {
  const response = await API.patch<ProfileType>("/arrivee/profile/", data);
  return response.data;
};

// ---------- Change password API ----------

export const requestPasswordCodeMutationFn = async () => {
  const response = await API.post<{ email: string }>(
    "/common/change-password/request-otp/",
  );
  return response.data.email;
};

export const verifyPasswordCodeMutationFn = async (otp: string) => {
  const response = await API.post<{ verification_token: string }>(
    "/common/change-password/verify-otp/",
    { otp },
  );
  return response.data.verification_token;
};

export const changePasswordMutationFn = async (data: {
  verification_token: string;
  new_password: string;
  confirm_password: string;
}) => {
  await API.post("/common/change-password/confirm/", data);
};
