// 도장만들기 JavaScript
let stampText, textLength;
let stampSize, sizeValue, borderWidth, borderValue;
let textColor, textColorHex, borderColor, borderColorHex;
let fontFamily;
let generateStampBtn, resetStampBtn, downloadStampBtn;
let stampCanvas, canvasContext;
let navToggle, navMenu;

// 도장 설정 기본값
const defaultSettings = {
    text: '',
    shape: 'circle',
    size: 200,
    fontFamily: 'Pretendard',
    textColor: '#dc3545',
    borderWidth: 5,
    borderColor: '#dc3545'
};

// DOM 로드 완료 후 초기화
document.addEventListener('DOMContentLoaded', function() {
    console.log('도장만들기 페이지 로드됨');
    initializeElements();
    setupEventListeners();
    initializeNavigation();
    initializeCanvas();
    updateTextLength();
});

// DOM 요소 초기화
function initializeElements() {
    // 텍스트 입력 요소
    stampText = document.getElementById('stampText');
    textLength = document.getElementById('textLength');
    
    // 설정 요소들
    stampSize = document.getElementById('stampSize');
    sizeValue = document.getElementById('sizeValue');
    borderWidth = document.getElementById('borderWidth');
    borderValue = document.getElementById('borderValue');
    
    // 색상 요소들
    textColor = document.getElementById('textColor');
    textColorHex = document.getElementById('textColorHex');
    borderColor = document.getElementById('borderColor');
    borderColorHex = document.getElementById('borderColorHex');
    
    // 글꼴 요소
    fontFamily = document.getElementById('fontFamily');
    
    // 버튼 요소들
    generateStampBtn = document.getElementById('generateStampBtn');
    resetStampBtn = document.getElementById('resetStampBtn');
    downloadStampBtn = document.getElementById('downloadStampBtn');
    
    // 캔버스 요소
    stampCanvas = document.getElementById('stampCanvas');
    if (stampCanvas) {
        canvasContext = stampCanvas.getContext('2d');
    }
    
    // 네비게이션 요소들
    navToggle = document.querySelector('.nav-toggle');
    navMenu = document.querySelector('.nav-menu');
    
    console.log('DOM 요소 초기화 완료');
}

// 이벤트 리스너 설정
function setupEventListeners() {
    // 텍스트 입력 이벤트
    stampText.addEventListener('input', handleTextInput);
    stampText.addEventListener('paste', handleTextInput);
    
    // 슬라이더 이벤트
    stampSize.addEventListener('input', updateSizeValue);
    borderWidth.addEventListener('input', updateBorderValue);
    
    // 색상 입력 이벤트
    textColor.addEventListener('input', updateTextColorHex);
    textColorHex.addEventListener('input', updateTextColor);
    borderColor.addEventListener('input', updateBorderColorHex);
    borderColorHex.addEventListener('input', updateBorderColor);
    
    // 모양 선택 이벤트
    const shapeInputs = document.querySelectorAll('input[name=\"stampShape\"]');
    shapeInputs.forEach(input => {
        input.addEventListener('change', handleShapeChange);
    });
    
    // 글꼴 변경 이벤트
    fontFamily.addEventListener('change', handleFontChange);
    
    // 버튼 이벤트
    generateStampBtn.addEventListener('click', generateStamp);
    resetStampBtn.addEventListener('click', resetSettings);
    downloadStampBtn.addEventListener('click', downloadStamp);
    
    // 윈도우 리사이즈 이벤트
    window.addEventListener('resize', handleWindowResize);
    
    console.log('이벤트 리스너 설정 완료');
}

// 네비게이션 초기화
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');

    // 모바일 메뉴 토글
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
    }

    // 네비게이션 링크 클릭 시 모바일 메뉴 닫기
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });
    
    console.log('네비게이션 초기화 완료');
}

// 캔버스 초기화
function initializeCanvas() {
    if (!stampCanvas || !canvasContext) {
        console.error('캔버스를 초기화할 수 없습니다');
        return;
    }
    
    // 캔버스 크기 설정 (미리보기용)
    stampCanvas.width = 450;
    stampCanvas.height = 450;
    
    // 초기 배경 설정
    clearCanvas();
    
    console.log('캔버스 초기화 완료');
}

