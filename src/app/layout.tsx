import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { UnionProvider } from "@/context/UnionContext";
import { ThemeProvider } from "@/components/ThemeProvider";

import { cn } from "@/lib/utils";
import { Toaster } from "sonner";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";

const inter = Inter({ subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  const title = t("siteTitle");
  const description = t("siteDescription");
  return {
    title: { default: title, template: "%s | uunn" },
    description,
    openGraph: {
      type: "website",
      siteName: "uunn",
      title,
      description,
      images: [{ url: "/logo.png", width: 512, height: 512, alt: "uunn" }],
    },
    twitter: { card: "summary", title, description, images: ["/logo.png"] },
  };
}

import SessionProviderWrapper from "@/components/SessionProviderWrapper";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={cn(inter.className, "flex h-screen overflow-hidden bg-background")}>
        <NextIntlClientProvider>
        <SessionProviderWrapper>
          <AuthProvider>
            <UnionProvider>
              <ThemeProvider
                attribute="class"
                defaultTheme="light"
                enableSystem
                disableTransitionOnChange
              >
                {children}
                <Toaster richColors position="top-right" />
              </ThemeProvider>
            </UnionProvider>
          </AuthProvider>
        </SessionProviderWrapper>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
