var express = require("express");
var router = express.Router();

const routeConfig = [
  { prefix: "/", handler: require("./index") },
  { prefix: "/api/v1/users", handler: require("./users") },
  { prefix: "/api/v1/products", handler: require("./products") },
  { prefix: "/api/v1/categories", handler: require("./categories") },
  { prefix: "/api/v1/roles", handler: require("./roles") },
  { prefix: "/api/v1/auth", handler: require("./auth") },
  { prefix: "/api/v1/inventories", handler: require("./inventories") },
];

routeConfig.forEach(({ prefix, handler }) => {
  router.use(prefix, handler);
});

function printRoutes(prefix, stack) {
  stack.forEach((layer) => {
    if (layer.route) {
      const methods = Object.keys(layer.route.methods)
        .map((m) => m.toUpperCase())
        .join(", ");
      const path = prefix + (layer.route.path === "/" ? "" : layer.route.path);
      console.log(`  [${methods.padEnd(6)}]  ${path || "/"}`);
    }
  });
}

console.log("\n========== REGISTERED ROUTES ==========");
routeConfig.forEach(({ prefix, handler }) => {
  printRoutes(prefix, handler.stack);
});
console.log("========================================\n");

module.exports = router;
