const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("./server");

async function withServer(run) {
    const server = app.listen(0);
    await new Promise(function(resolve) { server.once("listening", resolve); });
    const baseUrl = "http://127.0.0.1:" + server.address().port;

    try {
        await run(baseUrl);
    } finally {
        await new Promise(function(resolve, reject) {
            server.close(function(error) { error ? reject(error) : resolve(); });
        });
    }
}

test("serves products", async function() {
    await withServer(async function(baseUrl) {
        const response = await fetch(baseUrl + "/api/products");
        assert.equal(response.status, 200);

        const products = await response.json();
        assert.ok(products.length > 0);
        assert.equal(products[0].name, "Wireless Headphones");
    });
});

test("creates a valid order", async function() {
    await withServer(async function(baseUrl) {
        const response = await fetch(baseUrl + "/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                customer: {
                    name: "Test User",
                    email: "test@example.com",
                    phone: "5551234567",
                    address: "123 Test Street"
                },
                products: [{ id: 1, quantity: 2 }]
            })
        });

        assert.equal(response.status, 201);
        const order = await response.json();
        assert.equal(order.total, 3998);
        assert.equal(order.products[0].quantity, 2);
    });
});

test("rejects invalid orders", async function() {
    await withServer(async function(baseUrl) {
        const response = await fetch(baseUrl + "/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ customer: {}, products: [] })
        });

        assert.equal(response.status, 400);
    });
});
