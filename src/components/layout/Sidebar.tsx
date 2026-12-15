'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Swal from 'sweetalert2';
import { ChevronRight, ChevronDown, X, LogOut, LayoutDashboard, CreditCard } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SIDEBAR_MENU } from '@/lib/constants';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const pathname = usePathname();
  const [openSection, setOpenSection] = useState<string | null>('onlineOrders');

  // Auto-open accordion section based on current pathname
  useEffect(() => {
    for (const [key, section] of Object.entries(SIDEBAR_MENU)) {
      if ('children' in section && section.children.some((item) => pathname.startsWith(item.href))) {
  setOpenSection(key);
  break;
}
    }
  }, [pathname]);

  const handleLogout = async () => {
    const confirm = await Swal.fire({
      title: 'Logout Confirmation',
      text: 'Are you sure you want to logout?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: 'Yes, Logout',
    });

    if (confirm.isConfirmed) {
      localStorage.clear();
      location.reload();
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 z-40 lg:hidden backdrop-blur-xs" 
          onClick={onClose} 
        />
      )}
      <aside
        className={cn(
          'fixed left-0 top-0 h-screen w-64 bg-white text-slate-800 border-r border-slate-200/80 flex flex-col z-50 transition-transform duration-300 ease-in-out font-sans select-none shadow-xl',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
        >
        
        <div className="p-4 h-16 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-extrabold text-sm shadow-md">
              Z
            </div>
            <h2 className="font-semibold text-sm tracking-wide text-slate-800 flex items-center gap-1.5">
              <span>ZuGet Panel</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-500 border border-slate-200/60">Pro</span>
            </h2>
          </div>
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-50">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Area */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1.5 custom-sidebar-scrollbar">
          
          {/* Static Top Links (Dashboard & Billing) */}
          {[
            { href: '/', label: 'Dashboard', icon: LayoutDashboard, iconColor: '#6366f1' },
            { href: '/billing', label: 'Billing System', icon: CreditCard, iconColor: '#ec4899', hasArrow: true }
          ].map((link) => {
            const isActive = pathname === link.href;
            const StaticIcon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-xs md:text-sm transition-all',
                  isActive ? 'bg-indigo-50/70 text-indigo-600 font-semibold border-l-2 border-indigo-500 rounded-l-none' : 'text-slate-600 hover:bg-slate-50'
                )}
              >
                <StaticIcon 
                  className="w-4 h-4" 
                  style={{ color: isActive ? undefined : link.iconColor }} 
                />
                <span>{link.label}</span>
                {link.hasArrow && <ChevronRight className="w-3.5 h-3.5 ml-auto text-slate-400" />}
              </Link>
            );
          })}

          <div className="px-3 pt-5 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Manage Business
          </div>

          {/* Dynamic Accordion Menus */}
          {Object.entries(SIDEBAR_MENU).map(([key, section]: [string, any]) => {
            const isCurrentSectionOpen = openSection === key;
            const SectionIcon = section.icon;
            
            return (
              <div key={key} className="space-y-0.5">
                <button
                  onClick={() => setOpenSection(isCurrentSectionOpen ? null : key)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 font-medium text-xs md:text-sm rounded-lg transition-all',
                    isCurrentSectionOpen ? 'bg-slate-50/60 text-slate-900' : 'text-slate-600 hover:bg-slate-50'
                  )}
                >
                  {SectionIcon && (
                    <SectionIcon 
                      className="w-4 h-4 flex-shrink-0" 
                      style={{ color: section.color }} 
                    />
                  )}
                  <span className="text-left flex-1">{section.label || key.replace(/([A-Z])/g, ' $1')}</span>
                  <ChevronDown className={cn("w-3.5 h-3.5 text-slate-400 transition-transform duration-300", isCurrentSectionOpen && "transform rotate-180 text-indigo-500")} />
                </button>
                
                {/* Accordion Content Container */}
                <div className={cn("grid transition-all duration-300 ease-in-out pl-2 border-l border-slate-100 ml-5 mt-0.5", isCurrentSectionOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 overflow-hidden")}>
                  <div className="overflow-hidden space-y-1">
                    {section.children?.map((item: any) => {
                      const isActive = pathname === item.href;
                      const ChildIcon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href || '#'}
                          onClick={onClose}
                          className={cn(
                            'group flex items-center gap-2.5 py-2 px-3 text-xs font-medium rounded-md transition-all pl-4',
                            isActive ? 'bg-indigo-50 text-indigo-600 font-semibold' : 'text-slate-600 hover:bg-slate-50'
                          )}
                        >
                          {ChildIcon && (
                            <ChildIcon 
                              className={cn(
                                "w-3.5 h-3.5 flex-shrink-0 transition-colors", 
                                isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600"
                              )} 
                            />
                          )}
                          <span className="truncate flex-1">{item.label}</span>
                          <ChevronRight className={cn("w-3 h-3 text-slate-400 transition-transform group-hover:translate-x-0.5", isActive && "text-indigo-500")} />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </nav>

        {/* Footer Area */}
        <div className="p-3 border-t border-slate-100 bg-white">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs md:text-sm font-medium text-rose-600 border border-rose-200 bg-rose-50/50 hover:bg-rose-50 transition-all active:scale-[0.98]"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Account</span>
          </button>
        </div>
      </aside>

      {/* Global Scrollbar Custom Styling */}
      <style jsx global>{`
        .custom-sidebar-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-sidebar-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-sidebar-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 9px; }
      `}</style>
    </>
  );
};