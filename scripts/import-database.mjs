import { spawnSync } from "node:child_process";
import {
    copyFile,
    mkdir,
    mkdtemp,
    readFile,
    rm,
    symlink,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { settings, validateSnapshot } from "../tgcloud/lib/snapshot.js";

const [file] = process.argv.slice(2);
if (!file) throw new Error("Usage: pnpm db:import <snapshot.json>");
const snapshot = validateSnapshot(JSON.parse(await readFile(file, "utf8")));
const collections = {
    chats: snapshot.chats.map(({ chatId, config, ...rest }) => ({
        ...rest,
        chatId: Number(chatId),
        ...Object.fromEntries(settings.map((k) => [k, config[k] ?? null])),
    })),
    commandsUsage: snapshot.commandsUsage,
};
const project = await mkdtemp(join(tmpdir(), "anya-import-"));
const cli = resolve("node_modules/@tgcloud/cli/bin/tgcloud.js");
try {
    await mkdir(join(project, "tgcloud/endpoints"), { recursive: true });
    await symlink(resolve(".tgcloud"), join(project, ".tgcloud"), "dir");
    await copyFile("tgcloud/schema.js", join(project, "tgcloud/schema.js"));
    await copyFile(
        "scripts/serverless/import-batch.js",
        join(project, "tgcloud/endpoints/importBatch.js"),
    );
    for (const verify of [false, true]) {
        for (const [collection, rows] of Object.entries(collections)) {
            for (let start = 0; start < Math.max(1, rows.length); start += 10) {
                const payload = {
                    collection,
                    rows: rows.slice(start, start + 10),
                    verify,
                };
                const result = spawnSync(
                    process.execPath,
                    [
                        cli,
                        "run",
                        "endpoints/importBatch",
                        JSON.stringify(payload),
                    ],
                    {
                        cwd: project,
                        encoding: "utf8",
                        env: {
                            ...process.env,
                            NO_COLOR: "1",
                            FORCE_COLOR: "0",
                        },
                    },
                );
                const match = result.stdout?.match(
                    /^< verified-count=(\d+)\b/m,
                );
                if (result.status !== 0 || !match) {
                    const reason =
                        result.stdout
                            ?.split("\n")
                            .find((line) => line.startsWith("✗")) ??
                        "CLI execution failed";
                    throw new Error(
                        `${collection}, batch at offset ${start}: ${reason}`,
                    );
                }
                if (verify && Number(match[1]) !== rows.length)
                    throw new Error(
                        `Unexpected total row count in ${collection}`,
                    );
            }
        }
    }
    console.log(
        `Verified ${collections.chats.length} chats and ${collections.commandsUsage.length} command counters.`,
    );
} finally {
    await rm(project, { recursive: true, force: true });
}
