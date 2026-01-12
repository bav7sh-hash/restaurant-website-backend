document.addEventListener("DOMContentLoaded", () => {
    const sections = [
        { editor: "home-banner-editor", preview: "home-banner-preview" },
        { editor: "about-editor", preview: "about-preview" },
        { editor: "contact-editor", preview: "contact-preview" },
        { editor: "footer-editor", preview: "footer-preview" },
        { editor: "social-editor", preview: "social-preview" },
    ];
    const autosaveMessage = document.getElementById("autosave-message");

    sections.forEach(({ editor, preview }) => {
        const editorEl = document.getElementById(editor);
        const previewEl = document.getElementById(preview);
        editorEl.addEventListener("input", () => {
            previewEl.innerHTML = editorEl.value.replace(/\n/g, '<br>');
            showAutosave();
        });
    });

    function showAutosave() {
        autosaveMessage.classList.add("show");
        setTimeout(() => {
            autosaveMessage.classList.remove("show");
        }, 1200);
    }
});