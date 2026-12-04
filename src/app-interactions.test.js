import { beforeAll, describe, expect, it, vi } from "vitest";

const delay = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

async function waitForElement(selector) {
    const deadline = Date.now() + 1200;
    while (Date.now() < deadline) {
        const element = document.querySelector(selector);
        if (element) return element;
        await delay(10);
    }
    throw new Error(`Elemento não encontrado: ${selector}`);
}

describe("local interface interactions", () => {
    beforeAll(async () => {
        window.history.replaceState(null, "", `${window.location.pathname}#home`);
        localStorage.clear();
        localStorage.setItem("hachi-conecta-demo-v1", JSON.stringify({
            schemaVersion: 3,
            users: [],
            feedbacks: [],
            products: [{ idProduto: 1, nome: "Produto antigo" }],
            codes: [],
            redemptions: [],
            stampEvents: []
        }));
        sessionStorage.clear();
        document.body.innerHTML = '<div id="app" class="app-shell"></div><div id="toast-region"></div>';
        await import("../app.js");
    });

    it("supports modal dismissal, local demo data and keyboard star selection", async () => {
        const termsLink = document.querySelector('[data-legal="Termos e Condições de Uso"]');
        termsLink.focus();
        termsLink.click();

        expect(document.querySelector('[role="dialog"]')).not.toBeNull();
        expect(document.body.classList.contains("modal-open")).toBe(true);

        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        expect(document.querySelector(".modal-backdrop").classList.contains("is-closing")).toBe(true);
        await waitForElement(".home-footer");
        await delay(230);
        expect(document.querySelector(".modal-backdrop")).toBeNull();
        expect(document.activeElement.dataset.legal).toBe("Termos e Condições de Uso");
        expect(document.body.classList.contains("modal-open")).toBe(false);

        document.querySelector('[data-legal="Termos e Condições de Uso"]').click();
        const backdrop = document.querySelector(".modal-backdrop");
        document.querySelector('[role="dialog"]').click();
        expect(backdrop.classList.contains("is-closing")).toBe(false);
        backdrop.click();
        expect(backdrop.classList.contains("is-closing")).toBe(true);
        await delay(230);
        expect(document.querySelector(".modal-backdrop")).toBeNull();

        document.querySelector('[data-action="hub-validate"]').click();
        const loginForm = await waitForElement("#login-form");
        loginForm.querySelector("#login-email").value = "camila@demo.hachi";
        loginForm.querySelector("#login-password").value = "hachi123";
        loginForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        await waitForElement("#manual-code-form");
        expect(document.querySelector('[role="dialog"]')).not.toBeNull();
        document.querySelector(".modal-close").click();
        await delay(230);
        const feedbackButton = await waitForElement(".loyalty-layout ~ .page-links [data-action='feedback']");

        const database = JSON.parse(localStorage.getItem("hachi-conecta-demo-v1"));
        expect(database.schemaVersion).toBe(5);
        expect(database.users.filter((user) => Number(user.funcao) === 0)).toHaveLength(7);
        expect(database.stampEvents.length).toBeGreaterThan(0);
        expect(database.feedbacks.some((item) => item.comentario === ".sjcyp9e")).toBe(false);
        expect(database.products).toHaveLength(61);
        expect(database.products.some((product) => product.nome === "Produto antigo")).toBe(false);
        expect(database.products.some((product) => product.nome === "Taiyaki Tradicional" && product.preco === 12.9 && product.elegivelResgate)).toBe(true);
        expect(database.products.some((product) => product.nomeCategoria === "Monte o Seu Crepe (Base)")).toBe(false);
        expect(database.products.some((product) => ["Crepe Especial", "Crepe Tradicional"].includes(product.nome))).toBe(false);
        expect(database.products.some((product) => product.nome === "Sorvete de Matchá / Chá Verde" && product.nomeCategoria === "Taiyaki" && product.preco === 12)).toBe(true);
        expect(database.users.filter((user) => Number(user.funcao) === 0).every((user) => user.dtNasc)).toBe(true);

        feedbackButton.click();
        const starButtons = [...document.querySelectorAll(".star-picker [data-rating]")];
        expect(starButtons.map((button) => button.textContent)).toEqual(["☆", "☆", "☆", "☆", "☆"]);
        expect(starButtons.every((button) => button.getAttribute("aria-pressed") === "false")).toBe(true);
        expect(starButtons[0].tabIndex).toBe(0);
        const feedbackForm = document.querySelector("#feedback-form");
        feedbackForm.querySelector("#feedback-comment").value = "Feedback sem nota.";
        feedbackForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        expect(document.querySelector(".alert-error").textContent).toContain("Selecione uma nota");

        const threeStars = document.querySelector('[data-rating="3"]');
        threeStars.dispatchEvent(new MouseEvent("pointerover", { bubbles: true }));
        expect(starButtons.map((button) => button.textContent)).toEqual(["★", "★", "★", "☆", "☆"]);
        threeStars.dispatchEvent(new MouseEvent("pointerout", { bubbles: true, relatedTarget: null }));
        expect(starButtons.map((button) => button.textContent)).toEqual(["☆", "☆", "☆", "☆", "☆"]);
        threeStars.focus();
        threeStars.click();
        threeStars.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
        const fourStars = document.querySelector('[data-rating="4"]');
        expect(fourStars.getAttribute("aria-pressed")).toBe("true");
        expect(document.activeElement).toBe(fourStars);

        document.querySelector(".modal-close").click();
        await delay(230);
        document.querySelector('.nav-link[data-route="catalog"]').click();
        await waitForElement("[data-catalog-search]");
        expect(document.querySelectorAll(".product-card")).toHaveLength(61);
        expect([...document.querySelectorAll("#category-pills [data-category]")].some((button) => button.dataset.category === "Monte o Seu Crepe (Base)")).toBe(false);

        document.querySelector('[data-action="scroll-categories"][data-direction="next"]').click();
        document.querySelector('[data-action="focus-catalog-search"]').click();
        expect(document.activeElement).toBe(document.querySelector("[data-catalog-search]"));

        document.querySelector('[data-category="Taiyaki"]').click();
        expect(document.querySelectorAll(".product-card")).toHaveLength(6);
        expect(document.querySelector(".product-card h3").textContent).toBe("Taiyaki Tradicional");

        document.querySelector('[data-category="Todas"]').click();
        const search = document.querySelector("[data-catalog-search]");
        search.value = "Hachi Avelã";
        search.dispatchEvent(new Event("input", { bubbles: true }));
        expect(document.querySelectorAll(".product-card")).toHaveLength(1);
        expect(document.querySelector(".product-card h3").textContent).toBe("Hachi Avelã");
        expect(document.querySelector(".product-card .product-price").textContent).toContain("23,00");

        document.querySelector(".product-details-button").click();
        const productDetails = await waitForElement(".product-detail-content");
        expect(document.querySelector('[role="dialog"] h2').textContent).toBe("Hachi Avelã");
        expect(productDetails.textContent).toContain("23,00");
        expect(productDetails.textContent).toContain("cortesia ao completar 12 selos");
        document.querySelector(".modal-close").click();
        await delay(230);

        document.querySelector('[data-action="screen-help"]').click();
        const helpDialog = await waitForElement(".screen-help-list");
        expect(helpDialog.textContent).toContain("categoria");
        document.querySelector(".modal-close").click();
        await delay(230);

        const languagePicker = document.querySelector(".header-language");
        languagePicker.querySelector("summary").click();
        expect(languagePicker.open).toBe(true);
        expect(languagePicker.querySelector(".language-popover").textContent).toContain("Português (Brasil)");
    });

    it("filters clients by age and displays age in the customer drawer", async () => {
        const database = JSON.parse(localStorage.getItem("hachi-conecta-demo-v1"));
        const now = new Date().toISOString();
        database.feedbacks.push(
            { idFeedback: 1001, idUsuario: 9001, nota: 5, comentario: "Manga fresca e deliciosa.", dataHora: now },
            { idFeedback: 1002, idUsuario: 9004, nota: 4, comentario: "Atendimento muito gentil.", dataHora: now },
            { idFeedback: 1003, idUsuario: 9005, nota: 5, comentario: "Voltarei para provar o matcha.", dataHora: now },
            { idFeedback: 1004, idUsuario: 9007, nota: 4, comentario: "O recheio estava ótimo.", dataHora: now }
        );
        database.users.find((user) => Number(user.idUsuario) === 9001).criadoEm = now;
        localStorage.setItem("hachi-conecta-demo-v1", JSON.stringify(database));

        document.querySelector('[data-action="logout"]').click();
        const adminDemo = await waitForElement('[data-demo-role="admin"]');
        adminDemo.click();
        await waitForElement('[data-action="generate-dashboard-report"]');

        expect(document.querySelector("#performance-title").textContent).toBe("Desempenho do Estabelecimento");
        expect(document.querySelectorAll(".admin-nav-item")).toHaveLength(3);
        expect(document.querySelectorAll(".kpi-card")).toHaveLength(4);
        expect(document.querySelector("#ticket-period").value).toBe("7");
        expect(document.querySelector("#visit-period").value).toBe("30");
        expect(document.querySelector(".heatmap")).not.toBeNull();
        expect(document.querySelector(".location-bars")).not.toBeNull();

        document.querySelector('[data-admin-tab="feedbacks"]').click();
        expect(document.querySelector("#feedback-title").textContent).toBe("Feedbacks");
        expect(document.querySelector(".feedback-rating-panel #rating-notes-heading").textContent).toBe("Notas das Avaliações");
        expect(document.querySelectorAll(".feedback-item")).toHaveLength(3);
        document.querySelector('[data-action="toggle-feedback-list"]').click();
        expect(document.querySelectorAll(".feedback-item").length).toBeGreaterThan(3);

        const feedbackSearch = document.querySelector("[data-feedback-search]");
        feedbackSearch.value = "manga";
        feedbackSearch.dispatchEvent(new Event("input", { bubbles: true }));
        expect(document.querySelectorAll(".feedback-item")).toHaveLength(1);
        expect(document.querySelector(".feedback-item").textContent).toContain("Manga fresca e deliciosa.");

        feedbackSearch.value = "";
        feedbackSearch.dispatchEvent(new Event("input", { bubbles: true }));
        document.querySelector('[data-admin-tab="performance"]').click();
        const originalCreateObjectUrl = Object.getOwnPropertyDescriptor(URL, "createObjectURL");
        const createObjectUrl = vi.fn(() => "blob:local-report");
        Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectUrl });
        let reportName = "";
        const clickDownload = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function () {
            reportName = this.download;
        });
        document.querySelector('[data-action="generate-dashboard-report"]').click();
        document.querySelector('[data-action="export-dashboard-report"][data-format="csv"]').click();
        expect(createObjectUrl).toHaveBeenCalledOnce();
        expect(reportName).toMatch(/^hachi-relatorio-\d{4}-\d{2}-\d{2}\.csv$/);
        clickDownload.mockRestore();
        if (originalCreateObjectUrl) Object.defineProperty(URL, "createObjectURL", originalCreateObjectUrl);
        else delete URL.createObjectURL;

        document.querySelector('[data-admin-tab="clients"]').click();
        expect(document.querySelector("#clients-title").textContent).toBe("Perfil do Cliente");

        const ageFilter = await waitForElement('[data-client-filter="age"]');
        ageFilter.value = "25-34";
        ageFilter.dispatchEvent(new Event("change", { bubbles: true }));

        const clients = [...document.querySelectorAll(".client-table tbody tr")].map((row) => row.textContent);
        expect(clients.some((row) => row.includes("Mika Aoki"))).toBe(true);
        expect(clients.some((row) => row.includes("Rafael Sato"))).toBe(false);
        expect(document.querySelector(".client-table thead").textContent).toContain("Ticket médio");
        expect(document.querySelector(".client-table thead").textContent).toContain("Visitas");

        document.querySelector('[data-client-id="9004"][data-action="client-details"]').click();
        const drawer = await waitForElement('[role="dialog"]');
        expect(drawer.textContent).toContain("Idade");
        expect(drawer.textContent).toContain("Data de nascimento");
        expect(drawer.textContent).not.toContain("Consentimento LGPD");
    });
});
