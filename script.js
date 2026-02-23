document.addEventListener('DOMContentLoaded', () => {
    // 1. 数据初始化
    const STORAGE_KEY = 'myFoodDatabase';
    let foodItems = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
        { name: "麻婆豆腐", type: "炒菜", cuisine: "中餐", calories: 305, tags: ["麻辣", "肉类"], image: "https://images.unsplash.com/photo-1626203120612-2d10e5b7b9b7?w=500", recipe: "1.豆腐切块焯水；2.炒肉末加豆瓣酱；3.下豆腐炖煮；4.勾芡撒花椒粉。", description: "经典的川菜，麻辣鲜香。" },
        { name: "意式肉酱面", type: "主食", cuisine: "西餐", calories: 380, tags: ["主食", "酸甜"], image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500", recipe: "1.煮意面；2.炒香肉末与番茄酱；3.加入香料熬制；4.混合均匀。", description: "浓郁的番茄肉酱搭配劲道意面。" },
        { name: "日式拉面", type: "汤品", cuisine: "日料", calories: 550, tags: ["主食", "汤品"], image: "https://images.unsplash.com/photo-1626804560015-fa66487e47a9?w=500", recipe: "1.熬制猪骨汤；2.煮面；3.叉烧装饰。", description: "豚骨浓汤，配上叉烧。" }
    ];

    // 2. 元素获取
    const spinButton = document.getElementById('spinButton');
    const reels = [
        document.getElementById('reel-type'),
        document.getElementById('reel-cuisine'),
        document.getElementById('reel-flavor')
    ];
    const resultSection = document.getElementById('result-section');
    const recipeDetailContainer = document.getElementById('recipe-detail-container');
    
    // 筛选面板元素
    const orangeTrigger = document.getElementById('orangeTrigger');
    const filterPanel = document.getElementById('filterPanel');
    const confirmBtn = document.getElementById('confirmBtn');
    const calSlider = document.getElementById('calSlider');
    const calVal = document.getElementById('calVal');
    const excludePool = document.getElementById('excludePool');
    const includePool = document.getElementById('includePool');

    // --- 筛选面板开关 ---
    if (orangeTrigger) {
        orangeTrigger.onclick = () => filterPanel.classList.toggle('active');
    }

    if (confirmBtn) {
        confirmBtn.onclick = () => {
            confirmBtn.innerText = "设置成功 🍊";
            setTimeout(() => {
                filterPanel.classList.remove('active');
                confirmBtn.innerText = "确定并收起";
            }, 600);
        };
    }

    if (calSlider) {
        calSlider.oninput = (e) => { calVal.innerText = e.target.value; };
    }

    // --- 动态生成标签池 ---
    function initTagPools() {
        if (!excludePool || !includePool) return;
        const allTags = new Set();
        foodItems.forEach(item => { if(item.tags) item.tags.forEach(t => allTags.add(t)); });

        excludePool.innerHTML = '';
        includePool.innerHTML = '';

        allTags.forEach(tag => {
            const createTag = (type) => {
                const span = document.createElement('span');
                span.className = `tag-chip ${type}`;
                span.innerText = tag;
                span.onclick = function() { this.classList.toggle('active'); };
                return span;
            };
            excludePool.appendChild(createTag('exclude'));
            includePool.appendChild(createTag('include'));
        });
    }
    initTagPools();

    // --- 老虎机动画逻辑 ---
    function animateReel(reel, finalValue, delay, callback) {
        let count = 0;
        const maxCounts = 15; 
        const interval = setInterval(() => {
            const randomItem = foodItems[Math.floor(Math.random() * foodItems.length)];
            const index = reels.indexOf(reel);
            const vals = [randomItem.type, randomItem.cuisine, (randomItem.tags ? randomItem.tags[0] : "美味")];
            reel.innerText = vals[index];
            count++;
            if (count >= maxCounts) {
                clearInterval(interval);
                reel.innerText = finalValue;
                if (callback) callback();
            }
        }, 60);
    }

    // --- 开始摇奖核心逻辑 ---
    function startSpin() {
        if (spinButton.disabled) return;

        // 获取筛选数值
        const maxCal = parseInt(calSlider.value);
        const exTags = Array.from(document.querySelectorAll('.tag-chip.exclude.active')).map(el => el.innerText);
        const inTags = Array.from(document.querySelectorAll('.tag-chip.include.active')).map(el => el.innerText);

        // 核心过滤：移除了对已删掉的 exclude-filter 的引用
        let filtered = foodItems.filter(item => {
            const calOk = (item.calories || 0) <= maxCal;
            const notEx = !exTags.some(t => item.tags && item.tags.includes(t));
            return calOk && notEx;
        });

        // 优先筛选
        if (inTags.length > 0) {
            const preferred = filtered.filter(item => inTags.every(t => item.tags && item.tags.includes(t)));
            if (preferred.length > 0) filtered = preferred;
        }

        if (filtered.length === 0) {
            alert("🍊 橙子君提示：没找到符合要求的食物，调高热量试试？");
            return;
        }

        const target = filtered[Math.floor(Math.random() * filtered.length)];
        spinButton.disabled = true;
        spinButton.innerText = "抽取中...";
        
        resultSection.classList.add('hidden');
        recipeDetailContainer.classList.add('hidden');

        let completed = 0;
        const targetVals = [target.type, target.cuisine, (target.tags ? target.tags[0] : "常规")];

        reels.forEach((reel, i) => {
            animateReel(reel, targetVals[i], i * 400, () => {
                completed++;
                if (completed === reels.length) showResult(target);
            });
        });
    }

    function showResult(item) {
    const resultSection = document.getElementById('result-section');
    const recipeDetailContainer = document.getElementById('recipe-detail-container');
    
    resultSection.classList.remove('hidden');
    
    // 1. 设置菜名
    document.getElementById('result-name').innerText = item.name;
    
    // 2. 拼接营养信息和标签
    // 这里我们使用了图标：🔥(热量), 💪(蛋白质), 🥑(脂肪), 🍞(碳水)
    const infoHtml = `
        <div class="nutrition-info">
            <span>🔥 ${item.calories || 0} kcal</span>
            <span>💪 ${item.protein || 0}g</span>
            <span>🥑 ${item.fat || 0}g</span>
            <span>🍞 ${item.carbs || 0}g</span>
        </div>
        <div class="result-tags">
            ${(item.tags || []).map(t => `<span class="tag-label">#${t}</span>`).join('')}
        </div>
    `;
    
    // 3. 填充描述区域（把图标信息塞进去）
    document.getElementById('result-description').innerHTML = infoHtml + `<p style="margin-top:10px">${item.description || "看起来非常有食欲！"}</p>`;
    
    document.getElementById('result-image').src = item.image || "https://via.placeholder.com/500?text=Food";
    
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // 绑定查看做法按钮
    document.getElementById('viewRecipeButton').onclick = () => {
        if (recipeDetailContainer.classList.contains('hidden')) {
            recipeDetailContainer.innerHTML = `<h3>🍳 制作步骤</h3><p>${item.recipe ? item.recipe.replace(/；/g, '<br>') : '暂无步骤'}</p>`;
            recipeDetailContainer.classList.remove('hidden');
        } else {
            recipeDetailContainer.classList.add('hidden');
        }
    };

    // 绑定换一个按钮
    const retryButton = document.getElementById('retryButton');
    if (retryButton) {
        retryButton.onclick = () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setTimeout(() => { startSpin(); }, 500);
        };
    }

    spinButton.disabled = false;
    spinButton.innerText = "不满意？再摇一次！";
}

    if (spinButton) spinButton.addEventListener('click', startSpin);
});