import { mkdir, writeFile } from "node:fs/promises";
import { platformPriceList } from "../src/lib/platform-info";

const list = platformPriceList();
await mkdir("public", { recursive: true });
await writeFile("public/cjenik.json", JSON.stringify(list, null, 2) + "\n");
const keys = Object.keys(list.items[0]);
const quote = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
const csv = [keys.map(quote).join(","), ...list.items.map(item => keys.map(key => quote(item[key as keyof typeof item])).join(","))].join("\r\n");
await writeFile("public/cjenik.csv", "\ufeff" + csv + "\r\n");