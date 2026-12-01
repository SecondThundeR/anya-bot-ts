import { api } from "sdk";
import { receiveBackup, sendBackup } from "./backup.js";
import { deployedAt } from "./deployment.js";
import { adminCommands } from "./group.js";
import {
    getAllCommandsUsage,
    getChatListStatus,
    getChatsByListStatus,
    removeChatListStatus,
    setChatListStatus,
} from "./queries.js";
import {
    canDelete,
    command,
    html,
    isOwner,
    owners,
    send,
    t,
} from "./telegram.js";

const privateCommands = [
    "start",
    "help",
    "addwl",
    "remwl",
    "silentremwl",
    "getwl",
    "addil",
    "remil",
    "getil",
    "getcmdusage",
    "export",
    "uptime",
    "setcommands",
];
async function setCommands() {
    /** @param {string[]} names */
    const menu = (names) =>
        names.map((command) => ({
            command,
            description: t(`${command}.description`).replace(".dump", "JSON"),
        }));
    for (const { userId } of await owners())
        await api.setMyCommands({
            scope: { type: "chat", chat_id: userId },
            commands: menu(privateCommands),
        });
    await api.setMyCommands({
        scope: { type: "all_chat_administrators" },
        commands: menu(adminCommands),
    });
    await api.setMyCommands({
        scope: { type: "all_group_chats" },
        commands: menu(["dice"]),
    });
}

/** @param {string} name */
export async function listChats(name) {
    const white = name === "getwl";
    const rows = await getChatsByListStatus(white ? "whitelisted" : "ignored");
    if (!rows.length)
        return t(
            white
                ? "whiteListMessages.empty"
                : "ignoreListMessages.idsListEmpty",
        );
    const known = [],
        ids = [];
    for (const row of rows) {
        const id = `<code>${row.chatId}</code>`;
        if (white && (row.title || row.username))
            known.push(
                (row.username ? `@${row.username}` : html(row.title)) +
                    " (" +
                    id +
                    ")",
            );
        else ids.push(id);
    }
    const blocks = [];
    if (known.length)
        blocks.push(
            [t("whiteListMessages.chatsListHeader"), ...known].join("\n"),
        );
    if (ids.length)
        blocks.push(
            [
                t(
                    white
                        ? "whiteListMessages.idsListHeader"
                        : "ignoreListMessages.idsListHeader",
                ),
                ...ids,
            ].join("\n"),
        );
    return blocks.join("\n\n");
}

/**
 * @param {number} id
 * @param {boolean} permission
 */
export async function grant(id, permission) {
    await send(id, t("whiteListMessages.accessGranted"));
    if (!permission) await send(id, t("otherMessages.botAdminHint"));
}
/** @param {number} id */
export async function leaveIgnored(id) {
    await send(id, t("ignoreListMessages.chatMessage"));
    await api.leaveChat({ chat_id: id });
}
/** @param {number} id */
async function reachable(id) {
    try {
        await api.getChat({ chat_id: id });
        return true;
    } catch {
        return false;
    }
}

/** @param {import("@grammyjs/types").Message} m */
export async function privateMessage(m) {
    /** @param {string} text */
    const reply = (text) => send(m.chat.id, text);
    if (!(await isOwner(m.from))) return reply(t("otherMessages.noPMHint"));
    if (m.document) return receiveBackup(m);
    const { name, arg } = await command(m);
    if (!privateCommands.includes(name)) return;
    if (name === "export") return sendBackup(m.chat.id);
    if (name === "start") return reply(t("otherMessages.creatorPMHint"));
    if (name === "uptime") {
        const seconds = Math.max(
            0,
            Math.floor((Date.now() - deployedAt) / 1000),
        );
        const elapsed = [
            Math.floor(seconds / 3600),
            Math.floor(seconds / 60) % 60,
            seconds % 60,
        ]
            .map((value) => String(value).padStart(2, "0"))
            .join(":");
        return reply(`С момента последнего развёртывания: <b>${elapsed}</b>`);
    }
    if (name === "help")
        return reply(t("help.pmMessage").replace(".dump", "JSON"));
    if (name === "setcommands") {
        await setCommands();
        return reply(t("general.commandsUpdated"));
    }
    if (name === "getil" || name === "getwl")
        return reply(await listChats(name));
    if (name === "getcmdusage") {
        const rows = await getAllCommandsUsage();
        return reply(
            rows.length
                ? [
                      t("cmdUsage.messageHeader"),
                      ...rows.map((r) =>
                          t("cmdUsage.usageMessage", {
                              name: html(r.command),
                              count: r.count,
                          }),
                      ),
                  ].join("\n")
                : t("cmdUsage.noUsageData"),
        );
    }
    const id = Number(arg);
    if (!arg || !Number.isSafeInteger(id))
        return reply(t("otherMessages.noChatIDProvided"));
    const white = name.endsWith("wl"),
        list = white ? "whitelisted" : "ignored",
        prefix = white ? "whiteListMessages." : "ignoreListMessages.";
    const status = await getChatListStatus(id);
    if (name.startsWith("add")) {
        if (list === status) return reply(t(`${prefix}alreadyAdded`));
        await setChatListStatus(id, list);
        if (white) {
            await reply(
                t(
                    prefix +
                        (status === "ignored" ? "addedAndUnignored" : "added"),
                ),
            );
            let permission;
            try {
                permission = await canDelete(id);
            } catch {
                return;
            }
            return grant(id, permission);
        }
        if (await reachable(id)) await leaveIgnored(id);
        return reply(
            t(
                prefix +
                    (status === "whitelisted"
                        ? "addedAndUnwhitelisted"
                        : "added"),
            ),
        );
    }
    if (status !== list) return reply(t(`${prefix}alreadyRemoved`));
    await removeChatListStatus(id);
    await reply(t(`${prefix}removed`));
    if (name === "remwl" && (await reachable(id)))
        await send(id, t("whiteListMessages.accessRevoked"));
}
