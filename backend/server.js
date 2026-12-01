
const cors = require("cors");
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "100kb" }));


// ========================================
// 5. PRODUCTS DATA
// ========================================


const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        price: 1999,
        category: "electronics",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",
        description: "High-quality wireless headphones with clear sound."
    },
    {
        id: 2,
        name: "Smart Watch",
        price: 2499,
        category: "accessories",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85",
        description: "Smart watch with useful fitness and health tracking features."
    },
    {
        id: 3,
        name: "Sports Shoes",
        price: 1799,
        category: "fashion",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
        description: "Comfortable sports shoes for everyday activities."
    },
    {
        id: 4,
        name: "Travel Backpack",
        price: 999,
        category: "fashion",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85",
        description: "Spacious backpack for travel and daily use."
    }
];

const orders = [];


// ========================================
// 6. GET ALL PRODUCTS API
// ========================================

app.get("/api/products", function(req, res) {

    res.json(products);

});

app.get("/api/products/:id", function(req, res) {
    const product = products.find(function(item) {
        return item.id === Number(req.params.id);
    });

    if (!product) {
        return res.status(404).json({ error: "Product not found" });
    }

    res.json(product);
});

app.post("/api/orders", function(req, res) {
    const customer = req.body.customer || {};
    const orderProducts = Array.isArray(req.body.products) ? req.body.products : [];

    if (!customer.name || !customer.email || !customer.phone || !customer.address) {
        return res.status(400).json({ error: "Customer details are required" });
    }

    if (orderProducts.length === 0) {
        return res.status(400).json({ error: "At least one product is required" });
    }

    const normalizedProducts = orderProducts.map(function(item) {
        const product = products.find(function(candidate) {
            return item.id
                ? candidate.id === Number(item.id)
                : candidate.name === item.name;
        });
        const quantity = Number(item.quantity);

        if (!product || !Number.isInteger(quantity) || quantity < 1) {
            return null;
        }

        return {
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: quantity
        };
    });

    if (normalizedProducts.some(function(item) { return item === null; })) {
        return res.status(400).json({ error: "Order contains an invalid product" });
    }

    const total = normalizedProducts.reduce(function(sum, item) {
        return sum + item.price * item.quantity;
    }, 0);

    const order = {
        orderId: "SS" + Date.now(),
        customer: {
            name: String(customer.name).trim(),
            email: String(customer.email).trim(),
            phone: String(customer.phone).trim(),
            address: String(customer.address).trim()
        },
        products: normalizedProducts,
        total: total,
        createdAt: new Date().toISOString()
    };

    orders.push(order);
    res.status(201).json(order);
});

app.get("/api/orders", function(req, res) {
    res.json(orders);
});

app.use(express.static(path.join(__dirname, "..", "Shop-Swift")));


// ========================================
// 7. START SERVER
// ========================================

if (require.main === module) {
    app.listen(PORT, function() {
        console.log(`Shop Swift server is running on port ${PORT}`);
    });
}

module.exports = app;
