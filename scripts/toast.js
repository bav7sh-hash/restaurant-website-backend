// Toast Notification Utility
window.Toast = (function() {
	function show(message, type = "info", duration = 4000) {
		const toast = document.createElement("div");
		toast.className = `toast ${type}`;
		
		const icon = type === "success" ? "✓" : type === "error" ? "✕" : "ℹ";
		toast.innerHTML = `
			<span style="font-size: 18px;">${icon}</span>
			<span>${message}</span>
		`;
		
		document.body.appendChild(toast);
		
		setTimeout(() => {
			toast.classList.add("hiding");
			setTimeout(() => {
				if (toast.parentNode) {
					toast.parentNode.removeChild(toast);
				}
			}, 300);
		}, duration);
	}
	
	return {
		success: (msg, duration) => show(msg, "success", duration),
		error: (msg, duration) => show(msg, "error", duration),
		info: (msg, duration) => show(msg, "info", duration),
		show
	};
})();

