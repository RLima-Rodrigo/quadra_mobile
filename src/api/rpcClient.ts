import type { AnyRouter } from "@trpc/server";
import { createTRPCUntypedClient, httpBatchLink, TRPCClientError } from "@trpc/client";
import superjson from "superjson";
import { TRPC_URL } from "../config";
import { getStoredToken } from "./tokenStorage";

/**
 * A real @trpc/client instance (batching, superjson, TRPCClientError shapes)
 * pointed at the same /api/trpc endpoint the web app uses — but built with
 * createTRPCUntypedClient, which doesn't need the backend's `AppRouter`
 * type. Each call site below supplies its own input/output types instead
 * (see src/api/types.ts for why: the two projects aren't a shared
 * workspace, so importing the real router type wouldn't survive an EAS
 * cloud build).
 */
const client = createTRPCUntypedClient<AnyRouter>({
  links: [
    httpBatchLink({
      url: TRPC_URL,
      transformer: superjson,
      headers: async () => {
        const token = await getStoredToken();
        return token ? { Authorization: `Bearer ${token}` } : {};
      },
    }),
  ],
});

export async function rpcQuery<TOutput>(path: string, input?: unknown): Promise<TOutput> {
  return client.query(path, input) as Promise<TOutput>;
}

export async function rpcMutation<TOutput>(path: string, input?: unknown): Promise<TOutput> {
  return client.mutation(path, input) as Promise<TOutput>;
}

export function getErrorMessage(error: unknown, fallback = "Algo deu errado. Tente novamente."): string {
  if (error instanceof TRPCClientError) {
    return error.message || fallback;
  }
  if (error instanceof Error) return error.message || fallback;
  return fallback;
}
