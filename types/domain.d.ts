import type { Row } from "sdk/db";
import type { chats } from "../tgcloud/schema.js";
export type ChatRow = Row<typeof chats>;
export type Status = "ignored" | "whitelisted";
export type Config = Partial<
    Omit<
        ChatRow,
        | "chatId"
        | "listStatus"
        | "title"
        | "username"
        | "createdAt"
        | "updatedAt"
    >
>;
export type Flag = {
    [K in keyof Required<Config>]: NonNullable<Config[K]> extends boolean
        ? K
        : never;
}[keyof Config];
export interface Snapshot {
    version: 1;
    chats: Array<
        Pick<ChatRow, "title" | "username" | "createdAt" | "updatedAt"> & {
            chatId: string;
            listStatus: Status | null;
            config: { [K in keyof Config]?: NonNullable<Config[K]> };
        }
    >;
    commandsUsage: Array<{ command: string; count: number }>;
}
