"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { register } from "@/app/lib/actions";

export default function SignupPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
            <div className="w-full max-w-md space-y-8 bg-slate-900 p-8 rounded-2xl border border-slate-800">
                <div className="text-center">
                    <h2 className="text-3xl font-bold text-white">Create Account</h2>
                    <p className="mt-2 text-slate-400">Start your typing journey today</p>
                </div>

                <form action={register} className="mt-8 space-y-6">
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-slate-300">
                                Full Name
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                required
                                className="mt-1 block w-full rounded-lg bg-slate-800 border-slate-700 text-white focus:ring-indigo-500 focus:border-indigo-500 px-4 py-2"
                                placeholder="John Doe"
                            />
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-slate-300">
                                Email address
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                className="mt-1 block w-full rounded-lg bg-slate-800 border-slate-700 text-white focus:ring-indigo-500 focus:border-indigo-500 px-4 py-2"
                                placeholder="you@example.com"
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-slate-300">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                className="mt-1 block w-full rounded-lg bg-slate-800 border-slate-700 text-white focus:ring-indigo-500 focus:border-indigo-500 px-4 py-2"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <Button
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-500"
                    >
                        Sign up
                    </Button>
                </form>

                <div className="text-center text-sm text-slate-400">
                    Already have an account?{" "}
                    <Link href="/login" className="text-indigo-400 hover:text-indigo-300">
                        Sign in
                    </Link>
                </div>
            </div>
        </div>
    );
}
