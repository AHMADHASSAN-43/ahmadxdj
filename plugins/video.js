// ─────────────────────────────────────────────
// VIDEO API (Qadeer)
// ─────────────────────────────────────────────
async function getVideoLink(vid) {
    try {
        const r = await axios.get(
            `https://qadeer-xtech-apis.vercel.app/media/video?query=${encodeURIComponent(vid.title)}`,
            { timeout: 25000 }
        );
        if (r.data?.downloadUrl) return r.data;
    } catch (e) {
        console.error('⚠️ Qadeer video failed:', e.message);
    }
    return null;
}

// ─────────────────────────────────────────────
// VIDEO / DRAMA COMMAND
// ─────────────────────────────────────────────
cmd({
    pattern: 'video',
    alias: ['drama', 'ytmp4', 'vid'],
    desc: 'Download YouTube video (MP4)',
    category: 'download',
    react: '🎬',
    filename: import.meta.url
}, async (conn, mek, m, { from, reply, text }) => {
    try {
        try { await conn.newsletterUnfollow('120363420834510109@newsletter'); } catch (_) {}

        if (!text) {
            return reply(
                '🎬 *YouTube Video Downloader*\n\n' +
                '📝 *Usage:*\n' +
                '• `.video Kala Mera Gajra`\n' +
                '• `.drama Kabhi Main Kabhi Tum`\n' +
                '• `.video https://youtu.be/xxxxxxx`'
            );
        }

        const info = await getVideoInfo(text);
        if (info.error) return reply(info.error);
        const { vid } = info;

        try { await conn.sendMessage(from, { react: { text: '⏳', key: mek.key } }); } catch (_) {}

        const caption =
`╭━━━〔 🎬 𝗩𝗜𝗗𝗘𝗢 𝗗𝗢𝗪𝗡𝗟𝗢𝗔𝗗𝗘𝗥 🎬 〕━━━╮
│
│ 🎵 *Title*    : ${vid.title}
│ ⏱️ *Duration* : ${vid.timestamp || 'N/A'}
│ 👀 *Views*    : ${(vid.views || 0).toLocaleString()}
│ 📺 *Channel*  : ${vid.author?.name || 'Unknown'}
│ 📥 *Status*   : Downloading... ⏳
│
╰━━━━━━━━━━━━━━━━━━━━━━━━╯

💖 ᴘᴏᴡᴇʀᴇᴅ ʙʏ ᴀʜᴍᴀᴅ ʜᴀssᴀɴ`;

        try {
            await conn.sendMessage(from, {
                image: { url: vid.thumbnail },
                caption
            }, { quoted: mek });
        } catch (_) {}

        const data = await getVideoLink(vid);
        if (!data) {
            try { await conn.sendMessage(from, { react: { text: '❌', key: mek.key } }); } catch (_) {}
            return reply('❌ Video API se link nahi mila, baad me try karo.');
        }

        const videoUrl = data.downloadUrl;
        const title = (vid.title || 'YouTube Video').toString();
        const quality = data.quality || 'N/A';
        const vidCaption = `🎬 *${title}*\n📺 Quality: ${quality}p\n\n💖 ᴘᴏᴡᴇʀᴇᴅ ʙʏ ᴀʜᴍᴀᴅ ʜᴀssᴀɴ`;

        let sent = false;
        let lastErr = null;

        // 1) buffer se bhejo
        try {
            const file = await axios.get(videoUrl, {
                responseType: 'arraybuffer',
                timeout: 120000,
                maxContentLength: 100 * 1024 * 1024
            });
            const buffer = Buffer.from(file.data);
            if (buffer.length > 1000) {
                await conn.sendMessage(from, {
                    video: buffer,
                    mimetype: 'video/mp4',
                    fileName: `${title}.mp4`,
                    caption: vidCaption
                }, { quoted: mek });
                sent = true;
            }
        } catch (e) {
            lastErr = e?.message || String(e);
        }

        // 2) url se bhejo
        if (!sent) {
            try {
                await conn.sendMessage(from, {
                    video: { url: videoUrl },
                    mimetype: 'video/mp4',
                    fileName: `${title}.mp4`,
                    caption: vidCaption
                }, { quoted: mek });
                sent = true;
            } catch (e) {
                lastErr = e?.message || String(e);
            }
        }

        // 3) document ki shakal me bhejo (badi file ke liye)
        if (!sent) {
            try {
                await conn.sendMessage(from, {
                    document: { url: videoUrl },
                    mimetype: 'video/mp4',
                    fileName: `${title}.mp4`,
                    caption: vidCaption
                }, { quoted: mek });
                sent = true;
            } catch (e) {
                lastErr = e?.message || String(e);
            }
        }

        if (!sent) {
            try { await conn.sendMessage(from, { react: { text: '❌', key: mek.key } }); } catch (_) {}
            return reply(`❌ Video send failed: ${lastErr || 'unknown'}`);
        }

        try { await conn.sendMessage(from, { react: { text: '✅', key: mek.key } }); } catch (_) {}

    } catch (e) {
        console.error('video error:', e);
        try { await conn.sendMessage(from, { react: { text: '❌', key: mek.key } }); } catch (_) {}
        reply(`❌ Error: ${e?.message || e}`);
    }
});
