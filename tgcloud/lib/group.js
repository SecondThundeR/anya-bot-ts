import { api, db } from "sdk";
import { sql } from "sdk/db";
import moderateEmoji from "./custom-emoji.js";
import {
    getChatConfig,
    getChatListStatus,
    incrementCommandUsage,
    toggleChatConfigFlag,
    updateChatConfig,
    updateChatInfo,
} from "./queries.js";
import {
    button,
    canDelete,
    command,
    groupAdmin,
    html,
    mention,
    owners,
    send,
    t,
} from "./telegram.js";

/** @type {Record<string, [import("../../types/domain.js").Flag,string,string]>} */
const toggles = {
    adminpower: ["adminPower", "aidenPower.enabled", "aidenPower.disabled"],
    aidenmode: ["aidenMode", "aidenPierce.enabled", "aidenPierce.disabled"],
    aidensilent: [
        "isAidenSilent",
        "aidenPierce.silentEnabled",
        "aidenPierce.silentDisabled",
    ],
    noemoji: ["strictEmojiRemoval", "noEmoji.enabled", "noEmoji.disabled"],
    silent: [
        "isSilent",
        "silentMessages.enabledDefault",
        "silentMessages.disabledDefault",
    ],
};
/** @type {Record<string, ["silentOnLocale"|"silentOffLocale",string,string]>} */
const locales = {
    silentonlocale: [
        "silentOnLocale",
        "silentMessages.enabledMessageChange",
        "silentMessages.enabledMessageReset",
    ],
    silentofflocale: [
        "silentOffLocale",
        "silentMessages.disabledMessageChange",
        "silentMessages.disabledMessageReset",
    ],
};
export const adminCommands = [
    ...Object.keys(toggles),
    "help",
    "messagelocale",
    "messagelocalereset",
    ...Object.keys(locales),
    ...Object.keys(locales).map((k) => `${k}reset`),
];

/**
 * @param {import("@grammyjs/types").Message} m
 * @param {string|null} status
 */
async function onboard(m, status) {
    const id = m.chat.id;
    if (status === "whitelisted")
        return send(
            id,
            t("otherMessages.botGreeting") +
                " " +
                t(
                    (await canDelete(id))
                        ? "otherMessages.botAdminNote"
                        : "otherMessages.botAdminHint",
                ),
        );
    await send(
        id,
        t(
            status === "ignored"
                ? "ignoreListMessages.chatMessage"
                : "whiteListMessages.chatMessage",
        ),
    );
    if (status === "ignored") return api.leaveChat({ chat_id: id });
    const label = m.chat.username ? `@${m.chat.username}` : html(m.chat.title);
    const text = t("whiteListMessages.newChatInfo", {
        user: mention(m.from),
        chat: `${label} (<code>${id}</code>)`,
    });
    for (const { userId } of await owners())
        await send(userId, text, {
            reply_markup: {
                inline_keyboard: [
                    [
                        button("buttonYes", `${id}|accept`),
                        button("buttonNo", `${id}|deny`),
                    ],
                    [button("buttonIgnore", `${id}|ignore`)],
                ],
            },
        });
}

/**
 * @param {import("@grammyjs/types").Message} m
 * @param {string} name
 * @param {string} arg
 */
