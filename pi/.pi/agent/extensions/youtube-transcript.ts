/**
 * youtube_transcript: fetch a YouTube video's captions as plain text.
 *
 * Needs yt-dlp. If it is not on PATH (e.g. on NixOS), falls back to `nix shell`.
 */

import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Type } from "typebox";
import {
	defineTool,
	type ExtensionAPI,
	truncateHead,
	DEFAULT_MAX_BYTES,
	DEFAULT_MAX_LINES,
} from "@earendil-works/pi-coding-agent";

const YT_DLP = process.env.PATH.split(":").some((d) => existsSync(join(d, "yt-dlp")))
	? ["yt-dlp"]
	: ["nix", "shell", "nixpkgs#yt-dlp", "-c", "yt-dlp"];

const CACHE_DIR = join(process.env.XDG_CACHE_HOME ?? join(process.env.HOME, ".cache"), "pi", "youtube-transcripts");

const videoId = (url: string) => url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/)?.[1];

/** VTT -> "[mm:ss] text" lines, dropping headers, timing lines and consecutive duplicate lines. */
function vttToTranscript(vtt: string): string {
	const out: string[] = [];
	let stamp = "";
	let prev = "";
	for (const raw of vtt.split("\n")) {
		const line = raw.replace(/<[^>]+>/g, "").trim();
		const t = line.match(/^(\d+):(\d+):(\d+)\.\d+ -->/);
		if (t) {
			stamp = `${Number(t[1]) * 60 + Number(t[2])}:${t[3].padStart(2, "0")}`;
			continue;
		}
		if (!line || /^(WEBVTT|Kind:|Language:|NOTE|\d+$)/.test(line) || line === prev) continue;
		// Lines sharing a cue's timestamp are joined onto one line.
		if (stamp === stampOf(out)) out[out.length - 1] += ` ${line}`;
		else out.push(`[${stamp}] ${line}`);
		prev = line;
	}
	return out.join("\n");
}

const stampOf = (lines: string[]) => (lines.at(-1)?.match(/^\[([^\]]+)\]/)?.[1]);

export default function (pi: ExtensionAPI) {
	pi.registerTool(
		defineTool({
			name: "youtube_transcript",
			label: "YouTube transcript",
			description: "Fetch the captions of a YouTube video as text with [mm:ss] timestamps. Use when the user shares a YouTube URL or asks about a video's content.",
			promptSnippet: "Fetch a YouTube video's transcript",
			parameters: Type.Object({
				url: Type.String({ description: "YouTube video URL" }),
				lang: Type.Optional(Type.String({ description: "Caption language code (default: en)" })),
			}),

			async execute(_id, { url, lang = "en" }, signal) {
				const id = videoId(url);
				if (!id) {
					return { content: [{ type: "text", text: `Could not find a video ID in: ${url}` }], details: {} };
				}

				const tmp = await mkdtemp(join(tmpdir(), "pi-youtube-"));
				const r = await pi.exec(
					YT_DLP[0],
					[
						...YT_DLP.slice(1),
						"--quiet",
						"--skip-download",
						"--write-subs",
						"--write-auto-subs",
						"--sub-langs",
						`^${lang}$`,
						"--sub-format",
						"vtt",
						"--output",
						join(tmp, "%(id)s.%(ext)s"),
						`https://www.youtube.com/watch?v=${id}`,
					],
					{ signal, timeout: 120_000 },
				);
				const vtt = (await readdir(tmp)).find((f) => f.endsWith(".vtt"));
				if (r.code !== 0 || !vtt) {
					await rm(tmp, { recursive: true, force: true });
					const why = r.stderr.trim() || `no "${lang}" captions`;
					return { content: [{ type: "text", text: `Failed to get transcript for ${id}: ${why}` }], details: {} };
				}

				const text = vttToTranscript(await readFile(join(tmp, vtt), "utf8"));
				await mkdir(CACHE_DIR, { recursive: true });
				const file = join(CACHE_DIR, `${id}.${lang}.txt`);
				await writeFile(file, text);
				await rm(tmp, { recursive: true, force: true });

				const t = truncateHead(text, { maxLines: DEFAULT_MAX_LINES, maxBytes: DEFAULT_MAX_BYTES });
				return {
					content: [{ type: "text", text: t.truncated ? `${t.content}\n\n[truncated; full transcript: ${file}]` : t.content }],
					details: { file },
				};
			},
		}),
	);
}
