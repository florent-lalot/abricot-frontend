import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata = { title: "Inscription – Abricot" };

export default function RegisterPage() {
  return (
    <AuthShell
      title="Inscription"
      image="/auth-register.jpg"
      footer={
        <p>
          Déjà inscrit ?{" "}
          <Link href="/login" className="text-brand-text underline">
            Se connecter
          </Link>
        </p>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
