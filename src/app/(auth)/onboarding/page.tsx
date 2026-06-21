"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";


export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleComplete = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/user/onboard", {
        method: "POST",
      });
      if (res.ok) {
        router.push("/dashboard");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md border border-primary/50 shadow-xl rounded-xl bg-card text-card-foreground">
        <div className="text-center p-6 space-y-1.5">
          <div className="mx-auto w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-2xl mb-4">
            🌱
          </div>
          <h3 className="font-semibold tracking-tight text-2xl">Welcome to CarbonWise!</h3>
          <p className="text-sm text-muted-foreground">Let's get your profile set up so you can start tracking.</p>
        </div>
        
        <div className="p-6 pt-0 space-y-4">
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className="font-medium text-lg">What is your primary goal?</h3>
              <div className="grid gap-3">
                <button className="inline-flex items-center justify-start rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-auto py-3 px-4" onClick={() => setStep(2)}>
                  <div className="text-left">
                    <div className="font-semibold">Track my personal emissions</div>
                    <div className="text-xs text-muted-foreground font-normal">Understand my footprint</div>
                  </div>
                </button>
                <button className="inline-flex items-center justify-start rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-auto py-3 px-4" onClick={() => setStep(2)}>
                  <div className="text-left">
                    <div className="font-semibold">Collaborate with a team</div>
                    <div className="text-xs text-muted-foreground font-normal">Track together with others</div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
              <h3 className="font-medium text-lg">Set your first baseline</h3>
              <p className="text-sm text-muted-foreground">What's your typical mode of transportation?</p>
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Primary Transport</label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                  <option>Gasoline Car</option>
                  <option>Electric Vehicle</option>
                  <option>Public Transit</option>
                  <option>Bicycle / Walking</option>
                </select>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center p-6 pt-0 justify-between">
          {step > 1 ? (
            <button className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2" onClick={() => setStep(step - 1)}>Back</button>
          ) : (
            <div></div>
          )}
          
          {step === 2 && (
            <button className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2" onClick={handleComplete} disabled={loading}>
              {loading ? "Saving..." : "Complete Setup"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
