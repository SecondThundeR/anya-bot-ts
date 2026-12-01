import { boolean, check, index, integer, sql, table, text } from "sdk/db";

// UTC text retains PostgreSQL's microseconds on import. SQLite supplies
// millisecond precision for new rows, padded to the same six-digit format.
const utcNow = sql`(strftime('%Y-%m-%dT%H:%M:%f000Z', 'now'))`;

export const chats = table(
    "chats",
    {
        chatId: integer("chat_id").primaryKey(),
        listStatus: text("list_status"),
        title: text("title"),
        username: text("username"),
        // NULL represents a missing key in the original sparse config.
        adminPower: boolean("admin_power"),
        aidenMode: boolean("aiden_mode"),
        isAidenSilent: boolean("is_aiden_silent"),
        isSilent: boolean("is_silent"),
        strictEmojiRemoval: boolean("strict_emoji_removal"),
        stickerMessageMention: boolean("sticker_message_mention"),
        stickerMessageLocale: text("sticker_message_locale"),
        silentOnLocale: text("silent_on_locale"),
        silentOffLocale: text("silent_off_locale"),
        createdAt: text("created_at").notNull().default(utcNow),
        updatedAt: text("updated_at").notNull().default(utcNow),
    },
    (t) => ({
        listStatusIndex: index("idx_chats_list_status").on(t.listStatus),
        listStatusCheck: check(
            "chk_chats_list_status",
            sql`${t.listStatus} in ('whitelisted', 'ignored')`,
        ),
    }),
);

export const commandsUsage = table(
    "commands_usage",
    {
        command: text("command").notNull().primaryKey(),
        count: integer("count").notNull().default(0),
    },
    (t) => ({
        commandLengthCheck: check(
            "chk_commands_usage_command_length",
            sql`length(${t.command}) <= 64`,
        ),
    }),
);

export const botAdmins = table("bot_admins", {
    userId: integer("user_id").primaryKey(),
});
export const mentionQuestions = table("mention_questions", {
    chatId: integer("chat_id").primaryKey(),
    userId: integer("user_id").notNull(),
    requestId: integer("request_id").notNull(),
    expiresAt: integer("expires_at").notNull(),
});

export const pendingRestores = table("pending_restores", {
    userId: integer("user_id").primaryKey(),
    requestId: integer("request_id").notNull(),
    expiresAt: integer("expires_at").notNull(),
    snapshot: text("snapshot").notNull(),
    confirmed: boolean("confirmed").notNull().default(false),
});
