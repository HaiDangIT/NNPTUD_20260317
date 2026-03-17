var express = require("express");
var router = express.Router();
let inventoryModel = require("../schemas/inventories");

// GET /api/v1/inventories — get all, join with product
router.get("/", async function (req, res, next) {
  try {
    let result = await inventoryModel
      .find()
      .populate({ path: "product", select: "title slug price" });
    res.send(result);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});

// GET /api/v1/inventories/:id — get one by inventory _id, join with product
router.get("/:id", async function (req, res, next) {
  try {
    let result = await inventoryModel
      .findById(req.params.id)
      .populate({ path: "product", select: "title slug price" });
    if (!result)
      return res.status(404).send({ message: "inventory not found" });
    res.send(result);
  } catch (err) {
    res.status(404).send({ message: err.message });
  }
});

// POST /api/v1/inventories/add_stock — { product, quantity } tăng stock
router.post("/add_stock", async function (req, res, next) {
  try {
    let { product, quantity } = req.body;
    if (!quantity || quantity <= 0)
      return res.status(400).send({ message: "quantity must be > 0" });

    let item = await inventoryModel.findOneAndUpdate(
      { product },
      { $inc: { stock: quantity } },
      { new: true },
    );
    if (!item)
      return res
        .status(404)
        .send({ message: "inventory not found for this product" });
    res.send(item);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// POST /api/v1/inventories/remove_stock — { product, quantity } giảm stock
router.post("/remove_stock", async function (req, res, next) {
  try {
    let { product, quantity } = req.body;
    if (!quantity || quantity <= 0)
      return res.status(400).send({ message: "quantity must be > 0" });

    let item = await inventoryModel.findOne({ product });
    if (!item)
      return res
        .status(404)
        .send({ message: "inventory not found for this product" });
    if (item.stock < quantity)
      return res
        .status(400)
        .send({ message: `not enough stock (current: ${item.stock})` });

    item.stock -= quantity;
    await item.save();
    res.send(item);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// POST /api/v1/inventories/reservation — { product, quantity } giảm stock, tăng reserved
router.post("/reservation", async function (req, res, next) {
  try {
    let { product, quantity } = req.body;
    if (!quantity || quantity <= 0)
      return res.status(400).send({ message: "quantity must be > 0" });

    let item = await inventoryModel.findOne({ product });
    if (!item)
      return res
        .status(404)
        .send({ message: "inventory not found for this product" });
    if (item.stock < quantity)
      return res
        .status(400)
        .send({ message: `not enough stock (current: ${item.stock})` });

    item.stock -= quantity;
    item.reserved += quantity;
    await item.save();
    res.send(item);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// POST /api/v1/inventories/sold — { product, quantity } giảm reserved, tăng soldCount
router.post("/sold", async function (req, res, next) {
  try {
    let { product, quantity } = req.body;
    if (!quantity || quantity <= 0)
      return res.status(400).send({ message: "quantity must be > 0" });

    let item = await inventoryModel.findOne({ product });
    if (!item)
      return res
        .status(404)
        .send({ message: "inventory not found for this product" });
    if (item.reserved < quantity)
      return res
        .status(400)
        .send({ message: `not enough reserved (current: ${item.reserved})` });

    item.reserved -= quantity;
    item.soldCount += quantity;
    await item.save();
    res.send(item);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

module.exports = router;
