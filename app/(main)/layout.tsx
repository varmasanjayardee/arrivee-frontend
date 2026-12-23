import { AuthProvider } from "@/context/auth-provider";
import { ThemeProvider } from "@/context/theme-provider";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </AuthProvider>
  );
}
