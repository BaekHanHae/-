import Link from "next/link";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { UserNav } from "@/components/ui/user-nav";
import { BookOpen, Gamepad2, Library, LayoutDashboard, LogIn } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import Image from "next/image";

export async function Navbar() {
    const session = await auth();

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl dark:bg-slate-950/80">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                        <span className="text-2xl font-bold text-white">あ</span>
                    </div>
                    <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        TypeKana
                    </span>
                </Link>

                {/* Navigation Links */}
                {session?.user && (
                    <div className="hidden md:flex items-center gap-1">
                        <Link href="/dashboard">
                            <Button variant="ghost" className="gap-2">
                                <LayoutDashboard className="w-4 h-4" />
                                Dashboard
                            </Button>
                        </Link>
                        <Link href="/practice">
                            <Button variant="ghost" className="gap-2">
                                <Gamepad2 className="w-4 h-4" />
                                Practice
                            </Button>
                        </Link>
                        <Link href="/learn/jlpt">
                            <Button variant="ghost" className="gap-2">
                                <BookOpen className="w-4 h-4" />
                                JLPT
                            </Button>
                        </Link>
                        <Link href="/practice/arcade">
                            <Button variant="ghost" className="gap-2">
                                <Gamepad2 className="w-4 h-4" />
                                Arcade
                            </Button>
                        </Link>
                        <Link href="/dashboard/library">
                            <Button variant="ghost" className="gap-2">
                                <Library className="w-4 h-4" />
                                Library
                            </Button>
                        </Link>
                    </div>
                )}

                {/* User Menu / Login */}
                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    {session?.user ? (
                        <UserNav />
                    ) : (
                        <Link href="/login">
                            <Button className="gap-2">
                                <LogIn className="w-4 h-4" />
                                Login
                            </Button>
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