// 캔버스 초기화
function clearCanvas() {
    if (!canvasContext) return;
    
    canvasContext.clearRect(0, 0, stampCanvas.width, stampCanvas.height);
    
    // 반투명 배경 (미리보기용)
    canvasContext.fillStyle = '#f8f9fa';
    canvasContext.fillRect(0, 0, stampCanvas.width, stampCanvas.height);
}

// 텍스트 입력 처리
function handleTextInput() {
    updateTextLength();
    if (stampText.value.trim()) {
        generateStamp();
    } else {
        clearCanvas();
        downloadStampBtn.disabled = true;
    }
}

// 텍스트 길이 업데이트
function updateTextLength() {
    const length = stampText.value.length;
    textLength.textContent = length;
    
    // 글자수 색상 변경
    if (length >= 10) {
        textLength.style.color = '#dc3545';
    } else if (length >= 7) {
        textLength.style.color = '#ffc107';
    } else {
        textLength.style.color = '#28a745';
    }
}

// 크기 값 업데이트
function updateSizeValue() {
    sizeValue.textContent = stampSize.value;
    if (stampText.value.trim()) {
        generateStamp();
    }
}

// 테두리 값 업데이트
function updateBorderValue() {
    borderValue.textContent = borderWidth.value;
    if (stampText.value.trim()) {
        generateStamp();
    }
}

// 텍스트 색상 업데이트
function updateTextColorHex() {
    textColorHex.value = textColor.value;
    if (stampText.value.trim()) {
        generateStamp();
    }
}

function updateTextColor() {
    if (isValidHexColor(textColorHex.value)) {
        textColor.value = textColorHex.value;
        if (stampText.value.trim()) {
            generateStamp();
        }
    }
}

// 테두리 색상 업데이트
function updateBorderColorHex() {
    borderColorHex.value = borderColor.value;
    if (stampText.value.trim()) {
        generateStamp();
    }
}

function updateBorderColor() {
    if (isValidHexColor(borderColorHex.value)) {
        borderColor.value = borderColorHex.value;
        if (stampText.value.trim()) {
            generateStamp();
        }
    }
}

// 유효한 HEX 색상인지 확인
function isValidHexColor(hex) {
    return /^#[0-9A-F]{6}$/i.test(hex);
}

// 모양 변경 처리
function handleShapeChange() {
    if (stampText.value.trim()) {
        generateStamp();
    }
}

// 글꼴 변경 처리
function handleFontChange() {
    if (stampText.value.trim()) {
        generateStamp();
    }
}

// 도장 생성
function generateStamp() {
    const text = stampText.value.trim();
    
    if (!text) {
        alert('도장에 넣을 글자를 입력해주세요.');
        return;
    }
    
    if (!canvasContext) {
        console.error('캔버스 컨텍스트가 없습니다');
        return;
    }
    
    try {
        console.log('도장 생성 시작:', text);
        
        // 설정값 가져오기
        const settings = getCurrentSettings();
        
        // 캔버스 초기화
        canvasContext.clearRect(0, 0, stampCanvas.width, stampCanvas.height);
        
        // 캔버스 중앙 계산 (미리보기용)
        const centerX = stampCanvas.width / 2;
        const centerY = stampCanvas.height / 2;
        const radius = settings.size / 2;
        
        // 도장 그리기
        drawStamp(centerX, centerY, radius, settings);
        
        // 다운로드 버튼 활성화
        downloadStampBtn.disabled = false;
        
        console.log('도장 생성 완료');
        
    } catch (error) {
        console.error('도장 생성 중 오류:', error);
        alert('도장 생성 중 오류가 발생했습니다.');
    }
}

// 현재 설정값 가져오기
function getCurrentSettings() {
    const shapeInput = document.querySelector('input[name=\"stampShape\"]:checked');
    
    return {
        text: stampText.value.trim(),
        shape: shapeInput ? shapeInput.value : 'circle',
        size: parseInt(stampSize.value),
        fontFamily: fontFamily.value,
        textColor: textColor.value,
        borderWidth: parseInt(borderWidth.value),
        borderColor: borderColor.value
    };
}

