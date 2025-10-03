import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/passwordInput";
import { useAuth, use_toast } from "@/hooks";
import { loginSchema } from "@/validations/auth";

export function LoginForm({ className, ...props }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, error, clearError } = useAuth();
  const { show_success, show_error } = use_toast();
  
  const [message, setMessage] = useState("");
  const [shake, setShake] = useState(false);

  // Form setup with react-hook-form and yup validation
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm({
    resolver: yupResolver(loginSchema),
    mode: "onChange", // Enable real-time validation
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const color = message && message.includes("successful") ? "text-green-600" : "text-red-600";
  const isFormLoading = loading || isSubmitting;

  // Watch form values for real-time validation
  const watchedValues = watch();

  // Clear messages when user starts typing
  useEffect(() => {
    if (message) setMessage("");
    if (error) clearError();
  }, [watchedValues.username, watchedValues.password, message, error, clearError]);

  // Clear shake animation after it completes
  useEffect(() => {
    if (shake) {
      const timer = setTimeout(() => setShake(false), 500);
      return () => clearTimeout(timer);
    }
  }, [shake]);

  // Handle form submission
  const onSubmit = async (data) => {
    setShake(false);
    setMessage("");

    try {
      console.log("Attempting login with:", data);
      const result = await login(data);
      console.log("Login result:", result);
      
      if (result.success) {
        show_success("Login successful! Redirecting...");
        
        // Get redirect path
        const from = location.state?.from || '/dashboard';
        
        // Small delay for user feedback
        setTimeout(() => {
          navigate(from, { replace: true });
        }, 1000);
      } else {
        const error_message = result.error || "Login failed. Please try again.";
        console.log("Login failed with error:", error_message);
        // Error handling is done by axios interceptor, just set local state for UI feedback
        setMessage(error_message);
        setShake(true);
      }
    } catch (err) {
      console.error("Login error:", err);
      // Error handling is done by axios interceptor, just set local state for UI feedback
      const error_message = "Login failed. Please try again.";
      setMessage(error_message);
      setShake(true);
    }
  };

  // Handle input change for clearing messages and triggering validation
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setValue(name, value, { shouldValidate: true }); // Trigger validation on change
    
    // Clear messages when user starts typing
    if (message) setMessage("");
    if (error) clearError();
  };

  return (
    <form
      className={cn(`flex flex-col gap-6 ${shake ? "shake" : ""}`, className)}
      {...props}
      onSubmit={handleSubmit(onSubmit)}
      aria-busy={isFormLoading}
    >
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-bold">Login to your account</h1>
          <p className="text-balance text-sm text-muted-foreground">
            Enter your email below to login to your account
          </p>
        </div>
      
      <div className="grid gap-6">
        {/* Email Field */}
        <div className="grid gap-2">
          <Label htmlFor="username">Email</Label>
          <Input
            id="username"
            type="email"
            placeholder="Enter your email"
            {...register("username")}
            onChange={handleInputChange}
            onBlur={handleInputChange}
            disabled={isFormLoading}
            autoComplete="email"
            className={errors.username ? "border-red-500" : ""}
          />
          {errors.username && (
            <p className="text-sm text-red-500">{errors.username.message}</p>
          )}
        </div>

        {/* Password Field */}
        <div className="grid gap-2">
          <div className="flex items-center">
            <Label htmlFor="password">Password</Label>
          </div>
          <PasswordInput
            id="password"
            placeholder="Enter your password"
            {...register("password")}
            onChange={handleInputChange}
            disabled={isFormLoading}
            autoComplete="current-password"
            className={errors.password ? "border-red-500" : ""}
          />
          {errors.password && (
            <p className="text-sm text-red-500">{errors.password.message}</p>
          )}
        </div>

        {/* Submit Button */}
        <Button 
          type="submit" 
          className="w-full flex items-center justify-center" 
          disabled={isFormLoading}
        >
          {isFormLoading ? (
            <>
              <svg
                className="mr-2 h-4 w-4 animate-spin text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                ></path>
              </svg>
              {loading ? "Logging in..." : "Please wait..."}
            </>
          ) : (
            "Login"
          )}
        </Button>

        {/* Error/Success Messages */}
        {(message || error) && (
          <div className={`${color} text-center text-sm font-medium p-3 rounded-md border ${
            message && message.includes("successful") 
              ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800" 
              : "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800"
          }`}>
            {message || error}
          </div>
        )}

        {/* Terms and Copyright */}
        <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary">
          By clicking continue, you agree to our{" "}
          <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
        </div>
        <div className="text-center text-xs text-muted-foreground">
          © 2025 Trizip. All rights reserved.
        </div>
      </div>
    </form>
  );
}