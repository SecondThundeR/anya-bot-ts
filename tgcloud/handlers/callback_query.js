import { api, db } from "sdk";
import { sql } from "sdk/db";
import { finishRestore } from "../lib/backup.js";
import { grant, leaveIgnored } from "../lib/private.js";
import {
    getChatListStatus,
    setChatListStatus,
    updateChatConfig,
} from "../lib/queries.js";
import { canDelete, isOwner, send, t } from "../lib/telegram.js";

/** @param {import("@grammyjs/types").CallbackQuery} query */
export default async function (query) {
    const message = query.message;
    const chat = message?.chat;
    /** @param {string} [key] */
    const answer = (key) =>
        api.answerCallbackQuery({
            callback_query_id: query.id,
            ...(key ? { text: t(key) } : {}),
        });
    if (!chat || !query.data) return answer();
    const clear = () =>
        api.editMessageReplyMarkup({
            chat_id: chat.id,
            message_id: message.message_id,
            reply_markup: { inline_keyboard: [] },
        });
    if (chat.type === "private") {
        if (!(await isOwner(query.from))) return answer();
        const restore = /^restore\|(\d+)\|(confirm|cancel)$/.exec(query.data);
        if (restore) {
            await answer();
            const confirm = restore[2] === "confirm";
            const applied = await finishRestore(
                query.from.id,
                Number(restore[1]),
                confirm,
            );
            return api.editMessageText({
                chat_id: chat.id,
                message_id: message.message_id,
                text: t(
                    !applied
                        ? "importMessages.expired"
                        : confirm
                          ? "importMessages.success"
                          : "importMessages.cancelled",
                ),
            });
        }
        const match = /^(-?\d+)\|(accept|deny|ignore)$/.exec(query.data);
        if (!match) return answer("otherMessages.callbackFailure");
        const id = Number(match[1]),
            action = match[2];
        if (!Number.isSafeInteger(id))
            return answer("otherMessages.callbackFailure");
        await clear();
        let permission;
        try {
            permission = await canDelete(id);
        } catch {
            await answer();
            return send(chat.id, t("keyboardMessages.keyboardError"));
        }
        const status = await getChatListStatus(id);
        if (action === "accept" && status !== "whitelisted") {
            await setChatListStatus(id, "whitelisted");
            await grant(id, permission);
        }
        if (action === "ignore" && status !== "ignored") {
            await setChatListStatus(id, "ignored");
            await leaveIgnored(id);
        }
        await answer("otherMessages.callbackSuccess");
        const key =
            action === "accept"
                ? "whiteListMessages.keyboardAdded"
                : action === "ignore"
                  ? "ignoreListMessages.keyboardAdded"
                  : "whiteListMessages.keyboardRemoved";
        return send(chat.id, t(key), {
            reply_parameters: { message_id: message.message_id },
        });
    }
    if (
        !["supergroup", "group"].includes(chat.type) ||
        (await getChatListStatus(chat.id)) !== "whitelisted"
    )
        return answer();
    const match = /^mention\|(\d+)\|(yes|no)$/.exec(query.data);
    if (!match) return answer("otherMessages.callbackFailure");
    const requestId = Number(match[1]);
    const question = await db.get(
        sql`SELECT user_id, expires_at FROM mention_questions WHERE chat_id=${chat.id} AND request_id=${requestId}`,
    );
    if (
        !question ||
        typeof question.expires_at !== "number" ||
        question.expires_at <= Date.now()
    ) {
        await clear();
        return answer("stickerMessages.timeoutError");
    }
    if (question.user_id !== query.from.id)
        return answer("otherMessages.callbackWrongUser");
    const claimed = await db.run(
        sql`DELETE FROM mention_questions WHERE chat_id=${chat.id} AND request_id=${requestId} AND user_id=${query.from.id} AND expires_at>${Date.now()}`,
    );
    if (!claimed.rowsAffected) return answer("stickerMessages.timeoutError");
    const yes = match[2] === "yes";
    await updateChatConfig(chat.id, { stickerMessageMention: yes });
    await answer();
    if (await canDelete(chat.id))
        await api.deleteMessage({
            chat_id: chat.id,
            message_id: message.message_id,
        });
    return send(
        chat.id,
        t("stickerMessages.messageWithMentionChanged") +
            " " +
            t(
                yes
                    ? "stickerMessages.mentionModeYes"
                    : "stickerMessages.mentionModeNo",
            ),
    );
}
