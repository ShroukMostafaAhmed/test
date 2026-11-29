"use client";

import { useState, useEffect } from "react";
import { Printer } from "lucide-react";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

export default function DashboardShell({
  children,
  title,
  printName,
}: {
  children: React.ReactNode;
  title?: string;
  printName?: string;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.title = "Top First House";
  }, []);

  const printDate = new Date().toLocaleString("ar-EG", {
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
  });

  return (
    <div
      className="flex h-full min-h-screen transition-colors duration-200"
      dir="rtl"
      style={{ background: "var(--background)" }}
    >
      <div className="hidden lg:flex lg:w-[220px] lg:shrink-0">
        <Sidebar variant="desktop" />
      </div>

      <Sidebar variant="mobile" open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-col flex-1 min-w-0">
        <TopBar onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 overflow-auto">
          <table className="print-layout">
            <thead>
              <tr><th>
                <div className="print-page-header">
                  <span className="print-ph-date">
                    {new Date().toLocaleString("en-GB", {
                      day: "2-digit", month: "2-digit", year: "numeric",
                      hour: "2-digit", minute: "2-digit", hour12: false,
                    })}
                  </span>
                  <span className="print-ph-company">Top First House</span>
                  <span className="print-ph-name">{printName ?? ""}</span>
                </div>
              </th></tr>
            </thead>

            <tbody>
              <tr><td>
                {children}
                <div className="print-footer hidden">
                  <hr style={{ border: "none", borderTop: "1px solid #e2e8f0", margin: "12px 0 6px" }} />
                  <p style={{ textAlign: "center", fontSize: "8pt", color: "#94a3b8" }}>
                    Top First House — نظام إدارة المشاريع العقارية
                  </p>
                </div>
              </td></tr>
            </tbody>

            <tfoot>
              <tr><td><div style={{ height: "10mm" }} /></td></tr>
            </tfoot>
          </table>
        </main>
      </div>

      <button
        onClick={() => window.print()}
        className="no-print fixed bottom-6 left-6 z-50 w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110"
        style={{ background: "linear-gradient(135deg,#6366f1,#7c3aed)", color: "#fff", boxShadow: "0 4px 20px rgba(99,102,241,.4)" }}
        title="طباعة الصفحة"
      >
        <Printer className="w-5 h-5" />
      </button>
    </div>
  );
}
