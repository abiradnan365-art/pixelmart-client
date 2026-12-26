import { auth, ensureAuthMongoConnection } from "@/lib/auth"; // path to your auth file
import { toNextJsHandler } from "better-auth/next-js";

const { GET: authGET, POST: authPOST } = toNextJsHandler(auth);

export async function GET(request: Request) {
    await ensureAuthMongoConnection();
    return authGET(request);
}

export async function POST(request: Request) {
    await ensureAuthMongoConnection();
    return authPOST(request);
}