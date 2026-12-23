import API from "./axios-client";

export type LoginType = { email: string; password: string };

export type UserType = {
  id: number;
  name: string;
  email: string;
  role: string;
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
