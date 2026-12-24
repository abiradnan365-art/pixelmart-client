import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.BETTER_AUTH_URI as string);
const db = client.db("pixelmartdb");
const authBaseUrl = (
    process.env.BETTER_AUTH_URL || "http://localhost:3000"
).replace(/\/+$/, "");

function normalizeJwtRole(rawRole: unknown) {
    if (typeof rawRole !== "string") return "buyer";
    const normalizedRole = rawRole.trim().toLowerCase();
    return normalizedRole || "buyer";
}

export const auth = betterAuth({

    emailAndPassword: {
        enabled: true,
    },
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
                defaultValue: "buyer",
                input: false,
            },
        },
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
    },
    plugins: [
        jwt({
            jwt: {
                issuer: authBaseUrl,
                audience: authBaseUrl,
                definePayload: ({ user }) => ({
                    email: user.email,
                    role: normalizeJwtRole(user.role),
                }),
            },
        }),
    ],
    database: mongodbAdapter(db, {
        client,
    }),
});