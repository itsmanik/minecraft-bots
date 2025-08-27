const mineflayer = require("mineflayer");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createBot() {
  const bot = mineflayer.createBot({
    host: "play.haidernetwork.fun",
    port: 25565,
    username: "OverVeil33",
    version: "1.20",
  });

  let stopJoining = false;

  bot.on("spawn", async () => {
    console.log("Bot spawned as OverVeil33.");

    await sleep(5000);
    bot.chat("/server pvp");
    console.log("Switched to /server pvp");

    await sleep(5000);
    loopJoinParty();
  });

  async function loopJoinParty() {
    while (!stopJoining) {
      try {
        bot.chat("/party join OverVeil22");
        console.log("Tried joining party OverVeil...");
        await sleep(5000); // try every 5 seconds
      } catch (err) {
        console.log("Error joining party:", err);
      }
    }
  }

  bot.on("message", async (message) => {
    const msg = message.toString();
    console.log("Chat>", msg);

    // Stop joining if party join successful
    if (
      msg.includes("You have joined") ||
      msg.includes("joined the party") ||
      msg.toLowerCase().includes("you are already in a party")
    ) {
      stopJoining = true;
      console.log("Successfully joined the party. Stopping join attempts.");
    }

    // Detect duel start and remove armor
    if (
      msg.toLowerCase().includes("match starting in 1") ||
      msg.toLowerCase().includes("kit:") ||
      msg.toLowerCase().includes("you have been healed.")
    ) {
      console.log("Duel start detected. Removing armor...");
      await sleep(1000);
      await unequipArmorToInventoryEnd();
    }
  });

  async function unequipArmorToInventoryEnd() {
    const armorSlotIndexes = [5, 6, 7, 8]; // helmet to boots

    for (const slot of armorSlotIndexes) {
      const armorItem = bot.inventory.slots[slot];
      if (armorItem) {
        const emptySlot = findLastEmptyInventorySlot();
        if (emptySlot !== -1) {
          try {
            await bot.clickWindow(slot, 0, 0); // pick up
            await sleep(200);
            await bot.clickWindow(emptySlot, 0, 0); // place
            console.log(`Moved ${armorItem.name} from slot ${slot} to ${emptySlot}`);
            await sleep(300);
          } catch (err) {
            console.log(`Failed to move armor from slot ${slot}:`, err);
          }
        } else {
          console.log("No empty slot to unequip armor.");
        }
      }
    }
  }

  function findLastEmptyInventorySlot() {
    const prioritySlots = [...Array(36).keys()].reverse(); // 35 to 0
    for (const i of prioritySlots) {
      if (!bot.inventory.slots[i]) return i;
    }
    return -1;
  }

  bot.on("end", async () => {
    console.log("Bot disconnected. Reconnecting...");
    await sleep(1000);
    createBot();
  });

  bot.on("error", (err) => {
    console.log("Bot error:", err.message);
  });
}

createBot();
