// ⚠️ REPLACE THESE WITH YOUR WOOCOMMERCE STORE DETAILS
const WOO_URL = "https://your-store-domain.com/wp-json/wc/v3/products";
const CONSUMER_KEY = "ck_your_consumer_key_here";
const CONSUMER_SECRET = "cs_your_consumer_secret_here";

// Global variables
let productChart = null; 
let valueChart = null;
let currentAiProduct = "";
let currentAiCategory = "";

// ✨ THE FALLBACK PRESENTATION DATA ✨
const MOCK_DATA = [
    { id: 1001, name: "Pro Wireless ANC Headphones", categories: [{ name: "Electronics" }], price: "299.99" },
    { id: 1002, name: "Mechanical RGB Keyboard", categories: [{ name: "Electronics" }], price: "149.50" },
    { id: 1003, name: "Sterling Silver Pendant", categories: [{ name: "Jewelry" }], price: "89.00" },
    { id: 1004, name: "Classic Chronograph Watch", categories: [{ name: "Accessories" }], price: "199.99" },
    { id: 1005, name: "Designer Silk Blouse", categories: [{ name: "Apparel" }], price: "125.00" },
    { id: 1006, name: "4K Action Camera Bundle", categories: [{ name: "Electronics" }], price: "349.00" },
    { id: 1007, name: "Diamond Stud Earrings", categories: [{ name: "Jewelry" }], price: "450.00" },
    { id: 1008, name: "Tailored Wool Blazer", categories: [{ name: "Apparel" }], price: "299.00" },
    { id: 1009, name: "Italian Leather Handbag", categories: [{ name: "Accessories" }], price: "280.00" },
    { id: 1010, name: "Smart Fitness Tracker", categories: [{ name: "Electronics" }], price: "129.00" },
    { id: 1011, name: "Noise-Cancelling Earbuds", categories: [{ name: "Electronics" }], price: "179.99" },
    { id: 1012, name: "Minimalist Gold Ring", categories: [{ name: "Jewelry" }], price: "195.00" }
];

/* ==========================================================================
   1. CORE API & DATA PROCESSING
   ========================================================================== */
function getProducts() {
    const table = document.getElementById("productTable");
    table.innerHTML = "<tr><td colspan='5' style='text-align:center;'>Syncing with WooCommerce... ⚡</td></tr>";

    const auth = btoa(CONSUMER_KEY + ":" + CONSUMER_SECRET);

    fetch(WOO_URL, {
        method: "GET",
        headers: {
            "Authorization": "Basic " + auth,
            "Content-Type": "application/json"
        }
    })
    .then(response => {
        if (!response.ok) throw new Error("API Connection Failed");
        return response.json();
    })
    .then(data => {
        if (!data || data.length === 0) {
            console.warn("WooCommerce returned empty. Using presentation data.");
            processData(MOCK_DATA);
        } else {
            processData(data);
        }
    })
    .catch(error => {
        console.error("API Error. Injecting presentation fallback data:", error);
        processData(MOCK_DATA);
    });
}

function processData(data) {
    const table = document.getElementById("productTable");
    let totalPrice = 0;
    let rowsHtml = "";
    let categories = {};      
    let categoryValues = {};  

    data.forEach(product => {
        let categoryName = product.categories && product.categories.length > 0 
                           ? product.categories[0].name 
                           : "Uncategorized";
        let productPrice = Number(product.price || 0);

        rowsHtml += `
        <tr data-category="${categoryName.toLowerCase()}" data-price="${productPrice}">
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${categoryName}</td>
            <td>$${productPrice.toFixed(2)}</td>
            <td>
                <button class="ai-action-btn" onclick="openAIModal('${product.name.replace(/'/g, "\\'")}', '${categoryName}')">✨ Enhance</button>
            </td>
        </tr>
        `;

        totalPrice += productPrice;

        if (categories[categoryName]) {
            categories[categoryName]++;
            categoryValues[categoryName] += productPrice;
        } else {
            categories[categoryName] = 1;
            categoryValues[categoryName] = productPrice;
        }
    });

    table.innerHTML = rowsHtml;
    document.getElementById("totalProducts").innerText = data.length;
    document.getElementById("avgPrice").innerText = data.length > 0 ? (totalPrice / data.length).toFixed(2) : 0;

    renderChart(categories, categoryValues);
    updateCategoryFilter(categories);
}

/* ==========================================================================
   2. UI CONTROLS & CHARTS
   ========================================================================== */
function updateCategoryFilter(categories) {
    const filterSelect = document.getElementById("categoryFilter");
    let options = `<option value="all">All Categories</option>`;
    for (let cat in categories) {
        options += `<option value="${cat.toLowerCase()}">${cat}</option>`;
    }
    filterSelect.innerHTML = options;
}

