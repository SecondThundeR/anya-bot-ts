import { api, db } from "sdk";
import { eq } from "sdk/db";
import { botAdmins } from "../schema.js";
import { messages } from "./ru.js";

export function t(key, args = {}) {
    const template = messages[key];
    if (template === undefined) throw new Error(`Missing locale ${key}`);
    return template.replace(
        /\{ \$(\w+) \}/g,
        (_, name) => `\u2068${args[name]}\u2069`,
    );
}
export function html(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
}
export function mention(user) {
    return user?.username
        ? `@${user.username}`
        : html(user?.first_name ?? t("otherMessages.unknownUser"));
}
export function send(chat_id, text, options = {}) {
    return api.sendMessage({ chat_id, text, parse_mode: "HTML", ...options });
}
export function member(chat_id, user_id) {
    return api.getChatMember({ chat_id, user_id });
}
export async function canDelete(chatId) {
    const self = await member(chatId, (await api.getMe()).id);
    return self.status === "administrator" && self.can_delete_messages;
}
export async function groupAdmin(message) {
    if (message.sender_chat) return message.sender_chat.id === message.chat.id;
    if (!message.from) return false;
    return ["administrator", "creator"].includes(
        (await member(message.chat.id, message.from.id)).status,
    );
}
export async function isOwner(user) {
    return (
        !!user &&
        !!(await db
            .select()
            .from(botAdmins)
            .where(eq(botAdmins.userId, user.id))
            .get())
    );
}
export function owners() {
    return db.select().from(botAdmins).all();
}
export async function command(message) {
    const entity = message.entities?.find(
        (e) => e.type === "bot_command" && e.offset === 0,
    );
    if (!entity || !message.text) return {};
    const [name, target] = message.text.slice(1, entity.length).split("@");
    if (
        target &&
        target.toLowerCase() !== (await api.getMe()).username.toLowerCase()
    )
        return {};
    return { name, arg: message.text.slice(entity.length).trim() };
}
export const button = (key, data) => ({
    text: t(`keyboardMessages.${key}`),
    callback_data: data,
});
