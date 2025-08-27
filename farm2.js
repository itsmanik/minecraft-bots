const mineflayer = require("mineflayer");

let bot;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createBot() {
  bot = mineflayer.createBot({
    host: "play.haidernetwork.fun",
    port: 25565,
    username: "OverVeil22",
    version: "1.20",
  });

  let hubSpawn = true;
  let duelStep = 0;

  bot.on("spawn", async () => {
    if (hubSpawn) {
      hubSpawn = false;
      console.log("Spawned.");

      await sleep(5000);
      bot.chat("/server pvp");
      await sleep(5000);
      bot.chat("/party create");
      await sleep(1000);
      bot.chat("/party invite OverVeil");
      console.log("Invited OverVeil to party.");
      await sleep(10000); // Wait for you to join

      openDuelMenu(); // Start duel setup
    }
  });

  async function openDuelMenu() {
    duelStep = 0;
    try {
      bot.setQuickBarSlot(2); // Slot 3 (index 2)
      await sleep(500);
      bot.activateItem(); // Right-click to open menu
      console.log("Opened first menu from hotbar.");
    } catch (err) {
      console.error("Hotbar click failed:", err);
    }
  }

  bot.on("windowOpen", async (window) => {
    await sleep(1000);

    if (duelStep === 0) {
      // Step 1: Click 6th row, 5th column => slot 49
      const targetSlot = 49;
      if (window.slots[targetSlot]) {
        try {
          await bot.clickWindow(targetSlot, 0, 0);
          console.log("Clicked 6th row 5th column.");
          duelStep = 1;
        } catch (err) {
          console.log("Click step 1 failed:", err);
        }
      } else {
        console.log("Target slot not found in step 1.");
      }
    } else if (duelStep === 1) {
      // Step 2: Click Wooden Sword in second menu
      const swordSlot = window.slots.findIndex(
        (item) =>
          item?.name?.toLowerCase().includes("sword") ||
          item?.displayName?.toLowerCase().includes("sword")
      );
      if (swordSlot !== -1) {
        try {
          await bot.clickWindow(swordSlot, 0, 0);
          console.log("Clicked Wooden Sword, duel started.");
        } catch (err) {
          console.log("Sword click failed:", err);
        }
      } else {
        console.log("Sword not found in second menu.");
      }
    }
  });

  bot.on("message", async (message) => {
    const msg = message.toString();
    console.log("Chat>", msg);
  
    // Detect death message
    if (msg.includes("You got killed by")) {
      console.log("Detected death via chat. Restarting duel...");
      await sleep(5000);
      openDuelMenu(); // retry duel steps
    }
  });

  bot.on("end", async () => {
    console.log("Bot disconnected.");
    await sleep(1000);
    createBot(); // Reconnect
  });

  bot.on("error", (err) => {
    console.log("Bot error:", err.message);
  });

  bot.on("message", (message) => {
    console.log("Chat>", message.toString());
  });
}

createBot();
