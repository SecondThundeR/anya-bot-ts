import { api } from "sdk";
import { getChatConfig, getChatListStatus } from "./queries.js";

/** @param {import("@grammyjs/types").Message} message */
export default async function moderateCustomEmoji(message) {
    const { chat } = message;
    if (chat.type !== "group" && chat.type !== "supergroup") return;
    /** @param {import("@grammyjs/types").MessageEntity} entity */
    const customEmoji = (entity) => entity.type === "custom_emoji";
    if (
        !message.entities?.some(customEmoji) &&
        !message.caption_entities?.some(customEmoji)
    )
        return;
    if ((await getChatListStatus(chat.id)) !== "whitelisted") return;
    const config = await getChatConfig(chat.id);
    if (!config?.strictEmojiRemoval) return;
    const bot = await api.getMe();
    /** @param {number} user_id */
    const member = (user_id) =>
        api.getChatMember({ chat_id: chat.id, user_id });
    const self = await member(bot.id);
    if (self.status !== "administrator" || !self.can_delete_messages) return;
    if (config.adminPower) {
        if (message.sender_chat?.id === chat.id || !message.from) return;
        const author = await member(message.from.id);
        if (author.status === "creator" || author.status === "administrator")
            return;
    }
    await api.deleteMessage({
        chat_id: chat.id,
        message_id: message.message_id,
    });
}
