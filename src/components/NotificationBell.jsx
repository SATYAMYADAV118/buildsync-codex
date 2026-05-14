import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell } from 'lucide-react';

export default function NotificationBell({ userId }) {
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const panelRef = useRef(null);

    const unreadCount = useMemo(() => items.filter((n) => !n.read).length, [items]);

    const fetchNotifications = async () => {
        if (!userId) return;
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/notifications?user_id=${userId}`);
            if (!res.ok) return;
            const data = await res.json();
            setItems(Array.isArray(data?.notifications) ? data.notifications : []);
        } catch (err) {
            // silent
        }
    };

    const markAllRead = async () => {
        if (!userId || unreadCount === 0) return;
        try {
            await fetch('/wp-json/buildsyn/v1/notifications/mark-read', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: userId, all: true }),
            });
            setItems((prev) => prev.map((n) => ({ ...n, read: true })));
        } catch (err) {
            // silent
        }
    };

    useEffect(() => {
        fetchNotifications();
        const timer = setInterval(fetchNotifications, 20000);
        return () => clearInterval(timer);
    }, [userId]);

    useEffect(() => {
        const onClickOutside = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', onClickOutside);
        return () => document.removeEventListener('mousedown', onClickOutside);
    }, []);

    return (
        <div className="relative" ref={panelRef}>
            <button
                onClick={() => {
                    const nextOpen = !open;
                    setOpen(nextOpen);
                    if (nextOpen) markAllRead();
                }}
                className="text-[#CCA860] hover:text-[#CCA860]/80 relative cursor-pointer focus:outline-none"
            >
                <span className="sr-only">View notifications</span>
                <Bell className="h-5 w-5 lg:h-6 lg:w-6" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold leading-4 text-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-[320px] max-h-[420px] overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-lg z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-bold text-gray-900">Notifications</p>
                    </div>

                    {items.length === 0 ? (
                        <div className="px-4 py-6 text-sm text-gray-500 font-medium">No notifications yet.</div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {items.map((n) => (
                                <div key={n.id} className="px-4 py-3">
                                    <p className="text-sm font-semibold text-gray-900">{n.title}</p>
                                    <p className="text-xs text-gray-600 mt-1">{n.message}</p>
                                    <p className="text-[11px] text-gray-400 mt-1">{n.created_at_label || n.created_at}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