async function groupCommand(m, name, arg) {
    const id = m.chat.id;
    /**
     * @param {string} text
     * @param {Parameters<typeof send>[2]} opts
     */
    const reply = (text, opts = {}) =>
        send(id, text, {
            reply_parameters: { message_id: m.message_id },
            ...opts,
        });
    if (name === "help") return send(id, t("help.groupMessage"));
    if (Object.hasOwn(toggles, name)) {
        const [field, on, off] = toggles[name];
        const active = await toggleChatConfigFlag(id, field);
        if (name === "silent") {
            const config = await getChatConfig(id);
            const custom = active
                ? config?.silentOnLocale
                : config?.silentOffLocale;
            if (custom) return reply(html(custom));
        }
        return reply(t(active ? on : off));
    }
    if (name === "messagelocalereset") {
        await updateChatConfig(id, {
            stickerMessageLocale: null,
            stickerMessageMention: null,
        });
        return send(id, t("stickerMessages.messageReset"));
    }
    if (name === "messagelocale") {
        if (!m.from) return;
        if (!arg) return reply(t("stickerMessages.noTextProvided"));
        const now = Date.now();
        const claimed = await db.run(
            sql`INSERT INTO mention_questions (chat_id,user_id,request_id,expires_at) VALUES (${id},${m.from.id},${m.message_id},${now + 10000}) ON CONFLICT(chat_id) DO UPDATE SET user_id=excluded.user_id,request_id=excluded.request_id,expires_at=excluded.expires_at WHERE expires_at<=${now}`,
        );
        if (!claimed.rowsAffected)
            return reply(t("stickerMessages.inProgress"));
        await updateChatConfig(id, { stickerMessageLocale: arg });
        return reply(t("stickerMessages.mentionQuestion"), {
            reply_markup: {
                inline_keyboard: [
                    [
                        button("buttonYes", `mention|${m.message_id}|yes`),
                        button("buttonNo", `mention|${m.message_id}|no`),
                    ],
                ],
            },
        });
    }
    if (name === "dice") {
        if (!arg) return reply(t("diceGameMessages.empty"));
        const [raw, ...words] = arg.split(/\s+/);
        if (!/^[+-]?\d+$/.test(raw))
            return reply(t("diceGameMessages.notANumber"));
        const n = Number(raw);
        if (n < 1 || n > 6) return reply(t("diceGameMessages.wrongNumber"));
        if (!words.length)
            return reply(
                t("diceGameMessages.missingText", {
                    number: n,
                    example: `<code>/dice ${n} Ура!</code>`,
                }),
            );
        const text = html(words.join(" "));
        const initial = await reply(
            t("diceGameMessages.message", { number: n, text }),
        );
        const roll = await api.sendDice({
            chat_id: id,
            emoji: "🎲",
            reply_parameters: { message_id: initial.message_id },
        });
        if (roll.dice.value === n)
            return send(id, `${mention(m.from)}, ${text}`);
        return;
    }
    const reset = name.endsWith("reset");
    const [field, changed, cleared] = locales[name.replace(/reset$/, "")];
    if (!reset && !arg) return send(id, t("otherMessages.stringIsEmpty"));
    await updateChatConfig(id, { [field]: reset ? null : arg });
    return send(id, t(reset ? cleared : changed));
}

/** @param {import("@grammyjs/types").Message} m */
export async function groupMessage(m) {
    const id = m.chat.id,
        status = await getChatListStatus(id);
    if (m.new_chat_members?.length) {
        const self = await api.getMe();
        if (m.new_chat_members.some((u) => u.id === self.id))
            return onboard(m, status);
    }
    const { name, arg } = await command(m);
    if (status !== "whitelisted") {
        if (name === "help") await send(id, t("whiteListMessages.chatMessage"));
        return;
    }
    await updateChatInfo(id, m.chat.title ?? null, m.chat.username ?? null);
    if (adminCommands.includes(name) || name === "dice") {
        if (name !== "dice" && !(await groupAdmin(m))) return;
        await groupCommand(m, name, arg);
        await incrementCommandUsage(name);
        return;
    }
    if (!m.sticker?.premium_animation && !m.voice && !m.video_note)
        return moderateEmoji(m);
    const config = await getChatConfig(id);
    const sticker = !!m.sticker?.premium_animation;
    if (!sticker && !config?.aidenMode) return;
    if (config?.adminPower && (await groupAdmin(m))) return;
    if (!(await canDelete(id))) return;
    await api.deleteMessage({ chat_id: id, message_id: m.message_id });
    if (sticker) {
        if (config?.isSilent) return;
        const text = config?.stickerMessageLocale;
        const display = text ? html(text) : t("stickerMessages.messageDefault");
        return send(
            id,
            !text || config.stickerMessageMention
                ? `${mention(m.from)}, ${display}`
                : display,
        );
    }
    if (!config?.isAidenSilent)
        return send(
            id,
            mention(m.from) +
                ", " +
                t(`aidenPierce.quote-${1 + Math.floor(Math.random() * 7)}`),
        );
}
