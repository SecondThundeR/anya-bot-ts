// The runtime supplies these modules. Only the SDK operations used by Anya are declared.
declare module "sdk/db" {
    export interface Expression {
        readonly __sql: unique symbol;
    }
    export interface Column<T> {
        readonly __value: T;
        primaryKey(): Column<NonNullable<T>>;
        notNull(): Column<NonNullable<T>>;
        default(value: T | Expression): Column<T>;
    }
    export type Columns = Record<string, Column<unknown>>;
    export type Row<C extends Columns> = { [K in keyof C]: C[K]["__value"] };
    export function text(name: string): Column<string | null>;
    export function integer(name: string): Column<number | null>;
    export function boolean(name: string): Column<boolean | null>;
    export function table<C extends Columns>(
        name: string,
        columns: C,
        extras?: (columns: C) => Record<string, unknown>,
    ): C;
    export function index(name: string): {
        on(column: Column<unknown>): unknown;
    };
    export function check(name: string, condition: Expression): unknown;
    export function sql(
        parts: TemplateStringsArray,
        ...values: unknown[]
    ): Expression;
    export function eq<T>(column: Column<T>, value: NoInfer<T>): Expression;
    export function desc(column: Column<unknown>): Expression;
}
declare module "sdk" {
    import type { ApiMethods } from "@grammyjs/types";
    import type { Column, Columns, Expression, Row } from "sdk/db";
    export class InputFile {
        private readonly bytes: Uint8Array;
        constructor(
            bytes: Uint8Array,
            name: string,
            options?: { type: string },
        );
    }
    type Methods = Pick<
        ApiMethods<InputFile>,
        | "answerCallbackQuery"
        | "answerInlineQuery"
        | "deleteMessage"
        | "editMessageReplyMarkup"
        | "editMessageText"
        | "getChat"
        | "getChatMember"
        | "getMe"
        | "leaveChat"
        | "sendDice"
        | "sendDocument"
        | "sendMessage"
        | "setMyCommands"
    >;
    export const api: {
        [K in keyof Methods]: (
            ...args: Parameters<Methods[K]>
        ) => Promise<ReturnType<Methods[K]>>;
    } & { getFileContent(id: string): Promise<Uint8Array> };
    type Values<C extends Columns> = {
        [K in keyof C]?: Row<C>[K] | Expression;
    };
    interface Read<R> {
        where(filter: Expression): Read<R>;
        orderBy(order: Expression): Read<R>;
        get(): Promise<R | undefined>;
        all(): Promise<R[]>;
    }
    interface Write {
        run(): Promise<{ rowsAffected: number }>;
    }
    interface Insert<C extends Columns> extends Write {
        onConflictDoUpdate(options: {
            target: Column<unknown>;
            set: Values<C>;
        }): Insert<C>;
        returning(): { run(): Promise<Row<C>[]> };
    }
    export const db: {
        select(): { from<C extends Columns>(table: C): Read<Row<C>> };
        select<P extends Columns>(
            projection: P,
        ): { from(table: Columns): Read<Row<P>> };
        insert<C extends Columns>(
            table: C,
        ): { values(values: Values<C>): Insert<C> };
        update<C extends Columns>(
            table: C,
        ): { set(values: Values<C>): { where(filter: Expression): Write } };
        run(statement: string | Expression): Promise<{ rowsAffected: number }>;
        get(
            statement: string | Expression,
        ): Promise<Record<string, unknown> | undefined>;
    };
}
