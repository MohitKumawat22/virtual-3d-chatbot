import Head from "next/head";
import Link from "next/link";
import { MainNav } from "~/components/navbar";
import { Button } from "~/components/ui/button";
import {
  Brain,
  HeartPulse,
  Shield,
  Sparkles,
  Stethoscope,
  Activity,
  ArrowRight,
  Bot,
  Globe,
  Mic,
  Clock,
  CheckCircle2,
  Leaf,
} from "lucide-react";
import { useSession } from "next-auth/react";

export default function LearnMore() {
  const { data: session } = useSession();

  return (
    <>
      <Head>
        <title>Learn More — Zenwell | AI & Healthcare</title>
        <meta
          name="description"
          content="Discover how Zenwell combines artificial intelligence with healthcare to provide personalized medical guidance, mental health support, and wellness insights."
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="min-h-screen bg-white dark:bg-gray-950">
        <MainNav />

        {/* ─── Hero ─── */}
        <section className="px-6 pb-16 pt-16 md:px-12 md:pb-24 md:pt-24 lg:px-20">
          <div className="mx-auto max-w-4xl text-center">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-lavender-200 bg-lavender-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-lavender-600 dark:border-lavender-800 dark:bg-lavender-900/20 dark:text-lavender-400">
              <Sparkles size={13} />
              Health × Artificial Intelligence
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-foreground md:text-5xl lg:text-6xl">
              The future of healthcare
              <br />
              is <span className="text-lavender-500">intelligent</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Zenwell harnesses the power of advanced AI to make trusted health
              information accessible, personal, and immediate — for everyone.
            </p>
          </div>
        </section>

        {/* ─── What is AI in Healthcare ─── */}
        <section className="border-t border-border/50 px-6 py-20 md:px-12 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <div className="grid items-start gap-16 lg:grid-cols-2">
              {/* Left */}
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-lavender-500">
                  Understanding AI in Health
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                  How AI is transforming modern medicine
                </h2>
                <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                  Artificial Intelligence is revolutionizing healthcare by
                  enabling faster diagnoses, personalized treatment plans, and
                  24/7 patient support. From analyzing medical images to
                  predicting disease outbreaks, AI tools are augmenting doctors
                  and making quality care more accessible worldwide.
                </p>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                  Zenwell brings this technology directly to you — offering
                  evidence-based health guidance powered by large language models
                  trained on trusted medical literature from organizations like
                  the WHO, CDC, NIH, and Mayo Clinic.
                </p>
              </div>

              {/* Right — Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-border/50 bg-white p-6 dark:bg-gray-900">
                  <p className="font-display text-3xl font-bold text-lavender-500">97%</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Accuracy in symptom pattern recognition by modern AI models
                  </p>
                </div>
                <div className="rounded-2xl border border-border/50 bg-white p-6 dark:bg-gray-900">
                  <p className="font-display text-3xl font-bold text-gold-500">24/7</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Always available for health questions — no waiting rooms
                  </p>
                </div>
                <div className="rounded-2xl border border-border/50 bg-white p-6 dark:bg-gray-900">
                  <p className="font-display text-3xl font-bold text-mint-500">3+</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Languages supported for truly accessible healthcare guidance
                  </p>
                </div>
                <div className="rounded-2xl border border-border/50 bg-white p-6 dark:bg-gray-900">
                  <p className="font-display text-3xl font-bold text-foreground">0.5s</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Average response time — instant answers when you need them
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── What Zenwell Offers ─── */}
        <section className="border-t border-border/50 px-6 py-20 md:px-12 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <div className="mb-14 max-w-lg">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold-400">
                Our Capabilities
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                What Zenwell can help you with
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: <Stethoscope size={22} />,
                  title: "Symptom Analysis",
                  desc: "Describe your symptoms and get informed guidance on possible causes, when to see a doctor, and what to expect.",
                  color: "text-lavender-500",
                  bg: "bg-lavender-50 dark:bg-lavender-900/20",
                },
                {
                  icon: <HeartPulse size={22} />,
                  title: "Mental Health Support",
                  desc: "Access coping strategies, breathing exercises, mindfulness techniques, and compassionate conversation anytime.",
                  color: "text-gold-600 dark:text-gold-400",
                  bg: "bg-gold-50 dark:bg-gold-700/10",
                },
                {
                  icon: <Leaf size={22} />,
                  title: "Nutrition & Wellness",
                  desc: "Get personalized dietary advice, understand food labels, and learn about nutrition for specific health conditions.",
                  color: "text-mint-500",
                  bg: "bg-mint-50 dark:bg-mint-500/10",
                },
                {
                  icon: <Activity size={22} />,
                  title: "Fitness Guidance",
                  desc: "Receive exercise recommendations tailored to your health status, fitness level, and wellness goals.",
                  color: "text-lavender-500",
                  bg: "bg-lavender-50 dark:bg-lavender-900/20",
                },
                {
                  icon: <Shield size={22} />,
                  title: "Medication Information",
                  desc: "Learn about medications, potential interactions, side effects, and general usage information from trusted sources.",
                  color: "text-gold-600 dark:text-gold-400",
                  bg: "bg-gold-50 dark:bg-gold-700/10",
                },
                {
                  icon: <Globe size={22} />,
                  title: "Multi-Language Access",
                  desc: "Communicate in English, Hindi, or Japanese — breaking language barriers in healthcare information.',",
                  color: "text-mint-500",
                  bg: "bg-mint-50 dark:bg-mint-500/10",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="group rounded-3xl border border-border/50 bg-white p-7 transition-all duration-300 hover:shadow-soft-lg dark:bg-gray-900"
                >
                  <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl ${item.bg}`}>
                    <span className={item.color}>{item.icon}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── How It Works ─── */}
        <section className="border-t border-border/50 px-6 py-20 md:px-12 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <div className="mb-14 text-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-lavender-500">
                Simple Process
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                How Zenwell works
              </h2>
            </div>

            <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-3">
              {[
                {
                  step: "01",
                  icon: <Mic size={24} />,
                  title: "Ask your question",
                  desc: "Type or speak your health question in natural language — Zenwell understands context.",
                },
                {
                  step: "02",
                  icon: <Brain size={24} />,
                  title: "AI analyzes & responds",
                  desc: "Advanced AI processes your query against trusted medical databases and responds in seconds.",
                },
                {
                  step: "03",
                  icon: <Bot size={24} />,
                  title: "Interactive guidance",
                  desc: "Get voice responses with a 3D avatar guide, follow-up questions, and actionable next steps.",
                },
              ].map((item) => (
                <div key={item.step} className="text-center">
                  <span className="mb-4 inline-block font-display text-5xl font-extrabold text-lavender-100 dark:text-lavender-900/30">
                    {item.step}
                  </span>
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-lavender-50 text-lavender-500 dark:bg-lavender-900/20">
                    {item.icon}
                  </div>
                  <h3 className="font-display text-base font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Safety & Trust ─── */}
        <section className="border-t border-border/50 px-6 py-20 md:px-12 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <div className="rounded-[2rem] bg-lavender-50 p-10 dark:bg-lavender-900/10 md:p-14">
              <div className="grid items-center gap-10 lg:grid-cols-2">
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-lavender-500">
                    Safety First
                  </p>
                  <h2 className="font-display text-3xl font-bold tracking-tight text-foreground">
                    Your safety is our priority
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                    Zenwell is designed to inform and support — never to replace
                    professional medical care. We follow strict safety guidelines
                    to ensure responsible AI-powered health guidance.
                  </p>
                </div>
                <div className="space-y-4">
                  {[
                    "Always recommends professional care for serious symptoms",
                    "Never makes definitive diagnoses — provides guidance only",
                    "Emergency symptoms trigger immediate medical service referrals",
                    "No specific medication dosages — general information only",
                    "Sources cited from WHO, CDC, NIH, and Mayo Clinic",
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-mint-500" />
                      <p className="text-sm text-foreground">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── CTA ─── */}
        <section className="border-t border-border/50 px-6 py-20 md:px-12 lg:px-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              Ready to experience AI-powered health guidance?
            </h2>
            <p className="mx-auto mt-4 max-w-md text-base text-muted-foreground">
              Start a conversation with Zenwell today — it&apos;s free, private,
              and available in multiple languages.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link href={session ? "/query" : "/api/auth/signin"}>
                <Button className="h-12 rounded-full bg-lavender-500 px-8 text-sm font-semibold text-white transition-all hover:bg-lavender-600">
                  Start a Conversation
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href={session ? "/support" : "/api/auth/signin"}>
                <Button
                  variant="outline"
                  className="h-12 rounded-full border-foreground/15 px-8 text-sm font-semibold transition-all hover:bg-foreground/5"
                >
                  <HeartPulse className="mr-2 h-4 w-4 text-gold-500" />
                  Mental Health Support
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
