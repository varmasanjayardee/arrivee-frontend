import { AuthProvider } from "@/context/auth-provider";
import Header from "./_components/Header";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <Header />
      <main className="flex-1 p-6">{children}</main>
    </AuthProvider>
  );
}
