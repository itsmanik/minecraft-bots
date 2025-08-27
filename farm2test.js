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
      await sleep(5000);
      bot.chat("/party invite OverVeil33");
      console.log("Invited OverVeil and OverVeil33 to the party.");
      await sleep(10000);

      openDuelMenu();
    }
  });

  async function openDuelMenu() {
    duelStep = 0;
    try {
      bot.setQuickBarSlot(2); // slot 3
      await sleep(500);
      bot.activateItem(); // right-click to open
      console.log("Opened first menu from hotbar.");
    } catch (err) {
      console.error("Hotbar click failed:", err);
    }
  }

  bot.on("windowOpen", async (window) => {
    await sleep(1000);

    if (duelStep === 0) {
      const targetSlot = 48; // 6th row, 5th column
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
      const swordSlot = window.slots.findIndex(
        (item) =>
          item?.name?.toLowerCase().includes("sword") ||
          item?.displayName?.toLowerCase().includes("sword")
      );
      if (swordSlot !== -1) {
        try {
          await bot.clickWindow(swordSlot, 0, 0);
          console.log("Clicked Wooden Sword, waiting for duel to start...");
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

    // Death detection
    if (msg.includes("Player OverVeil")) {
      console.log("Detected death via chat. Restarting duel...");
      await sleep(3000);
      openDuelMenu();
    }

    // Trigger just before duel starts
    if (
      msg.toLowerCase().includes("match starting in 1") ||
      msg.toLowerCase().includes("kit:") ||
      msg.toLowerCase().includes("you have been healed.")
    ) {
      console.log("Duel start trigger detected.");

      // Debug output
      logArmorStatus();
      dumpFullInventory();

      await unequipArmorToInventoryEnd(); // try removing if it's detectable
      logArmorStatus(); // check again
    }
  });

  bot.on("end", async () => {
    console.log("Bot disconnected.");
    await sleep(1000);
    createBot(); // auto-reconnect
  });

  bot.on("error", (err) => {
    console.log("Bot error:", err.message);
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
            console.log(`Moved ${armorItem.name} from armor slot ${slot} to inventory slot ${emptySlot}`);
            await sleep(300);
          } catch (err) {
            console.log(`Failed to move armor from slot ${slot}:`, err);
          }
        } else {
          console.log("No empty inventory slot found.");
        }
      } else {
        console.log(`No item in armor slot ${slot}`);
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

  function logArmorStatus() {
    console.log("=== EQUIPPED ARMOR STATUS ===");
    console.log("Helmet    :", bot.inventory.slots[5]?.name || "None");
    console.log("Chestplate:", bot.inventory.slots[6]?.name || "None");
    console.log("Leggings  :", bot.inventory.slots[7]?.name || "None");
    console.log("Boots     :", bot.inventory.slots[8]?.name || "None");
    console.log("=============================");
  }

  function dumpFullInventory() {
    console.log("=== INVENTORY DUMP ===");
    bot.inventory.slots.forEach((item, index) => {
      if (item) {
        console.log(`Slot ${index}: ${item.name} x${item.count}`);
      }
    });
    console.log("=======================");
  }
}

createBot();
