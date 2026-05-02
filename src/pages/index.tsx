import Head from "next/head";
import Link from "next/link";
import { MainNav } from "~/components/navbar";
import { Button } from "~/components/ui/button";
import {
  Stethoscope,
  HeartPulse,
  Shield,
  Globe,
  Sparkles,
  ArrowRight,
  Star,
} from "lucide-react";
import { useSession } from "next-auth/react";

export default function Home() {
  const { data: session } = useSession();

  return (
    <>
      <Head>
        <title>Zenwell — Your Intelligent Healthcare Companion</title>
        <meta
          name="description"
          content="Zenwell is your personal intelligent healthcare advisor. Get reliable medical insights, mental health support, and voice-powered 3D avatar guidance."
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="min-h-screen bg-white dark:bg-gray-950">
        <MainNav />

        {/* ─── Hero Section ─── */}
        <section className="relative px-6 pb-16 pt-12 md:px-12 md:pb-24 md:pt-20 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
              {/* Left — Text */}
              <div className="max-w-xl">
                <h1 className="font-display text-[2.75rem] font-extrabold leading-[1.1] tracking-tight text-foreground md:text-6xl lg:text-7xl">
                  A safe space
                  <br />
                  for{" "}
                  <span className="text-lavender-500">healing</span> and{" "}
                  <span className="text-gold-500">growth</span>
                </h1>

                <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
                  Providing compassionate AI-powered care and
                  personalized health guidance to help you feel your best.
                </p>

                {/* CTA Buttons */}
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link href={session ? "/query" : "/api/auth/signin"}>
                    <Button className="h-12 rounded-full bg-lavender-500 px-7 text-sm font-semibold text-black shadow-soft transition-all hover:bg-lavender-600 hover:shadow-soft-lg">
                      Get Started
                    </Button>
                  </Link>
                  <Link href="/learn">
                    <Button
                      variant="outline"
                      className="h-12 rounded-full border-foreground/15 px-7 text-sm font-semibold transition-all hover:bg-foreground/5"
                    >
                      Learn more
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>

                {!session && (
                  <p className="mt-4 text-xs text-muted-foreground">
                    Sign in with Google to get started
                  </p>
                )}
              </div>

              {/* Right — Decorative Cards */}
              <div className="relative hidden lg:block">
                {/* Top card */}
                <div className="absolute -top-4 right-8 z-10 w-64 rounded-3xl bg-lavender-100 p-6 dark:bg-lavender-900/20">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-lavender-500 text-white">
                    <Sparkles size={18} />
                  </div>
                  <p className="text-sm font-medium text-lavender-800 dark:text-lavender-200">
                    AI-powered health advice you can trust
                  </p>
                </div>

                {/* Main card */}
                <div className="ml-4 mt-16 overflow-hidden rounded-[2rem] bg-gold-100 p-8 dark:bg-gold-700/10">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold-300/60 dark:bg-gold-500/20">
                      <HeartPulse size={24} className="text-gold-700 dark:text-gold-400" />
                    </div>
                    <div>
                      <p className="font-display text-lg font-semibold text-foreground">
                        Mental Health Support
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Coping strategies, relaxation techniques, and
                        compassionate companionship — anytime.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom floating card */}
                <div className="absolute -bottom-8 right-0 w-56 animate-float rounded-2xl bg-mint-100 p-5 shadow-soft dark:bg-mint-500/10">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-300/60 dark:bg-mint-500/20">
                      <Shield size={16} className="text-mint-500" />
                    </div>
                    <p className="text-xs font-medium text-foreground">
                      Private &amp; safe conversations
                    </p>
                  </div>
                </div>

                {/* Decorative dots */}
                <div className="absolute -left-2 top-24 flex gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-lavender-300" />
                  <span className="h-2 w-2 rounded-full bg-lavender-300" />
                  <span className="h-2 w-2 rounded-full bg-lavender-300" />
                  <span className="h-2 w-2 rounded-full bg-lavender-200" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Features Section ─── */}
        <section className="border-t border-border/50 px-6 py-20 md:px-12 md:py-28 lg:px-20">
          <div className="mx-auto max-w-7xl">
            {/* Section header */}
            <div className="mb-16 max-w-lg">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-lavender-500">
                What we offer
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                Everything you need for better health
              </h2>
              <p className="mt-4 text-base text-muted-foreground">
                Zenwell combines cutting-edge AI with empathetic care to provide
                a comprehensive wellness experience.
              </p>
            </div>

            {/* Feature cards */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {/* Card 1 */}
              <div className="group rounded-3xl border border-border/50 bg-white p-7 transition-all duration-300 hover:shadow-soft-lg dark:bg-gray-900">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender-50 dark:bg-lavender-900/20">
                  <Stethoscope size={22} className="text-lavender-500" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Medical Queries
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Get evidence-based answers with citations from trusted sources
                  like WHO, CDC, and NIH.
                </p>
              </div>

              {/* Card 2 */}
              <div className="group rounded-3xl border border-border/50 bg-white p-7 transition-all duration-300 hover:shadow-soft-lg dark:bg-gray-900">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-50 dark:bg-gold-700/10">
                  <HeartPulse size={22} className="text-gold-600 dark:text-gold-400" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Mental Wellness
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Coping strategies, relaxation techniques, and empathetic
                  companionship when you need it.
                </p>
              </div>

              {/* Card 3 */}
              <div className="group rounded-3xl border border-border/50 bg-white p-7 transition-all duration-300 hover:shadow-soft-lg dark:bg-gray-900">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-50 dark:bg-mint-500/10">
                  <Globe size={22} className="text-mint-500" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Multi-Language
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Communicate in English, Hindi, or Japanese. Zenwell translates
                  seamlessly for a local experience.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Quote / Testimonial strip ─── */}
        <section className="border-t border-border/50 px-6 py-16 md:px-12 lg:px-20">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 md:flex-row">
            <div className="max-w-md">
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Our Philosophy
              </p>
              <p className="mt-3 font-display text-xl font-semibold leading-snug text-foreground md:text-2xl">
                Healing doesn&apos;t mean the damage never existed. It means the
                damage no longer controls your life.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={18}
                  className="fill-gold-400 text-gold-400"
                />
              ))}
            </div>
          </div>
        </section>

        {/* ─── CTA Section ─── */}
        <section className="border-t border-border/50 px-6 py-20 md:px-12 lg:px-20">
          <div className="mx-auto max-w-3xl rounded-[2rem] bg-lavender-50 p-10 text-center dark:bg-lavender-900/10 md:p-16">
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              Ready to start your
              <br />
              wellness journey?
            </h2>
            <p className="mx-auto mt-4 max-w-md text-base text-muted-foreground">
              Join Zenwell today and take the first step toward a healthier,
              more balanced life with AI-guided support.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link href={session ? "/query" : "/api/auth/signin"}>
                <Button className="h-12 rounded-full bg-lavender-500 px-8 text-sm font-semibold text-white transition-all hover:bg-lavender-600">
                  Get Started Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* ─── Footer ─── */}
        <footer className="border-t border-border/50 px-6 py-8 md:px-12 lg:px-20">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              © 2026 Zenwell
            </span>
            <p className="text-xs text-muted-foreground">
              Not a substitute for professional medical advice
            </p>
          </div>
        </footer>
      </main>
    </>
  );
}
