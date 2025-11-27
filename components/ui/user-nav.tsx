import Link from "next/link";
import { Button } from "@/components/ui/button";
import { auth, signOut } from "@/auth";

export async function UserNav() {
    const session = await auth();

    return (
        <div className="absolute top-4 right-4 z-50 flex items-center gap-4">
            {session?.user ? (
                <div className="flex items-center gap-4">
                    <span className="text-slate-300">
                        Hello, <span className="text-white font-bold">{session.user.name}</span>
                    </span>
                    <form
                        action={async () => {
                            "use server";
                            await signOut();
                        }}
                    >
                        <Button variant="outline" className="border-slate-700 text-slate-300 hover:bg-slate-800">
                            Sign Out
                        </Button>
                    </form>
                </div>
            ) : (
                <div className="flex items-center gap-2">
                    <Link href="/login">
                        <Button variant="ghost" className="text-slate-300 hover:text-white hover:bg-slate-800">
                            Sign In
                        </Button>
                    </Link>
                    <Link href="/signup">
                        <Button className="bg-indigo-600 hover:bg-indigo-500">
                            Sign Up
                        </Button>
                    </Link>
                </div>
            )}
        </div>
    );
}
