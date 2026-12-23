"use client";

import { useState } from "react";
import CodeForm from "./_components/CodeForm";
import EmailForm from "./_components/EmailForm";
import SchoolSetup from "./_components/SchoolSetup";

export default function ArriveeSetupPage() {
  const [email, setEmail] = useState("");
  const [setupToken, setSetupToken] = useState("");

  return (
    <div className="flex flex-col [--primary:var(--arv-orange)]">
      {setupToken ? (
        <SchoolSetup setupToken={setupToken} />
      ) : email ? (
        <CodeForm
          email={email}
          onChangeEmail={() => setEmail("")}
          onVerified={setSetupToken}
        />
      ) : (
        <EmailForm onSent={setEmail} />
      )}
    </div>
  );
}
