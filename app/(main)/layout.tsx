import { AuthProvider } from "@/context/auth-provider";
import { ThemeProvider } from "@/context/theme-provider";
import FirstLoad from "./_components/FirstLoad";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <FirstLoad />
      <ThemeProvider>{children}</ThemeProvider>
    </AuthProvider>
  );
}
