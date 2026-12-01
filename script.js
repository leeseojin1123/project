
const categories = document.querySelectorAll(".categories button");
const recommendBtn = document.getElementById("recommendBtn");
const resultText = document.getElementById("resultText");

const canvas = document.getElementById("rouletteCanvas");
const ctx = canvas.getContext("2d");

// 메뉴 데이터
const menus = {
    "한식": ["김치찌개", "비빔밥", "불고기"],
    "중식": ["짜장면", "짬뽕", "볶음밥"],
    "일식": ["초밥", "라멘", "돈카츠"],
    "양식": ["파스타", "피자", "스테이크"],
    "분식": ["떡볶이", "김밥", "라볶이"]
};

// 룰렛 색상
const colors = [
    "#FF6B6B",
    "#FFD93D",
    "#6BCB77",
    "#4D96FF",
    "#9B5DE5",
    "#FF9F1C"
];

let selectedCategory = "상관없음";

let currentRotation = 0;
let isSpinning = false;
let animationFrame = null;


// 메뉴 목록 가져오기

// 현재 선택된 프리셋의 메뉴
let activePresetMenus = null;

// 메뉴 목록 가져오기
function getMenuList() {

    // 프리셋이 선택되어 있으면 프리셋 메뉴 사용
    if (activePresetMenus !== null) {
        return activePresetMenus;
    }

    if (selectedCategory === "상관없음") {
        return Object.values(menus).flat();
    }

    return menus[selectedCategory] || [];
}



