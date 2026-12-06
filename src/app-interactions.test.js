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

        expect(document.querySelector(".site-header")).toBeNull();
        expect(document.querySelector(".admin-sidebar")).not.toBeNull();
        expect(document.querySelector(".admin-sidebar-brand").textContent).toContain("Hachi Conecta");
        expect(document.querySelector(".admin-sidebar-brand").textContent).toContain("Área administrativa");
        expect(document.querySelector(".admin-profile").textContent).toContain("Leonardo");
        expect(document.querySelector(".admin-sidebar [data-action='screen-help']")).not.toBeNull();
        expect(document.querySelector(".admin-sidebar .header-language").textContent).toContain("PT-BR");
        expect(document.querySelector(".admin-sidebar .demo-badge")).toBeNull();
        expect(document.querySelector(".admin-sidebar [data-action='logout']")).not.toBeNull();
        expect(document.querySelector(".admin-sidebar [data-route='home']")).not.toBeNull();
        expect(document.querySelector(".dashboard-rating-card")).toBeNull();
        expect(document.querySelectorAll("[data-admin-tab]")).toHaveLength(3);
        expect([...document.querySelectorAll("[data-admin-tab]")].map((item) => item.textContent.trim())).toEqual([
            "Desempenho",
            "Clientes",
            "Feedbacks"
        ]);
        expect(document.querySelector('[data-admin-tab="overview"]').getAttribute("aria-current")).toBe("page");
        const sidebarToggle = document.querySelector('[data-action="toggle-admin-sidebar"]');
        sidebarToggle.click();
        expect(document.querySelector(".admin-sidebar").classList.contains("is-open")).toBe(true);
        expect(document.body.classList.contains("admin-sidebar-open")).toBe(true);
        document.querySelector('[data-action="close-admin-sidebar"]').click();
        expect(document.querySelector(".admin-sidebar").classList.contains("is-open")).toBe(false);
        document.querySelector(".admin-sidebar [data-action='screen-help']").click();
        expect(document.querySelector(".screen-help-list")).not.toBeNull();
        document.querySelector(".modal-close").click();
        await delay(230);
        const adminLanguagePicker = document.querySelector(".admin-sidebar .header-language");
        adminLanguagePicker.querySelector("summary").click();
        expect(adminLanguagePicker.open).toBe(true);
        expect(adminLanguagePicker.textContent).toContain("Português (Brasil)");
        expect([...document.querySelectorAll(".kpi-label")].map((item) => item.textContent)).toEqual([
            "Total Vendido",
            "Ticket Médio",
            "Novos Clientes",
            "Clientes Satisfeitos"
        ]);
        expect(document.querySelector(".kpi-card:nth-child(1) .kpi-value").textContent).toMatch(/^R\$/);
        expect(document.querySelector(".kpi-card:nth-child(2) .kpi-value").textContent).toMatch(/^R\$/);
        expect(document.querySelector(".kpi-card:nth-child(4) .kpi-value").textContent).toMatch(/%$/);
        expect([...document.querySelectorAll("[data-period]")].map((item) => item.textContent)).toEqual([
            "Hoje",
            "Últimos 7 dias",
            "Últimos 30 dias",
            "Personalizado"
        ]);
        const firstKpiValue = document.querySelector(".kpi-card:first-child .kpi-value").textContent;
        let ticketPeriod = document.querySelector('[data-chart-period="ticket"]');
        const visitPeriod = document.querySelector('[data-chart-period="visits"]');
        expect(ticketPeriod.value).toBe("7");
        expect(visitPeriod.value).toBe("7");
        expect(document.querySelector(".dashboard-line-chart .chart-line")).not.toBeNull();
        expect(document.querySelectorAll(".dashboard-line-chart .chart-point")).toHaveLength(7);
        expect(document.querySelectorAll(".dashboard-line-chart .chart-date-label")).toHaveLength(
            document.querySelectorAll(".dashboard-line-chart .chart-point").length
        );
        expect([...document.querySelectorAll(".dashboard-line-chart .chart-date-label")].every((label) =>
            label.getAttribute("text-anchor") === "middle" && !label.hasAttribute("transform")
        )).toBe(true);
        const heatmapCells = [...document.querySelectorAll(".dashboard-heatmap .heatmap-cell")];
        expect(heatmapCells).toHaveLength(28);
        expect(heatmapCells.some((cell) => cell.classList.contains("heatmap-level-0"))).toBe(false);
        expect(new Set(heatmapCells.map((cell) => [...cell.classList].find((name) => name.startsWith("heatmap-level-")))).size).toBeGreaterThanOrEqual(3);
        expect(document.body.textContent).not.toContain("Os dados são salvos neste navegador; perfis e interações iniciais são exemplos fictícios.");
        expect(document.querySelector("#feedback-heading")).toBeNull();
        expect(document.querySelector(".dashboard-chart-grid > .dashboard-chart-card #ticket-chart-heading")).not.toBeNull();
        expect(document.querySelectorAll(".dashboard-secondary-chart-grid > .dashboard-chart-card")).toHaveLength(2);
        expect(document.querySelector("#location-chart-heading").textContent).toBe("Origem dos Clientes");
        expect(document.querySelectorAll(".location-list .location-row")).toHaveLength(5);

        document.querySelector('[data-period="custom"]').click();
        expect(document.querySelector(".dashboard-period-toolbar").classList.contains("has-custom-period")).toBe(true);
        expect(document.querySelector("[data-period-date='start']")).not.toBeNull();
        expect(document.querySelector("[data-period-date='end']")).not.toBeNull();
        document.querySelector('[data-period="7"]').click();
        ticketPeriod = document.querySelector('[data-chart-period="ticket"]');

        ticketPeriod.value = "30";
        ticketPeriod.dispatchEvent(new Event("change", { bubbles: true }));
        expect(document.querySelector('[data-chart-period="ticket"]').value).toBe("30");
        expect(document.querySelectorAll(".dashboard-line-chart .chart-point")).toHaveLength(10);
        expect(document.querySelector('[data-chart-period="visits"]').value).toBe("7");
        expect(document.querySelector(".kpi-card:first-child .kpi-value").textContent).toBe(firstKpiValue);

        const customTicketPeriod = document.querySelector('[data-chart-period="ticket"]');
        customTicketPeriod.value = "custom";
        customTicketPeriod.dispatchEvent(new Event("change", { bubbles: true }));
        const customStart = new Date();
        customStart.setDate(customStart.getDate() - 4);
        const customStartInput = document.querySelector('[data-chart-date="start"]');
        customStartInput.value = customStart.toISOString().slice(0, 10);
        customStartInput.dispatchEvent(new Event("change", { bubbles: true }));
        expect(document.querySelectorAll(".dashboard-line-chart .chart-point")).toHaveLength(5);
        const resetTicketPeriod = document.querySelector('[data-chart-period="ticket"]');
        resetTicketPeriod.value = "30";
        resetTicketPeriod.dispatchEvent(new Event("change", { bubbles: true }));

        const updatedVisitPeriod = document.querySelector('[data-chart-period="visits"]');
        updatedVisitPeriod.value = "30";
        updatedVisitPeriod.dispatchEvent(new Event("change", { bubbles: true }));
        expect(document.querySelector('[data-chart-period="ticket"]').value).toBe("30");
        expect(document.querySelector('[data-chart-period="visits"]').value).toBe("30");
        expect(document.querySelector(".kpi-card:first-child .kpi-value").textContent).toBe(firstKpiValue);
        const originalCreateObjectUrl = Object.getOwnPropertyDescriptor(URL, "createObjectURL");
        const createObjectUrl = vi.fn(() => "blob:local-report");
        Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectUrl });
        let reportName = "";
        const clickDownload = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function () {
            reportName = this.download;
        });
        document.querySelector('[data-action="generate-dashboard-report"]').click();
        expect(createObjectUrl).toHaveBeenCalledOnce();
        expect(reportName).toMatch(/^hachi-relatorio-\d{4}-\d{2}-\d{2}\.csv$/);
        clickDownload.mockRestore();
        if (originalCreateObjectUrl) Object.defineProperty(URL, "createObjectURL", originalCreateObjectUrl);
        else delete URL.createObjectURL;

        document.querySelector('[data-admin-tab="feedbacks"]').click();
        expect(document.querySelector(".dashboard-header")).toBeNull();
        expect(document.querySelector(".dashboard-rating-card #rating-notes-heading").textContent).toBe("Notas das avaliações");
        expect(document.querySelectorAll("[data-rating-filter]")).toHaveLength(0);
        const feedbackRating = document.querySelector("[data-feedback-rating-filter]");
        expect(feedbackRating.value).toBe("Todas");
        expect([...feedbackRating.options].map((option) => option.textContent)).toEqual([
            "Todas as avaliações",
            "1 estrela",
            "2 estrelas",
            "3 estrelas",
            "4 estrelas",
            "5 estrelas"
        ]);
        expect(document.querySelector("[data-feedback-search]").placeholder).toBe("Pesquisar por nome do cliente ou palavra-chave...");
        expect(document.querySelectorAll(".feedback-item")).toHaveLength(3);
        document.querySelector('[data-action="toggle-feedback-list"]').click();
        expect(document.querySelectorAll(".feedback-item").length).toBeGreaterThan(3);
        const feedbackSearch = document.querySelector("[data-feedback-search]");
        feedbackSearch.value = "MANGA";
        feedbackSearch.dispatchEvent(new Event("input", { bubbles: true }));
        expect(document.querySelectorAll(".feedback-item")).toHaveLength(1);
        expect(document.querySelector(".feedback-item").textContent).toContain("Manga fresca e deliciosa.");

        const today = new Date().toISOString().slice(0, 10);
        const ratingFilter = document.querySelector("[data-feedback-rating-filter]");
        ratingFilter.value = "5";
        ratingFilter.dispatchEvent(new Event("change", { bubbles: true }));
        const startDate = document.querySelector('[data-feedback-date="start"]');
        startDate.value = today;
        startDate.dispatchEvent(new Event("change", { bubbles: true }));
        const endDate = document.querySelector('[data-feedback-date="end"]');
        endDate.value = today;
        endDate.dispatchEvent(new Event("change", { bubbles: true }));
        const nameSearch = document.querySelector("[data-feedback-search]");
        nameSearch.value = "camila tanaka";
        nameSearch.dispatchEvent(new Event("input", { bubbles: true }));
        expect(document.querySelectorAll(".feedback-item")).toHaveLength(1);
        expect(document.querySelector(".feedback-item").textContent).toContain("Camila Tanaka");
        expect(document.querySelector(".feedback-item .badge").textContent).toBe("5/5");
        expect(document.querySelector(".admin-feedback-list [role='status']").textContent).toContain("1 avaliação encontrada");

        const noResultsSearch = document.querySelector("[data-feedback-search]");
        noResultsSearch.value = "comentário inexistente";
        noResultsSearch.dispatchEvent(new Event("input", { bubbles: true }));
        expect(document.querySelector(".admin-feedback-list .empty-state").textContent).toContain("Nenhuma avaliação foi encontrada.");
        document.querySelector('[data-action="clear-feedback-period"]').click();
        expect(document.querySelector('[data-feedback-date="start"]').value).toBe("");
        expect(document.querySelector('[data-feedback-date="end"]').value).toBe("");

        document.querySelector('[data-admin-tab="clients"]').click();
        expect(document.querySelector(".dashboard-header")).toBeNull();

        const tableHeaders = [...document.querySelectorAll(".client-table th")].map((header) => header.textContent);
        expect(tableHeaders).toContain("Ticket Médio");
        expect(tableHeaders).not.toContain("Resgates");
        expect(document.querySelector(".client-table tbody tr").textContent).toMatch(/R\$\s*\d+,\d{2}/);

        const ageFilter = await waitForElement('[data-client-filter="age"]');
        ageFilter.value = "25-34";
        ageFilter.dispatchEvent(new Event("change", { bubbles: true }));

        const clients = [...document.querySelectorAll(".client-table tbody tr")].map((row) => row.textContent);
        expect(clients.some((row) => row.includes("Mika Aoki"))).toBe(true);
        expect(clients.some((row) => row.includes("Rafael Sato"))).toBe(false);
        expect(document.querySelector(".insight-section")).toBeNull();
        expect(document.querySelector("#clients-title").textContent).toBe("Clientes");

        document.querySelector('[data-action="clear-client-filters"]').click();
        const initialResultCount = Number(document.querySelector(".client-filter-footer [role='status'] strong").textContent);
        const ticketFilter = document.querySelector('[data-client-filter="ticket"]');
        expect([...ticketFilter.options].map((option) => option.textContent)).toEqual([
            "Todos os valores",
            "Até R$ 50,00",
            "De R$ 50,01 a R$ 100,00",
            "De R$ 100,01 a R$ 150,00",
            "Acima de R$ 150,00"
        ]);
        ticketFilter.value = "up-to-50";
        ticketFilter.dispatchEvent(new Event("change", { bubbles: true }));
        const filteredResultCount = Number(document.querySelector(".client-filter-footer [role='status'] strong").textContent);
        expect(filteredResultCount).toBeLessThan(initialResultCount);
        expect([...document.querySelectorAll(".client-table tbody tr")].every((row) => {
            const value = Number(row.children[4].textContent.replace(/[^\d,]/g, "").replace(",", "."));
            return value <= 50;
        })).toBe(true);
        document.querySelector('[data-action="clear-client-filters"]').click();
        expect(document.querySelector('[data-client-filter="ticket"]').value).toBe("all");
        expect(Number(document.querySelector(".client-filter-footer [role='status'] strong").textContent)).toBe(initialResultCount);

        document.querySelector('[data-client-id="9004"][data-action="client-details"]').click();
        const drawer = await waitForElement('[role="dialog"]');
        expect(drawer.textContent).toContain("Idade");
        expect(drawer.textContent).toContain("Data de nascimento");
        expect(drawer.textContent).toContain("Resgates");
        expect(drawer.textContent).toContain("Histórico cronológico");
        expect(drawer.textContent).not.toContain("Próximos passos");
        expect(drawer.textContent).not.toContain("Consentimento LGPD");
    });
});
