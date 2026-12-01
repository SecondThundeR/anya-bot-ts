import { readFileSync, writeFileSync } from "node:fs";

const messages = {};
let group, key;
for (const line of readFileSync("locales/ru.ftl", "utf8").split(/\r?\n/)) {
    if (!line.trim()) continue;
    const heading = /^(\w+) =\s*$/.exec(line);
    if (heading) {
        group = heading[1];
        continue;
    }
    const attr = /^\s+\.([\w-]+) =\s*(.*)$/.exec(line);
    if (attr) {
        key = `${group}.${attr[1]}`;
        messages[key] = attr[2];
        continue;
    }
    if (!key || !/^\s/.test(line)) throw new Error("Unsupported locale syntax");
    messages[key] += (messages[key] ? "\n" : "") + line.trim();
}
writeFileSync(
    "tgcloud/lib/ru.js",
    "// Generated from locales/ru.ftl by scripts/build-serverless-locale.mjs\nexport const messages = " +
        JSON.stringify(messages, null, 4) +
        ";\n",
);
