import { api, db, InputFile } from "sdk";
import { sql } from "sdk/db";
import { flags, settings, validateSnapshot } from "./snapshot.js";
import { send, t } from "./telegram.js";

/** @type {Record<string,string>} */
const columns = {
    chatId: "chat_id",
    listStatus: "list_status",
    title: "title",
    username: "username",
    createdAt: "created_at",
    updatedAt: "updated_at",
};
for (const field of settings)
    columns[field] = field.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

// One SELECT gives both collections the same SQLite read snapshot.
export async function exportSnapshot() {
    const result = await db.get(`SELECT
 (SELECT json_group_array(json_object(${Object.entries(columns)
     .map(([field, column]) => `'${field}', ${column}`)
     .join(",")})) FROM (SELECT * FROM chats ORDER BY chat_id)) AS chatsJson,
 (SELECT json_group_array(json_object('command',command,'count',count)) FROM (SELECT * FROM commands_usage ORDER BY command)) AS countersJson`);
    if (
        typeof result?.chatsJson !== "string" ||
        typeof result.countersJson !== "string"
    )
        throw Error("Invalid snapshot query result");
    /** @type {Record<string, unknown>[]} */
    const rows = JSON.parse(result.chatsJson);
    const chats = rows.map((row) => {
        /** @type {Record<string,unknown>} */
        const config = {};
        for (const field of settings) {
            if (row[field] !== null)
                config[field] = flags.some((flag) => flag === field)
                    ? Boolean(row[field])
                    : row[field];
            delete row[field];
        }
        return { ...row, chatId: String(row.chatId), config };
    });
    return validateSnapshot({
        version: 1,
        chats,
        commandsUsage: JSON.parse(result.countersJson),
    });
}
/** @param {number} chatId */
export async function sendBackup(chatId) {
    const bytes = new TextEncoder().encode(
        JSON.stringify(await exportSnapshot(), null, 2),
    );
    return api.sendDocument({
        chat_id: chatId,
        document: new InputFile(
            bytes,
            `anya-${new Date().toISOString().replaceAll(":", "-")}.json`,
            { type: "application/json" },
        ),
    });
}
/**
 * @param {number} owner
 * @param {number} requestId
 * @param {import("../../types/domain.js").Snapshot} data
 */
export async function stageRestore(owner, requestId, data) {
    const payload = JSON.stringify(validateSnapshot(data));
    await db.run(sql`INSERT INTO pending_restores(user_id,request_id,expires_at,snapshot) VALUES(${owner},${requestId},${Date.now() + 120000},${payload})
 ON CONFLICT(user_id) DO UPDATE SET request_id=excluded.request_id,expires_at=excluded.expires_at,snapshot=excluded.snapshot,confirmed=0`);
}
/** @param {import("@grammyjs/types").Message} m */
export async function receiveBackup(m) {
    if (!m.from || !m.document) return;
    if (!m.document.file_name?.toLowerCase().endsWith(".json"))
        return send(m.chat.id, "Отправьте резервную копию в формате JSON.");
    const bytes = await api.getFileContent(m.document.file_id);
    let data;
    try {
        data = validateSnapshot(
            JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)),
        );
    } catch {
        return send(m.chat.id, "Файл содержит некорректную резервную копию.");
    }
    await stageRestore(m.from.id, m.message_id, data);
    return send(m.chat.id, t("importMessages.confirmation"), {
        reply_parameters: { message_id: m.message_id },
        reply_markup: {
            inline_keyboard: [
                [
                    {
                        text: t("importMessages.buttonConfirm"),
                        callback_data: `restore|${m.message_id}|confirm`,
                    },
                    {
                        text: t("importMessages.buttonCancel"),
                        callback_data: `restore|${m.message_id}|cancel`,
                    },
                ],
            ],
        },
    });
}

// SQLite executes the trigger and the confirmation UPDATE as one statement.
// A failed INSERT rolls back both deletions and the claim on the confirmation.
/**
 * @param {number} owner
 * @param {number} requestId
 * @param {boolean} confirm
 */
export async function finishRestore(owner, requestId, confirm) {
    if (!confirm) {
        const result = await db.run(
            sql`DELETE FROM pending_restores WHERE user_id=${owner} AND request_id=${requestId} AND expires_at>${Date.now()}`,
        );
        return result.rowsAffected > 0;
    }
    const projections = Object.keys(columns).map(
        (field) =>
            `json_extract(value,'$.${settings.some((key) => key === field) ? "config." : ""}${field}')`,
    );
    const installed = await db.get(
        "SELECT 1 AS present FROM sqlite_master WHERE type='trigger' AND name='anya_restore_v1'",
    );
    if (!installed)
        await db.run(`CREATE TRIGGER IF NOT EXISTS anya_restore_v1 AFTER UPDATE OF confirmed ON pending_restores
 WHEN NEW.confirmed=1 AND OLD.confirmed=0 BEGIN
 DELETE FROM chats;
 DELETE FROM commands_usage;
 DELETE FROM mention_questions;
 INSERT INTO chats (${Object.values(columns).join(",")}) SELECT ${projections.join(",")} FROM json_each(NEW.snapshot,'$.chats');
 INSERT INTO commands_usage(command,count) SELECT json_extract(value,'$.command'),json_extract(value,'$.count') FROM json_each(NEW.snapshot,'$.commandsUsage');
 DELETE FROM pending_restores;
 END`);
    const result = await db.run(
        sql`UPDATE pending_restores SET confirmed=1 WHERE user_id=${owner} AND request_id=${requestId} AND confirmed=0 AND expires_at>${Date.now()}`,
    );
    return result.rowsAffected > 0;
}
