"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

const features = [
  {
    icon: "🧮",
    title: "Carbon Calculator",
    description:
      "Calculate your carbon footprint across transportation, energy, food, and waste with scientific emission factors.",
  },
  {
    icon: "📊",
    title: "Daily Tracker",
    description:
      "Log daily activities and watch your emission trends over time with beautiful interactive charts.",
  },
  {
    icon: "🤖",
    title: "AI Recommendations",
    description:
      "Get personalized sustainability tips powered by Gemini AI based on your unique footprint profile.",
  },
  {
    icon: "📈",
    title: "Analytics Dashboard",
    description:
      "Deep dive into your data with category breakdowns, monthly comparisons, and trend analysis.",
  },
  {
    icon: "🎯",
    title: "Goals & Milestones",
    description:
      "Set reduction targets and track progress with animated visual indicators and deadline tracking.",
  },
  {
    icon: "🏆",
    title: "Badges & Rewards",
    description:
      "Earn badges from Bronze to Platinum as you build streaks and achieve sustainability milestones.",
  },
];

const stats = [
  { value: "4.7t", label: "Avg Annual Footprint", suffix: "CO₂e" },
  { value: "37%", label: "Users Reduce By", suffix: "avg" },
  { value: "10K+", label: "Activities Tracked", suffix: "daily" },
  { value: "50+", label: "Emission Factors", suffix: "sources" },
];

export default function LandingPage() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="min-h-screen gradient-bg">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-strong">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center text-lg">
              🌱
            </div>
            <span className="text-xl font-bold tracking-tight">
              Carbon<span className="gradient-text">Wise</span>
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              Features
            </a>
            <a
              href="#stats"
              className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              Impact
            </a>
            <Link
              href="/login"
              className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-5 py-2.5 rounded-xl gradient-primary text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90 transition-opacity"
            >
              Get Started
            </Link>
          </div>
          <Link
              href="/signup"
              className="md:hidden px-4 py-2 rounded-xl gradient-primary text-sm font-semibold text-[var(--primary-foreground)]"
            >
              Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Animated background orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-[var(--primary)] rounded-full opacity-[0.04] blur-[100px] animate-float" />
        <div
          className="absolute bottom-10 right-1/4 w-80 h-80 bg-[var(--teal-accent)] rounded-full opacity-[0.05] blur-[80px] animate-float"
          style={{ animationDelay: "3s" }}
        />

        <div
          className={`max-w-5xl mx-auto text-center transition-all duration-1000 ${
            isVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-10"
          }`}
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm mb-8">
            <span className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse" />
            <span className="text-[var(--muted-foreground)]">
              Powered by Gemini AI
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight leading-[1.05] mb-6">
            Track Your
            <br />
            <span className="gradient-text">Carbon Footprint</span>
          </h1>

          <p className="text-lg md:text-xl text-[var(--muted-foreground)] max-w-2xl mx-auto mb-10 leading-relaxed">
            Understand your environmental impact, get AI-powered sustainability
            recommendations, and join a community building a greener future.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/signup"
              className="group px-8 py-4 rounded-2xl gradient-primary text-base font-semibold text-[var(--primary-foreground)] hover:opacity-90 transition-all flex items-center gap-2 animate-pulse-glow"
            >
              Start Tracking Free
              <svg
                className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </Link>
            <Link
              href="#features"
              className="px-8 py-4 rounded-2xl glass text-base font-medium hover:bg-[var(--muted)] transition-colors"
            >
              Learn More
            </Link>
          </div>
        </div>

        {/* Hero Visual: Animated Earth */}
        <div className="mt-16 max-w-4xl mx-auto relative">
          <div className="relative mx-auto w-64 h-64 md:w-80 md:h-80">
            {/* Outer ring */}
            <div className="absolute inset-0 rounded-full border-2 border-[var(--primary)] opacity-20 animate-spin-slow" />
            <div
              className="absolute inset-4 rounded-full border border-[var(--teal-accent)] opacity-15 animate-spin-slow"
              style={{ animationDirection: "reverse", animationDuration: "12s" }}
            />
            {/* Center earth */}
            <div className="absolute inset-8 rounded-full gradient-primary opacity-20 animate-pulse" />
            <div className="absolute inset-0 flex items-center justify-center text-8xl md:text-9xl animate-float">
              🌍
            </div>
            {/* Floating icons */}
            <div
              className="absolute -top-4 right-8 text-3xl animate-float"
              style={{ animationDelay: "1s" }}
            >
              🌿
            </div>
            <div
              className="absolute bottom-4 -left-4 text-3xl animate-float"
              style={{ animationDelay: "2s" }}
            >
              ⚡
            </div>
            <div
              className="absolute -bottom-2 right-4 text-3xl animate-float"
              style={{ animationDelay: "4s" }}
            >
              ♻️
            </div>
            <div
              className="absolute top-8 -left-6 text-2xl animate-float"
              style={{ animationDelay: "3s" }}
            >
              💧
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats" className="py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <div
              key={i}
              className="glass rounded-2xl p-6 text-center card-hover"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="text-3xl md:text-4xl font-extrabold gradient-text mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-[var(--muted-foreground)]">
                {stat.label}
              </div>
              <div className="text-xs text-[var(--muted-foreground)] opacity-60 mt-1">
                {stat.suffix}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
              Everything You Need to
              <br />
              <span className="gradient-text">Go Green</span>
            </h2>
            <p className="text-[var(--muted-foreground)] text-lg max-w-2xl mx-auto">
              A complete toolkit for understanding and reducing your
              environmental impact, powered by science and AI.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="group glass rounded-2xl p-7 card-hover"
              >
                <div className="w-12 h-12 rounded-xl bg-[var(--muted)] flex items-center justify-center text-2xl mb-5 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass rounded-3xl p-12 md:p-16 relative overflow-hidden">
            <div className="absolute inset-0 gradient-primary opacity-[0.04]" />
            <div className="relative">
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
                Ready to Make a{" "}
                <span className="gradient-text">Difference</span>?
              </h2>
              <p className="text-[var(--muted-foreground)] text-lg mb-8 max-w-xl mx-auto">
                Join thousands of users who are actively tracking and reducing
                their carbon footprint. Every action counts.
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl gradient-primary text-base font-semibold text-[var(--primary-foreground)] hover:opacity-90 transition-opacity"
              >
                Create Free Account
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-[var(--border)]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center text-sm">
              🌱
            </div>
            <span className="font-semibold">CarbonWise</span>
          </div>
          <p className="text-sm text-[var(--muted-foreground)]">
            © {new Date().getFullYear()} CarbonWise. Built for a sustainable
            future.
          </p>
        </div>
      </footer>
    </div>
  );
}
