import { groupMessage } from "../lib/group.js";
import { privateMessage } from "../lib/private.js";

/** @param {import("@grammyjs/types").Message} message */
export default function (message) {
    if (message.chat.type === "private") return privateMessage(message);
    if (["group", "supergroup"].includes(message.chat.type))
        return groupMessage(message);
}