// 도장 그리기
function drawStamp(centerX, centerY, radius, settings) {
    const ctx = canvasContext;
    
    // 도장 모양 그리기
    ctx.save();
    
    if (settings.shape === 'circle') {
        // 원형 도장
        drawCircleStamp(ctx, centerX, centerY, radius, settings);
    } else if (settings.shape === 'oval') {
        // 막도장 (세로 타원형)
        drawOvalStamp(ctx, centerX, centerY, radius, settings);
    } else {
        // 사각형 도장
        drawSquareStamp(ctx, centerX, centerY, radius, settings);
    }
    
    ctx.restore();
}

// 원형 도장 그리기
function drawCircleStamp(ctx, centerX, centerY, radius, settings) {
    // 테두리 그리기
    if (settings.borderWidth > 0) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.strokeStyle = settings.borderColor;
        ctx.lineWidth = settings.borderWidth;
        ctx.stroke();
    }
    
    // 텍스트 그리기
    drawStampText(ctx, centerX, centerY, radius, settings);
}

// 막도장 (세로 타원형) 그리기
function drawOvalStamp(ctx, centerX, centerY, radius, settings) {
    const radiusX = radius * 0.8; // 가로 반지름 (좁게)
    const radiusY = radius * 1.2; // 세로 반지름 (길게)
    
    // 테두리 그리기
    if (settings.borderWidth > 0) {
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
        ctx.strokeStyle = settings.borderColor;
        ctx.lineWidth = settings.borderWidth;
        ctx.stroke();
    }
    
    // 텍스트 그리기 (타원형 전용)
    drawOvalStampText(ctx, centerX, centerY, radiusX, radiusY, settings);
}

// 사각형 도장 그리기
function drawSquareStamp(ctx, centerX, centerY, radius, settings) {
    const size = radius * 1.4; // 사각형 한 변의 길이
    const x = centerX - size / 2;
    const y = centerY - size / 2;
    
    // 테두리 그리기
    if (settings.borderWidth > 0) {
        ctx.beginPath();
        ctx.rect(x, y, size, size);
        ctx.strokeStyle = settings.borderColor;
        ctx.lineWidth = settings.borderWidth;
        ctx.stroke();
    }
    
    // 텍스트 그리기
    drawStampText(ctx, centerX, centerY, radius, settings);
}

// 도장 텍스트 그리기
function drawStampText(ctx, centerX, centerY, radius, settings) {
    const text = settings.text;
    const textLength = text.length;
    
    // 글꼴 크기를 더 크게 계산 (꽉 차게)
    let fontSize = Math.max(24, radius / Math.max(1.5, textLength * 0.6));
    ctx.font = `bold ${fontSize}px ${settings.fontFamily}`;
    ctx.fillStyle = settings.textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    if (textLength <= 3) {
        // 매우 짧은 텍스트: 중앙에 크게 배치
        fontSize = Math.max(30, radius / Math.max(1.2, textLength * 0.5));
        ctx.font = `bold ${fontSize}px ${settings.fontFamily}`;
        ctx.fillText(text, centerX, centerY);
    } else if (textLength <= 6) {
        // 짧은 텍스트: 중앙에 일렬로 배치
        fontSize = Math.max(26, radius / Math.max(1.4, textLength * 0.6));
        ctx.font = `bold ${fontSize}px ${settings.fontFamily}`;
        ctx.fillText(text, centerX, centerY);
    } else {
        // 긴 텍스트: 원형으로 배치
        if (settings.shape === 'circle') {
            drawCircularText(ctx, text, centerX, centerY, radius * 0.7, fontSize);
        } else {
            // 사각형에서는 여러 줄로 배치
            drawMultilineText(ctx, text, centerX, centerY, fontSize);
        }
    }
}

