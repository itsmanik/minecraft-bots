const mineflayer = require("mineflayer");

let bot;
let duelInProgress = false;
let duelInterval;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createBot() {
  bot = mineflayer.createBot({
    host: "play.haidernetwork.fun",
    port: 25565,
    username: "OverVeil3",
    version: "1.20",
  });

  let hubSpawn = true;

  bot.on("spawn", async () => {
    if (hubSpawn) {
      hubSpawn = false;
      console.log("Spawned");

      await sleep(5000);
      bot.chat("/server pvp");
      await sleep(5000);

      bot.setControlState("forward", true);
      await sleep(1000);
      bot.setControlState("forward", false);

      // Start duel request loop
      duelInterval = setInterval(() => {
        if (!duelInProgress && bot.chat) {
          try {
            bot.chat("/1v1 Kartik620152");
          } catch (err) {
            console.log("Chat error:", err.message);
          }
        }
      }, 3000);
    }
  });

  bot.on("windowOpen", async (window) => {
    await sleep(1000);
    const nethpotSlot = window.slots.findIndex(
      (item) =>
        item?.name?.toLowerCase().includes("netherite") ||
        item?.displayName?.toLowerCase().includes("nethpot")
    );

    if (nethpotSlot !== -1) {
      try {
        await bot.clickWindow(nethpotSlot, 0, 0);
        console.log("Clicked NethPot duel.");
      } catch (err) {
        console.error("Click failed:", err);
      }
    } else {
      console.log("NethPot slot not found.");
    }
  });

  bot.on("message", async (message) => {
    const msg = message.toString();
    console.log(msg);

    if (
      msg.includes("Match starting in") ||
      msg.includes("The duel has started")
    ) {
      if (!duelInProgress) {
        duelInProgress = true;
        console.log("Duel started, disconnecting...");
        await sleep(10000);
        clearInterval(duelInterval); // stop chat loop
        await sleep(1000);
        bot.quit("Duel ended");
      }
    }
  });

  bot.on("end", async () => {
    console.log("Bot disconnected.");
    duelInProgress = false;
    clearInterval(duelInterval);
    await sleep(1000); // wait before reconnect
    createBot(); // reconnect
  });

  bot.on("error", (err) => {
    console.log("Bot error:", err.message);
  });
}

createBot();