// 룰렛 그리기
function drawRoulette() {

    const menuList = getMenuList();

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    const radius = canvas.width / 2;

    const sliceAngle =
        (2 * Math.PI) / menuList.length;

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    menuList.forEach((menu, index) => {

        const startAngle =
            index * sliceAngle - Math.PI / 2;

        const endAngle =
            startAngle + sliceAngle;

        // 부채꼴 그리기
        ctx.beginPath();

        ctx.moveTo(centerX, centerY);

        ctx.arc(
            centerX,
            centerY,
            radius,
            startAngle,
            endAngle
        );

        ctx.closePath();

        ctx.fillStyle =
            colors[index % colors.length];

        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4;

        ctx.stroke();

        // 메뉴 글자 표시
        ctx.save();

        const middleAngle =
            startAngle + sliceAngle / 2;

        ctx.translate(centerX, centerY);

        ctx.rotate(middleAngle);

        ctx.textAlign = "right";
        ctx.textBaseline = "middle";

        ctx.fillStyle = "#ffffff";

        ctx.font =
            "bold 20px Arial, sans-serif";

        ctx.fillText(
            menu,
            radius - 25,
            0
        );

        ctx.restore();

    });

    // 룰렛 중앙 장식
    ctx.beginPath();

    ctx.arc(
        centerX,
        centerY,
        12,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#ffffff";
    ctx.fill();

}


// 회전 적용
function applyRotation() {

    canvas.style.transform =
        `rotate(${currentRotation}deg)`;

}


// 카테고리 선택
categories.forEach(button => {

    button.addEventListener("click", () => {

        if (isSpinning) return;

        selectedCategory =
            button.textContent.trim();
activePresetMenus = null;
activePresetId = null;
        categories.forEach(btn => {
            btn.classList.remove("selected");
        });

        button.classList.add("selected");

        // 룰렛 초기화
        currentRotation = 0;

        applyRotation();

        drawRoulette();

        resultText.textContent =
            `${selectedCategory} 메뉴가 선택되었습니다.`;
        clearRestaurantRecommendations();

    });

});


// 룰렛 회전
function spinRoulette() {

    if (isSpinning) return;

    const menuList = getMenuList();

    if (menuList.length === 0) return;

    isSpinning = true;

    recommendBtn.disabled = true;

    resultText.textContent =
        "룰렛이 돌아가는 중입니다...";
    clearRestaurantRecommendations();

    const startRotation = currentRotation;

    const sliceAngle =
        360 / menuList.length;

    // 당첨 메뉴 무작위 선택
    const winningIndex = Math.floor(
        Math.random() * menuList.length
    );

    // 당첨 메뉴의 중앙을 12시 방향으로 맞춤
    const targetAngle =
        360 - (winningIndex + 0.5) * sliceAngle;

    // 6바퀴 이상 회전
    const extraSpins = 360 * 6;

    const normalizedStart =
        ((startRotation % 360) + 360) % 360;

    const rotationDifference =
        (
            targetAngle -
            normalizedStart +
            360
        ) % 360;

    const finalRotation =
        startRotation +
        extraSpins +
        rotationDifference;

    const duration = 4000;

    const startTime = performance.now();


    // 애니메이션
    function animate(now) {

        const elapsed = now - startTime;

        const progress =
            Math.min(elapsed / duration, 1);

        // 부드러운 감속
        const easedProgress =
            1 - Math.pow(1 - progress, 4);

        currentRotation =
            startRotation +
            (finalRotation - startRotation) *
            easedProgress;

        applyRotation();


        if (progress < 1) {

            animationFrame =
                requestAnimationFrame(animate);

        } else {

            currentRotation = finalRotation;

            applyRotation();

            resultText.textContent =
                `🎉 오늘의 추천 메뉴는 ${menuList[winningIndex]}입니다!`;
            showRestaurantRecommendations(menuList[winningIndex]);

            isSpinning = false;

            recommendBtn.disabled = false;

            animationFrame = null;

        }

    }

    animationFrame =
        requestAnimationFrame(animate);

}


// 추천 버튼 이벤트
recommendBtn.addEventListener(
    "click",
    spinRoulette
);




// ERICA 주변 음식점: 판매 메뉴와 주소를 확인한 매장만 등록합니다.
const ERICA_RESTAURANTS = [
    {
        name: "면식당 안산한양대점",
        menus: ["라멘", "돈카츠"],
        address: "경기 안산시 상록구 학사4길 2, 1층",
        distanceM: 130,
        // 거리 출처: 다이닝코드 상세 페이지의 정문사거리 출발 도보 안내.
        // https://www.diningcode.com/profile.php?rid=H4wCiSABRQGs
        mapUrl: "https://map.kakao.com/link/map/면식당%20안산한양대점,37.2992148,126.8386454"
    }
];

function clearRestaurantRecommendations() {
    document.getElementById("restaurantRecommendations")?.remove();
}

function showRestaurantRecommendations(menu) {
    clearRestaurantRecommendations();

    const section = document.createElement("section");
    section.id = "restaurantRecommendations";
    section.setAttribute("aria-label", "ERICA 주변 음식점 추천");
    section.setAttribute("aria-live", "polite");
    resultText.after(section);

    const list = document.createElement("ul");
    const matches = ERICA_RESTAURANTS
        .filter(place => place.menus.includes(menu) && place.distanceM <= 1500)
        .sort((a, b) => a.distanceM - b.distanceM)
        .slice(0, 3);

    if (matches.length === 0) {
        const message = document.createElement("p");
        message.textContent = `ERICA 정문 주변에 등록된 ${menu} 음식점이 없어요.`;
        section.append(message);
        const search = document.createElement("a");
        search.href = `https://map.kakao.com/link/search/${encodeURIComponent(`안산 한양대 ERICA 정문 ${menu}`)}`;
        search.textContent = "카카오맵에서 주변 음식점 검색";
        section.append(search);
        return;
    }

    for (const place of matches) {
        const item = document.createElement("li");
        item.textContent = `${place.name} · ${place.address} · 정문사거리에서 도보 약 ${place.distanceM}m `;
        const map = document.createElement("a");
        map.href = place.mapUrl;
        map.textContent = "지도에서 보기";
        item.append(map);
        list.append(item);
    }
    section.append(list);
}
// ===================================
// 프리셋 관리 기능
// ===================================

// 페이지를 새로고침하면 초기화되는 임시 저장 공간
let presets = [];

const presetNameInput = document.getElementById("presetName");
const presetMenusInput = document.getElementById("presetMenus");
const savePresetBtn = document.getElementById("savePresetBtn");
const presetContainer = document.getElementById("presetContainer");

// 프리셋 목록 화면에 표시
function renderPresets() {
    presetContainer.innerHTML = "";

    if (presets.length === 0) {
        presetContainer.textContent = "저장된 프리셋이 없습니다.";
        return;
    }

    presets.forEach((preset, index) => {
        const card = document.createElement("div");
        card.className = "preset-card";

        const title = document.createElement("h4");
        title.textContent = preset.name;

        const menuText = document.createElement("p");
        menuText.textContent = preset.menus.join(", ");

        // 불러오기 버튼
        const useButton = document.createElement("button");
        useButton.textContent = "불러오기";

        useButton.addEventListener("click", () => {
            activePresetMenus = [...preset.menus];
            activePresetId = preset.id;
            selectedCategory = "사용자 프리셋";

            categories.forEach(button =>
                button.classList.remove("selected")
            );

            currentRotation = 0;
            applyRotation();
            drawRoulette();

            resultText.textContent =
                `${preset.name} 프리셋이 적용되었습니다.`;

            clearRestaurantRecommendations();
        });

        // 수정 버튼
        const editButton = document.createElement("button");
        editButton.textContent = "수정";

        editButton.addEventListener("click", () => {
            const newName = prompt("새 프리셋 이름", preset.name);
            if (newName === null) return;

            const newMenus = prompt(
                "음식 메뉴를 쉼표로 구분해 입력하세요.",
                preset.menus.join(", ")
            );

            if (newMenus === null) return;

            const menuList = newMenus
                .split(",")
                .map(menu => menu.trim())
                .filter(menu => menu.length > 0);

            if (newName.trim() === "" || menuList.length === 0) {
                alert("이름과 음식 메뉴를 모두 입력해 주세요.");
                return;
            }

            preset.name = newName.trim();
            preset.menus = menuList;

            if (activePresetId === preset.id) {
                activePresetMenus = [...menuList];
                currentRotation = 0;
                applyRotation();
                drawRoulette();
            }

            renderPresets();
        });

        // 삭제 버튼
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "삭제";

        deleteButton.addEventListener("click", () => {
            if (!confirm(`"${preset.name}" 프리셋을 삭제할까요?`)) {
                return;
            }

            presets.splice(index, 1);

            if (activePresetId === preset.id) {
                activePresetMenus = null;
                activePresetId = null;
                selectedCategory = "상관없음";

                categories.forEach(button =>
                    button.classList.remove("selected")
                );

                currentRotation = 0;
                applyRotation();
                drawRoulette();
            }

            renderPresets();
        });

        card.append(title, menuText, useButton, editButton, deleteButton);
        presetContainer.append(card);
    });
}

// 새 프리셋 저장
savePresetBtn.addEventListener("click", () => {
    const name = presetNameInput.value.trim();

    const menuList = presetMenusInput.value
        .split(",")
        .map(menu => menu.trim())
        .filter(menu => menu.length > 0);

    if (name === "") {
        alert("프리셋 이름을 입력해 주세요.");
        return;
    }

    if (menuList.length === 0) {
        alert("음식 메뉴를 하나 이상 입력해 주세요.");
        return;
    }

    presets.push({
        id: Date.now(),
        name: name,
        menus: menuList
    });

    presetNameInput.value = "";
    presetMenusInput.value = "";

    renderPresets();
    alert("프리셋이 생성되었습니다!");
});

renderPresets();
// 최초 실행
drawRoulette();

applyRotation();
