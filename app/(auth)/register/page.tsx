"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import AuthField from "@/component/authField";
import PhoneField from "@/component/PhoneField";
import { registerFormSchema } from "@/validation/registerFormSchema";

type RegisterErrors = Partial<Record<keyof registerFormSchema, string[]>>;

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<RegisterErrors>({});

  const registerLogic = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email");
    const name = formData.get("name");
    const phonenumber = formData.get("phonenumber");
    const password = formData.get("password");
    setLoading(true);
    setErrors({});

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, name, phonenumber, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setLoading(false);
        // The API sends field errors as an object and other errors as text
        if (data.message && typeof data.message === "object") {
          setErrors(data.message);
          toast.error("Please check the highlighted fields.");
          return;
        }
        const reason =
          typeof data.error === "string" ? data.error : data.message;
        toast.error(typeof reason === "string" ? reason : "Sign up failed");
        return;
      }

      toast.success("Account created. Please log in.");
      router.push("/login");
    } catch {
      setLoading(false);
      toast.error("Could not reach the server. Please try again.");
    }
  };

  return (
    <form
      onSubmit={registerLogic}
      className="flex w-full flex-col gap-5"
    >
      <div className="mb-3">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          Create your account
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Sign up to book your first appointment.
        </p>
      </div>

      <AuthField
        label="Email"
        name="email"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        errors={errors.email}
      />
      <AuthField
        label="Full name"
        name="name"
        autoComplete="name"
        errors={errors.name}
      />
      <PhoneField
        label="Phone"
        name="phonenumber"
        hint="The clinic calls this number if something changes."
        errors={errors.phonenumber}
      />
      <AuthField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="8 to 12 characters, with an uppercase letter, a lowercase letter, a number and a special character"
        errors={errors.password}
      />

      <button
        type="submit"
        disabled={loading}
        className="mt-1 h-12 cursor-pointer rounded-xl bg-blue-700 text-base font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:bg-slate-500"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin motion-reduce:animate-none"></span>
            Creating account...
          </span>
        ) : (
          "Sign Up"
        )}
      </button>

      <p className="text-center text-base text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-blue-700 underline-offset-4 hover:underline">
          Login
        </Link>
      </p>
    </form>
  );
}
