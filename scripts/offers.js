document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("offer-modal");
    const addOfferBtn = document.getElementById("add-offer-btn");
    const closeModalBtn = document.getElementById("close-offer-modal");

    addOfferBtn.addEventListener("click", () => {
        modal.style.display = "flex";
    });

    closeModalBtn.addEventListener("click", () => {
        modal.style.display = "none";
    });

    window.addEventListener("click", (event) => {
        if (event.target === modal) {
            modal.style.display = "none";
        }
    });

    // Example: Load offers dynamically
    const offersGrid = document.querySelector(".offers-grid");
    const offers = [
        { title: "Diwali Sale", description: "Get 20% off on all grains.", discount: 20, expiry: "2025-11-30", status: "active", badge: "Top Deal" },
        { title: "Combo Offer", description: "Buy 2 get 1 free on snacks.", discount: 33, expiry: "2025-12-05", status: "active", badge: "Combo" },
    ];

    offers.forEach(offer => {
        const offerCard = document.createElement("div");
        offerCard.classList.add("offer-card");
        offerCard.innerHTML = `
            <span class="badge">${offer.badge}</span>
            <h3>${offer.title}</h3>
            <p>${offer.description}</p>
            <span class="discount">${offer.discount}% OFF</span>
            <span class="expiry">Expires: ${offer.expiry}</span>
            <div class="controls">
                <button class="enable">Enable</button>
                <button class="disable">Disable</button>
            </div>
        `;
        offersGrid.appendChild(offerCard);
    });
});