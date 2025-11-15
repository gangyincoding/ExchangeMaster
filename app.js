// 货币数据模型
const currencies = {
    USD: {
        name: '美元',
        country: '美国',
        symbol: '$',
        flag: 'https://flagcdn.com/w80/us.png',
        rate: 1.0000
    },
    CNY: {
        name: '人民币',
        country: '中国',
        symbol: '¥',
        flag: 'https://flagcdn.com/w80/cn.png',
        rate: 7.2400
    },
    EUR: {
        name: '欧元',
        country: '欧盟',
        symbol: '€',
        flag: 'https://flagcdn.com/w80/eu.png',
        rate: 0.9200
    },
    GBP: {
        name: '英镑',
        country: '英国',
        symbol: '£',
        flag: 'https://flagcdn.com/w80/gb.png',
        rate: 0.7900
    },
    JPY: {
        name: '日元',
        country: '日本',
        symbol: '¥',
        flag: 'https://flagcdn.com/w80/jp.png',
        rate: 149.8000
    },
    AUD: {
        name: '澳元',
        country: '澳大利亚',
        symbol: 'A$',
        flag: 'https://flagcdn.com/w80/au.png',
        rate: 1.5300
    },
    CAD: {
        name: '加元',
        country: '加拿大',
        symbol: 'C$',
        flag: 'https://flagcdn.com/w80/ca.png',
        rate: 1.3600
    },
    CHF: {
        name: '瑞士法郎',
        country: '瑞士',
        symbol: 'CHF',
        flag: 'https://flagcdn.com/w80/ch.png',
        rate: 0.8800
    },
    HKD: {
        name: '港元',
        country: '香港',
        symbol: 'HK$',
        flag: 'https://flagcdn.com/w80/hk.png',
        rate: 7.8000
    },
    SGD: {
        name: '新加坡元',
        country: '新加坡',
        symbol: 'S$',
        flag: 'https://flagcdn.com/w80/sg.png',
        rate: 1.3400
    },
    KRW: {
        name: '韩元',
        country: '韩国',
        symbol: '₩',
        flag: 'https://flagcdn.com/w80/kr.png',
        rate: 1305.0000
    },
    INR: {
        name: '印度卢比',
        country: '印度',
        symbol: '₹',
        flag: 'https://flagcdn.com/w80/in.png',
        rate: 83.1000
    }
};

// 全局状态
let state = {
    fromCurrency: 'USD',
    toCurrency: 'CNY',
    fromAmount: 1000,
    selectingFor: null, // 'from' 或 'to'
    chart: null
};

// DOM 元素
const elements = {
    fromAmount: document.getElementById('fromAmount'),
    toAmount: document.getElementById('toAmount'),
    fromCurrency: document.getElementById('fromCurrency'),
    toCurrency: document.getElementById('toCurrency'),
    fromFlag: document.getElementById('fromFlag'),
    toFlag: document.getElementById('toFlag'),
    fromCurrencySelect: document.getElementById('fromCurrencySelect'),
    toCurrencySelect: document.getElementById('toCurrencySelect'),
    swapButton: document.getElementById('swapButton'),
    rateDisplay: document.getElementById('rateDisplay'),
    currencyPanel: document.getElementById('currencyPanel'),
    currencyList: document.getElementById('currencyList'),
    closePanelButton: document.getElementById('closePanelButton'),
    // 信息卡片元素
    infoFlag1: document.getElementById('infoFlag1'),
    infoCurrency1: document.getElementById('infoCurrency1'),
    infoName1: document.getElementById('infoName1'),
    infoCountry1: document.getElementById('infoCountry1'),
    infoSymbol1: document.getElementById('infoSymbol1'),
    infoFlag2: document.getElementById('infoFlag2'),
    infoCurrency2: document.getElementById('infoCurrency2'),
    infoName2: document.getElementById('infoName2'),
    infoCountry2: document.getElementById('infoCountry2'),
    infoSymbol2: document.getElementById('infoSymbol2')
};

// 生成模拟的历史汇率数据（近30天）
function generateHistoricalRates(fromCurrency, toCurrency) {
    const data = [];
    const labels = [];
    const today = new Date();

    // 获取当前汇率
    const baseRate = currencies[toCurrency].rate / currencies[fromCurrency].rate;

    for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);

        // 生成略有波动的汇率数据（±3%）
        const variation = (Math.random() - 0.5) * 0.06;
        const rate = baseRate * (1 + variation);

        data.push(rate.toFixed(4));
        labels.push(`${date.getMonth() + 1}/${date.getDate()}`);
    }

    return { data, labels };
}

// 计算汇率
function calculateExchange() {
    const from = state.fromCurrency;
    const to = state.toCurrency;
    const amount = parseFloat(state.fromAmount) || 0;

    // 转换逻辑：先转为USD，再转为目标货币
    const usdAmount = amount / currencies[from].rate;
    const result = usdAmount * currencies[to].rate;

    elements.toAmount.value = result.toFixed(2);

    // 更新汇率显示
    const rate = (currencies[to].rate / currencies[from].rate).toFixed(4);
    elements.rateDisplay.textContent = `1 ${from} = ${rate} ${to}`;

    // 更新图表
    updateChart();

    // 更新信息卡片
    updateInfoCards();
}

