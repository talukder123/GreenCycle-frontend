"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";
import { clearAccessTokenCache } from "@/lib/api/auth-token";

export function LogoutButton() {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      const { error } = await signOut();

      if (error) {
        toast.error("Sign-out failed", {
          description: "Please try signing out again.",
        });
        return;
      }

      clearAccessTokenCache();

      toast.success("Signed out", {
        description: "You have been signed out securely.",
      });
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Sign-out failed", {
        description: "Please try signing out again.",
      });
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleSignOut}
      disabled={isSigningOut}
      className="h-10 cursor-pointer rounded-lg border border-destructive/30 bg-white px-4 text-sm font-semibold text-destructive shadow-xs transition-[border-color,background-color,box-shadow,color] duration-200 hover:border-destructive/50 hover:bg-destructive/5 hover:shadow-[0_0_14px_rgba(220,38,38,0.25)] focus-visible:border-destructive/50 focus-visible:ring-destructive/30 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-70 motion-reduce:transition-none"
    >
      {isSigningOut ? (
        <>
          <LoaderCircle className="size-4 animate-spin" />
          Signing out...
        </>
      ) : (
        <>
          <LogOut className="size-4" />
          Logout
        </>
      )}
    </Button>
  );
}
