const { Client, GatewayIntentBits } = require("discord.js");
const sqlite3 = require("sqlite3").verbose();

const TOKEN = "MTQ4MDcyNzI5MDU5Mjc1NTg3NA.GetWOQ.Qlv5L6RgpNVvM6tpCtmckvZYuk2Lyo5oWHXUsY";
const COUNT_CHANNEL_ID = "1482372366758707240";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const db = new sqlite3.Database("./count.db");

let processing = false; // LOCK

db.run(`
CREATE TABLE IF NOT EXISTS counter (
 id INTEGER PRIMARY KEY,
 number INTEGER,
 lastUser TEXT
)
`);

db.run(`INSERT OR IGNORE INTO counter (id, number, lastUser) VALUES (1,0,NULL)`);

client.on("messageCreate", async (message) => {

  if (message.author.bot) return;
  if (message.channel.id !== COUNT_CHANNEL_ID) return;

  if (processing) return;
  processing = true;

  const number = parseInt(message.content);

  if (isNaN(number)) {
    message.delete().catch(()=>{});
    processing = false;
    return;
  }

  db.get("SELECT * FROM counter WHERE id=1", (err,row)=>{

    let currentNumber = row.number;
    let lastUser = row.lastUser;

    if(message.author.id === lastUser){

      message.react("❌");
      message.reply("You cannot count twice!");
      message.delete().catch(()=>{});

      processing = false;
      return;
    }

    if(number !== currentNumber + 1){

      message.react("💥");
      message.reply(`Wrong number. It was **${currentNumber+1}**. Counter reset.`);

      db.run("UPDATE counter SET number=0,lastUser=NULL WHERE id=1");

      processing = false;
      return;
    }

    db.run(
      "UPDATE counter SET number=?, lastUser=? WHERE id=1",
      [number, message.author.id]
    );

    message.react("✅");

    processing = false;

  });

});

client.once("ready",()=>{
  console.log("Counting bot ready");
});

client.login(TOKEN);