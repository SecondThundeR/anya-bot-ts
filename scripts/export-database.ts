import { link, mkdtemp, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import postgres from "postgres";
import { databaseUrl } from "../drizzle/env.ts";
import type { ChatConfig } from "../drizzle/schema.ts";

const settingTypes = {
    adminPower: "boolean",
    aidenMode: "boolean",
    isAidenSilent: "boolean",
    isSilent: "boolean",
    strictEmojiRemoval: "boolean",
    stickerMessageMention: "boolean",
    stickerMessageLocale: "string",
    silentOnLocale: "string",
    silentOffLocale: "string",
} satisfies Record<keyof ChatConfig, "boolean" | "string">;

async function exportDatabase(output: string) {
    const sql = postgres(databaseUrl, { max: 1, connect_timeout: 10 });
    try {
        const snapshot = await sql.begin(
            "isolation level repeatable read read only",
            async (tx) => {
                const chats = await tx`
                select chat_id::text as "chatId", list_status as "listStatus",
                       title, username, config,
                       to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as "createdAt",
                       to_char(updated_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as "updatedAt"
                from chats order by chats.chat_id
            `;
                for (const { chatId, config } of chats) {
                    if (
                        !config ||
                        typeof config !== "object" ||
                        Array.isArray(config)
                    ) {
                        throw new Error(
                            `Invalid config object in chat ${chatId}`,
                        );
                    }
                    for (const [key, value] of Object.entries(config)) {
                        if (!Object.hasOwn(settingTypes, key)) {
                            throw new Error(
                                `Unknown setting ${key} in chat ${chatId}`,
                            );
                        }
                        if (
                            typeof value !==
                            settingTypes[key as keyof ChatConfig]
                        ) {
                            throw new Error(
                                `Invalid value type for ${key} in chat ${chatId}`,
                            );
                        }
                    }
                }
                const commandsUsage =
                    await tx`select command, count from commands_usage order by command`;
                return { version: 1, chats, commandsUsage };
            },
        );
        // Publish only the complete snapshot. A concurrent export or an existing
        // backup at the same path must never be overwritten.
        const temporary = await mkdtemp(join(dirname(output), ".anya-export-"));
        try {
            const file = join(temporary, "snapshot.json");
            await writeFile(file, `${JSON.stringify(snapshot, null, 2)}\n`, {
                mode: 0o600,
            });
            await link(file, output);
        } finally {
            await rm(temporary, { recursive: true, force: true });
        }
        console.log(
            `Exported ${snapshot.chats.length} chats and ${snapshot.commandsUsage.length} command counters to ${output}`,
        );
    } finally {
        await sql.end();
    }
}

if (process.argv.length !== 3) {
    console.error("Usage: pnpm db:export <new-output-file.json>");
    process.exitCode = 1;
} else {
    await exportDatabase(process.argv[2]);
}
