import { readFile } from "node:fs/promises";
import postgres from "postgres";
import { validateSnapshot } from "../tgcloud/lib/snapshot.js";

// Rollback targets a freshly migrated database. Keep the original as a fallback.
const [file] = process.argv.slice(2);
if (!file || !process.env.RESTORE_DATABASE_URL)
    throw Error(
        "Set RESTORE_DATABASE_URL to an empty migrated database and supply a snapshot path",
    );
const data = validateSnapshot(JSON.parse(await readFile(file, "utf8")));
const sql = postgres(process.env.RESTORE_DATABASE_URL, { max: 1 });
try {
    await sql.begin(async (tx) => {
        await tx`LOCK TABLE chats, commands_usage IN ACCESS EXCLUSIVE MODE`;
        const [state] =
            await tx`SELECT EXISTS(SELECT FROM chats) OR EXISTS(SELECT FROM commands_usage) AS occupied`;
        if (state.occupied)
            throw Error("Rollback target already contains data");
        for (const r of data.chats)
            await tx`INSERT INTO chats(chat_id,list_status,title,username,config,created_at,updated_at) VALUES(${r.chatId},${r.listStatus},${r.title},${r.username},${tx.json(r.config)},${r.createdAt},${r.updatedAt})`;
        for (const r of data.commandsUsage)
            await tx`INSERT INTO commands_usage(command,count) VALUES (${r.command},${r.count})`;
    });
    console.log(
        `Restored ${data.chats.length} chats and ${data.commandsUsage.length} counters.`,
    );
} finally {
    await sql.end();
}
