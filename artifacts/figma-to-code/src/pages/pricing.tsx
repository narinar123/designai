import { Link } from "wouter";
import { useAuth } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Check, Sparkles } from "lucide-react";

const plans = [
  {
    name: "Free",
    description: "Perfect for exploring what DesignAI can do.",
    price: "$0",
    period: "forever",
    features: [
      "3 projects per month",
      "React & HTML export",
      "Standard AI model",
      "Community support",
    ],
    buttonText: "Get Started Free",
    buttonHref: "/sign-up",
    popular: false,
  },
  {
    name: "Pro",
    description: "For professionals building serious applications.",
    price: "$29",
    period: "per month",
    features: [
      "Unlimited projects",
      "All frameworks (Next.js, Vue)",
      "GPT-5.2 Codex model",
      "Priority email support",
      "Private projects",
    ],
    buttonText: "Upgrade to Pro",
    buttonHref: "/sign-up",
    popular: true,
  },
  {
    name: "Team",
    description: "For design & engineering teams collaborating.",
    price: "$99",
    period: "per month",
    features: [
      "Everything in Pro",
      "5 team members included",
      "Shared team workspace",
      "Custom components library",
      "SSO & advanced security",
      "Dedicated account manager",
    ],
    buttonText: "Contact Sales",
    buttonHref: "mailto:sales@designai.app",
    popular: false,
  },
];

export default function Pricing() {
  const { isSignedIn } = useAuth();

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      <header className="h-16 flex items-center px-6 border-b border-white/10 shrink-0 bg-zinc-950/50 backdrop-blur-md">
        <Button variant="ghost" size="sm" asChild className="text-zinc-400 hover:text-white mr-4">
          <Link href={isSignedIn ? "/dashboard" : "/"}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Link>
        </Button>
        <div className="font-medium text-white flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          Pricing
        </div>
      </header>

      <main className="flex-1 overflow-y-auto py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-white mb-4">
              Simple, transparent pricing
            </h1>
            <p className="text-xl text-zinc-400 max-w-2xl mx-auto">
              Choose the right plan to accelerate your design-to-code workflow.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={`relative flex flex-col bg-zinc-900/50 border-white/10 overflow-hidden ${
                  plan.popular ? "border-primary/50 shadow-lg shadow-primary/10" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary to-purple-600" />
                )}
                <CardHeader>
                  {plan.popular && (
                    <div className="text-primary text-sm font-medium tracking-wide uppercase mb-2">
                      Most Popular
                    </div>
                  )}
                  <CardTitle className="text-2xl text-white">{plan.name}</CardTitle>
                  <CardDescription className="text-zinc-400">{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-white">{plan.price}</span>
                    <span className="text-zinc-400 ml-2">{plan.period}</span>
                  </div>
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start text-zinc-300">
                        <Check className="h-5 w-5 text-primary mr-3 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  {plan.buttonHref.startsWith("mailto:") ? (
                    <a
                      href={plan.buttonHref}
                      className={`w-full inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 transition-colors ${
                        plan.popular
                          ? "bg-primary hover:bg-primary/90 text-white"
                          : "bg-zinc-800 hover:bg-zinc-700 text-white"
                      }`}
                    >
                      {plan.buttonText}
                    </a>
                  ) : (
                    <Button
                      asChild
                      className={`w-full ${
                        plan.popular
                          ? "bg-primary hover:bg-primary/90 text-white"
                          : "bg-zinc-800 hover:bg-zinc-700 text-white"
                      }`}
                    >
                      <Link href={isSignedIn ? "/dashboard" : plan.buttonHref}>
                        {isSignedIn && plan.name === "Free" ? "Go to Dashboard" : plan.buttonText}
                      </Link>
                    </Button>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>

          <p className="text-center text-sm text-zinc-500 mt-12">
            All plans include a 14-day free trial. No credit card required to start.
          </p>
        </div>
      </main>
    </div>
  );
}
