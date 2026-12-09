import RegisterForm from "@/components/forms/RegisterForm";
import { AuthLayout } from "@/components/layout/AuthLayout";

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Crea tu cuenta estudiantil"
      subtitle="Únete a Ideal Teacher para evaluar docentes y descubrir las mejores cátedras."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
