import { logout } from "@/actions/auth";
import AccountForm from "@/components/account/AccountForm";
import { getCurrentUser } from "@/lib/user";

export const metadata = { title: "Mon compte – Abricot" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  const [firstName, ...rest] = (user.name ?? "").split(" ");
  const lastName = rest.join(" ");

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-[100px]">
      <div className="border-grey-200 rounded-xl border bg-white p-8 lg:px-[59px] lg:py-10">
        <h1 className="font-heading text-lg font-semibold">Mon compte</h1>
        <p className="text-grey-600 mb-8 text-sm">{user.name}</p>
        <AccountForm
          lastName={lastName}
          firstName={firstName}
          email={user.email}
        />

        <form action={logout} className="border-grey-200 mt-8 border-t pt-8">
          <button
            type="submit"
            className="border-brand-text text-brand-text hover:bg-brand-light h-[50px] rounded-[10px] border px-6 transition-colors"
          >
            Se déconnecter
          </button>
        </form>
      </div>
    </div>
  );
}
