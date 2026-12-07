import { useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { user } from "@/shared/data";
import { TYPE } from "@/shared/ui";

/** `/signin`: mock sign-in (any input works); « Set up your access » on the first session. */
export const SignInPage = () => {
  const { next } = useSearch({ from: "/signin" });
  const navigate = useNavigate();
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("");
  const first = next === "first";

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form
        className="flex w-full max-w-sm flex-col gap-5 rounded-lg border border-border bg-card p-8"
        onSubmit={(event) => {
          event.preventDefault();
          navigate({ to: "/home", search: { first: first ? true : undefined } });
        }}
      >
        <img src="/freeda-logo.svg" alt="Freeda" className="h-6 w-auto self-start" />
        <h1 className={TYPE.page}>
          {first ? "Configurer votre accès" : "Se connecter à Radar"}
        </h1>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email" className="text-sm font-bold">
            E-mail
          </Label>
          <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password" className="text-sm font-bold">
            {first ? "Choisissez un mot de passe" : "Mot de passe"}
          </Label>
          <Input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </div>
        <Button type="submit" size="lg">
          {first ? "Ouvrir Radar" : "Se connecter"}
        </Button>
        <p className="text-sm font-medium text-foreground">Prototype : n'importe quel e-mail et mot de passe fonctionnent.</p>
      </form>
    </main>
  );
};
