/**
 * Helpers for reading Supabase query results.
 *
 * The Supabase client in this project is untyped, so it infers an embedded
 * to-one relation (e.g. `user:Users(id, username)`) as an array, while
 * PostgREST actually returns a single object. Call sites state the real row
 * shape with these instead of annotating callbacks as `any`.
 */

/** Treat a query result as a list of rows of shape T (empty if null/undefined). */
export function rowsOf<T>(data: unknown): T[] {
    return Array.isArray(data) ? (data as T[]) : [];
}

/** Narrow a single embedded value to the shape it has at runtime. */
export function embedded<T>(value: unknown): T | null {
    return (value ?? null) as T | null;
}
