import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = { title: "Connexion – Abricot" };

export default function LoginPage() {
  return (
    <AuthShell
      title="Connexion"
      image="/auth-login.jpg"
      footer={
        <p>
          Pas encore de compte ?{" "}
          <Link href="/register" className="text-brand-text underline">
            Créer un compte
          </Link>
        </p>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
