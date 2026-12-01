import { db } from "sdk";
import { desc, eq, sql } from "sdk/db";
import { chats, commandsUsage } from "../schema.js";

import { flags, settings } from "./snapshot.js";

const updatedAt = sql`strftime('%Y-%m-%dT%H:%M:%f000Z','now')`;

/**
 * @param {number} chatId
 * @returns {Promise<import("../../types/domain.js").Config | undefined>}
 */
export async function getChatConfig(chatId) {
    const row = await db
        .select()
        .from(chats)
        .where(eq(chats.chatId, chatId))
        .get();
    if (!row) return undefined;
    return Object.fromEntries(
        settings
            .filter((key) => row[key] != null)
            .map((key) => [key, row[key]]),
    );
}

/** @param {number} chatId */
export async function getChatListStatus(chatId) {
    const row = await db
        .select({ listStatus: chats.listStatus })
        .from(chats)
        .where(eq(chats.chatId, chatId))
        .get();
    return row?.listStatus ?? null;
}

/** @param {import("../../types/domain.js").Status} listStatus */
export async function getChatsByListStatus(listStatus) {
    const rows = await db
        .select({
            chatId: chats.chatId,
            title: chats.title,
            username: chats.username,
        })
        .from(chats)
        .where(eq(chats.listStatus, listStatus))
        .all();
    return rows.map((row) => ({ ...row, chatId: String(row.chatId) }));
}

/**
 * @param {number} chatId
 * @param {Partial<import("../../types/domain.js").ChatRow>} values
 */
function upsertChat(chatId, values) {
    return db
        .insert(chats)
        .values({ chatId, ...values })
        .onConflictDoUpdate({
            target: chats.chatId,
            set: { ...values, updatedAt },
        })
        .run();
}

/**
 * @param {number} chatId
 * @param {import("../../types/domain.js").Status} listStatus
 */
export function setChatListStatus(chatId, listStatus) {
    return upsertChat(chatId, { listStatus });
}

/** @param {number} chatId */
export function removeChatListStatus(chatId) {
    return db
        .update(chats)
        .set({ listStatus: null, updatedAt })
        .where(eq(chats.chatId, chatId))
        .run();
}

/**
 * @param {number} chatId
 * @param {string|null} title
 * @param {string|null} username
 */
export function updateChatInfo(chatId, title, username) {
    return db
        .update(chats)
        .set({ title, username, updatedAt })
        .where(
            sql`${chats.chatId} = ${chatId} AND (${chats.title} IS NOT ${title} OR ${chats.username} IS NOT ${username})`,
        )
        .run();
}

/**
 * @param {number} chatId
 * @param {import("../../types/domain.js").Config} patch
 */
export function updateChatConfig(chatId, patch) {
    /** @type {Record<string, string|boolean|null>} */
    const values = {};
    for (const [key, value] of Object.entries(patch)) {
        if (!settings.some((field) => field === key))
            throw new Error("Unknown chat setting");
        if (
            value != null &&
            typeof value !==
                (flags.some((field) => field === key) ? "boolean" : "string")
        )
            throw new Error("Invalid chat setting value");
        values[key] = value ?? null;
    }
    return upsertChat(chatId, values);
}

/**
 * @param {number} chatId
 * @param {import("../../types/domain.js").Flag} field
 */
export async function toggleChatConfigFlag(chatId, field) {
    if (!flags.includes(field)) throw new Error("Unknown boolean setting");
    const [row] = await db
        .insert(chats)
        .values({ chatId, [field]: true })
        .onConflictDoUpdate({
            target: chats.chatId,
            set: { [field]: sql`NOT COALESCE(${chats[field]},0)`, updatedAt },
        })
        .returning()
        .run();
    return row[field];
}

/** @param {string} command */
export function incrementCommandUsage(command) {
    return db
        .insert(commandsUsage)
        .values({ command, count: 1 })
        .onConflictDoUpdate({
            target: commandsUsage.command,
            set: { count: sql`${commandsUsage.count} + 1` },
        })
        .run();
}

export function getAllCommandsUsage() {
    return db
        .select()
        .from(commandsUsage)
        .orderBy(desc(commandsUsage.count))
        .all();
}
