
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
function getMenuList() {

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
    },
    {
        name: "셀분식 본점",
        menus: ["비빔밥", "김밥", "라볶이"],
        address: "경기 안산시 상록구 성안3길 14",
        locationNote: "꿈동산공원 옆",
        mapUrl: "https://map.kakao.com/link/map/셀분식%20본점,37.3023595,126.839312",
        menuDetails: {"비빔밥": "돌솥비빔밥", "김밥": "참치김밥"},
        // 메뉴·주소 출처: https://m.blog.naver.com/idkwtdn/223462195256 · https://m.blog.naver.com/kdkq1004/222785891255
    },
    {
        name: "두루정 안산한양대점",
        menus: ["불고기"],
        address: "경기 안산시 상록구 성안길 78-1, 103~104호",
        locationNote: "ERICA 정문 근처",
        mapQuery: "두루정 안산한양대점",
        menuDetails: {"불고기": "간장 불고기 두루치기"},
        // 메뉴·주소 출처: https://www.diningcode.com/profile.php?rid=VaAerDU0zGn0
    },
    {
        name: "도야짬뽕 안산한양대점",
        menus: ["짜장면", "짬뽕", "볶음밥"],
        address: "경기 안산시 상록구 한양대학로 70-1, 102호",
        locationNote: "ERICA 정문 근처",
        mapQuery: "도야짬뽕 안산한양대점",
        // 메뉴·주소 출처: https://www.diningcode.com/profile.php?rid=lqqpbwyA6CZz
    },
    {
        name: "보배반점 안산한양대점",
        menus: ["짜장면", "짬뽕", "볶음밥"],
        address: "경기 안산시 상록구 한양대학로 66, 104~106호",
        locationNote: "ERICA 정문 앞",
        mapQuery: "보배반점 안산한양대점",
        // 메뉴·주소 출처: https://www.diningcode.com/profile.php?rid=vzEUC27rgEP8
    },
    {
        name: "육회바른연어 안산한양대점",
        menus: ["초밥"],
        address: "경기 안산시 상록구 한양대학로 60, 108·109호",
        locationNote: "ERICA 정문 앞",
        mapQuery: "육회바른연어 안산한양대점",
        menuDetails: {"초밥": "육회·연어·스테이크 모둠초밥"},
        // 메뉴·주소 출처: https://www.diningcode.com/profile.php?rid=Kth6kFvme6ht
    },
    {
        name: "파앤피파스타하우스 한양대에리카점",
        menus: ["파스타", "피자"],
        address: "경기 안산시 상록구 학사2길 6, 1층",
        locationNote: "ERICA 정문 맞은편 골목",
        mapUrl: "https://m.place.naver.com/restaurant/1504552169/location",
        // 메뉴·주소 출처: https://m.place.naver.com/place/1504552169
    },
    {
        name: "투파인드피터 한양대에리카점",
        menus: ["파스타", "스테이크"],
        address: "경기 안산시 상록구 성안길 97, 1층",
        locationNote: "정문 앞 성안길",
        mapQuery: "투파인드피터 한양대에리카점",
        menuDetails: {"스테이크": "비프 살치살 스테이크"},
        // 메뉴·주소 출처: https://www.diningcode.com/profile.php?rid=igRkDBVAKKhW
    },
    {
        name: "명가떡볶이",
        menus: ["떡볶이", "김밥"],
        address: "경기 안산시 상록구 한양대학로 47, 1층",
        locationNote: "ERICA 정문 앞",
        mapQuery: "안산 한양대학로 47 명가떡볶이",
        menuDetails: {"떡볶이": "즉석떡볶이"},
        // 메뉴·주소 출처: https://m.blog.naver.com/yek72042/223725999665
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
        // 도보 거리가 없으면 정문 인근 위치를 확인한 매장만 목록에 둡니다.
        .filter(place => place.menus.includes(menu) && (
            Number.isFinite(place.distanceM) ? place.distanceM <= 1500 : Boolean(place.locationNote)
        ))
        .sort((a, b) => (a.distanceM ?? Infinity) - (b.distanceM ?? Infinity))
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
        const location = Number.isFinite(place.distanceM)
            ? `정문사거리에서 도보 약 ${place.distanceM}m`
            : place.locationNote;
        const menuDetail = place.menuDetails?.[menu];
        item.textContent = [place.name, menuDetail, place.address, location]
            .filter(Boolean).join(" · ") + " ";
        const map = document.createElement("a");
        map.href = place.mapUrl ?? `https://map.kakao.com/link/search/${encodeURIComponent(place.mapQuery)}`;
        map.textContent = "지도에서 보기";
        item.append(map);
        list.append(item);
    }
    section.append(list);
}

// 최초 실행
drawRoulette();

applyRotation();
