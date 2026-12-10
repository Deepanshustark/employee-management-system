import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth";

export default function Login() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { email: "", password: "" },
  });

  if (user) return <Navigate to="/dashboard" replace />;

  async function onSubmit(values) {
    try {
      await signIn({ email: values.email.trim().toLowerCase(), password: values.password });
      toast.success("Welcome back.");
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (requestError) {
      setError("root.server", { message: requestError.userMessage || "Unable to sign in. Check your details." });
    }
  }

  return (
    <div className="login-page">
      <section className="login-aside">
        <div className="login-brand"><div className="brand-mark brand-mark-large">N</div><span>Northstar</span></div>
        <div className="login-aside-content">
          <p className="eyebrow eyebrow-light">PEOPLE, WELL ORGANISED</p>
          <h1>A better view of the people behind the work.</h1>
          <p>A calm, clear place to manage your team, keep employee records together and make everyday people operations simpler.</p>
          <div className="login-aside-note"><span className="note-line" /><span>One workspace. The details that matter.</span></div>
        </div>
        <div className="login-aside-footer">Employee management workspace</div>
      </section>

      <section className="login-main">
        <div className="login-card-wrap">
          <div className="login-mobile-brand"><div className="brand-mark">N</div><strong>Northstar</strong></div>
          <div className="login-heading">
            <span className="eyebrow">ACCOUNT ACCESS</span>
            <h2>Welcome back</h2>
            <p>Sign in with the account provided by your administrator.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <label className="field-label" htmlFor="email">Email address</label>
            <div className={`input-with-icon ${errors.email ? "input-invalid" : ""}`}>
              <Mail size={18} />
              <input id="email" type="email" autoComplete="username" placeholder="you@company.com" {...register("email", {
                required: "Email address is required",
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address" },
              })} />
            </div>
            {errors.email && <p className="form-error">{errors.email.message}</p>}

            <div className="password-label-row"><label className="field-label" htmlFor="password">Password</label></div>
            <div className={`input-with-icon ${errors.password ? "input-invalid" : ""}`}>
              <LockKeyhole size={18} />
              <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" {...register("password", { required: "Password is required" })} />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.password && <p className="form-error">{errors.password.message}</p>}
            {errors.root?.server && <p className="form-error">{errors.root.server.message}</p>}

            <button className="button button-primary login-submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign in"}
              {!isSubmitting && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="login-security"><LockKeyhole size={15} /><span>Secure access for authorised team members</span></div>
        </div>
        <p className="login-copyright">© {new Date().getFullYear()} Northstar. Built for better workdays.</p>
      </section>
    </div>
  );
}
