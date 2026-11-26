import {
    Trophy,
    Users,
    CalendarDays,
    Heart,
    MapPin,
    Clock,
} from "lucide-react";

const aboutFeatures = [
    {
        title: "Quality Courts",
        description:
            "Enjoy dedicated pickleball courts designed for comfortable and exciting gameplay.",
        icon: Trophy,
    },
    {
        title: "A Growing Community",
        description:
            "Meet new people, build friendships, and connect with fellow pickleball enthusiasts.",
        icon: Users,
    },
    {
        title: "Easy Online Booking",
        description:
            "Reserve your preferred court and schedule your next game with just a few clicks.",
        icon: CalendarDays,
    },
    {
        title: "For Every Player",
        description:
            "Whether you're a beginner or an experienced player, there's always a place for you.",
        icon: Heart,
    },
    {
        title: "Convenient Location",
        description:
            "A welcoming destination where players can gather, play, and enjoy the game.",
        icon: MapPin,
    },
    {
        title: "Play on Your Schedule",
        description:
            "Enjoy convenient access to court reservations throughout the week.",
        icon: Clock,
    },
];

export default function About() {
    return (
        <section
            id="about"
            className="relative overflow-hidden bg-neutral-50 py-24 text-black"
        >
            <div className="mx-auto max-w-7xl px-6">
                {/* Section Heading */}
                <div className="mx-auto mb-16 max-w-3xl text-center">
                    {/* <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#b0002a]">
                        Get to Know Us
                    </p> */}

                    <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
                        More Than a Court.
                        <span className="block text-[#b0002a]">
                            It's a Community.
                        </span>
                    </h2>

                    <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-neutral-600">
                        Court Avenue is your pickleball destination, built for
                        players of all levels. Whether you're here for a casual
                        game, a tournament, or simply to spend time with
                        friends, there's always a place for you.
                    </p>
                </div>

                {/* About Features */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {aboutFeatures.map((feature) => {
                        const Icon = feature.icon;

                        return (
                            <div
                                key={feature.title}
                                className="group rounded-2xl border border-neutral-200 bg-white p-8 transition-all duration-300 hover:-translate-y-2 hover:border-[#b0002a]/40 hover:shadow-xl hover:shadow-[#b0002a]/5"
                            >
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff0f3] text-[#b0002a] transition-all duration-300 group-hover:bg-[#b0002a] group-hover:text-white">
                                    <Icon size={27} />
                                </div>

                                <h3 className="mt-6 text-xl font-black transition-colors group-hover:text-[#b0002a]">
                                    {feature.title}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-neutral-600">
                                    {feature.description}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* Bottom Message */}
                {/* <div className="mt-16 rounded-3xl bg-[#b0002a] px-8 py-12 text-center text-white sm:px-12">
                    <h3 className="text-2xl font-black sm:text-3xl">
                        Your Game. Your Court. Your Avenue.
                    </h3>

                    <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/85">
                        Play hard, connect with others, and unwind. Your next
                        pickleball experience starts here.
                    </p>
                </div> */}
            </div>
        </section>
    );
}
