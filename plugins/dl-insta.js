import axios from "axios";
import { cmd } from '../command.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);

cmd({
    pattern: "igdl",
    alias: ["instagram", "insta", "ig", "igdl2", "igdl3", "instagram2", "instagram3", "ig2", "ig3", "insta3", "instadl2"],
    react: "⬇️",
    desc: "Download Instagram videos/reels/posts",
    category: "download",
    use: ".igdl <Instagram URL>",
    filename: __filename
}, async (conn, mek, m, { from, reply, args, q }) => {
    try {
        const url = (q || m.quoted?.text || "").trim();
        if (!url || !url.includes("instagram.com")) {
            return reply("❌ Please provide/reply to a valid Instagram link\n\nExample:\n.igdl https://www.instagram.com/reel/xxxx");
        }

        // Processing reaction
        await conn.sendMessage(from, { react: { text: '⏳', key: m.key } });

        // Fetch from new API
        const apiUrl = `https://api.nexray.eu.cc/downloader/v1/instagram?url=${encodeURIComponent(url)}`;
        const { data } = await axios.get(apiUrl, { timeout: 60000 });

        if (!data?.status || !Array.isArray(data.result) || !data.result.length) {
            await conn.sendMessage(from, { react: { text: '❌', key: m.key } });
            return reply("❌ Failed to fetch media. Invalid link or private content.");
        }

        // Send all media items (reel / carousel)
        for (const item of data.result) {
            if (!item?.url) continue;

            const isVideo = item.type === 'video';

            await conn.sendMessage(from, {
                [isVideo ? 'video' : 'image']: { url: item.url },
                caption: `╭━━❀ 📸 *ɪɴsᴛᴀɢʀᴀᴍ ᴅᴏᴡɴʟᴏᴀᴅᴇʀ* ❀━━╮\n┃\n` +
                    `┃ ${isVideo ? '📹 ᴛʏᴘᴇ ➜ ᴠɪᴅᴇᴏ' : '🖼️ ᴛʏᴘᴇ ➜ ɪᴍᴀɢᴇ'}\n` +
                    `┃ 💎 ǫᴜᴀʟɪᴛʏ ➜ ʜᴅ\n┃\n╰━━━━━━━━━━━━━━━━━━━━━╯\n\n💖 ᴇɴᴊᴏʏ ʏᴏᴜʀ ᴍᴇᴅɪᴀ!\n\n` +
                    `> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ ᴀʜᴍᴀᴅ ʜᴀssᴀɴ*`
            }, { quoted: mek });

            // Small delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        // Success reaction
        await conn.sendMessage(from, { react: { text: '✅', key: m.key } });

    } catch (error) {
        console.error('IGDL Error:', error);
        await conn.sendMessage(from, { react: { text: '❌', key: m.key } });
        reply("❌ Download failed. Try again later.");
    }
});
