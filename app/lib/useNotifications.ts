"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { api } from "./api";
import { NotificationDto } from "./types";

const POLL_INTERVAL = 30_000; // 30 ثانية

export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [unreadCount,   setUnreadCount]   = useState(0);
  const [loading,       setLoading]       = useState(false);
  const [open,          setOpen]          = useState(false);
  const timerRef      = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollDisabled  = useRef(false); // يوقف الـ polling التلقائي فقط لو الـ API مش موجودة

  // جلب عدد الغير مقروءة فقط (polling خفيف)
  const fetchCount = useCallback(async () => {
    if (pollDisabled.current) return;
    // تأكد إن المستخدم logged in قبل الطلب
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem("auth_user");
      if (!raw) return;
    }
    try {
      const res = await api.notifications.unreadCount();
      setUnreadCount(res?.count ?? 0);
    } catch (err) {
      const msg = (err as Error).message ?? "";
      // لو الـ API مش موجودة نوقف الـ polling بس
      if (msg.includes("404") || msg.includes("fetch") || msg.includes("NetworkError")) {
        pollDisabled.current = true;
        if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
      }
    }
  }, []);

  // جلب القائمة كاملة عند فتح الـ dropdown — دايماً يحاول بغض النظر عن الـ polling
  const fetchList = useCallback(async () => {
    // تأكد إن المستخدم logged in
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem("auth_user");
      if (!raw) { setNotifications([]); setLoading(false); return; }
    }
    setLoading(true);
    try {
      const list = await api.notifications.list();
      const arr = Array.isArray(list) ? list : [];
      setNotifications(arr);
      setUnreadCount(arr.filter(n => !n.isRead).length ?? 0);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // تعليم واحد مقروء
  const markRead = useCallback(async (id: number) => {
    try {
      await api.notifications.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch { /* ignore */ }
  }, []);

  // تعليم الكل مقروء
  const markAllRead = useCallback(async () => {
    try {
      await api.notifications.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch { /* ignore */ }
  }, []);

  // فتح الـ dropdown
  const handleOpen = useCallback(() => {
    setOpen(true);
    fetchList();
  }, [fetchList]);

  // polling للعدد
  useEffect(() => {
    fetchCount();
    timerRef.current = setInterval(fetchCount, POLL_INTERVAL);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [fetchCount]);

  return {
    notifications, unreadCount, loading,
    open, setOpen,
    handleOpen, markRead, markAllRead,
  };
}