// 初始化货币列表
function initCurrencyList() {
    elements.currencyList.innerHTML = '';

    Object.keys(currencies).forEach(code => {
        const currency = currencies[code];
        const item = document.createElement('div');
        item.className = 'currency-item';
        item.innerHTML = `
            <img src="${currency.flag}" alt="${code}">
            <div class="currency-info">
                <div class="currency-code">${code}</div>
                <div class="currency-name">${currency.name} - ${currency.country}</div>
            </div>
        `;

        item.addEventListener('click', () => {
            selectCurrency(code);
        });

        elements.currencyList.appendChild(item);
    });
}

// 选择货币
function selectCurrency(code) {
    if (state.selectingFor === 'from') {
        state.fromCurrency = code;
        elements.fromCurrency.textContent = code;
        elements.fromFlag.src = currencies[code].flag;
    } else {
        state.toCurrency = code;
        elements.toCurrency.textContent = code;
        elements.toFlag.src = currencies[code].flag;
    }

    closePanel();
    calculateExchange();
}

// 打开货币选择面板
function openPanel(type) {
    state.selectingFor = type;
    elements.currencyPanel.classList.add('active');

    // 创建遮罩层
    const overlay = document.createElement('div');
    overlay.className = 'overlay active';
    overlay.id = 'overlay';
    overlay.addEventListener('click', closePanel);
    document.body.appendChild(overlay);
}

// 关闭货币选择面板
function closePanel() {
    elements.currencyPanel.classList.remove('active');
    const overlay = document.getElementById('overlay');
    if (overlay) {
        overlay.remove();
    }
}

// 交换货币
function swapCurrencies() {
    // 交换货币代码
    [state.fromCurrency, state.toCurrency] = [state.toCurrency, state.fromCurrency];

    // 更新UI
    elements.fromCurrency.textContent = state.fromCurrency;
    elements.toCurrency.textContent = state.toCurrency;
    elements.fromFlag.src = currencies[state.fromCurrency].flag;
    elements.toFlag.src = currencies[state.toCurrency].flag;

    // 交换金额
    const fromAmount = elements.fromAmount.value;
    const toAmount = elements.toAmount.value;
    state.fromAmount = toAmount || fromAmount;
    elements.fromAmount.value = state.fromAmount;

    // 重新计算
    calculateExchange();
}

// 更新图表
function updateChart() {
    const { data, labels } = generateHistoricalRates(state.fromCurrency, state.toCurrency);

    const ctx = document.getElementById('rateChart').getContext('2d');

    if (state.chart) {
        state.chart.destroy();
    }

    state.chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: `${state.fromCurrency} → ${state.toCurrency}`,
                data: data,
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointHoverBackgroundColor: '#2563eb',
                pointHoverBorderColor: '#fff',
                pointHoverBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        font: {
                            size: 13,
                            weight: '600'
                        },
                        color: '#1e293b',
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(30, 41, 59, 0.95)',
                    padding: 12,
                    titleFont: {
                        size: 13,
                        weight: '600'
                    },
                    bodyFont: {
                        size: 14,
                        weight: '700'
                    },
                    cornerRadius: 8,
                    displayColors: false
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            size: 11
                        },
                        color: '#64748b',
                        maxRotation: 0,
                        autoSkipPadding: 20
                    }
                },
                y: {
                    grid: {
                        color: '#f1f5f9',
                        drawBorder: false
                    },
                    ticks: {
                        font: {
                            size: 11
                        },
                        color: '#64748b',
                        padding: 10,
                        callback: function(value) {
                            return value.toFixed(4);
                        }
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

// 更新信息卡片
function updateInfoCards() {
    const from = currencies[state.fromCurrency];
    const to = currencies[state.toCurrency];

    // 更新第一张卡片（源货币）
    elements.infoFlag1.src = from.flag;
    elements.infoCurrency1.textContent = state.fromCurrency;
    elements.infoName1.textContent = from.name;
    elements.infoCountry1.textContent = from.country;
    elements.infoSymbol1.textContent = `符号: ${from.symbol}`;

    // 更新第二张卡片（目标货币）
    elements.infoFlag2.src = to.flag;
    elements.infoCurrency2.textContent = state.toCurrency;
    elements.infoName2.textContent = to.name;
    elements.infoCountry2.textContent = to.country;
    elements.infoSymbol2.textContent = `符号: ${to.symbol}`;
}

// 初始化事件监听
function initEventListeners() {
    // 金额输入事件
    elements.fromAmount.addEventListener('input', (e) => {
        state.fromAmount = e.target.value;
        calculateExchange();
    });

    // 货币选择按钮
    elements.fromCurrencySelect.addEventListener('click', () => {
        openPanel('from');
    });

    elements.toCurrencySelect.addEventListener('click', () => {
        openPanel('to');
    });

    // 交换按钮
    elements.swapButton.addEventListener('click', swapCurrencies);

    // 关闭面板按钮
    elements.closePanelButton.addEventListener('click', closePanel);

    // ESC键关闭面板
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closePanel();
        }
    });
}

// 初始化应用
function init() {
    // 设置初始国旗
    elements.fromFlag.src = currencies[state.fromCurrency].flag;
    elements.toFlag.src = currencies[state.toCurrency].flag;

    // 初始化货币列表
    initCurrencyList();

    // 初始化事件监听
    initEventListeners();

    // 初始计算
    calculateExchange();
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
