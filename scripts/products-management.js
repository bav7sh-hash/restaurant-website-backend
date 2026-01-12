document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("product-modal");
    const addProductBtn = document.getElementById("add-product-btn");
    const closeModalBtn = document.getElementById("close-modal");

    addProductBtn.addEventListener("click", () => {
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

    const productForm = document.getElementById("product-form");
    productForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const name = document.getElementById("product-name").value;
        const description = document.getElementById("product-description").value;
        const price = document.getElementById("product-price").value;
        const stock = document.getElementById("product-stock").value;
        const status = document.getElementById("product-status").value;

        console.log("Product Added:", { name, description, price, stock, status });

        modal.style.display = "none";
        productForm.reset();
    });
});