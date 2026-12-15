'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { LogOut, MessageSquare, PanelLeft, Settings, User } from 'lucide-react';
import {
  SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarTrigger,
  SidebarGroup, SidebarGroupLabel, SidebarGroupContent, SidebarMenu, SidebarMenuItem,
  SidebarMenuButton, SidebarInset,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ModeToggle } from '@/components/layout/mode-toggle';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import { NAV_GROUPS, isActive, titleFor } from '@/lib/nav';
import { differenceInMinutes } from 'date-fns';

const QUIZ_COOLDOWN_MINUTES = 24 * 60;
const QUIZ_KEY = 'loksewaDailyQuizLastTaken';
const NOTIFIED_KEY = 'dailyQuizNotificationShown';

function UserMenu() {
  const { user, signOut } = useAuth();
  if (!user) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="w-full justify-start gap-2 p-2 h-auto">
          <Avatar className="h-8 w-8"><AvatarFallback>{user.displayName?.charAt(0) || 'U'}</AvatarFallback></Avatar>
          <span className="flex flex-col items-start text-left group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-medium leading-tight">{user.displayName}</span>
            <span className="text-xs text-muted-foreground leading-tight">{user.email}</span>
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56 mb-2" align="end">
        <DropdownMenuLabel className="font-normal text-xs text-muted-foreground">{user.email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link href="/profile" className="flex items-center gap-2 cursor-pointer"><User className="h-4 w-4" />Profile</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link href="/settings" className="flex items-center gap-2 cursor-pointer"><Settings className="h-4 w-4" />Settings</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link href="/feedback" className="flex items-center gap-2 cursor-pointer"><MessageSquare className="h-4 w-4" />Send feedback</Link></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={signOut} className="flex items-center gap-2 cursor-pointer"><LogOut className="h-4 w-4" />Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Persistent app frame. Mounted once by the (app) route-group layout so navigating keeps it alive. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { toast } = useToast();

  // Gentle once-per-session nudge when today's quiz hasn't been taken.
  React.useEffect(() => {
    if (sessionStorage.getItem(NOTIFIED_KEY)) return;
    const last = localStorage.getItem(QUIZ_KEY);
    const available = !last || differenceInMinutes(new Date(), new Date(last)) >= QUIZ_COOLDOWN_MINUTES;
    if (!available) return;
    toast({
      title: 'Daily quiz is ready',
      description: 'Ten focused minutes keeps the streak going.',
      action: <Button asChild variant="secondary" size="sm"><Link href="/daily-quiz">Start</Link></Button>,
    });
    sessionStorage.setItem(NOTIFIED_KEY, 'true');
  }, [toast]);

  return (
    <SidebarProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <Sidebar>
        <SidebarHeader className="px-3 py-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Image src="/icons/Landscape 1.jpg" alt="Loksewa Prep" width={150} height={40} priority className="h-auto w-[150px] rounded-sm group-data-[collapsible=icon]:hidden" />
            <Image src="/icons/512x512.jpg" alt="Loksewa Prep" width={32} height={32} className="hidden rounded-sm group-data-[collapsible=icon]:block" />
          </Link>
        </SidebarHeader>
        <SidebarContent>
          {NAV_GROUPS.map((group, gi) => (
            <SidebarGroup key={group.label ?? gi}>
              {group.label && <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{group.label}</SidebarGroupLabel>}
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map(item => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton asChild isActive={isActive(pathname, item.href)} tooltip={item.label} className="text-[15px]">
                        <Link href={item.href} prefetch><item.icon /><span>{item.label}</span></Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter><UserMenu /></SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur md:px-6">
          <SidebarTrigger aria-label="Toggle navigation" className="h-9 w-9"><PanelLeft className="h-5 w-5" /></SidebarTrigger>
          <h1 className="flex-1 truncate font-serif text-lg font-semibold">{titleFor(pathname)}</h1>
          <ModeToggle />
        </header>
        <main id="main" className="flex-1 px-4 py-6 md:px-8 md:py-8"><div className="mx-auto w-full max-w-6xl">{children}</div></main>
      </SidebarInset>
    </SidebarProvider>
  );
}
