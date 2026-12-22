(async function () {
    // Add links to related-contents.txt, one per line.
    const grid = document.querySelector(".media-grid");
    const titles = {
        XiyYvkiTmfY: "Soulrraria - Version 1.0 | Resource Pack Release Trailer",
        LV8YVYRZXC4: "Femtanyl Boss - EoL Resprite Trailer",
        "1kB-bJTEwo0": "Goonbug Boss | Release Trailer [Terraria Mod]",
        RjtGzCUpDNE: "Curse of Aros Official Unreleased Trailer",
        fh6DwsBbskw: "Ashen Squirrel | Showcase Trailer | Fargo's Satanist Mod [1.4 Beta]",
        Z5LbvSRhJjM: "SOUL KNIGHT is in Terraria!",
        YzVNN3P3c_A: "New Underrated Terraria Mods You HAVE TO PLAY!"
    };

    function youtubeId(url) {
        const host = url.hostname.replace(/^(www|m|music)\./, "");
        const [, path, id] = url.pathname.split("/");
        if (host === "youtu.be") return path;
        if (host !== "youtube.com" && host !== "youtube-nocookie.com") return null;
        if (path === "watch") return url.searchParams.get("v");
        return ["shorts", "live", "embed"].includes(path) ? id : null;
    }

    async function loadTitle(id, title) {
        const video = "https://www.youtube.com/watch?v=" + id;
        try {
            const response = await fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(video));
            if (!response.ok) return;
            const data = await response.json();
            if (data.title) title.textContent = data.title;
        } catch {
            // Keep the saved title or the watch link when YouTube is unavailable.
        }
    }

    const seen = new Set();
    function createCard(url) {
        const id = youtubeId(url);
        const youtube = /^[\w-]{11}$/.test(id || "");
        const video = /\.(mp4|webm|mov)$/i.test(url.pathname);
        const image = /\.(png|gif|jpe?g|webp|avif)$/i.test(url.pathname);
        if (!youtube && !video && !image) return;

        const key = youtube ? id : url.href;
        if (seen.has(key)) return;
        seen.add(key);

        const card = document.createElement("a");
        card.className = "media-card";
        card.href = url.href;
        card.target = "_blank";
        card.rel = "noopener noreferrer";

        const preview = document.createElement("div");
        preview.className = "media-preview";
        if (youtube) preview.classList.add("youtube");
        else if (video) preview.classList.add("play");
        const media = document.createElement(video ? "video" : "img");
        if (video) {
            media.muted = true;
            media.playsInline = true;
            media.preload = "metadata";
        } else {
            media.alt = "";
            media.loading = "lazy";
        }
        media.addEventListener("error", () => media.remove());
        media.src = youtube ? "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg" : url.href;
        preview.append(media);

        const title = document.createElement("span");
        title.className = "media-title";
        if (youtube) {
            title.textContent = titles[id] || "Watch on YouTube";
            loadTitle(id, title);
        } else {
            title.textContent = decodeURIComponent(url.pathname.split("/").pop())
                .replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
        }
        card.append(preview, title);
        return card;
    }

    try {
        const response = await fetch("related-contents.txt");
        if (!response.ok) return;
        const cards = [];
        for (const line of (await response.text()).split(/\s+/)) {
            if (!/^https?:\/\//i.test(line)) continue;
            try {
                const card = createCard(new URL(line));
                if (card) cards.push(card);
            } catch {
                // A malformed URL should not hide the other cards.
            }
        }
        if (cards.length) grid.replaceChildren(...cards);
    } catch {
        // Leave the channel link in place if the list could not load.
    }
})();
