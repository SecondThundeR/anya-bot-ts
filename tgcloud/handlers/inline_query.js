import { api } from "sdk";

/** @param {import("@grammyjs/types").InlineQuery} query */
export default async function (query) {
    const numeric = /^\d+$/.test(query.query);
    const length = numeric ? Number(query.query) : 8;
    const answer = { inline_query_id: query.id, cache_time: 0 };
    if (length > 100) {
        return api.answerInlineQuery({
            ...answer,
            results: [],
            button: {
                text: "Длина никнейма слишком большая",
                start_parameter: "_",
            },
        });
    }
    const alphabet = "abcdefghijklmnopqrstuvwxyz";
    const nickname = Array.from(
        { length },
        () => alphabet[Math.floor(Math.random() * alphabet.length)],
    ).join("");
    return api.answerInlineQuery({
        ...answer,
        results: [
            {
                type: "article",
                id: numeric
                    ? "ubdjshdb-nickname-length"
                    : "ubdjshdb-nickname-regular",
                title: numeric
                    ? `Сгенерировать никнейм с длинной \u2068${length}\u2069`
                    : "Сгенерировать никнейм",
                description: "Стиль ubdjshdb",
                input_message_content: {
                    parse_mode: "HTML",
                    message_text: `Сгенерированный никнейм: <code>\u2068${nickname}\u2069</code>`,
                },
            },
        ],
    });
}