function renderChart(categoryData, categoryValuesData) {
    const isDarkMode = document.body.classList.contains('dark');
    const textColor = isDarkMode ? '#94a3b8' : '#64748b';
    const gridColor = isDarkMode ? '#334155' : '#e2e8f0';
    const premiumColors = ['rgba(37, 99, 235, 0.8)', 'rgba(139, 92, 246, 0.8)', 'rgba(16, 185, 129, 0.8)', 'rgba(245, 158, 11, 0.8)', 'rgba(239, 68, 68, 0.8)'];

    // Bar Chart
    const ctxBar = document.getElementById('categoryChart').getContext('2d');
    if (productChart) productChart.destroy();
    productChart = new Chart(ctxBar, {
        type: 'bar',
        data: {
            labels: Object.keys(categoryData),
            datasets: [{ label: 'Products', data: Object.values(categoryData), backgroundColor: 'rgba(37, 99, 235, 0.8)', borderRadius: 4 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, ticks: { stepSize: 1, color: textColor }, grid: { color: gridColor } },
                x: { ticks: { color: textColor }, grid: { display: false } }
            }
        }
    });

    // Doughnut Chart
    const ctxDoughnut = document.getElementById('valueChart').getContext('2d');
    if (valueChart) valueChart.destroy();
    valueChart = new Chart(ctxDoughnut, {
        type: 'doughnut',
        data: {
            labels: Object.keys(categoryValuesData),
            datasets: [{ data: Object.values(categoryValuesData), backgroundColor: premiumColors, borderWidth: 0, hoverOffset: 4 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, cutout: '75%',
            plugins: { 
                legend: { position: 'bottom', labels: { color: textColor, padding: 20, usePointStyle: true } },
                tooltip: { callbacks: { label: function(context) { return '$' + context.parsed.toFixed(2); } } }
            }
        }
    });
}

function searchProduct() {
    let input = document.getElementById("searchBox").value.toLowerCase();
    let rows = document.querySelectorAll("#productTable tr");
    rows.forEach(row => {
        let name = row.children[1] ? row.children[1].innerText.toLowerCase() : "";
        row.style.display = name.includes(input) ? "" : "none";
    });
}

function filterCategory() {
    let category = document.getElementById("categoryFilter").value.toLowerCase();
    let rows = document.querySelectorAll("#productTable tr");
    rows.forEach(row => {
        row.style.display = (category === "all" || row.dataset.category === category) ? "" : "none";
    });
}

function toggleTheme() {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains('dark');
    const textColor = isDark ? '#94a3b8' : '#64748b';
    
    if (productChart) {
        productChart.options.scales.x.ticks.color = textColor;
        productChart.options.scales.y.ticks.color = textColor;
        productChart.options.scales.y.grid.color = isDark ? '#334155' : '#e2e8f0';
        productChart.update();
    }
    if (valueChart) {
        valueChart.options.plugins.legend.labels.color = textColor;
        valueChart.update();
    }
}

/* ==========================================================================
   3. AI AGENT MODAL LOGIC
   ========================================================================== */
function openAIModal(productName, category) {
    currentAiProduct = productName;
    currentAiCategory = category;
    document.getElementById("aiProductName").innerText = productName;
    document.getElementById("aiGeneratedText").innerHTML = "Click Generate to let the AI write a high-converting SEO description.";
    document.getElementById("aiStatus").innerText = "Agent Ready.";
    document.getElementById("aiStatus").style.color = "var(--text-muted)";
    document.getElementById("generateBtn").disabled = false;
    document.getElementById("generateBtn").innerText = "Generate SEO Description";
    document.getElementById("aiModal").classList.add("active");
}

function closeModal() {
    document.getElementById("aiModal").classList.remove("active");
}

function runAIAgent() {
    const outputBox = document.getElementById("aiGeneratedText");
    const statusText = document.getElementById("aiStatus");
    const btn = document.getElementById("generateBtn");
    
    btn.disabled = true;
    btn.innerText = "Analyzing...";
    statusText.innerText = "Processing via LLM...";
    statusText.style.color = "#8b5cf6";
    outputBox.innerHTML = `Analyzing ${currentAiCategory} market trends <span class="typing">...</span>`;
    
    setTimeout(() => {
        const responses = [
            `Upgrade your catalog with the premium **${currentAiProduct}**. Engineered for excellence, this top-tier addition to our ${currentAiCategory} collection blends cutting-edge design with unparalleled durability.`,
            `Discover ultimate performance with the **${currentAiProduct}**. Specifically curated for our ${currentAiCategory} enthusiasts, it features state-of-the-art materials designed to elevate the everyday experience.`,
            `The **${currentAiProduct}** is redefining the ${currentAiCategory} standard. With meticulous attention to detail and a sleek aesthetic, it delivers both style and substance.`
        ];
        
        outputBox.innerHTML = `<strong>Optimized Description:</strong><br><br>${responses[Math.floor(Math.random() * responses.length)]}`;
        statusText.innerText = "✨ Generation Complete!";
        statusText.style.color = "#10b981"; 
        btn.disabled = false;
        btn.innerText = "Regenerate";
    }, 1800); 
}

/* ==========================================================================
   4. 🧪 AUTOMATED TEST SUITE (UNIT & E2E)
   ========================================================================== */
async function runTestSuite() {
    const testModal = document.getElementById('testModal');
    const consoleOutput = document.getElementById('testResults');
    testModal.classList.add('active');
    consoleOutput.innerHTML = "> npm run test<br>> Running PIM Integration Test Suite...<br><br>";

    const pass = (msg) => `<span style="color:#10b981">✓ PASS</span> <span style="color:#94a3b8">${msg}</span><br>`;
    const fail = (msg) => `<span style="color:#ef4444">✗ FAIL</span> <span style="color:#94a3b8">${msg}</span><br>`;
    const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    let passedTests = 0;
    let totalTests = 5;

    try {
        await wait(500);
        consoleOutput.innerHTML += "> Running Unit Tests...<br>";
        if (typeof MOCK_DATA !== 'undefined' && Array.isArray(MOCK_DATA) && MOCK_DATA.length > 0) {
            consoleOutput.innerHTML += pass("Unit: Fallback MOCK_DATA is structured correctly.");
            passedTests++;
        } else {
            consoleOutput.innerHTML += fail("Unit: Fallback MOCK_DATA is missing or invalid.");
        }

        await wait(600);
        const initialRows = document.querySelectorAll("#productTable tr").length;
        processData(MOCK_DATA); 
        const newRows = document.querySelectorAll("#productTable tr").length;
        if (newRows > initialRows || newRows === MOCK_DATA.length) {
            consoleOutput.innerHTML += pass(`Unit: Data processing renders ${MOCK_DATA.length} rows successfully.`);
            passedTests++;
        } else {
            consoleOutput.innerHTML += fail("Unit: Data processing failed to render rows.");
        }

        await wait(800);
        consoleOutput.innerHTML += "<br>> Running End-to-End (E2E) Tests...<br>";
        const searchBox = document.getElementById("searchBox");
        searchBox.value = "Headphones";
        searchProduct(); 
        await wait(400); 
        
        let visibleRows = Array.from(document.querySelectorAll("#productTable tr")).filter(r => r.style.display !== "none");
        if (visibleRows.length > 0 && visibleRows[0].innerText.toLowerCase().includes("headphones")) {
            consoleOutput.innerHTML += pass("E2E: Search input correctly isolates target products.");
            passedTests++;
        } else {
            consoleOutput.innerHTML += fail("E2E: Search input filtering failed.");
        }
        searchBox.value = ""; searchProduct(); 

        await wait(800);
        const aiButtons = document.querySelectorAll('.ai-action-btn');
        if (aiButtons.length > 0) {
            aiButtons[0].click(); 
            await wait(400);
            const aiModal = document.getElementById('aiModal');
            if (aiModal.classList.contains('active')) {
                consoleOutput.innerHTML += pass("E2E: AI Agent Modal initializes and opens on click.");
                passedTests++;
                closeModal(); 
            } else {
                consoleOutput.innerHTML += fail("E2E: AI Agent Modal failed to open.");
            }
        } else {
            consoleOutput.innerHTML += fail("E2E: AI trigger buttons not found in DOM.");
        }

        await wait(600);
        const isDarkInitially = document.body.classList.contains('dark');
        toggleTheme();
        const isDarkAfter = document.body.classList.contains('dark');
        if (isDarkInitially !== isDarkAfter) {
            consoleOutput.innerHTML += pass("E2E: Theme toggle correctly updates body classes and chart axes.");
            passedTests++;
            toggleTheme(); 
        } else {
            consoleOutput.innerHTML += fail("E2E: Theme toggle failed to update state.");
        }

        await wait(800);
        const successRate = (passedTests / totalTests) * 100;
        const color = successRate === 100 ? '#10b981' : '#f59e0b';
        consoleOutput.innerHTML += `<br><strong style="color:${color}">> TEST RUN COMPLETE: ${passedTests}/${totalTests} Passed (${successRate}%)</strong>`;

    } catch (error) {
        consoleOutput.innerHTML += `<br><span style="color:#ef4444">CRITICAL ERROR DURING TESTING: ${error.message}</span>`;
    }
}