// 타원형 도장 전용 텍스트 그리기
function drawOvalStampText(ctx, centerX, centerY, radiusX, radiusY, settings) {
    const text = settings.text;
    const textLength = text.length;
    
    ctx.fillStyle = settings.textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    if (textLength <= 2) {
        // 1-2글자: 세로로 크게 배치
        const fontSize = Math.min(radiusX * 1.2, radiusY * 0.8);
        ctx.font = `bold ${fontSize}px ${settings.fontFamily}`;
        
        if (textLength === 1) {
            ctx.fillText(text, centerX, centerY);
        } else {
            const lineHeight = fontSize * 0.9;
            ctx.fillText(text[0], centerX, centerY - lineHeight/2);
            ctx.fillText(text[1], centerX, centerY + lineHeight/2);
        }
    } else if (textLength <= 4) {
        // 3-4글자: 2×2 또는 1×3, 1×4 배치
        const fontSize = Math.min(radiusX * 0.9, radiusY * 0.6);
        ctx.font = `bold ${fontSize}px ${settings.fontFamily}`;
        
        if (textLength === 3) {
            // 세로 3글자 배치
            const lineHeight = fontSize * 0.85;
            ctx.fillText(text[0], centerX, centerY - lineHeight);
            ctx.fillText(text[1], centerX, centerY);
            ctx.fillText(text[2], centerX, centerY + lineHeight);
        } else {
            // 2×2 배치
            const lineHeight = fontSize * 0.8;
            const charWidth = fontSize * 0.4;
            ctx.fillText(text[0], centerX - charWidth, centerY - lineHeight/2);
            ctx.fillText(text[1], centerX + charWidth, centerY - lineHeight/2);
            ctx.fillText(text[2], centerX - charWidth, centerY + lineHeight/2);
            ctx.fillText(text[3], centerX + charWidth, centerY + lineHeight/2);
        }
    } else {
        // 5글자 이상: 타원형 원주를 따라 배치
        const fontSize = Math.max(16, Math.min(radiusX * 0.4, radiusY * 0.3));
        ctx.font = `bold ${fontSize}px ${settings.fontFamily}`;
        drawEllipticalText(ctx, text, centerX, centerY, radiusX * 0.8, radiusY * 0.8);
    }
}

// 원형 텍스트 그리기
function drawCircularText(ctx, text, centerX, centerY, radius, fontSize) {
    const angleStep = (Math.PI * 2) / text.length;
    const startAngle = -Math.PI / 2; // 12시 방향부터 시작
    
    for (let i = 0; i < text.length; i++) {
        const angle = startAngle + i * angleStep;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle + Math.PI / 2); // 글자를 중심 방향으로 회전
        ctx.fillText(text[i], 0, 0);
        ctx.restore();
    }
}

// 여러 줄 텍스트 그리기
function drawMultilineText(ctx, text, centerX, centerY, fontSize) {
    const maxCharsPerLine = 3;
    const lines = [];
    
    for (let i = 0; i < text.length; i += maxCharsPerLine) {
        lines.push(text.substring(i, i + maxCharsPerLine));
    }
    
    const lineHeight = fontSize * 1.1;
    const totalHeight = lines.length * lineHeight;
    const startY = centerY - totalHeight / 2 + lineHeight / 2;
    
    lines.forEach((line, index) => {
        const y = startY + index * lineHeight;
        ctx.fillText(line, centerX, y);
    });
}

// 타원형 원주를 따라 텍스트 배치
function drawEllipticalText(ctx, text, centerX, centerY, radiusX, radiusY) {
    const textLength = text.length;
    const angleStep = (Math.PI * 2) / textLength;
    const startAngle = -Math.PI / 2; // 12시 방향부터 시작
    
    for (let i = 0; i < textLength; i++) {
        const angle = startAngle + i * angleStep;
        
        // 타원 위의 점 계산
        const x = centerX + Math.cos(angle) * radiusX;
        const y = centerY + Math.sin(angle) * radiusY;
        
        ctx.save();
        ctx.translate(x, y);
        
        // 타원의 기울기에 따른 회전각 계산
        const ellipseSlope = Math.atan2(-radiusY * Math.sin(angle), radiusX * Math.cos(angle));
        ctx.rotate(ellipseSlope + Math.PI / 2);
        
        ctx.fillText(text[i], 0, 0);
        ctx.restore();
    }
}

