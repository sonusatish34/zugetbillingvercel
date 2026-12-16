'use client';

import { usePathname } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { ThemeScript } from "@/components/ThemeScript";
import AuthGate from "@/components/AuthGate";
import WebSocketComponent from "@/components/WebSocketComponent";
const queryClient = new QueryClient();

export default function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';

  return (
    <html lang="en">
      <body>
        {/* Your app pages, providers, and layout wrapper load here */}
        <ThemeProvider>
          <QueryClientProvider client={queryClient}>
            <AuthGate>
              {isLoginPage ? children : <DashboardLayout>{children}</DashboardLayout>}
              {/* <WebSocketComponent /> */}
            </AuthGate>
          </QueryClientProvider>
        </ThemeProvider>
      </body>
    </html>

  );
}