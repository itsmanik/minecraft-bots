const mineflayer = require("mineflayer");
const fetch = require("node-fetch"); // v2 only

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 🔗 Your Discord Webhook URL
const webhookURL = "https://discord.com/api/webhooks/1383177669813997740/hfMqmvgwGf-QIQV0r9jHmSU2Q9sSFAshgn-E1UrO61LGPruYf3bzgouKyHNqnM8oVSfu";

// 👤 Your Discord User ID
const userID = "underlogs";

// 👀 Target username to monitor
const targetUser = "NotCryptonicXD";

function getTimestamp() {
  const now = new Date();
  return now.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }); // IST time
}

async function notifyOnDiscord(message) {
  try {
    await fetch(webhookURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: `@${userID} @everyone ${message}`,
      }),
    });
    console.log("🔔 Sent Discord ping.");
  } catch (error) {
    console.error("❌ Failed to send Discord ping:", error);
  }
}

const bot = mineflayer.createBot({
  host: "play.haidernetwork.fun",
  port: 25565,
  username: "PingOnOnline",
  version: "1.20",
});

let hubSpawn = true;
let wasOnline = false;

bot.on("spawn", async () => {
  if (hubSpawn) {
    hubSpawn = false;
    console.log("🟢 Bot Spawned");

    await sleep(5000);
    bot.chat("/server pvp");
    await sleep(5000);

    console.log("\n🧑 Checking players on PvP server...\n");

    setInterval(() => {
      const isOnline = targetUser in bot.players;

      if (isOnline && !wasOnline) {
        const time = getTimestamp();
        console.log(`✅ ${targetUser} just joined at ${time}`);
        notifyOnDiscord(`✅ ${targetUser} is now online in PvP at ${time}.`);
        wasOnline = true;
      }

      if (!isOnline && wasOnline) {
        const time = getTimestamp();
        console.log(`❌ ${targetUser} just left at ${time}`);
        notifyOnDiscord(`❌ ${targetUser} has left the PvP server at ${time}.`);
        wasOnline = false;
      }

      if (!isOnline) {
        console.log(`⛔ ${targetUser} still not found.`);
      }
    }, 5000);
  }
});

bot.on("message", (message) => {
  console.log(message.toString());
});

bot.on("error", (err) => {
  console.log("Bot error:", err.message);
});

bot.on("end", () => {
  console.log("Bot disconnected.");
});
