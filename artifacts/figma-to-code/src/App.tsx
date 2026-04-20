import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from "@clerk/react";
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from "wouter";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import NewProject from "@/pages/new-project";
import Editor from "@/pages/editor";
import Templates from "@/pages/templates";
import Pricing from "@/pages/pricing";
import NotFound from "@/pages/not-found";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

const clerkAppearance = {
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "hsl(262, 83%, 58%)",
    colorBackground: "hsl(240, 10%, 4%)",
    colorInputBackground: "hsl(240, 10%, 6%)",
    colorText: "hsl(0, 0%, 98%)",
    colorTextSecondary: "hsl(240, 5%, 65%)",
    colorInputText: "hsl(0, 0%, 98%)",
    colorNeutral: "hsl(0, 0%, 98%)",
    borderRadius: "0.5rem",
    fontFamily: "'Inter', sans-serif",
    fontFamilyButtons: "'Inter', sans-serif",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "rounded-2xl border border-white/10 shadow-2xl w-full overflow-hidden bg-[#0a0a0f]",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none border-t border-white/10",
    headerTitle: { color: "hsl(0, 0%, 98%)" },
    headerSubtitle: { color: "hsl(240, 5%, 65%)" },
    socialButtonsBlockButtonText: { color: "hsl(0, 0%, 98%)" },
    formFieldLabel: { color: "hsl(0, 0%, 98%)" },
    footerActionLink: { color: "hsl(262, 83%, 58%)" },
    footerActionText: { color: "hsl(240, 5%, 65%)" },
    dividerText: { color: "hsl(240, 5%, 65%)" },
    identityPreviewEditButton: { color: "hsl(262, 83%, 58%)" },
    formFieldSuccessText: { color: "hsl(160, 60%, 45%)" },
    alertText: { color: "hsl(0, 62.8%, 30.6%)" },
    formFieldInput: "border-white/10 focus:border-primary",
    formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
  },
};

function SignInPage() {
  // To update login providers, configure options in the Auth pane
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#0a0a0f] px-4">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  // To update login providers, configure options in the Auth pane
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#0a0a0f] px-4">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/dashboard" />
      </Show>
      <Show when="signed-out">
        <Landing />
      </Show>
    </>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <Switch>
          <Route path="/" component={HomeRedirect} />
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          
          <Route path="/dashboard">
            <Show when="signed-in" fallback={<Redirect to="/" />}>
              <Dashboard />
            </Show>
          </Route>
          
          <Route path="/projects/new">
            <Show when="signed-in" fallback={<Redirect to="/" />}>
              <NewProject />
            </Show>
          </Route>
          
          <Route path="/projects/:id">
            {(params) => (
              <Show when="signed-in" fallback={<Redirect to="/" />}>
                <Editor params={params} />
              </Show>
            )}
          </Route>

          <Route path="/templates" component={Templates} />
          <Route path="/pricing" component={Pricing} />
          
          <Route component={NotFound} />
        </Switch>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;