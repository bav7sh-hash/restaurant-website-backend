document.addEventListener("DOMContentLoaded", () => {
    // Add subtle animation to toggles and edit buttons
    document.querySelectorAll('.switch input').forEach(input => {
        input.addEventListener('change', () => {
            input.parentElement.classList.add('active');
            setTimeout(() => {
                input.parentElement.classList.remove('active');
            }, 500);
        });
    });
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.classList.add('active');
            setTimeout(() => {
                btn.classList.remove('active');
            }, 500);
            alert('Edit admin details modal (to be implemented)');
        });
    });
});