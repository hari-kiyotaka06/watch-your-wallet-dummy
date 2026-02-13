'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { FinancialProvider } from '@/context/FinancialContext';
import { Wallet, LayoutDashboard, ReceiptText, BarChart4, Settings, BrainCircuit } from 'lucide-react';

const menuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/analysis', label: 'AI Analysis', icon: BrainCircuit },
    { href: '/transactions', label: 'Transactions', icon: ReceiptText },
    { href: '/reports', label: 'Reports', icon: BarChart4 },
    { href: '/settings', label: 'Settings', icon: Settings },
];

function AppHeader() {
    const pathname = usePathname();
    const currentPage = menuItems.find(item => pathname.startsWith(item.href));

    return (
        <header className="p-4 sm:p-6 lg:p-8 border-b flex items-center gap-4">
            <SidebarTrigger className="md:hidden" />
            <h1 className="text-xl font-bold text-foreground font-headline tracking-tight">
                {currentPage?.label || 'Dashboard'}
            </h1>
        </header>
    )
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <FinancialProvider>
      <SidebarProvider>
          <Sidebar>
            <SidebarHeader>
              <div className="flex items-center gap-3 p-2">
                  <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                      <Wallet className="h-6 w-6" />
                  </div>
                  <h1 className="text-2xl font-bold text-foreground font-headline tracking-tight group-data-[collapsible=icon]:hidden">
                      Watch your Wallet
                  </h1>
              </div>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                {menuItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname.startsWith(item.href)}
                      tooltip={{children: item.label}}
                    >
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarContent>
          </Sidebar>
          <SidebarInset>
              <AppHeader />
              {children}
          </SidebarInset>
      </SidebarProvider>
    </FinancialProvider>
  );
}
