import { db } from "sdk";
import { eq } from "sdk/db";
import { chats, commandsUsage } from "../schema.js";

// The local importer runs this module through the CLI in a temporary project.
export default async function ({ collection, rows, verify }) {
    const isChat = collection === "chats";
    const table = isChat ? chats : commandsUsage;
    const key = isChat ? "chatId" : "command";
    for (const row of rows) {
        if (verify) {
            const stored = await db
                .select()
                .from(table)
                .where(eq(table[key], row[key]))
                .get();
            if (
                !stored ||
                Object.keys(row).some((field) => stored[field] !== row[field])
            ) {
                throw new Error("Stored record differs from snapshot");
            }
        } else {
            const { [key]: id, ...values } = row;
            await db
                .insert(table)
                .values({ ...values, [key]: id })
                .onConflictDoUpdate({ target: table[key], set: values })
                .run();
        }
    }
    return `verified-count=${await db.$count(table)}`;
}
