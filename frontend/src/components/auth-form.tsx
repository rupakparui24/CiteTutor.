"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";

export function AuthForm() {
  const router = useRouter();
  const { persist } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    setError("");
    try {
      const session =
        mode === "signup"
          ? await api.signup(form)
          : await api.login({ email: form.email, password: form.password });
      persist(session);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <p className="text-sm uppercase tracking-[0.2em] text-slate-500">AI Tutor Bot</p>
        <h1 className="mt-2 text-3xl font-semibold text-foreground">
          {mode === "signup" ? "Create your study workspace" : "Welcome back"}
        </h1>
      </CardHeader>
      <CardContent className="space-y-4">
        {mode === "signup" && (
          <Input
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          />
        )}
        <Input
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
        />
        <Input
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button onClick={submit} disabled={loading} className="w-full">
          {loading ? "Please wait..." : mode === "signup" ? "Sign up" : "Login"}
        </Button>
        <button
          className="w-full text-sm text-slate-600"
          onClick={() => setMode((prev) => (prev === "signup" ? "login" : "signup"))}
          type="button"
        >
          {mode === "signup" ? "Already have an account? Login" : "Need an account? Sign up"}
        </button>
      </CardContent>
    </Card>
  );
}
