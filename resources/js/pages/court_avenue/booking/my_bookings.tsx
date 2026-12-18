import { Head, Link, router, usePage } from "@inertiajs/react";
import { useState, useEffect } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import type { Value } from "react-calendar/src/shared/types.js";
import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    ChevronDown,
    ClipboardList,
    Clock,
    Clock3,
    Copy,
    CreditCard,
    Download,
    ExternalLink,
    Home,
    Inbox,
    Landmark,
    LayoutDashboard,
    LoaderCircle,
    LogOut,
    Mail,
    MapPin,
    Menu,
    QrCode,
    Receipt,
    ReceiptText,
    Search,
    Settings,
    Settings2,
    Trash2,
    UserRound,
    X,
    XCircle,
    MoreHorizontal,
    Phone,
} from "lucide-react";

import { toast } from "sonner";

type AuthUser = {
    id: number;
    name: string;
    email: string;
    role?: string;
    phone_number: string;
};

type PageProps = {
    auth: {
        user: AuthUser | null;
    };
};

type Court = {
    id: number;
    name: string;
};

type TimeSlot = {
    id: number;
    start_time: string;
    end_time: string;
};

type BookingItem = {
    id: number;
    booking_date: string;
    price: number | string;
    court: Court;
    time_slot: TimeSlot;
};

type Booking = {
    id: number;
    booking_reference: string;
    user?: {
        id: number;
        name: string;
        email: string;
        phone_number: string;
    } | null;
    customer_name: string;
    subtotal: number | string;
    service_fee: number | string;
    total: number | string;
    status: "pending" | "confirmed" | "cancelled";
    payment_status:
        | "pending"
        | "awaiting_confirmation"
        | "paid"
        | "expired"
        | "rejected";
    payment_proof: string | null;
    payment_method: string | null;
    payment_reference: string | null;
    paid_at: string | null;
    expires_at: string | null;
    created_at: string;
    items: BookingItem[];
};

type Pagination<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    prev_page_url: string | null;
    next_page_url: string | null;
    // links: {
    //     url: string | null;
    //     label: string;
    //     active: boolean;
    // }[];
};

type Props = {
    bookings: Pagination<Booking>;
    totalBookings: number;
    upcomingCounts: number;
    // bookings: Booking[];
};

type BookingFilter = "all" | "pending" | "confirmed" | "upcoming";

const formatDate = (date: string | null | undefined) => {
    if (!date) return "—";

    const value = String(date).trim();

    const normalizedDate = /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? `${value}T00:00:00`
        : value;

    const parsedDate = new Date(normalizedDate);

    if (Number.isNaN(parsedDate.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
    }).format(parsedDate);
};

const formatDateTime = (date: string | null | undefined) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return date;
    }

    return new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }).format(parsedDate);
};

const formatTime = (time: string | null | undefined) => {
    if (!time) return "—";

    const value = String(time).trim();
    const [hours, minutes] = value.split(":").map(Number);

    if (
        Number.isNaN(hours) ||
        Number.isNaN(minutes) ||
        hours < 0 ||
        hours > 23 ||
        minutes < 0 ||
        minutes > 59
    ) {
        return value;
    }

    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }).format(date);
};

