// Version 1 is also emitted by scripts/export-database.ts.
export const flags = [
    "adminPower",
    "aidenMode",
    "isAidenSilent",
    "isSilent",
    "strictEmojiRemoval",
    "stickerMessageMention",
];
export const settings = [
    ...flags,
    "stickerMessageLocale",
    "silentOnLocale",
    "silentOffLocale",
];
function objectWithKeys(value, keys, required = true) {
    return (
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        Object.keys(value).every((key) => keys.includes(key)) &&
        (!required || keys.every((key) => Object.hasOwn(value, key)))
    );
}
function timestamp(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{6}Z$/.test(value)
    )
        return false;
    const ms = `${value.slice(0, 23)}Z`;
    const date = new Date(ms);
    return Number.isFinite(date.getTime()) && date.toISOString() === ms;
}
export function validateSnapshot(data) {
    if (
        !objectWithKeys(data, ["version", "chats", "commandsUsage"]) ||
        data.version !== 1 ||
        !Array.isArray(data.chats) ||
        !Array.isArray(data.commandsUsage)
    )
        throw Error("Invalid snapshot format");
    const ids = new Set();
    for (const row of data.chats) {
        if (
            !objectWithKeys(row, [
                "chatId",
                "listStatus",
                "title",
                "username",
                "config",
                "createdAt",
                "updatedAt",
            ]) ||
            !Number.isSafeInteger(Number(row.chatId)) ||
            String(Number(row.chatId)) !== row.chatId ||
            ids.has(row.chatId) ||
            ![null, "whitelisted", "ignored"].includes(row.listStatus) ||
            ![row.title, row.username].every(
                (v) => v === null || typeof v === "string",
            ) ||
            !timestamp(row.createdAt) ||
            !timestamp(row.updatedAt) ||
            !objectWithKeys(row.config, settings, false) ||
            !Object.entries(row.config).every(
                ([k, v]) =>
                    typeof v === (flags.includes(k) ? "boolean" : "string"),
            )
        )
            throw Error("Invalid chat record");
        ids.add(row.chatId);
    }
    const names = new Set();
    for (const row of data.commandsUsage) {
        if (
            !objectWithKeys(row, ["command", "count"]) ||
            typeof row.command !== "string" ||
            Array.from(row.command).length > 64 ||
            names.has(row.command) ||
            !Number.isInteger(row.count) ||
            row.count < -2147483648 ||
            row.count > 2147483647
        )
            throw Error("Invalid command counter");
        names.add(row.command);
    }
    return data;
}