// 설정 초기화
function resetSettings() {
    if (confirm('모든 설정을 초기화하시겠습니까?')) {
        // 기본값으로 복원
        stampText.value = defaultSettings.text;
        stampSize.value = defaultSettings.size;
        sizeValue.textContent = defaultSettings.size;
        borderWidth.value = defaultSettings.borderWidth;
        borderValue.textContent = defaultSettings.borderWidth;
        textColor.value = defaultSettings.textColor;
        textColorHex.value = defaultSettings.textColor;
        borderColor.value = defaultSettings.borderColor;
        borderColorHex.value = defaultSettings.borderColor;
        fontFamily.value = defaultSettings.fontFamily;
        
        // 원형 선택
        const circleInput = document.querySelector('input[name=\"stampShape\"][value=\"circle\"]');
        if (circleInput) circleInput.checked = true;
        
        // 텍스트 길이 업데이트
        updateTextLength();
        
        // 캔버스 초기화
        clearCanvas();
        
        // 다운로드 버튼 비활성화
        downloadStampBtn.disabled = true;
        
        console.log('설정이 초기화되었습니다');
    }
}

// 도장 다운로드
function downloadStamp() {
    if (!stampCanvas) {
        alert('다운로드할 도장이 없습니다.');
        return;
    }
    
    try {
        // 투명 배경으로 새 캔버스 생성
        const downloadCanvas = document.createElement('canvas');
        const downloadCtx = downloadCanvas.getContext('2d');
        
        const settings = getCurrentSettings();
        const stampSize = settings.size;
        const borderWidth = settings.borderWidth;
        
        // 여백을 포함한 캔버스 크기 계산
        const margin = Math.max(30, borderWidth + 15); // 최소 30px 또는 테두리+15px 여백
        
        let canvasWidth, canvasHeight;
        
        if (settings.shape === 'oval') {
            // 막도장의 경우 세로가 더 길므로 세로 크기 증가
            const ovalWidth = stampSize * 0.8 * 2 + (margin * 2);
            const ovalHeight = stampSize * 1.2 * 2 + (margin * 2);
            canvasWidth = ovalWidth;
            canvasHeight = ovalHeight;
        } else if (settings.shape === 'square') {
            // 사각형의 경우 대각선 길이 고려
            const squareSize = stampSize * 1.4 + (margin * 2);
            canvasWidth = squareSize;
            canvasHeight = squareSize;
        } else {
            // 원형의 경우
            const circleSize = stampSize + (margin * 2);
            canvasWidth = circleSize;
            canvasHeight = circleSize;
        }
        
        downloadCanvas.width = canvasWidth;
        downloadCanvas.height = canvasHeight;
        
        // 도장 그리기 (다운로드용) - 여백을 고려한 중앙 배치
        const centerX = canvasWidth / 2;
        const centerY = canvasHeight / 2;
        const radius = stampSize / 2;
        
        // 임시로 컨텍스트 교체
        const originalCtx = canvasContext;
        canvasContext = downloadCtx;
        drawStamp(centerX, centerY, radius, settings);
        canvasContext = originalCtx;
        
        // 이미지 다운로드
        const link = document.createElement('a');
        const timestamp = new Date().getTime();
        const filename = `stamp_${settings.text || 'custom'}_${timestamp}.png`;
        
        link.download = filename;
        link.href = downloadCanvas.toDataURL('image/png');
        link.click();
        
        console.log('도장 다운로드:', filename);
        
    } catch (error) {
        console.error('다운로드 중 오류:', error);
        alert('도장 다운로드 중 오류가 발생했습니다.');
    }
}

// 윈도우 리사이즈 처리
function handleWindowResize() {
    // 화면이 커지면 모바일 메뉴 닫기
    if (window.innerWidth > 768) {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    }
}

// 키보드 단축키 지원
document.addEventListener('keydown', function(e) {
    // Ctrl+Enter: 도장 생성
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        generateStamp();
    }
    
    // Ctrl+R: 초기화
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        resetSettings();
    }
    
    // ESC: 모바일 메뉴 닫기
    if (e.key === 'Escape') {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    }
});

// 에러 핸들링
window.addEventListener('error', function(e) {
    console.error('JavaScript 오류:', e.error);
});

// 캔버스 지원 확인
if (!document.createElement('canvas').getContext) {
    alert('브라우저가 캔버스를 지원하지 않습니다. 최신 브라우저를 사용해주세요.');
}