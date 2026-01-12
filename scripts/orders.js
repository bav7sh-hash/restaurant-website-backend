document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("order-details-modal");
    const closeModalBtn = document.getElementById("close-order-modal");

    closeModalBtn.addEventListener("click", () => {
        modal.style.display = "none";
    });

    window.addEventListener("click", (event) => {
        if (event.target === modal) {
            modal.style.display = "none";
        }
    });

    // Example: Load orders dynamically
    const ordersGrid = document.querySelector(".orders-grid");
    const orders = [
        { id: "ORD123", product: "Rice", customer: "John Doe", date: "2025-11-18", status: "Pending", quantity: 2, total: 500 },
        { id: "ORD124", product: "Wheat", customer: "Jane Smith", date: "2025-11-17", status: "Shipped", quantity: 1, total: 300 },
    ];

    orders.forEach(order => {
        const orderCard = document.createElement("div");
        orderCard.classList.add("order-card");
        orderCard.innerHTML = `
            <div class="details">
                <h3>Order ID: ${order.id}</h3>
                <p>Product: ${order.product}</p>
                <p>Customer: ${order.customer}</p>
                <p>Date: ${order.date}</p>
                <p class="status">Status: ${order.status}</p>
                <p>Total: ₹${order.total}</p>
            </div>
        `;
        orderCard.addEventListener("click", () => {
            document.getElementById("order-details").innerHTML = `
                <p><strong>Order ID:</strong> ${order.id}</p>
                <p><strong>Product:</strong> ${order.product}</p>
                <p><strong>Customer:</strong> ${order.customer}</p>
                <p><strong>Date:</strong> ${order.date}</p>
                <p><strong>Status:</strong> ${order.status}</p>
                <p><strong>Quantity:</strong> ${order.quantity}</p>
                <p><strong>Total:</strong> ₹${order.total}</p>
            `;
            modal.style.display = "flex";
        });
        ordersGrid.appendChild(orderCard);
    });
});