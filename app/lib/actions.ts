"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { AuthError } from "next-auth";

const RegisterSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().min(2),
});

export async function register(formData: FormData) {
    const validatedFields = RegisterSchema.safeParse({
        email: formData.get("email"),
        password: formData.get("password"),
        name: formData.get("name"),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: "Missing Fields. Failed to Register.",
        };
    }

    const { email, password, name } = validatedFields.data;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
            },
        });
    } catch (error) {
        return {
            message: "Database Error: Failed to Create User.",
        };
    }

    redirect("/login");
}

export async function authenticate(
    prevState: string | undefined,
    formData: FormData,
) {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
        // Use NextAuth signIn with redirect disabled
        const result = await signIn("credentials", {
            redirect: false,
            email,
            password
        }) as any;

        if (result?.error) {
            if (result.error === "CredentialsSignin") {
                return "Invalid credentials.";
            }
            return result.error;
        }
    } catch (error) {
        console.error("Authentication error:", error);
        return "Authentication failed. Please try again.";
    }

    // Return special token to trigger client-side redirect
    return "REDIRECT_DASHBOARD";
}

const PracticeSessionSchema = z.object({
    userId: z.string(),
    wpm: z.number().int().min(0),
    accuracy: z.number().min(0).max(100),
    duration: z.number().int().min(0),
    mode: z.string(),
});

export async function savePracticeSession(data: {
    userId: string;
    wpm: number;
    accuracy: number;
    duration: number;
    mode: string;
}) {
    const validated = PracticeSessionSchema.safeParse(data);

    if (!validated.success) {
        return {
            success: false,
            error: "Invalid session data",
        };
    }

    try {
        const session = await prisma.practiceSession.create({
            data: validated.data,
        });

        return {
            success: true,
            sessionId: session.id,
        };
    } catch (error) {
        console.error("Failed to save practice session:", error);
        return {
            success: false,
            error: "Database error: Failed to save session",
        };
    }
}
