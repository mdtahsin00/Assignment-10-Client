import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_AUTH_URL ?? "http://localhost:5000",
  fetchOptions: {
    credentials: "include",
  },
  // Mirror the server's `user.additionalFields` (see Server/src/config/auth.js)
  // so sign-up can actually send `role` / `photoUrl`, and session.user is typed.
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string", required: false, input: true },
        photoUrl: { type: "string", required: false, input: true },
        assignedStoreId: { type: "string", required: false, input: false },
      },
    } as const),
  ],
});

export const { signIn, signUp, signOut, useSession, requestPasswordReset } = authClient;