const formatCurrency = (value: number | string) => {
    return `₱${Number(value).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
};

const getStatus = (booking: Booking) => {
    if (booking.status === "confirmed") {
        return {
            label: "BOOKED",
            icon: CheckCircle2,
            className: "bg-green-70 text-green-700 tracking-wider",
        };
    }

    if (booking.status === "pending") {
        return {
            label: "PENDING",
            icon: Clock3,
            className: "bg-yellow-50 text-yellow-700 tracking-wider",
        };
    }

    return {
        label: "Cancelled for non-payment",
        icon: XCircle,
        className: "bg-red-50 text-red-700 tracking-wider",
    };
};

const getPaymentStatus = (booking: Booking) => {
    if (booking.payment_status === "paid") {
        return {
            label: "Paid & Verified",
            icon: CheckCircle2,
            className:
                "bg-green-50 text-green-700 font-bold tracking-widest uppercase",
        };
    }

    if (booking.payment_status === "awaiting_confirmation") {
        return {
            label: "Awaiting Confirmation",
            icon: Clock3,
            className: "bg-yellow-50 text-yellow-700 tracking-wider",
        };
    }

    if (booking.payment_status === "pending") {
        return {
            label: "Payment Pending",
            icon: Clock3,
            className: "bg-yellow-50 text-yellow-700 tracking-wider",
        };
    }

    if (booking.payment_status === "rejected") {
        return {
            label: "Payment Rejected",
            icon: XCircle,
            className: "bg-red-50 text-red-700 tracking-wider",
        };
    }

    return {
        label: "Expired",
        icon: XCircle,
        className: "bg-red-50 text-red-700 tracking-wider",
    };
};

const isFutureDateBooking = (booking: Booking) => {
    if (booking.status !== "confirmed") return false;

    const today = new Date().toLocaleDateString("en-CA");

    return booking.items?.some((item) => item.booking_date > today);
};

const isUpcomingBooking = (booking: Booking) => {
    if (booking.status !== "confirmed") return false;

    const now = new Date();

    return booking.items?.some((item) => {
        const [year, month, day] = item.booking_date.split("-").map(Number);

        const [hours, minutes] = item.time_slot.start_time
            .split(":")
            .map(Number);

        const bookingDateTime = new Date(year, month - 1, day, hours, minutes);

        return bookingDateTime > now;
    });
};

//admin

export default function MyBookings({
    bookings,
    totalBookings,
    upcomingCounts,
}: Props) {
    const bookingList = bookings.data;
    const { auth } = usePage<PageProps>().props;
    const [open, setOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => {
        setOpen(false);
        setUserMenuOpen(false);
    };

    const backUrl = auth.user?.role === "admin" ? "/admin/dashboard" : "/";

    const [selectedProof, setSelectedProof] = useState<string | null>(null);
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(
        null,
    );
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [selectedBookingForDelete, setSelectedBookingForDelete] = useState<
        number | null
    >(null);

    const [paymentProof, setPaymentProof] = useState<File | null>(null);

    const [bookingSearch, setBookingSearch] = useState("");
    const [bookingFilter, setBookingFilter] =
        useState<BookingFilter>("pending");
    const [viewedProofs, setViewedProofs] = useState<number[]>([]);
    const [isPaymentDetailsOpen, setIsPaymentDetailsOpen] = useState(false);
    const [isUploadingProof, setIsUploadingProof] = useState(false);
    const [selectedQR, setSelectedQR] = useState<"gcash" | "gotyme" | "bpi">(
        "gcash",
    );
    const [currentTime, setCurrentTime] = useState(Date.now());
    const [bookingDateFilter, setBookingDateFilter] = useState("");
    const [showCalendar, setShowCalendar] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            router.reload({
                only: ["bookings"],
            });
        }, 10000);

        return () => clearInterval(interval);
    }, []);

    const handleLogout = () => {
        closeMenu();

        router.post(
            "/logout",
            {},
            {
                onSuccess: () => {
                    toast.success("Logged out successfully", {
                        description:
                            "You have been safely signed out of your account.",
                    });
                },
            },
        );
    };

    const isAdmin = auth.user?.role === "admin";

    const filteredBookings = bookingList.filter((booking) => {
        if (bookingFilter === "confirmed") {
            if (!isUpcomingBooking(booking)) return false;
        } else if (bookingFilter === "upcoming") {
            if (!isFutureDateBooking(booking)) return false;
        } else if (
            bookingFilter !== "all" &&
            booking.status !== bookingFilter
        ) {
            return false;
        }

        if (bookingDateFilter) {
            const hasMatchingDate = booking.items?.some((item) => {
                const bookingDate = String(item.booking_date ?? "").slice(
                    0,
                    10,
                );

                return bookingDate === bookingDateFilter;
            });

            if (!hasMatchingDate) return false;
        }

        if (!bookingSearch.trim()) {
            return true;
        }

        const search = bookingSearch.trim().toLowerCase();

        const getDateSearchText = (value?: string | null): string => {
            if (!value) return "";

            const raw = String(value).trim();
            const parsed = new Date(
                /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00` : raw,
            );

            if (Number.isNaN(parsed.getTime())) return raw.toLowerCase();

            const fmt = (locale: string, options: Intl.DateTimeFormatOptions) =>
                parsed.toLocaleDateString(locale, options);

            return [
                raw,
                fmt("en-CA", {}), // 2026-12-11 (local date)
                formatDate(value), // December 11, 2026
                fmt("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                }), // Dec 11, 2026
                fmt("en-US", { month: "long", day: "numeric" }), // December 11
                fmt("en-US", { month: "short", day: "numeric" }), // Dec 11
                fmt("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                }), // 11 December 2026
                fmt("en-GB", { day: "numeric", month: "long" }), // 11 December
            ]
                .join(" | ")
                .toLowerCase();
        };

        return (
            booking.booking_reference?.toLowerCase().includes(search) ||
            booking.user?.name?.toLowerCase().includes(search) ||
            booking.customer_name?.toLowerCase().includes(search) ||
            booking.items?.some(
                (item) =>
                    item.court?.name?.toLowerCase().includes(search) ||
                    getDateSearchText(item.booking_date).includes(search),
            )
            // (booking.created_at &&
            //     new Date(booking.created_at)
            //         .toLocaleDateString("en-PH", {
            //             year: "numeric",
            //             month: "long",
            //             day: "numeric",
            //         })
            //         .toLowerCase()
            //         .includes(search))
        );
    });

    const pendingCount = bookingList.filter(
        (booking) => booking.status === "pending",
    ).length;

    const confirmedCount = bookingList.filter(
        (booking) => booking.status === "confirmed",
    ).length;

    const upcomingCount = bookingList.filter((booking) =>
        isFutureDateBooking(booking),
    ).length;

    // const upcomingCount = bookings.filter((booking) =>
    //     isUpcomingBooking(booking),
    // ).length;

    useEffect(() => {
        const interval = window.setInterval(() => {
            setCurrentTime(Date.now());
        }, 1000);

        return () => window.clearInterval(interval);
    }, []);
    return (
        <>
            <Head title="My Bookings" />

            <div className="min-h-screen bg-neutral-50">
                {/* Header */}
                <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 shadow-sm backdrop-blur-md">
                    <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                        {/* Logo */}
                        <Link
                            href={backUrl}
                            onClick={closeMenu}
                            className="group flex shrink-0 items-center"
                        >
                            <img
                                src="/logo.png"
                                alt="Court Avenue"
                                className="w-[90px] transition-opacity duration-200 group-hover:opacity-80 sm:w-[90px]"
                            />
                        </Link>

                        {/* Navigation Options Menu */}
                        <div className="relative">
                            {auth.user?.role === "admin" ? (
                                /* Admin Options Menu */
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setMenuOpen((prev) => !prev)
                                        }
                                        aria-label="Open user menu"
                                        aria-expanded={menuOpen}
                                        className="inline-flex items-center gap-2 rounded-full border border-black/20 bg-[#b91c1c] py-1 pl-2.5 pr-3 transition hover:bg-white[#b91c1g]"
                                    >
                                        {/* Logged-in user's initials */}
                                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-[#b91c1c] shadow-sm">
                                            {auth.user.name
                                                ?.trim()
                                                .split(/\s+/)
                                                .slice(0, 2)
                                                .map((name) =>
                                                    name[0].toUpperCase(),
                                                )
                                                .join("") || "U"}
                                        </div>

                                        <ChevronDown
                                            size={16}
                                            className={`text-white transition-transform duration-200 ${
                                                menuOpen ? "rotate-180" : ""
                                            }`}
                                        />
                                    </button>

                                    {menuOpen && (
                                        <>
                                            {/* Click Outside to Close */}
                                            <button
                                                type="button"
                                                aria-label="Close options menu"
                                                className="fixed inset-0 z-40 cursor-default"
                                                onClick={() =>
                                                    setMenuOpen(false)
                                                }
                                            />

                                            {/* Popup Menu */}
                                            <div className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-neutral-200 bg-white p-2 shadow-xl">
                                                {/* Dashboard */}
                                                <Link
                                                    href={backUrl}
                                                    onClick={() =>
                                                        setMenuOpen(false)
                                                    }
                                                    className="group flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-neutral-700 transition hover:bg-red-50 hover:text-[#b0002a]"
                                                >
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 transition group-hover:bg-red-100 group-hover:text-[#b0002a]">
                                                        <LayoutDashboard
                                                            size={18}
                                                        />
                                                    </div>

                                                    <div>
                                                        <p className="font-semibold">
                                                            Dashboard
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-neutral-500">
                                                            Return to dashboard
                                                        </p>
                                                    </div>
                                                </Link>

                                                {/* Book Walk-In */}
                                                <Link
                                                    href="/booking"
                                                    onClick={() =>
                                                        setMenuOpen(false)
                                                    }
                                                    className="group flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-neutral-700 transition hover:bg-red-50 hover:text-[#b0002a]"
                                                >
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#b0002a] transition group-hover:bg-red-100">
                                                        <CalendarDays
                                                            size={18}
                                                        />
                                                    </div>

                                                    <div>
                                                        <p className="font-semibold">
                                                            Book Walk-In
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-neutral-500">
                                                            Create a reservation
                                                        </p>
                                                    </div>
                                                </Link>
                                                <Link
                                                    href="/support/inbox"
                                                    onClick={() =>
                                                        setMenuOpen(false)
                                                    }
                                                    className="group flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-neutral-700 transition hover:bg-red-50 hover:text-[#b0002a]"
                                                >
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#b0002a] transition group-hover:bg-red-100">
                                                        <Inbox size={18} />
                                                    </div>

                                                    <div>
                                                        <p className="font-semibold">
                                                            Messages
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-neutral-500">
                                                            Manage customer
                                                            inquiries
                                                        </p>
                                                    </div>
                                                </Link>
                                                {/* Divider */}

                                                <div className="my-2 border-t border-neutral-100" />

                                                {/* Logout */}
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setMenuOpen(false);
                                                        handleLogout();
                                                    }}
                                                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors duration-200 hover:bg-red-50"
                                                >
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-500 transition-colors group-hover:bg-red-100 group-hover:text-[#b0002a]">
                                                        <LogOut size={19} />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sm font-bold text-neutral-700 transition-colors group-hover:text-[#b0002a]">
                                                            Log Out
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-neutral-500">
                                                            Sign out of your
                                                            account
                                                        </p>
                                                    </div>
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ) : (
                                /* User and Guest Button */
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setMenuOpen((prev) => !prev)
                                        }
                                        className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white py-1.5 pl-2 pr-3 text-sm font-semibold text-neutral-700 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-[#b0002a]"
                                    >
                                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#b91c1c] text-sm font-bold text-white">
                                            {auth.user?.name
                                                ? auth.user.name
                                                      .trim()
                                                      .split(/\s+/)
                                                      .slice(0, 2)
                                                      .map((name) =>
                                                          name[0].toUpperCase(),
                                                      )
                                                      .join("")
                                                : "UB"}
                                        </div>

                                        <ChevronDown
                                            size={16}
                                            className={`shrink-0 transition-transform duration-200 ${
                                                menuOpen ? "rotate-180" : ""
                                            }`}
                                        />
                                    </button>

                                    {menuOpen && (
                                        <>
                                            {/* Click Outside to Close */}
                                            <button
                                                type="button"
                                                aria-label="Close options menu"
                                                className="fixed inset-0 z-40 cursor-default"
                                                onClick={() =>
                                                    setMenuOpen(false)
                                                }
                                            />

                                            {/* Popup Menu */}
                                            <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl shadow-neutral-900/10">
                                                {/* Home */}
                                                <Link
                                                    href={backUrl}
                                                    onClick={() =>
                                                        setMenuOpen(false)
                                                    }
                                                    className="group flex items-center gap-3 rounded-xl px-3 py-3 transition-colors duration-200 hover:bg-red-50"
                                                >
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600 transition-colors group-hover:bg-red-100 group-hover:text-[#b0002a]">
                                                        <Home size={19} />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sm font-bold text-neutral-800 transition-colors group-hover:text-[#b0002a]">
                                                            Home
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-neutral-500">
                                                            Return to Home
                                                        </p>
                                                    </div>
                                                </Link>

                                                {/* Book a Court */}
                                                <Link
                                                    href="/booking"
                                                    onClick={() =>
                                                        setMenuOpen(false)
                                                    }
                                                    className="group flex items-center gap-3 rounded-xl px-3 py-3 transition-colors duration-200 hover:bg-red-50"
                                                >
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#b0002a] transition-colors group-hover:bg-[#b0002a] group-hover:text-white">
                                                        <CalendarDays
                                                            size={19}
                                                        />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sm font-bold text-neutral-800 transition-colors group-hover:text-[#b0002a]">
                                                            Book a Court
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-neutral-500">
                                                            Create a reservation
                                                        </p>
                                                    </div>
                                                </Link>

                                                <Link
                                                    href="/"
                                                    onClick={() =>
                                                        setMenuOpen(false)
                                                    }
                                                    className="group mt-1 flex items-center gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-red-50"
                                                >
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#b91c1c] transition-colors group-hover:bg-[#b91c1c] group-hover:text-white">
                                                        <ClipboardList
                                                            size={19}
                                                        />
                                                    </div>

                                                    <div className="min-w-0 leading-tight">
                                                        <p className="text-sm font-bold text-neutral-800 group-hover:text-[#b91c1c]">
                                                            Send an Inquiry
                                                        </p>

                                                        <p className="mt-1 text-[11px] font-medium text-neutral-500">
                                                            Ask admin a question
                                                        </p>
                                                    </div>
                                                </Link>

                                                {/* Divider */}
                                                <div className="my-2 border-t border-neutral-100" />

                                                {/* Logout */}
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setMenuOpen(false);
                                                        handleLogout();
                                                    }}
                                                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors duration-200 hover:bg-red-50"
                                                >
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-500 transition-colors group-hover:bg-red-100 group-hover:text-[#b0002a]">
                                                        <LogOut size={19} />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sm font-bold text-neutral-700 transition-colors group-hover:text-[#b0002a]">
                                                            Log Out
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-neutral-500">
                                                            Sign out of your
                                                            account
                                                        </p>
                                                    </div>
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Main */}
                <main className="-mt-5 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                    {/* Admin Booking Filters */}
                    {/* Booking Filters — Admin and User */}
                    <div className="mb-3 rounded-xl border border-neutral-200 bg-white p-2.5 shadow-sm sm:mb-5 sm:rounded-2xl sm:p-4">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <div>
                                <h2 className="text-xs font-bold text-neutral-900 sm:text-sm">
                                    {isAdmin
                                        ? "Manage Bookings"
                                        : "Find My Bookings"}
                                </h2>

                                <p className="mt-0.5 hidden text-[10px] text-neutral-500 sm:mt-1 sm:block sm:text-xs">
                                    {isAdmin
                                        ? "Search and filter transactions by booking status."
                                        : "Search your reservations or filter them by booking status."}
                                </p>
                            </div>
                        </div>

                        {/* Booking Status Filters */}
                        <div className="flex flex-wrap gap-1 sm:gap-2">
                            {(
                                [
                                    {
                                        label: "Pending",
                                        value: "pending",
                                        count: pendingCount,
                                    },
                                    // {
                                    //     label: "Confirmed",
                                    //     value: "confirmed",
                                    //     count: confirmedCount,
                                    // },
                                    {
                                        label: "Upcoming",
                                        value: "upcoming",
                                        count: upcomingCounts,
                                    },
                                    {
                                        label: "All Bookings",
                                        value: "all",
                                        count: totalBookings,
                                    },
                                ] as const
                            ).map((filter) => {
                                const active = bookingFilter === filter.value;

                                return (
                                    <button
                                        key={filter.value}
                                        type="button"
                                        onClick={() =>
                                            setBookingFilter(filter.value)
                                        }
                                        className={`tracking-wide inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold  sm:gap-2 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-xs ${
                                            active
                                                ? "border-[#b91c1c] bg-[#b91c1c] text-white shadow-sm"
                                                : "border-neutral-200 bg-white text-neutral-600 hover:border-red-200 hover:bg-red-50 hover:text-[#b91c1c]"
                                        }`}
                                    >
                                        {filter.label}

                                        <span
                                            className={`rounded-full px-2 py-0.5 text-[10px] sm:px-2 sm:text-[10px] tracking-widest ${
                                                active
                                                    ? "bg-white text-black"
                                                    : "bg-neutral-100 text-neutral-900"
                                            }`}
                                        >
                                            {filter.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Search Bookings */}

                        <div className="mt-2.5 sm:mt-3">
                            {/* Search and Calendar */}
                            <div className="flex w-full items-center gap-2">
                                {/* Search Input */}
                                <div className="relative min-w-0 flex-1">
                                    <Search
                                        size={16}
                                        className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
                                    />

                                    <input
                                        type="text"
                                        value={bookingSearch}
                                        onChange={(event) =>
                                            setBookingSearch(event.target.value)
                                        }
                                        placeholder={
                                            isAdmin
                                                ? "Search name, email, reference, or court..."
                                                : "Search booking reference or court..."
                                        }
                                        aria-label="Search bookings"
                                        className="h-9 w-full rounded-lg border border-neutral-200 bg-white pr-9 pl-9 text-xs text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#b91c1c] focus:ring-2 focus:ring-red-100 sm:h-10 sm:rounded-xl sm:text-sm"
                                        autoFocus
                                    />

                                    {bookingSearch && (
                                        <button
                                            type="button"
                                            onClick={() => setBookingSearch("")}
                                            aria-label="Clear booking search"
                                            className="absolute top-1/2 right-3 -translate-y-1/2 text-neutral-400 transition hover:text-[#b91c1c]"
                                        >
                                            <XCircle size={16} />
                                        </button>
                                    )}
                                </div>

                                {/* Calendar Date Filter */}
                                {/* Calendar Date Filter */}
                                {/* Calendar Date Filter */}
                                {/* <div className="relative flex shrink-0 items-center">
                                    <input
                                        id="booking-date-filter"
                                        type="date"
                                        value={bookingDateFilter}
                                        onChange={(event) =>
                                            setBookingDateFilter(
                                                event.target.value,
                                            )
                                        }
                                        aria-label="Search by date"
                                        className="sr-only"
                                    />

                                    <button
                                        type="button"
                                        aria-label="Search by date"
                                        title="Search by date"
                                        onClick={() => {
                                            const dateInput =
                                                document.getElementById(
                                                    "booking-date-filter",
                                                ) as HTMLInputElement | null;

                                            if (dateInput?.showPicker) {
                                                dateInput.showPicker();
                                            } else {
                                                dateInput?.focus();
                                                dateInput?.click();
                                            }
                                        }}
                                        className={`flex h-9 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition sm:h-10 sm:gap-2 sm:px-3 sm:text-sm ${
                                            bookingDateFilter
                                                ? "border-red-200 bg-red-50 text-[#b91c1c]"
                                                : "border-neutral-200 bg-white text-neutral-600 hover:border-red-200 hover:bg-red-50 hover:text-[#b91c1c]"
                                        }`}
                                    >
                                        <CalendarDays size={17} />
                                    </button>
                                </div> */}

                                {/* Calendar Date Filter */}
                                {isAdmin && (
                                    <>
                                        <div className="relative shrink-0">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowCalendar(true)
                                                }
                                                aria-label="Search bookings by date"
                                                className={`flex h-9 w-9 items-center justify-center rounded-lg border transition sm:h-10 sm:w-10 ${
                                                    bookingDateFilter
                                                        ? "border-red-200 bg-red-50 text-[#b91c1c]"
                                                        : "border-neutral-200 bg-white text-neutral-600 hover:border-red-200 hover:bg-red-50"
                                                }`}
                                            >
                                                <CalendarDays size={17} />
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Selected Date Indicator */}
                            {bookingDateFilter && (
                                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500">
                                    <span>
                                        Showing bookings for{" "}
                                        <span className="font-semibold text-neutral-800">
                                            {formatDate(bookingDateFilter)}
                                        </span>
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => setBookingDateFilter("")}
                                        className="font-semibold text-[#b91c1c] hover:underline"
                                    >
                                        Clear date
                                    </button>
                                </div>
                            )}

                            {/* Responsive Calendar Modal */}
                            {showCalendar && (
                                <div
                                    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
                                    onClick={() => setShowCalendar(false)}
                                >
                                    <div
                                        className="w-full max-w-[360px] rounded-2xl bg-white p-5 shadow-2xl"
                                        onClick={(event) =>
                                            event.stopPropagation()
                                        }
                                    >
                                        <div className="mb-4 flex items-center justify-between">
                                            <div>
                                                <h3 className="text-sm font-bold text-neutral-900">
                                                    Filter Bookings by Date
                                                </h3>
                                                <p className="mt-1 text-xs text-neutral-500">
                                                    Select a booking date
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowCalendar(false)
                                                }
                                                className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100"
                                                aria-label="Close calendar"
                                            >
                                                <X size={18} />
                                            </button>
                                        </div>

                                        <Calendar
                                            calendarType="gregory"
                                            locale="en-US"
                                            value={
                                                bookingDateFilter
                                                    ? new Date(
                                                          ...(bookingDateFilter
                                                              .split("-")
                                                              .map(Number)
                                                              .map(
                                                                  (
                                                                      value,
                                                                      index,
                                                                  ) =>
                                                                      index ===
                                                                      1
                                                                          ? value -
                                                                            1
                                                                          : value,
                                                              ) as [
                                                              number,
                                                              number,
                                                              number,
                                                          ]),
                                                      )
                                                    : null
                                            }
                                            onChange={(value) => {
                                                if (value instanceof Date) {
                                                    const year =
                                                        value.getFullYear();
                                                    const month = String(
                                                        value.getMonth() + 1,
                                                    ).padStart(2, "0");
                                                    const day = String(
                                                        value.getDate(),
                                                    ).padStart(2, "0");

                                                    setBookingDateFilter(
                                                        `${year}-${month}-${day}`,
                                                    );

                                                    setShowCalendar(false);
                                                }
                                            }}
                                            className="court-calendar text-neutral-800"
                                        />

                                        <div className="mt-4 flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setBookingDateFilter("");
                                                    setShowCalendar(false);
                                                }}
                                                className="flex-1 rounded-lg border border-neutral-200 py-2.5 text-xs font-semibold text-neutral-600"
                                            >
                                                Clear Date
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowCalendar(false)
                                                }
                                                className="flex-1 rounded-lg bg-[#b91c1c] py-2.5 text-xs font-semibold text-white"
                                            >
                                                Done
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {filteredBookings.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-[#b0002a]">
                                <CalendarDays size={25} />
                            </div>

                            <h2 className="mt-5 text-lg font-bold text-neutral-900">
                                {bookingSearch.trim()
                                    ? "No matching bookings"
                                    : bookingFilter !== "all"
                                      ? `No ${bookingFilter} bookings`
                                      : "No bookings yet"}
                            </h2>

                            <p className="mx-auto mt-2 max-w-md text-sm text-neutral-500">
                                {isAdmin && bookingSearch.trim()
                                    ? "No bookings match your search. Try a different name, email, or booking reference."
                                    : isAdmin && bookingFilter !== "all"
                                      ? `There are currently no ${bookingFilter} bookings to display.`
                                      : isAdmin
                                        ? "No booking transactions have been made."
                                        : "You don't have any court reservations yet. Find an available court and make your first booking."}
                            </p>

                            <Link
                                href="/booking"
                                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#b0002a] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#920024]"
                            >
                                <CalendarDays size={17} />
                                {auth.user?.role === "admin"
                                    ? "Book Walk-in"
                                    : "Book a Court"}
                            </Link>
                        </div>
                    ) : (
                        <div className="max-h-[calc(100vh-230px)] overflow-y-auto pr-2">
                            <div className="space-y-5">
                                {filteredBookings.map((booking) => {
                                    const status = getStatus(booking);
                                    const StatusIcon = status.icon;

                                    const paymentStatus =
                                        getPaymentStatus(booking);
                                    const PaymentStatusIcon =
                                        paymentStatus.icon;

                                    const expiresAt = booking.expires_at
                                        ? new Date(booking.expires_at).getTime()
                                        : null;

                                    const showCountdown =
                                        booking.status === "pending" &&
                                        booking.payment_status === "pending" &&
                                        expiresAt !== null &&
                                        Number.isFinite(expiresAt);

                                    const remainingSeconds = showCountdown
                                        ? Math.max(
                                              0,
                                              Math.floor(
                                                  (expiresAt - currentTime) /
                                                      1000,
                                              ),
                                          )
                                        : 0;

                                    const isExpired =
                                        showCountdown && remainingSeconds <= 0;

                                    const minutes = Math.floor(
                                        remainingSeconds / 60,
                                    );
                                    const seconds = remainingSeconds % 60;

                                    const countdownLabel = isExpired
                                        ? "Expired"
                                        : `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")} left`;

                                    const countdownClass = isExpired
                                        ? "bg-red-100 text-red-700"
                                        : remainingSeconds <= 60
                                          ? "bg-red-50 text-red-600"
                                          : "bg-yellow-50 text-yellow-700";

                                    const now = new Date();

                                    const isPastBooking =
                                        (booking.items?.length ?? 0) > 0 &&
                                        booking.items.every((item) => {
                                            if (
                                                !item.time_slot?.end_time ||
                                                !item.booking_date
                                            ) {
                                                return false;
                                            }

                                            const bookingDate =
                                                item.booking_date.slice(0, 10);

                                            const endDateTime = new Date(
                                                `${bookingDate}T${item.time_slot.end_time}+08:00`,
                                            );

                                            return (
                                                endDateTime.getTime() <
                                                now.getTime()
                                            );
                                        });

                                    return (
                                        <div
                                            key={booking.id}
                                            className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
                                        >
                                            {/* Booking header */}
                                            <div className="border-b border-neutral-100 bg-white px-4 py-4 sm:px-6">
                                                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                                    {/* Booking Details */}
                                                    <div className="flex min-w-0 items-start gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#b91c1c] ring-1 ring-inset ring-red-100">
                                                            <ReceiptText
                                                                size={19}
                                                            />
                                                        </div>

                                                        <div className="min-w-0 flex-1">
                                                            {/* Reference */}
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-700">
                                                                    Booking
                                                                    Reference
                                                                </p>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        navigator.clipboard.writeText(
                                                                            booking.booking_reference,
                                                                        )
                                                                    }
                                                                    title="Click to copy booking reference"
                                                                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-neutral-400 transition hover:text-[#b91c1c]"
                                                                >
                                                                    <Copy
                                                                        size={
                                                                            11
                                                                        }
                                                                    />
                                                                    Copy
                                                                </button>
                                                            </div>

                                                            <div className="mt-1 flex flex-wrap items-center gap-2">
                                                                <p className="break-all text-sm font-extrabold tracking-wide text-[#b91c1c]">
                                                                    {
                                                                        booking.booking_reference
                                                                    }
                                                                </p>

                                                                {/* Desktop countdown */}
                                                                {showCountdown && (
                                                                    <div
                                                                        className={`hidden sm:inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold tracking-widest tabular-nums ${countdownClass}`}
                                                                    >
                                                                        <Clock className="h-3 w-3" />
                                                                        {
                                                                            countdownLabel
                                                                        }
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* Booking Date */}
                                                            <div className="mt-3 flex font-bold items-center gap-1.5 text-[10px] text-neutral-700">
                                                                <span>
                                                                    Booked on{" "}
                                                                    {formatDateTime(
                                                                        booking.created_at,
                                                                    )}
                                                                </span>
                                                            </div>

                                                            {/* Booked By */}
                                                            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
                                                                <div className="flex items-center gap-1.5">
                                                                    <span className="text-[10px] font-bold tracking-wider text-neutral-700">
                                                                        Booked
                                                                        By:
                                                                    </span>

                                                                    <span
                                                                        className={`font-semibold tracking-wide text-neutral-800 ${
                                                                            isAdmin
                                                                                ? "text-[10px]"
                                                                                : "text-[11px]"
                                                                        }`}
                                                                    >
                                                                        {booking
                                                                            .user
                                                                            ?.name ??
                                                                            "Unknown Booker"}
                                                                    </span>
                                                                </div>

                                                                <span className="hidden h-3 w-px bg-neutral-200 sm:block" />

                                                                <div className="flex min-w-0 items-center gap-1.5 text-neutral-500">
                                                                    <Mail className="h-3 w-3 shrink-0" />
                                                                    <span className="break-all text-[10px] sm:text-xs">
                                                                        {booking
                                                                            .user
                                                                            ?.email ??
                                                                            "Email unavailable"}
                                                                    </span>
                                                                </div>

                                                                <span className="hidden h-3 w-px bg-neutral-200 sm:block" />

                                                                <div className="flex items-center gap-1.5 text-neutral-500">
                                                                    <Phone className="h-3 w-3 shrink-0" />
                                                                    <span className="text-[10px] sm:text-xs">
                                                                        {booking
                                                                            .user
                                                                            ?.phone_number ??
                                                                            "Phone unavailable"}
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            {/* Mobile countdown */}
                                                            {showCountdown && (
                                                                <div
                                                                    className={`mt-2 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold tracking-widest tabular-nums sm:hidden ${countdownClass}`}
                                                                >
                                                                    <Clock className="h-3 w-3" />
                                                                    {
                                                                        countdownLabel
                                                                    }
                                                                </div>
                                                            )}

                                                            {/* Walk-in Customer — only for confirmed, paid bookings without payment proof */}
                                                            {booking.status ===
                                                                "confirmed" &&
                                                                booking.payment_status ===
                                                                    "paid" &&
                                                                !booking.payment_proof &&
                                                                booking.customer_name && (
                                                                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                                                                        <span className="text-[10px] font-bold tracking-wider text-neutral-700">
                                                                            Walk-in
                                                                            Customer:
                                                                        </span>

                                                                        <span className="underline break-words text-xs font-semibold text-neutral-800">
                                                                            {
                                                                                booking.customer_name
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                )}
                                                        </div>
                                                    </div>

                                                    {/* Booking Status */}
                                                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                                                        <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-700 sm:hidden">
                                                            Booking Status
                                                        </span>

                                                        <span
                                                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold ring-1 ring-inset ${
                                                                status.className
                                                            } ${
                                                                booking.status ===
                                                                "confirmed"
                                                                    ? "ring-green-200"
                                                                    : booking.status ===
                                                                        "pending"
                                                                      ? "ring-yellow-200"
                                                                      : "ring-red-200"
                                                            }`}
                                                        >
                                                            <StatusIcon
                                                                size={12}
                                                            />
                                                            {status.label}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Booking items */}
                                            {/* Booking items */}
                                            <div className="divide-y divide-neutral-100">
                                                {booking.items.map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className="px-4 py-4 sm:px-6"
                                                    >
                                                        <div className="flex items-start justify-between gap-3 sm:items-center">
                                                            {/* Court and schedule details */}
                                                            {/* Court and schedule details */}
                                                            <div className="flex min-w-0 flex-1 items-start gap-2">
                                                                <MapPin
                                                                    size={15}
                                                                    className="mt-0.5 shrink-0 text-[#b91c1c]"
                                                                />

                                                                <div className="min-w-0 flex-1">
                                                                    {/* Court name and superscript price */}
                                                                    <div className="flex flex-wrap items-start gap-x-2">
                                                                        <p className="text-sm font-bold text-neutral-900">
                                                                            {
                                                                                item
                                                                                    .court
                                                                                    .name
                                                                            }
                                                                        </p>

                                                                        <span className="tracking-wider relative -top-1 inline-flex h-6 items-center justify-center rounded-full bg-red-50 px-2 text-[9px] font-extrabold tabular-nums text-[#b91c1c] ring-1 ring-inset ring-red-100">
                                                                            {formatCurrency(
                                                                                item.price,
                                                                            )}
                                                                        </span>
                                                                    </div>

                                                                    {/* Date and time aligned with court name */}
                                                                    <div className="mt-2 flex flex-nowrap items-center justify-between gap-2 whitespace-nowrap text-[12px] font-semibold tracking-wider text-neutral-700 sm:justify-start sm:gap-4 sm:text-sm">
                                                                        <span className="inline-flex shrink-0 items-center gap-1">
                                                                            <CalendarDays
                                                                                size={
                                                                                    12
                                                                                }
                                                                                className="shrink-0 text-neutral-700"
                                                                            />
                                                                            {formatDate(
                                                                                item.booking_date,
                                                                            )}
                                                                        </span>

                                                                        <span className="inline-flex shrink-0 items-center gap-1">
                                                                            <Clock3
                                                                                size={
                                                                                    12
                                                                                }
                                                                                className="shrink-0 text-neutral-700"
                                                                            />
                                                                            {formatTime(
                                                                                item
                                                                                    .time_slot
                                                                                    .start_time,
                                                                            )}
                                                                            {
                                                                                " – "
                                                                            }
                                                                            {formatTime(
                                                                                item
                                                                                    .time_slot
                                                                                    .end_time,
                                                                            )}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Payment details */}
                                            <div className="border-t border-neutral-100 bg-white px-4 py-4 sm:px-6">
                                                <div className="grid grid-cols-2 items-center gap-4 sm:flex sm:flex-wrap sm:gap-x-5 sm:gap-y-3">
                                                    {/* Total */}
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-700">
                                                            Total Amount
                                                        </p>
                                                        <p className="mt-1 text-sm font-black tracking-wider text-neutral-900 sm:text-base">
                                                            {formatCurrency(
                                                                booking.total,
                                                            )}
                                                        </p>
                                                    </div>

                                                    {/* Payment Status */}
                                                    <div className="min-w-0 sm:border-l sm:border-neutral-200 sm:pl-5">
                                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-700">
                                                            Payment Status
                                                        </p>
                                                        <div
                                                            className={`mt-1 inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${paymentStatus.className}`}
                                                        >
                                                            <PaymentStatusIcon
                                                                size={12}
                                                            />
                                                            <span className="break-words">
                                                                {
                                                                    paymentStatus.label
                                                                }
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Payment Proof Uploaded */}
                                                    {booking.payment_proof && (
                                                        <div className="col-span-2 flex w-full flex-col gap-2 sm:col-span-1 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setViewedProofs(
                                                                        (
                                                                            previous,
                                                                        ) =>
                                                                            previous.includes(
                                                                                booking.id,
                                                                            )
                                                                                ? previous
                                                                                : [
                                                                                      ...previous,
                                                                                      booking.id,
                                                                                  ],
                                                                    );

                                                                    setSelectedProof(
                                                                        `/storage/${booking.payment_proof}`,
                                                                    );
                                                                }}
                                                                className="tracking-wider inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[11px] font-bold text-neutral-700 transition hover:border-[#b91c1c] hover:text-[#b91c1c] sm:w-auto"
                                                            >
                                                                <Receipt
                                                                    size={14}
                                                                    className="shrink-0"
                                                                />
                                                                View Proof of
                                                                Payment
                                                            </button>
                                                        </div>
                                                    )}

                                                    {booking.status ===
                                                        "confirmed" &&
                                                        booking.payment_status ===
                                                            "paid" && (
                                                            <div className="col-span-2 flex w-full flex-col gap-2 sm:col-span-1 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                                                                {auth.user
                                                                    ?.role ===
                                                                "admin" ? (
                                                                    booking.payment_proof ? (
                                                                        <p className="text-xs leading-relaxed text-neutral-700 sm:col-span-2">
                                                                            <span className="font-semibold tracking-wider text-green-700">
                                                                                Receipt
                                                                                Verified!
                                                                            </span>
                                                                            <br />
                                                                            You
                                                                            have
                                                                            verified
                                                                            the
                                                                            payment
                                                                            receipt
                                                                            for
                                                                            this
                                                                            booking.
                                                                            The
                                                                            booking
                                                                            is
                                                                            marked
                                                                            as
                                                                            paid
                                                                            and
                                                                            confirmed.
                                                                        </p>
                                                                    ) : (
                                                                        <p className="text-xs leading-relaxed text-neutral-700 sm:col-span-2">
                                                                            <span className="font-semibold tracking-wider text-blue-700">
                                                                                Walk-In
                                                                                Booking
                                                                            </span>
                                                                            <br />
                                                                            You
                                                                            created
                                                                            this
                                                                            walk-in
                                                                            booking
                                                                            directly.
                                                                            No
                                                                            payment
                                                                            receipt
                                                                            was
                                                                            uploaded
                                                                            for
                                                                            this
                                                                            booking.
                                                                        </p>
                                                                    )
                                                                ) : (
                                                                    <p className="text-xs leading-relaxed text-neutral-700 sm:col-span-2">
                                                                        <span className="font-semibold text-[#b91c1c]">
                                                                            Thank
                                                                            you
                                                                            for
                                                                            booking
                                                                            with
                                                                            Court
                                                                            Avenue!
                                                                        </span>
                                                                        <br />
                                                                        Please
                                                                        present
                                                                        your
                                                                        booking
                                                                        reference
                                                                        to the
                                                                        front
                                                                        desk
                                                                        upon
                                                                        arrival
                                                                        for
                                                                        check-in.
                                                                        Enjoy
                                                                        your
                                                                        game!
                                                                    </p>
                                                                )}
                                                            </div>
                                                        )}

                                                    {isAdmin &&
                                                        booking.status ===
                                                            "confirmed" &&
                                                        booking.payment_status ===
                                                            "paid" &&
                                                        booking.paid_at !==
                                                            null && (
                                                            <div className="col-span-2 flex w-full items-center sm:col-span-1 sm:w-auto">
                                                                {isPastBooking ? (
                                                                    <span className="tracking-wider inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm">
                                                                        <span className="flex size-5 items-center justify-center rounded-full bg-emerald-100">
                                                                            <CheckCircle2
                                                                                size={
                                                                                    13
                                                                                }
                                                                                className="text-emerald-600"
                                                                            />
                                                                        </span>
                                                                        Game
                                                                        Played
                                                                    </span>
                                                                ) : (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            if (
                                                                                !window.confirm(
                                                                                    `Are you sure to cancel this approved booking ${booking.booking_reference}?`,
                                                                                )
                                                                            ) {
                                                                                return;
                                                                            }

                                                                            router.delete(
                                                                                `/booking/my-bookings/${booking.id}/cancel`,
                                                                                {
                                                                                    preserveScroll: true,
                                                                                },
                                                                            );
                                                                        }}
                                                                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-[11px] font-bold tracking-widest text-[#b91c1c] transition hover:bg-red-50 disabled:cursor-not-allowed sm:w-auto"
                                                                    >
                                                                        <Trash2
                                                                            size={
                                                                                14
                                                                            }
                                                                        />
                                                                        Cancel
                                                                        this
                                                                        Booking
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}

                                                    {/* Admin Booking Actions */}
                                                    {isAdmin &&
                                                        booking.status ===
                                                            "pending" &&
                                                        booking.payment_proof &&
                                                        booking.payment_status ===
                                                            "awaiting_confirmation" && (
                                                            <div className="col-span-2 flex justify-end border-t border-neutral-100 pt-3 sm:col-span-2 sm:ml-auto sm:border-0 sm:pt-0">
                                                                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-2">
                                                                    {/* Confirm Payment */}
                                                                    <button
                                                                        type="button"
                                                                        disabled={
                                                                            !viewedProofs.includes(
                                                                                booking.id,
                                                                            )
                                                                        }
                                                                        onClick={() => {
                                                                            if (
                                                                                !viewedProofs.includes(
                                                                                    booking.id,
                                                                                )
                                                                            )
                                                                                return;

                                                                            if (
                                                                                !window.confirm(
                                                                                    `Verify payment for booking ${booking.booking_reference}?`,
                                                                                )
                                                                            ) {
                                                                                return;
                                                                            }

                                                                            router.patch(
                                                                                `/bookings/${booking.id}/verify-payment`,
                                                                                {},
                                                                                {
                                                                                    preserveScroll: true,
                                                                                },
                                                                            );
                                                                        }}
                                                                        className="tracking-widest inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400 sm:w-auto"
                                                                    >
                                                                        <CheckCircle2
                                                                            size={
                                                                                14
                                                                            }
                                                                        />
                                                                        Confirm
                                                                        Payment
                                                                    </button>

                                                                    {/* Reject Booking */}
                                                                    <button
                                                                        type="button"
                                                                        disabled={
                                                                            !viewedProofs.includes(
                                                                                booking.id,
                                                                            )
                                                                        }
                                                                        onClick={() => {
                                                                            if (
                                                                                !viewedProofs.includes(
                                                                                    booking.id,
                                                                                )
                                                                            )
                                                                                return;

                                                                            if (
                                                                                !window.confirm(
                                                                                    `Reject booking ${booking.booking_reference} due to incorrect or invalid payment proof?`,
                                                                                )
                                                                            ) {
                                                                                return;
                                                                            }

                                                                            router.delete(
                                                                                `/booking/my-bookings/${booking.id}/reject`,
                                                                                {
                                                                                    preserveScroll: true,
                                                                                },
                                                                            );
                                                                        }}
                                                                        className="tracking-widest inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-[11px] font-bold text-[#b91c1c] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-400 sm:w-auto"
                                                                    >
                                                                        <Trash2
                                                                            size={
                                                                                14
                                                                            }
                                                                        />
                                                                        Reject
                                                                        Booking
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )}

                                                    {/* User Cancel Booking */}
                                                    {!isAdmin &&
                                                        booking.status ===
                                                            "pending" &&
                                                        !booking.payment_proof && (
                                                            <div className="col-span-2 flex justify-end border-t border-neutral-100 pt-3 sm:col-span-2 sm:ml-auto sm:border-0 sm:pt-0">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        if (
                                                                            !window.confirm(
                                                                                `Cancel booking ${booking.booking_reference}? This action cannot be undone.`,
                                                                            )
                                                                        ) {
                                                                            return;
                                                                        }

                                                                        router.delete(
                                                                            `/booking/my-bookings/${booking.id}/cancel`,
                                                                            {
                                                                                preserveScroll: true,
                                                                            },
                                                                        );
                                                                    }}
                                                                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-[11px] font-bold text-[#b91c1c] transition hover:bg-red-50 sm:w-auto"
                                                                >
                                                                    <Trash2
                                                                        size={
                                                                            14
                                                                        }
                                                                    />
                                                                    Cancel
                                                                    Booking
                                                                </button>
                                                            </div>
                                                        )}

                                                    {isAdmin &&
                                                        booking.status ===
                                                            "pending" &&
                                                        booking.payment_status ===
                                                            "pending" &&
                                                        booking.paid_at ===
                                                            null && (
                                                            <div className="col-span-2 flex w-full flex-col gap-2 sm:col-span-1 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                                                                {/* Payment Upload Status */}
                                                                <div className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700">
                                                                    <Clock className="h-4 w-4 shrink-0" />
                                                                    <span>
                                                                        Customer
                                                                        is
                                                                        preparing
                                                                        to
                                                                        upload
                                                                        payment
                                                                        proof.
                                                                    </span>
                                                                </div>

                                                                {/* Cancel Booking Button */}
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        if (
                                                                            !window.confirm(
                                                                                `Are you sure you want to cancel booking ${booking.booking_reference}?`,
                                                                            )
                                                                        ) {
                                                                            return;
                                                                        }

                                                                        router.delete(
                                                                            `/booking/my-bookings/${booking.id}/cancel`,
                                                                            {
                                                                                preserveScroll: true,
                                                                            },
                                                                        );
                                                                    }}
                                                                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-[11px] font-bold tracking-widest text-[#b91c1c] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-400 sm:w-auto"
                                                                >
                                                                    <Trash2
                                                                        size={
                                                                            14
                                                                        }
                                                                    />
                                                                    Cancel this
                                                                    Booking
                                                                </button>
                                                            </div>
                                                        )}

                                                    {/* Pending Payment Notice / User Upload */}
                                                    {booking.status ===
                                                        "pending" &&
                                                        !isAdmin &&
                                                        !booking.payment_proof && (
                                                            <div className="col-span-2 flex flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:flex-1">
                                                                {/* Payment Status */}
                                                                <div className="flex min-w-0 items-center gap-2">
                                                                    <Clock3
                                                                        size={
                                                                            15
                                                                        }
                                                                        className={
                                                                            isAdmin
                                                                                ? "shrink-0 text-blue-600"
                                                                                : "shrink-0 text-amber-600"
                                                                        }
                                                                    />

                                                                    <span className="text-xs font-medium text-neutral-600">
                                                                        {isAdmin
                                                                            ? "Waiting for payment receipt"
                                                                            : "Payment proof required"}
                                                                    </span>
                                                                </div>

                                                                {/* Payment Details Button */}
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setIsPaymentDetailsOpen(
                                                                            true,
                                                                        )
                                                                    }
                                                                    className="flex w-full items-center justify-between gap-3 rounded-lg border border-red-200 bg-white p-2.5 text-left transition hover:border-[#b91c1c] hover:bg-red-50"
                                                                >
                                                                    <div className="flex min-w-0 items-center gap-2.5">
                                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#b91c1c]">
                                                                            <QrCode className="h-[18px] w-[18px]" />
                                                                        </div>

                                                                        <div className="min-w-0">
                                                                            <p className="text-xs font-semibold leading-5 text-gray-900">
                                                                                Court
                                                                                Avenue
                                                                                Payment
                                                                                Details
                                                                            </p>

                                                                            <p className="text-[11px] leading-4 text-gray-500">
                                                                                View
                                                                                bank
                                                                                account
                                                                                and
                                                                                QR
                                                                                payment
                                                                                codes
                                                                            </p>
                                                                        </div>
                                                                    </div>

                                                                    <ExternalLink className="h-4 w-4 shrink-0 text-[#b91c1c]" />
                                                                </button>

                                                                {/* Upload Proof Button */}
                                                                {!isAdmin && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setSelectedBooking(
                                                                                booking,
                                                                            );
                                                                            setPaymentProof(
                                                                                null,
                                                                            );
                                                                        }}
                                                                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#b91c1c] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#991b1b] sm:w-auto sm:self-end"
                                                                    >
                                                                        <Receipt
                                                                            size={
                                                                                14
                                                                            }
                                                                        />
                                                                        Upload
                                                                        Payment
                                                                        Proof
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}

                                                    {/* Awaiting Confirmation */}
                                                    {!isAdmin &&
                                                        booking.payment_proof &&
                                                        booking.payment_status ===
                                                            "awaiting_confirmation" && (
                                                            <div className="tracking-wider col-span-2 flex flex-col gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 text-[10px] text-amber-800 sm:col-span-1">
                                                                <div className="flex items-center gap-2 font-semibold">
                                                                    <Clock3
                                                                        size={
                                                                            13
                                                                        }
                                                                        className="shrink-0 text-amber-600"
                                                                    />
                                                                    Booking
                                                                    Under
                                                                    Verification
                                                                </div>

                                                                <p className="leading-relaxed text-amber-700">
                                                                    Your payment
                                                                    proof has
                                                                    been
                                                                    submitted
                                                                    successfully.
                                                                    Your booking
                                                                    is now
                                                                    undergoing
                                                                    verification
                                                                    by our admin
                                                                    team. Please
                                                                    allow some
                                                                    time for the
                                                                    review
                                                                    process. You
                                                                    will be
                                                                    notified
                                                                    once your
                                                                    booking is
                                                                    confirmed.
                                                                </p>
                                                            </div>
                                                        )}
                                                    {/* Cancel / Reject Booking */}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Pagination */}
                    {isAdmin && bookings.total > 0 && (
                        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
                            <p className="text-xs text-neutral-500">
                                Showing{" "}
                                <span className="font-semibold text-neutral-800">
                                    {bookings.from ?? 0}–{bookings.to ?? 0}
                                </span>{" "}
                                of{" "}
                                <span className="font-semibold text-neutral-800">
                                    {bookings.total}
                                </span>{" "}
                                bookings
                                <span className="mx-1">·</span>
                                Page {bookings.current_page} of{" "}
                                {bookings.last_page}
                            </p>

                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    disabled={!bookings.prev_page_url}
                                    onClick={() =>
                                        bookings.prev_page_url &&
                                        router.visit(bookings.prev_page_url, {
                                            preserveState: true,
                                            preserveScroll: true,
                                        })
                                    }
                                    className="rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Previous
                                </button>

                                <button
                                    type="button"
                                    disabled={!bookings.next_page_url}
                                    onClick={() =>
                                        bookings.next_page_url &&
                                        router.visit(bookings.next_page_url, {
                                            preserveState: true,
                                            preserveScroll: true,
                                        })
                                    }
                                    className="rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* Upload Payment Proof Modal */}
            {selectedBooking && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
                    onClick={() => {
                        setSelectedBooking(null);
                        setPaymentProof(null);
                    }}
                >
                    <div
                        className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
                            <div>
                                <h3 className="text-sm font-bold text-neutral-900">
                                    Upload Payment Proof
                                </h3>

                                <p className="mt-0.5 text-[11px] text-neutral-500">
                                    {selectedBooking.booking_reference}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedBooking(null);
                                    setPaymentProof(null);
                                }}
                                className="flex h-8 w-8 items-center justify-center rounded-full text-xl text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
                                aria-label="Close upload payment proof"
                            >
                                ×
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="space-y-4 p-5">
                            {/* Booking Reference */}
                            <div>
                                <p className="text-xs font-semibold text-neutral-600">
                                    Booking Reference
                                </p>

                                <p className="mt-1 text-sm font-bold tracking-wide text-neutral-900">
                                    {selectedBooking.booking_reference}
                                </p>
                            </div>

                            {/* Total */}
                            <div>
                                <p className="text-xs font-semibold text-neutral-600">
                                    Total Amount
                                </p>

                                <p className="mt-1 text-lg font-black text-[#b0002a]">
                                    {formatCurrency(selectedBooking.total)}
                                </p>
                            </div>

                            {/* File Upload */}
                            <div>
                                <label
                                    htmlFor="payment-proof"
                                    className="text-xs font-semibold text-neutral-700"
                                >
                                    Payment Receipt
                                </label>

                                <input
                                    id="payment-proof"
                                    type="file"
                                    accept="image/*"
                                    onChange={(event) => {
                                        setPaymentProof(
                                            event.target.files?.[0] ?? null,
                                        );
                                    }}
                                    className="mt-2 block w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#b0002a] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white hover:file:bg-[#920024]"
                                />

                                {paymentProof && (
                                    <p className="mt-2 text-[11px] text-neutral-500">
                                        Selected: {paymentProof.name}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="flex justify-end gap-2 border-t border-neutral-200 px-5 py-4">
                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedBooking(null);
                                    setPaymentProof(null);
                                }}
                                className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-bold text-neutral-700 transition hover:bg-neutral-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={!paymentProof || isUploadingProof}
                                onClick={() => {
                                    if (
                                        !paymentProof ||
                                        !selectedBooking ||
                                        isUploadingProof
                                    ) {
                                        return;
                                    }

                                    setIsUploadingProof(true);

                                    router.post(
                                        "/booking/my-bookings/payment-proof",
                                        {
                                            booking_id: selectedBooking.id,
                                            payment_proof: paymentProof,
                                        },
                                        {
                                            forceFormData: true,
                                            onSuccess: () => {
                                                setSelectedBooking(null);
                                                setPaymentProof(null);
                                            },
                                            onFinish: () => {
                                                setIsUploadingProof(false);
                                            },
                                        },
                                    );
                                }}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#b0002a] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#920024] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isUploadingProof ? (
                                    <>
                                        <LoaderCircle className="h-4 w-4 animate-spin" />
                                        Uploading Proof...
                                    </>
                                ) : (
                                    <>
                                        <Receipt size={14} />
                                        Upload Payment Proof
                                    </>
                                )}
                            </button>

                            {/* <button
                                type="button"
                                disabled={!paymentProof}
                                onClick={() => {
                                    if (!paymentProof || !selectedBooking)
                                        return;

                                    router.post(
                                        "/booking/my-bookings/payment-proof",
                                        {
                                            booking_id: selectedBooking.id,
                                            payment_proof: paymentProof,
                                        },
                                        {
                                            forceFormData: true,
                                            onSuccess: () => {
                                                setSelectedBooking(null);
                                                setPaymentProof(null);
                                            },
                                        },
                                    );
                                }}
                                className="rounded-lg bg-[#b0002a] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#920024] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Upload Payment Proof
                            </button> */}
                        </div>
                    </div>
                </div>
            )}

            {/* Payment Proof Modal */}
            {selectedProof && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
                    onClick={() => setSelectedProof(null)}
                >
                    <div
                        className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 sm:px-5">
                            <div>
                                <h3 className="text-sm font-bold text-neutral-900">
                                    Payment Proof
                                </h3>

                                <p className="mt-0.5 text-[11px] text-neutral-500">
                                    Uploaded payment receipt
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedProof(null)}
                                className="flex h-8 w-8 items-center justify-center rounded-full text-xl text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
                                aria-label="Close payment proof"
                            >
                                ×
                            </button>
                        </div>

                        {/* Image */}
                        <div className="flex max-h-[75vh] items-center justify-center overflow-auto bg-neutral-100 p-3 sm:p-5">
                            <img
                                src={selectedProof}
                                alt="Payment proof"
                                className="max-h-[70vh] max-w-full rounded-lg object-contain"
                            />
                        </div>

                        {/* Modal Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 px-4 py-3 sm:px-5">
                            {/* Open Image in New Tab */}
                            <a
                                href={selectedProof}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-bold text-neutral-700 transition hover:border-[#b0002a] hover:text-[#b0002a]"
                            >
                                <ExternalLink size={14} />
                                Enlarge Image
                            </a>

                            {/* Close Button */}
                            <button
                                type="button"
                                onClick={() => setSelectedProof(null)}
                                className="rounded-lg bg-[#b0002a] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#920024]"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Court Avenue Payment Details Modal */}
            {/* Court Avenue Payment Details Modal */}
            {isPaymentDetailsOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                    onClick={() => setIsPaymentDetailsOpen(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="payment-details-title"
                        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-gray-100 bg-red-50 px-5 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b91c1c] text-white">
                                    <Landmark className="h-5 w-5" />
                                </div>

                                <div>
                                    <h2
                                        id="payment-details-title"
                                        className="text-sm font-extrabold text-gray-900"
                                    >
                                        Court Avenue Payment Details
                                    </h2>
                                    <p className="mt-0.5 text-xs text-gray-600">
                                        Payment instructions and account details
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsPaymentDetailsOpen(false)}
                                aria-label="Close payment details"
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-white hover:text-[#b91c1c]"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Scrollable Payment Documents */}

                        <div className="space-y-4 overflow-y-auto p-5">
                            {/* QR Payment Selection Buttons */}
                            <div className="grid grid-cols-3 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setSelectedQR("gcash")}
                                    className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition ${
                                        selectedQR === "gcash"
                                            ? "border-[#b91c1c] bg-[#b91c1c] text-white shadow-sm"
                                            : "border-gray-200 bg-white text-gray-700 hover:border-[#b91c1c] hover:text-[#b91c1c]"
                                    }`}
                                >
                                    GCash
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setSelectedQR("gotyme")}
                                    className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition ${
                                        selectedQR === "gotyme"
                                            ? "border-[#b91c1c] bg-[#b91c1c] text-white shadow-sm"
                                            : "border-gray-200 bg-white text-gray-700 hover:border-[#b91c1c] hover:text-[#b91c1c]"
                                    }`}
                                >
                                    GoTyme
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setSelectedQR("bpi")}
                                    className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition ${
                                        selectedQR === "bpi"
                                            ? "border-[#b91c1c] bg-[#b91c1c] text-white shadow-sm"
                                            : "border-gray-200 bg-white text-gray-700 hover:border-[#b91c1c] hover:text-[#b91c1c]"
                                    }`}
                                >
                                    BPI
                                </button>
                            </div>

                            {/* GCash QR Code */}
                            {selectedQR === "gcash" && (
                                <section className="rounded-xl border border-gray-200 p-4">
                                    <div className="mb-3 flex items-center gap-2">
                                        <QrCode className="h-4 w-4 text-[#b91c1c]" />
                                        <h3 className="text-sm font-bold text-gray-900">
                                            GCash QR Code
                                        </h3>
                                    </div>

                                    <div className="flex justify-center rounded-lg bg-gray-50 p-3">
                                        <img
                                            src="/storage/qr_code/gcashqr.jpg"
                                            alt="Court Avenue GCash QR payment code"
                                            className="w-full rounded-lg object-contain"
                                        />
                                    </div>

                                    <p className="mt-2 text-center text-[11px] text-gray-800">
                                        Scan using your supported payment app.
                                    </p>

                                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                                        <a
                                            href="/storage/qr_code/gcashqr.jpg"
                                            download="Court-Avenue-GCash-QR.jpg"
                                            className="inline-flex items-center gap-2 rounded-lg bg-[#b91c1c] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#991b1b]"
                                        >
                                            <Download className="h-3.5 w-3.5" />
                                            Download QR
                                        </a>

                                        <a
                                            href="/storage/qr_code/gcashqr.jpg"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-[#b91c1c] hover:text-[#b91c1c]"
                                        >
                                            <ExternalLink className="h-3.5 w-3.5" />
                                            Enlarge QR Code
                                        </a>
                                    </div>
                                </section>
                            )}

                            {/* GoTyme QR Code */}
                            {selectedQR === "gotyme" && (
                                <section className="rounded-xl border border-gray-200 p-4">
                                    <div className="mb-3 flex items-center gap-2">
                                        <QrCode className="h-4 w-4 text-[#b91c1c]" />
                                        <h3 className="text-sm font-bold text-gray-900">
                                            GoTyme QR Code
                                        </h3>
                                    </div>

                                    <div className="flex justify-center rounded-lg bg-gray-50 p-3">
                                        <img
                                            src="/storage/qr_code/gotymeqr.jpg"
                                            alt="Court Avenue GoTyme QR payment code"
                                            className="w-full rounded-lg object-contain"
                                        />
                                    </div>

                                    <p className="mt-2 text-center text-[11px] text-gray-800">
                                        Scan using your supported payment app.
                                    </p>

                                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                                        <a
                                            href="/storage/qr_code/gotymeqr.jpg"
                                            download="Court-Avenue-GoTyme-QR.jpg"
                                            className="inline-flex items-center gap-2 rounded-lg bg-[#b91c1c] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#991b1b]"
                                        >
                                            <Download className="h-3.5 w-3.5" />
                                            Download QR
                                        </a>

                                        <a
                                            href="/storage/qr_code/gotymeqr.jpg"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-[#b91c1c] hover:text-[#b91c1c]"
                                        >
                                            <ExternalLink className="h-3.5 w-3.5" />
                                            Enlarge QR Code
                                        </a>
                                    </div>
                                </section>
                            )}

                            {/* BPI QR Code */}
                            {selectedQR === "bpi" && (
                                <section className="rounded-xl border border-gray-200 p-4">
                                    <div className="mb-3 flex items-center gap-2">
                                        <QrCode className="h-4 w-4 text-[#b91c1c]" />
                                        <h3 className="text-sm font-bold text-gray-900">
                                            BPI QR Code
                                        </h3>
                                    </div>

                                    <div className="flex justify-center rounded-lg bg-gray-50 p-3">
                                        <img
                                            src="/storage/qr_code/bpiqr.jpg"
                                            alt="Court Avenue BPI QR payment code"
                                            className="w-full rounded-lg object-contain"
                                        />
                                    </div>

                                    <p className="mt-2 text-center text-[11px] text-gray-800">
                                        Scan using your supported payment app.
                                    </p>

                                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                                        <a
                                            href="/storage/qr_code/bpiqr.jpg"
                                            download="Court-Avenue-BPI-QR.jpg"
                                            className="inline-flex items-center gap-2 rounded-lg bg-[#b91c1c] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#991b1b]"
                                        >
                                            <Download className="h-3.5 w-3.5" />
                                            Download QR
                                        </a>

                                        <a
                                            href="/storage/qr_code/bpiqr.jpg"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-[#b91c1c] hover:text-[#b91c1c]"
                                        >
                                            <ExternalLink className="h-3.5 w-3.5" />
                                            Open in New Tab
                                        </a>
                                    </div>
                                </section>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="border-t border-gray-100 p-4">
                            <button
                                type="button"
                                onClick={() => setIsPaymentDetailsOpen(false)}
                                className="w-full rounded-lg bg-[#b91c1c] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#991b1b]"
                            >
                                Got It — Continue to Upload Proof
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
