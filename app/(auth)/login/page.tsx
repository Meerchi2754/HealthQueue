"use client";

import { Role } from "@/prisma/generated/prisma/enums";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import AuthField from "@/component/authField";
import { withBooking } from "@/utils/bookingLink";
import { loginInputSchema } from "@/validation/loginFormSchema";

type LoginErrors = Partial<Record<keyof loginInputSchema, string[]>>;

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<LoginErrors>({});

  const loginLogic = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");
    setLoading(true);
    setErrors({});

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json", // IMPORTANT
        },
        body: JSON.stringify({
          email,
          password,
        }),
        credentials: "include", // allow cookie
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
        const reason = data.error ?? data.message;
        toast.error(typeof reason === "string" ? reason : "Login failed");
        return;
      }

      if (data.data.role === Role.CLINIC) {
        toast.success("Logged in as clinic");
        router.push("/doctorList");
        return;
      }
      if (data.data.role === Role.DOCTOR) {
        toast.success("Logged in as doctor");
        router.push("/doctor");
        return;
      }
      toast.success("Logged in");
      // Back to the time they picked before logging in, if there was one
      const booking =
        data.data.role === Role.PATIENT
          ? withBooking(
              "/appointment/booking",
              new URLSearchParams(window.location.search),
            )
          : null;
      router.push(booking ?? "/user");
    } catch {
      setLoading(false);
      toast.error("Could not reach the server. Please try again.");
    }
  };

  return (
    <form
      onSubmit={loginLogic}
      className="flex w-full flex-col gap-5"
    >
      <div className="mb-3">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          Welcome back
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Log in to book and manage your appointments.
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
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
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
            Logging in...
          </span>
        ) : (
          "Login"
        )}
      </button>

      <p className="text-center text-base text-slate-600">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-blue-700 underline-offset-4 hover:underline">
          Sign Up
        </Link>
      </p>
    </form>
  );
}
