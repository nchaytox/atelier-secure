import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthForm } from "@/components/auth/AuthForm";
import { useAuth } from "@/auth/AuthProvider";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      const redirectTo = (location.state as { from?: { pathname?: string } } | undefined)?.from?.pathname ?? "/";
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, location.state, navigate]);

  const handleSuccess = () => {
    const redirectTo = (location.state as { from?: { pathname?: string } } | undefined)?.from?.pathname ?? "/";
    navigate(redirectTo, { replace: true });
  };

  return <AuthForm onSuccess={handleSuccess} />;
};

export default Login;
