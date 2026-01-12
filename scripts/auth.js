// Grace Supermarket authentication helper
// Handles customer and admin logins using localStorage for lightweight session persistence.
window.Auth = (function() {
	const SESSION_KEY = "grace-session-v1";
	const ADMIN_KEY = "grace-admin-credentials-v1";
	const CUSTOMER_KEY = "grace-customer-accounts-v1";
	const DEFAULT_ADMIN = { username: "bav7sh", password: "Bavesh2007", displayName: "Store Admin" };
	const listeners = new Set();

	function readSession() {
		try {
			const raw = localStorage.getItem(SESSION_KEY);
			return raw ? JSON.parse(raw) : null;
		} catch (err) {
			console.warn("Unable to parse session", err);
			return null;
		}
	}

	function writeSession(session) {
		if (session) {
			localStorage.setItem(SESSION_KEY, JSON.stringify(session));
		} else {
			localStorage.removeItem(SESSION_KEY);
		}
		notify(session);
	}

	function notify(session) {
		listeners.forEach(cb => {
			try { cb(session); } catch (err) { console.error("Auth listener error", err); }
		});
		document.dispatchEvent(new CustomEvent("auth:change", { detail: session }));
	}

	function validateEmail(email) {
		return typeof email === "string" && email.includes("@") && email.includes(".");
	}

	function normalizeEmail(email) {
		return String(email || "").trim().toLowerCase();
	}

	function loadAdminCredentials() {
		try {
			const raw = localStorage.getItem(ADMIN_KEY);
			if (!raw) return { ...DEFAULT_ADMIN };
			const parsed = JSON.parse(raw);
			return { ...DEFAULT_ADMIN, ...parsed };
		} catch (err) {
			console.warn("Unable to parse admin credentials", err);
			return { ...DEFAULT_ADMIN };
		}
	}

	function saveAdminCredentials(creds) {
		const payload = { username: creds.username, password: creds.password, displayName: creds.displayName || DEFAULT_ADMIN.displayName };
		localStorage.setItem(ADMIN_KEY, JSON.stringify(payload));
	}

	function loadCustomerAccounts() {
		try {
			const raw = localStorage.getItem(CUSTOMER_KEY);
			if (!raw) return {};
			const parsed = JSON.parse(raw);
			return parsed && typeof parsed === "object" ? parsed : {};
		} catch (err) {
			console.warn("Unable to parse customer accounts", err);
			return {};
		}
	}

	function saveCustomerAccounts(accounts) {
		localStorage.setItem(CUSTOMER_KEY, JSON.stringify(accounts));
	}

	function loginCustomer(email, password) {
		// Accept both email and username
		if (!email || !email.trim()) {
			throw new Error("Enter a username or email address to continue.");
		}
		if (!password || password.length < 4) {
			throw new Error("Password must be at least 4 characters.");
		}
		// Convert username to email format if needed
		const emailKey = normalizeEmail(email);
		const accounts = loadCustomerAccounts();
		const account = accounts[emailKey];
		if (account) {
			if (account.password !== password) {
				throw new Error("Incorrect password. Try again or update credentials from your profile.");
			}
		} else {
			accounts[emailKey] = {
				email: emailKey,
				password,
				displayName: email.split("@")[0] || email || "Customer"
			};
			saveCustomerAccounts(accounts);
		}
		const session = {
			role: "customer",
			email: emailKey,
			displayName: (accounts[emailKey]?.displayName) || email.split("@")[0] || email || "Customer",
			loggedInAt: Date.now()
		};
		writeSession(session);
		return session;
	}

	function loginAdmin(username, password) {
		const creds = loadAdminCredentials();
		if (username !== creds.username || password !== creds.password) {
			throw new Error("Invalid admin credentials.");
		}
		const session = {
			role: "admin",
			username: creds.username,
			displayName: creds.displayName || "Store Admin",
			loggedInAt: Date.now()
		};
		writeSession(session);
		return session;
	}

	function logout() {
		writeSession(null);
	}

	function getSession() {
		return readSession();
	}

	function isLoggedIn() {
		return Boolean(readSession());
	}

	function isAdmin() {
		const session = readSession();
		return session?.role === "admin";
	}

	function getDisplayName() {
		const session = readSession();
		return session?.displayName || "";
	}

	function getRole() {
		return readSession()?.role || null;
	}

	function requireRole(role) {
		const session = readSession();
		const allowed = Array.isArray(role) ? role : [role];
		if (!session || !allowed.includes(session.role)) {
			const query = new URLSearchParams({ redirect: location.pathname.replace(/^\//, "") });
			location.href = `login.html?${query.toString()}`;
		}
	}

	function onChange(handler) {
		if (typeof handler !== "function") return () => {};
		listeners.add(handler);
		return () => listeners.delete(handler);
	}

	function getAccountSnapshot() {
		const session = readSession();
		if (!session) return null;
		if (session.role === "admin") {
			const creds = loadAdminCredentials();
			return { role: "admin", username: creds.username, displayName: creds.displayName || DEFAULT_ADMIN.displayName };
		}
		if (session.role === "customer") {
			const accounts = loadCustomerAccounts();
			const account = accounts[normalizeEmail(session.email)];
			return account ? { role: "customer", email: account.email, displayName: account.displayName } : { role: "customer", email: session.email, displayName: session.displayName };
		}
		return session;
	}

	function updateCustomerCredentials({ currentPassword, newEmail, newPassword, displayName }) {
		const session = readSession();
		if (!session || session.role !== "customer") {
			throw new Error("Only signed-in customers can update their credentials.");
		}
		const accounts = loadCustomerAccounts();
		const currentKey = normalizeEmail(session.email);
		const account = accounts[currentKey];
		if (!account) {
			throw new Error("No saved customer account found. Please log in again.");
		}
		if (account.password !== currentPassword) {
			throw new Error("Current password is incorrect.");
		}
		const nextEmail = validateEmail(newEmail) ? newEmail.trim() : account.email;
		const nextPassword = newPassword && newPassword.length >= 4 ? newPassword : account.password;
		const nextDisplay = displayName?.trim() || account.displayName || nextEmail.split("@")[0];
		const nextKey = normalizeEmail(nextEmail);
		if (nextKey !== currentKey && accounts[nextKey]) {
			throw new Error("Another account already exists with this email.");
		}
		delete accounts[currentKey];
		accounts[nextKey] = {
			email: nextEmail,
			password: nextPassword,
			displayName: nextDisplay
		};
		saveCustomerAccounts(accounts);
		writeSession({
			role: "customer",
			email: nextEmail,
			displayName: nextDisplay,
			loggedInAt: Date.now()
		});
		return { email: nextEmail, displayName: nextDisplay };
	}

	function updateAdminCredentials({ currentPassword, username, password, displayName }) {
		const session = readSession();
		if (!session || session.role !== "admin") {
			throw new Error("Only the admin can update admin credentials.");
		}
		const creds = loadAdminCredentials();
		if (creds.password !== currentPassword) {
			throw new Error("Current admin password is incorrect.");
		}
		const nextUsername = username?.trim() || creds.username;
		const nextPassword = password && password.length >= 6 ? password : creds.password;
		const nextDisplay = displayName?.trim() || creds.displayName || DEFAULT_ADMIN.displayName;
		saveAdminCredentials({ username: nextUsername, password: nextPassword, displayName: nextDisplay });
		writeSession({
			role: "admin",
			username: nextUsername,
			displayName: nextDisplay,
			loggedInAt: Date.now()
		});
		return { username: nextUsername, displayName: nextDisplay };
	}

	return {
		loginCustomer,
		loginAdmin,
		logout,
		getSession,
		isLoggedIn,
		isAdmin,
		getDisplayName,
		getRole,
		requireRole,
		onChange,
		getAccountSnapshot,
		updateCustomerCredentials,
		updateAdminCredentials
	};
})();
