import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { templatesTable } from "./schema/templates.ts";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL must be set.");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

const templates = [
  {
    name: "SaaS Landing Page",
    description: "A modern dark-themed SaaS landing page with hero, features grid, pricing section, and CTA.",
    category: "Landing",
    framework: "react",
    featured: true,
    thumbnailUrl: null,
    cssCode: null,
    code: `export default function SaasLanding() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <nav className="flex items-center justify-between px-8 py-4 border-b border-white/10">
        <span className="font-bold text-xl text-purple-400">Launchpad</span>
        <div className="flex gap-6 text-sm text-zinc-400">
          <a href="#" className="hover:text-white">Features</a>
          <a href="#" className="hover:text-white">Pricing</a>
          <a href="#" className="hover:text-white">Docs</a>
        </div>
        <button className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium">Get Started</button>
      </nav>
      <section className="text-center py-32 px-4">
        <div className="inline-block bg-purple-500/10 border border-purple-500/20 text-purple-300 text-sm px-4 py-1.5 rounded-full mb-6">Now in public beta</div>
        <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">Ship faster.<br /><span className="text-purple-400">Build smarter.</span></h1>
        <p className="text-zinc-400 text-xl max-w-2xl mx-auto mb-10">The all-in-one platform that turns your ideas into production-ready apps in minutes.</p>
        <div className="flex gap-4 justify-center">
          <button className="bg-purple-600 hover:bg-purple-500 text-white px-8 py-3 rounded-xl font-semibold text-lg">Start Free Trial</button>
          <button className="border border-white/20 text-white px-8 py-3 rounded-xl font-semibold text-lg hover:bg-white/5">Watch Demo</button>
        </div>
      </section>
      <section className="py-24 px-8 bg-zinc-950">
        <h2 className="text-3xl font-bold text-center mb-16">Everything you need</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {[["Lightning Fast","Deploy to production in one click."],["Enterprise Security","SOC 2 compliant, end-to-end encrypted."],["Real-time Analytics","Track every user action live."]].map(([title, desc]) => (
            <div key={title} className="bg-zinc-900 border border-white/10 rounded-xl p-6">
              <h3 className="font-semibold text-lg mb-2">{title}</h3>
              <p className="text-zinc-400 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}`,
  },
  {
    name: "Admin Dashboard",
    description: "Full analytics dashboard with sidebar navigation, KPI stat cards, and a data table.",
    category: "Dashboard",
    framework: "react",
    featured: true,
    thumbnailUrl: null,
    cssCode: null,
    code: `export default function AdminDashboard() {
  const stats = [
    { label: "Total Revenue", value: "$48,295", change: "+12.5%", up: true },
    { label: "Active Users", value: "3,842", change: "+8.1%", up: true },
    { label: "Conversions", value: "6.4%", change: "-1.2%", up: false },
    { label: "Avg Session", value: "4m 23s", change: "+0.5%", up: true },
  ];
  return (
    <div className="flex h-screen bg-zinc-950 text-white">
      <aside className="w-56 border-r border-white/10 flex flex-col gap-1 p-4">
        <div className="font-bold text-lg text-purple-400 mb-6 px-2">AdminUI</div>
        {["Dashboard","Analytics","Users","Orders","Settings"].map((item) => (
          <button key={item} className={\`text-left px-3 py-2 rounded-lg text-sm \${item==="Dashboard"?"bg-purple-600 text-white":"text-zinc-400 hover:text-white hover:bg-white/5"}\`}>{item}</button>
        ))}
      </aside>
      <main className="flex-1 overflow-auto p-8">
        <h1 className="text-2xl font-bold mb-8">Overview</h1>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((s) => (
            <div key={s.label} className="bg-zinc-900 border border-white/10 rounded-xl p-5">
              <p className="text-sm text-zinc-400 mb-1">{s.label}</p>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className={\`text-sm mt-1 \${s.up?"text-emerald-400":"text-red-400"}\`}>{s.change}</p>
            </div>
          ))}
        </div>
        <div className="bg-zinc-900 border border-white/10 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-white/10 font-semibold">Recent Transactions</div>
          <table className="w-full text-sm">
            <thead><tr className="text-zinc-400 text-left">{["User","Amount","Status","Date"].map(h=><th key={h} className="px-5 py-3">{h}</th>)}</tr></thead>
            <tbody>
              {[["Alice Johnson","$299","Paid","May 1"],["Bob Smith","$99","Pending","Apr 30"],["Carol White","$599","Paid","Apr 29"]].map(([u,a,s,d])=>(
                <tr key={u} className="border-t border-white/5 hover:bg-white/5">
                  <td className="px-5 py-3">{u}</td><td className="px-5 py-3">{a}</td>
                  <td className="px-5 py-3"><span className={\`px-2 py-0.5 rounded-full text-xs \${s==="Paid"?"bg-emerald-500/20 text-emerald-300":"bg-amber-500/20 text-amber-300"}\`}>{s}</span></td>
                  <td className="px-5 py-3 text-zinc-400">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}`,
  },
  {
    name: "Pricing Table",
    description: "Three-tier pricing cards with feature lists, popular badge, and gradient highlight.",
    category: "Marketing",
    framework: "react",
    featured: true,
    thumbnailUrl: null,
    cssCode: null,
    code: `const plans = [
  { name: "Starter", price: "$0", features: ["5 projects","1GB storage","Email support","Basic analytics"], popular: false },
  { name: "Pro", price: "$29", features: ["Unlimited projects","50GB storage","Priority support","Advanced analytics","Custom domains","Team collaboration"], popular: true },
  { name: "Enterprise", price: "$99", features: ["Everything in Pro","500GB storage","24/7 phone support","SLA guarantee","SSO & security","Dedicated manager"], popular: false },
];
export default function PricingTable() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center py-24 px-4">
      <h1 className="text-4xl font-bold text-white text-center mb-4">Simple Pricing</h1>
      <p className="text-zinc-400 text-center mb-16 max-w-lg">No hidden fees. Cancel anytime.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full">
        {plans.map((plan) => (
          <div key={plan.name} className={\`relative rounded-2xl border p-8 flex flex-col \${plan.popular?"border-purple-500 bg-purple-950/30 shadow-2xl":"border-white/10 bg-zinc-900/50"}\`}>
            {plan.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-600 text-white text-xs font-bold px-4 py-1 rounded-full">MOST POPULAR</div>}
            <h2 className="text-white font-bold text-xl mb-2">{plan.name}</h2>
            <div className="flex items-end gap-1 mb-6"><span className="text-4xl font-bold text-white">{plan.price}</span><span className="text-zinc-400 mb-1">/mo</span></div>
            <ul className="space-y-3 flex-1 mb-8">
              {plan.features.map(f=><li key={f} className="flex items-center gap-2 text-sm text-zinc-300"><span className="text-purple-400">✓</span>{f}</li>)}
            </ul>
            <button className={\`w-full py-3 rounded-xl font-semibold text-sm \${plan.popular?"bg-purple-600 hover:bg-purple-500 text-white":"bg-zinc-800 hover:bg-zinc-700 text-white"}\`}>Get Started</button>
          </div>
        ))}
      </div>
    </div>
  );
}`,
  },
  {
    name: "Sign In Form",
    description: "Clean authentication form with email/password fields and social login buttons.",
    category: "Forms",
    framework: "react",
    featured: false,
    thumbnailUrl: null,
    cssCode: null,
    code: `export default function SignInForm() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-600 mb-4"><span className="text-white font-bold text-xl">A</span></div>
          <h1 className="text-2xl font-bold text-white">Welcome back</h1>
          <p className="text-zinc-400 mt-1">Sign in to your account</p>
        </div>
        <div className="bg-zinc-900 border border-white/10 rounded-2xl p-8">
          <div className="space-y-3 mb-6">
            {[["GitHub","G"],["Google","G"]].map(([name])=>(
              <button key={name} className="w-full flex items-center justify-center gap-3 bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-white py-3 rounded-xl text-sm font-medium">Continue with {name}</button>
            ))}
          </div>
          <div className="flex items-center gap-4 mb-6"><div className="flex-1 border-t border-white/10"/><span className="text-xs text-zinc-500">or</span><div className="flex-1 border-t border-white/10"/></div>
          <div className="space-y-4">
            <div><label className="text-sm text-zinc-300 block mb-1.5">Email</label><input type="email" placeholder="you@example.com" className="w-full bg-zinc-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-purple-500"/></div>
            <div><label className="text-sm text-zinc-300 block mb-1.5">Password</label><input type="password" placeholder="••••••••" className="w-full bg-zinc-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-purple-500"/></div>
            <button className="w-full bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-xl font-semibold text-sm">Sign in</button>
          </div>
          <p className="text-center text-sm text-zinc-400 mt-6">Don't have an account? <a href="#" className="text-purple-400 hover:underline">Sign up</a></p>
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    name: "Portfolio Hero",
    description: "Personal developer portfolio hero with avatar, bio, tech stack badges, and open-source projects.",
    category: "Portfolio",
    framework: "react",
    featured: false,
    thumbnailUrl: null,
    cssCode: null,
    code: `const skills = ["React","TypeScript","Node.js","PostgreSQL","Tailwind","Docker","AWS","GraphQL"];
const projects = [
  { name: "OpenMetrics", desc: "Real-time observability for distributed systems", stars: "2.1k" },
  { name: "FlowUI", desc: "Open-source React component library with 80+ components", stars: "1.4k" },
  { name: "PgVault", desc: "Encrypted secrets manager built on PostgreSQL", stars: "873" },
];
export default function PortfolioHero() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-start gap-6 mb-10">
          <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-3xl font-bold shrink-0">AK</div>
          <div>
            <h1 className="text-3xl font-bold mb-1">Alex Kim</h1>
            <p className="text-zinc-400 mb-3">Senior Engineer · San Francisco</p>
            <p className="text-zinc-300 leading-relaxed">I build performant, scalable web systems. Currently at Stripe. Previously at Vercel and Linear.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mb-12">{skills.map(s=><span key={s} className="px-3 py-1.5 bg-zinc-900 border border-white/10 rounded-lg text-sm text-zinc-300">{s}</span>)}</div>
        <h2 className="text-sm font-semibold text-zinc-500 uppercase tracking-wider mb-4">Open Source</h2>
        <div className="space-y-3">
          {projects.map(p=>(
            <div key={p.name} className="flex items-center justify-between bg-zinc-900 border border-white/10 rounded-xl px-5 py-4 hover:border-purple-500/50 transition-colors cursor-pointer">
              <div><div className="font-semibold text-white">{p.name}</div><div className="text-sm text-zinc-400">{p.desc}</div></div>
              <span className="text-sm text-zinc-500 shrink-0 ml-4">★ {p.stars}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    name: "E-commerce Product Grid",
    description: "Responsive product listing with filter sidebar, product cards, and add-to-cart buttons.",
    category: "Marketing",
    framework: "react",
    featured: false,
    thumbnailUrl: null,
    cssCode: null,
    code: `const products = [
  { id:1, name:"Wireless Headphones", price:"$149", category:"Audio", badge:"New" },
  { id:2, name:"Mechanical Keyboard", price:"$219", category:"Peripherals", badge:"Hot" },
  { id:3, name:"4K Webcam", price:"$99", category:"Video", badge:null },
  { id:4, name:"USB-C Hub", price:"$59", category:"Accessories", badge:"Sale" },
  { id:5, name:"LED Desk Lamp", price:"$79", category:"Lighting", badge:null },
  { id:6, name:"Monitor Stand", price:"$129", category:"Accessories", badge:null },
];
const cats = ["All","Audio","Peripherals","Video","Accessories","Lighting"];
export default function ProductGrid() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="border-b border-white/10 px-8 py-4 flex items-center justify-between">
        <span className="font-bold text-xl">TechStore</span>
        <input placeholder="Search..." className="bg-zinc-900 border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none w-56"/>
      </div>
      <div className="flex">
        <aside className="w-48 border-r border-white/10 p-6 shrink-0">
          <p className="text-xs font-semibold text-zinc-500 uppercase mb-4">Category</p>
          <div className="space-y-1">{cats.map(c=><button key={c} className={\`w-full text-left px-3 py-2 rounded-lg text-sm \${c==="All"?"bg-purple-600 text-white":"text-zinc-400 hover:text-white hover:bg-white/5"}\`}>{c}</button>)}</div>
        </aside>
        <div className="flex-1 p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(p=>(
            <div key={p.id} className="bg-zinc-900 border border-white/10 rounded-xl overflow-hidden hover:border-purple-500/50 transition-colors">
              <div className="aspect-square bg-zinc-800 flex items-center justify-center text-5xl relative">📦{p.badge&&<span className="absolute top-3 left-3 bg-purple-600 text-white text-xs font-bold px-2 py-0.5 rounded">{p.badge}</span>}</div>
              <div className="p-5">
                <p className="text-xs text-zinc-500 mb-1">{p.category}</p>
                <h3 className="font-semibold text-white mb-3">{p.name}</h3>
                <div className="flex items-center justify-between"><span className="text-xl font-bold">{p.price}</span><button className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium">Add to Cart</button></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    name: "Newsletter Signup",
    description: "High-converting email capture section with social proof and animated gradient background.",
    category: "Marketing",
    framework: "react",
    featured: false,
    thumbnailUrl: null,
    cssCode: null,
    code: `export default function NewsletterSignup() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.15)_0%,transparent_70%)]"/>
      <div className="relative z-10 max-w-lg w-full text-center">
        <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm px-4 py-1.5 rounded-full mb-8">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse inline-block"/>12,000+ developers subscribed
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">The weekly dev newsletter you'll actually read.</h1>
        <p className="text-zinc-400 text-lg mb-8">Curated React, TypeScript, and web architecture content. Every Friday. No spam.</p>
        <div className="flex gap-3 max-w-md mx-auto mb-4">
          <input type="email" placeholder="your@email.com" className="flex-1 bg-zinc-900 border border-white/10 rounded-xl px-5 py-3.5 text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-purple-500"/>
          <button className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3.5 rounded-xl font-semibold text-sm shrink-0">Subscribe</button>
        </div>
        <p className="text-xs text-zinc-600">Unsubscribe anytime.</p>
      </div>
    </div>
  );
}`,
  },
  {
    name: "Contact Form",
    description: "Professional contact form with name, email, subject, message fields and contact info panel.",
    category: "Forms",
    framework: "react",
    featured: false,
    thumbnailUrl: null,
    cssCode: null,
    code: `export default function ContactForm() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white py-20 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16"><h1 className="text-4xl font-bold mb-4">Get in Touch</h1><p className="text-zinc-400 text-lg">Have a project in mind? We'd love to hear from you.</p></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            {[["📧","Email","hello@acme.com"],["📞","Phone","+1 (555) 000-0000"],["📍","Office","123 Market St, SF, CA"]].map(([icon,label,value])=>(
              <div key={label} className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-purple-600/20 border border-purple-500/20 flex items-center justify-center shrink-0">{icon}</div>
                <div><p className="text-sm text-zinc-500">{label}</p><p className="text-white font-medium">{value}</p></div>
              </div>
            ))}
          </div>
          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-8">
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                {["First Name","Last Name"].map(l=><div key={l}><label className="text-sm text-zinc-400 block mb-1.5">{l}</label><input className="w-full bg-zinc-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-purple-500"/></div>)}
              </div>
              {[["Email","email"],["Subject","text"]].map(([l,t])=>(
                <div key={l}><label className="text-sm text-zinc-400 block mb-1.5">{l}</label><input type={t} className="w-full bg-zinc-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-purple-500"/></div>
              ))}
              <div><label className="text-sm text-zinc-400 block mb-1.5">Message</label><textarea rows={5} className="w-full bg-zinc-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-purple-500 resize-none"/></div>
              <button className="w-full bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-xl font-semibold text-sm">Send Message</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    name: "Feature Changelog",
    description: "Product changelog page with a timeline, version numbers, and status badges.",
    category: "Marketing",
    framework: "react",
    featured: false,
    thumbnailUrl: null,
    cssCode: null,
    code: `const updates = [
  { version:"v2.4.0", date:"May 1, 2025", status:"Latest", items:["AI-powered code generation with GPT-5","One-click deploy to Vercel and Netlify","New dark mode dashboard","40% faster load times"] },
  { version:"v2.3.0", date:"Apr 15, 2025", status:"Stable", items:["Multi-file project support","GitHub integration with auto-sync","Custom domain support"] },
  { version:"v2.2.0", date:"Apr 1, 2025", status:"Stable", items:["Team collaboration features","Improved code editor","Webhook support for CI/CD"] },
];
export default function Changelog() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white py-20 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-16"><h1 className="text-4xl font-bold mb-3">What's New</h1><p className="text-zinc-400">Latest updates, improvements, and bug fixes.</p></div>
        <div className="space-y-12">
          {updates.map((u,i)=>(
            <div key={u.version} className="relative pl-8">
              <div className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-purple-600 ring-4 ring-purple-600/20"/>
              {i<updates.length-1&&<div className="absolute left-1.5 top-4 bottom-0 w-px bg-white/10 -translate-x-1/2"/>}
              <div className="flex items-center gap-3 mb-3">
                <h2 className="text-xl font-bold">{u.version}</h2>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">{u.status}</span>
                <span className="text-sm text-zinc-500 ml-auto">{u.date}</span>
              </div>
              <ul className="space-y-2">{u.items.map(item=><li key={item} className="flex items-start gap-2 text-zinc-300 text-sm"><span className="text-purple-400 mt-0.5 shrink-0">→</span>{item}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    name: "Waitlist Page",
    description: "Viral waitlist page with position counter, referral link sharing, and animated social proof.",
    category: "Landing",
    framework: "react",
    featured: false,
    thumbnailUrl: null,
    cssCode: null,
    code: `export default function WaitlistPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 text-3xl mb-8 mx-auto">🚀</div>
        <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm px-4 py-1.5 rounded-full mb-6">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse inline-block"/>4,217 people on the waitlist
        </div>
        <h1 className="text-4xl font-bold text-white mb-4">You're early. That's a good thing.</h1>
        <p className="text-zinc-400 mb-8">We're building something that will change how teams ship products. Be among the first.</p>
        <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6 mb-4">
          <div className="flex gap-3 mb-3">
            <input type="email" placeholder="your@email.com" className="flex-1 bg-zinc-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-purple-500"/>
            <button className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-3 rounded-xl font-semibold text-sm shrink-0">Join</button>
          </div>
          <p className="text-xs text-zinc-500">No spam. Unsubscribe any time.</p>
        </div>
        <div className="bg-zinc-900 border border-white/10 rounded-2xl p-5">
          <p className="text-sm text-zinc-400 mb-3">Skip the line — share your referral link</p>
          <div className="flex gap-2">
            <code className="flex-1 bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-400 truncate">https://app.io/ref/you123</code>
            <button className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg text-sm font-medium shrink-0">Copy</button>
          </div>
          <p className="text-xs text-zinc-500 mt-3">Each referral moves you up 50 spots</p>
        </div>
      </div>
    </div>
  );
}`,
  },
];

async function seed() {
  console.log("Seeding templates...");

  const existing = await db.select({ id: templatesTable.id }).from(templatesTable);
  if (existing.length > 0) {
    console.log(`Templates already has ${existing.length} rows — skipping.`);
    await pool.end();
    return;
  }

  const inserted = await db.insert(templatesTable).values(templates).returning({ id: templatesTable.id });
  console.log(`Inserted ${inserted.length} templates.`);
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
