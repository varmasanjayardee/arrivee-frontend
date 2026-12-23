import axios from "axios";
import API from "./axios-client";
import type { Theme } from "./theme";
import type {
  AcademicYearFilters,
  AcademicYearInput,
  AcademicYearType,
  CampusInput,
  CampusType,
  CurrentUserResponse,
  FeeOptionsType,
  FeePlanFilters,
  FeePlanInput,
  FeePlanType,
  GateType,
  GradeFilters,
  GradeInput,
  GradeType,
  LoginType,
  PaymentInput,
  PaymentType,
  PreferencesType,
  ProfileInput,
  ProfileType,
  SignedUpload,
  StaffFilters,
  StaffInput,
  StaffType,
  UploadKind,
  VisitSlotBulkInput,
  VisitSlotFilters,
  VisitSlotInput,
  VisitSlotType,
} from "./types";

// ---------- Auth API ----------

export const loginMutationFn = async (data: LoginType) => {
  const response = await API.post<{ mfa_required?: boolean }>("/login/", data);
  if (response.data.mfa_required) {
    throw new Error("Two-step sign-in isn't supported here yet.");
  }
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
