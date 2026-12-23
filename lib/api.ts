import axios from "axios";
import API from "./axios-client";
import type { Desk } from "./desk";
import type { Theme } from "./theme";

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

export type CampusType = {
  id: number;
  name: string;
  address: string;
  latitude: string | null;
  longitude: string | null;
  vr_link: string | null;
  logo: string;
  photo: string;
};

export type CampusInput = Omit<CampusType, "id" | "logo" | "photo"> & {
  logo_key?: string;
  photo_key?: string;
};

export type GateType = { id: number; campus: number; name: string };

type UploadKind = "campus_logo" | "campus_photo" | "staff_photo";

type SignedUpload = { key: string; content_type: string; upload_url: string };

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

export type PreferencesType = { theme: Theme; accent: string };

export const preferencesQueryFn = async (): Promise<PreferencesType> => {
  const { data } = await API.get<{ theme: Theme | ""; accent: string }>(
    "/preferences/arrivee/",
  );
  return { theme: data.theme || "light", accent: data.accent };
};

export const updatePreferencesMutationFn = async (data: PreferencesType) => {
  await API.patch("/preferences/arrivee/", data);
};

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

export const profileQueryFn = async () => {
  const response = await API.get<ProfileType>("/arrivee/profile/");
  return response.data;
};

export const updateProfileMutationFn = async (data: Partial<ProfileInput>) => {
  const response = await API.patch<ProfileType>("/arrivee/profile/", data);
  return response.data;
};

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
