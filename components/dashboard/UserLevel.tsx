import { Trophy, Medal, Crown, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface UserLevelProps {
    wpm: number;
}

export function UserLevel({ wpm }: UserLevelProps) {
    let level = "Beginner";
    let icon = <Star className="w-6 h-6" />;
    let color = "text-slate-400";
    let bg = "bg-slate-400/10";
    let border = "border-slate-400/20";

    if (wpm >= 80) {
        level = "Typing God";
        icon = <Crown className="w-6 h-6" />;
        color = "text-yellow-400";
        bg = "bg-yellow-400/10";
        border = "border-yellow-400/20";
    } else if (wpm >= 60) {
        level = "Master";
        icon = <Trophy className="w-6 h-6" />;
        color = "text-purple-400";
        bg = "bg-purple-400/10";
        border = "border-purple-400/20";
    } else if (wpm >= 40) {
        level = "Pro";
        icon = <Medal className="w-6 h-6" />;
        color = "text-indigo-400";
        bg = "bg-indigo-400/10";
        border = "border-indigo-400/20";
    } else if (wpm >= 20) {
        level = "Apprentice";
        icon = <Star className="w-6 h-6" />;
        color = "text-emerald-400";
        bg = "bg-emerald-400/10";
        border = "border-emerald-400/20";
    }

    return (
        <div className={cn("flex items-center gap-3 px-4 py-2 rounded-full border", bg, border)}>
            <div className={color}>{icon}</div>
            <div className="flex flex-col">
                <span className={cn("text-xs font-bold uppercase tracking-wider opacity-70", color)}>Current Level</span>
                <span className={cn("font-bold text-white", color)}>{level}</span>
            </div>
        </div>
    );
}
