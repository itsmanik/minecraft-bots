const mineflayer = require('mineflayer');
const chalk = require('chalk');

// Configuration
const SERVER_IP = 'underlogs.aternos.me'; // Change this
const SERVER_PORT = 25565;
const BOT_COUNT = 100;
const MESSAGES = [
    'Hello world!',
    'Spam spam spam!',
    'Bot army activated!',
    'This is a test message',
    'Minecraft is awesome'
];
const DELAY_BETWEEN_MESSAGES = 3000; // 3 seconds
const DELAY_BETWEEN_BOTS = 500; // 0.5 seconds

// Bot manager
const bots = [];

function createBot(botNumber) {
    const username = `SpamBot${botNumber}_${Math.random().toString(36).substr(2, 4)}`;
    
    const bot = mineflayer.createBot({
        host: SERVER_IP,
        port: SERVER_PORT,
        username: username,
        auth: 'offline',
        hideErrors: true
    });

    bot.on('login', () => {
        console.log(chalk.green(`${username} connected successfully`));
        
        // Start spamming
        const spamInterval = setInterval(() => {
            const randomMessage = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
            bot.chat(randomMessage);
            console.log(chalk.yellow(`${username} sent: ${randomMessage}`));
        }, DELAY_BETWEEN_MESSAGES);

        bot.on('end', () => {
            clearInterval(spamInterval);
            console.log(chalk.red(`${username} disconnected`));
        });
    });

    bot.on('error', (err) => {
        console.log(chalk.red(`${username} error: ${err.message}`));
    });

    bot.on('kicked', (reason) => {
        console.log(chalk.red(`${username} kicked: ${reason}`));
    });

    bots.push(bot);
    return bot;
}

// Create bots with delay between them
console.log(chalk.blue(`[+] Starting to spawn ${BOT_COUNT} bots...`));
for (let i = 1; i <= BOT_COUNT; i++) {
    setTimeout(() => {
        createBot(i);
    }, i * DELAY_BETWEEN_BOTS);
}

// Cleanup handler
process.on('SIGINT', () => {
    console.log(chalk.red('\n[!] Stopping all bots...'));
    bots.forEach(bot => bot.end());
    process.exit();
});

console.log(chalk.blue(`[!] Press CTRL+C to stop all bots`));