const message = document.querySelector("#shareMessage")?.textContent.trim() || "https://ramadanlondon.netlify.app/";
document.querySelector("#printButton")?.addEventListener("click", () => window.print());
document.querySelector("#copyButton")?.addEventListener("click", async (event) => { try { await navigator.clipboard.writeText(message); event.currentTarget.textContent = "Copied"; } catch { event.currentTarget.textContent = "Copy unavailable"; } });
document.querySelector("#shareButton")?.addEventListener("click", async (event) => { try { if (navigator.share) await navigator.share({ title: "Ramadan London 2027", text: message }); else { await navigator.clipboard.writeText(message); event.currentTarget.textContent = "Copied"; } } catch { /* The user cancelled the share sheet. */ } });
