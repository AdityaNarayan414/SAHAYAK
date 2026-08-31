"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // Redirect to login if accessing layout without being on the login page
  // (In production, this is handled by middleware, but this is a fallback UI check)
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const handleSignOut = () => {
    // Clear mock session
    document.cookie = "session=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
    router.push("/admin/login");
  };

  const navGroups = [
    {
      title: "Overview",
      items: [
        { name: "Dashboard Overview", href: "/admin/dashboard", icon: "📊" },
      ],
    },
    {
      title: "Users",
      items: [
        { name: "Manage Students", href: "/admin/students", icon: "🎓" },
        { name: "Manage Staff", href: "/admin/staff", icon: "👨‍🏫" },
      ],
    },
    {
      title: "Institutional Configuration",
      items: [
        { name: "Institutional Services", href: "/admin/services", icon: "🏛️" },
        { name: "Policy Documents", href: "/admin/policies", icon: "📄" },
        { name: "RAG Knowledge Base", href: "/admin/rag", icon: "🧠" },
      ],
    },
    {
      title: "Operations",
      items: [
        { name: "Service Requests", href: "/admin/requests", icon: "📋" },
        { name: "Approvals", href: "/admin/approvals", icon: "✅" },
        { name: "Workflows", href: "/admin/workflows", icon: "🔄" },
      ],
    },
    {
      title: "System",
      items: [
        { name: "Audit Logs", href: "/admin/audit", icon: "🔍" },
        { name: "Notifications", href: "/admin/notifications", icon: "🔔" },
        { name: "System Settings", href: "/admin/settings", icon: "⚙️" },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900 text-slate-300 flex flex-col h-screen sticky top-0 border-r border-slate-800">
        <div className="p-6 border-b border-slate-800 flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
            SAHAYAK
          </div>
          <div>
            <h2 className="font-bold text-white tracking-tight leading-tight">ADMINISTRATOR</h2>
            <p className="text-xs text-slate-500 font-medium mt-1">ID: ADM001</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          {navGroups.map((group, idx) => (
            <div key={idx} className="mb-6">
              <h3 className="px-6 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {group.title}
              </h3>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className={`flex items-center gap-3 px-6 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-blue-600/10 text-blue-400 border-r-2 border-blue-500"
                            : "hover:bg-slate-800 hover:text-white"
                        }`}
                      >
                        <span>{item.icon}</span>
                        {item.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <span>🚪</span> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="text-sm text-slate-500 font-medium">
            Institutional Control Panel
          </div>
          <div className="flex items-center gap-4">
            <button className="relative text-slate-400 hover:text-slate-600">
              🔔
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full"></span>
            </button>
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
              A
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
