const os = require("os");
const app = require("./src/app");
const config = require("./src/config");

function getLanAddresses() {
  const ifaces = os.networkInterfaces();
  const result = [];
  for (const name of Object.keys(ifaces)) {
    for (const net of ifaces[name] || []) {
      if (net.family === "IPv4" && !net.internal) {
        result.push({ iface: name, address: net.address });
      }
    }
  }
  return result;
}

app.listen(config.port, "0.0.0.0", () => {
  const lan = getLanAddresses();
  console.log("Server ishga tushdi:");
  console.log(`  - Local:   http://localhost:${config.port}`);
  if (lan.length === 0) {
    console.log("  - Network: (faol tarmoq adapteri topilmadi)");
  } else {
    for (const { iface, address } of lan) {
      console.log(`  - Network: http://${address}:${config.port}   [${iface}]`);
    }
  }
  console.log("\nEslatma: Windows Defender Firewall so'raganda 'Allow access' tugmasini bosing.");
});
