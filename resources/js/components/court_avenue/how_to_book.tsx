import {
    CalendarDays,
    Clock,
    CreditCard,
    CheckCircle2,
    MapPin,
} from "lucide-react";

const bookingSteps = [
    {
        number: "01",
        title: "Book a Court",
        description: "Click the Book a Court button to start your reservation.",
        icon: MapPin,
    },
    {
        number: "02",
        title: "Select Your Dates",
        description:
            "Choose one or multiple dates for your pickleball sessions.",
        icon: CalendarDays,
    },
    {
        number: "03",
        title: "Choose a Court and Time",
        description: "Select your preferred available courts and time slots.",
        icon: Clock,
    },
    {
        number: "04",
        title: "Review Your Booking",
        description:
            "Check your selected dates, courts, time slots, and total amount.",
        icon: CheckCircle2,
    },
    {
        number: "05",
        title: "Proceed to Checkout",
        description:
            "Review your reservation details and proceed with checkout.",
        icon: CreditCard,
    },
    {
        number: "06",
        title: "Submit Payment Proof",
        description:
            "Follow the payment instructions and upload your proof for verification.",
        icon: CheckCircle2,
    },
];

export default function How() {
    return (
        <section id="how-to-book" className="bg-white py-16">
            <div className="mx-auto max-w-7xl px-6 mt-10">
                <div className="grid items-center gap-12 lg:grid-cols-2">
                    {/* Left Content */}
                    <div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff0f3] text-[#b0002a]">
                            <CalendarDays size={22} />
                        </div>

                        <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-[#b0002a]">
                            Simple and Convenient
                        </p>

                        <h2 className="mt-3 text-3xl font-black sm:text-4xl">
                            How to Book
                            <span className="text-[#b0002a]"> Your Court.</span>
                        </h2>

                        <p className="mt-4 max-w-lg text-sm leading-7 text-neutral-600">
                            Booking your next pickleball session at Court Avenue
                            is easy. Follow these simple steps to reserve your
                            preferred court and get ready to play.
                        </p>

                        <div className="mt-7 overflow-hidden rounded-2xl">
                            <img
                                src="/images/court_avenue/court1.jpg"
                                alt="Court Avenue pickleball court"
                                className="h-[230px] w-full object-cover"
                            />
                        </div>

                        <p className="mt-4 text-xs font-medium text-neutral-500">
                            Your Game. Your Court. Your Avenue.
                        </p>
                    </div>

                    {/* Compact Booking Steps */}
                    {/* Smaller Booking Steps */}
                    <div className="space-y-1">
                        {bookingSteps.map((step, index) => {
                            const Icon = step.icon;

                            return (
                                <div
                                    key={step.number}
                                    className="group flex gap-2.5 rounded-lg px-2.5 py-2 transition-all duration-300 hover:bg-[#fff7f8]"
                                >
                                    <div className="flex shrink-0 flex-col items-center">
                                        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#fff0f3] text-[#b0002a] transition-colors duration-300 group-hover:bg-[#b0002a] group-hover:text-white">
                                            <Icon size={14} />
                                        </div>

                                        {index !== bookingSteps.length - 1 && (
                                            <div className="mt-1 h-full min-h-2 w-px bg-neutral-200" />
                                        )}
                                    </div>

                                    <div className="min-w-0 flex-1 pb-1">
                                        <span className="text-[12px] font-bold tracking-wider text-[#b0002a]">
                                            STEP {step.number}
                                        </span>

                                        <h3 className="text-sm font-bold text-neutral-900">
                                            {step.title}
                                        </h3>

                                        <p className="mt-0.5 text-[12px] leading-4 text-neutral-700">
                                            {step.description}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
