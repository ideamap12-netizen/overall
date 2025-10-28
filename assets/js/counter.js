// 글자수세기 페이지 JavaScript
let textInput;
let charCount, charCountNoSpace, wordCount, lineCount, paragraphCount, readingTime;
let clearBtn, copyBtn;
let navToggle, navMenu;

// DOM 로드 완료 후 초기화
document.addEventListener('DOMContentLoaded', function() {
    initializeElements();
    setupEventListeners();
    initializeNavigation();
    updateAllCounts(); // 초기 카운트 설정
});

// DOM 요소 초기화
function initializeElements() {
    // 텍스트 입력 요소
    textInput = document.getElementById('textInput');
    
    // 카운트 표시 요소들
    charCount = document.getElementById('charCount');
    charCountNoSpace = document.getElementById('charCountNoSpace');
    wordCount = document.getElementById('wordCount');
    lineCount = document.getElementById('lineCount');
    paragraphCount = document.getElementById('paragraphCount');
    readingTime = document.getElementById('readingTime');
    
    // 버튼 요소들
    clearBtn = document.getElementById('clearBtn');
    copyBtn = document.getElementById('copyBtn');
    
    // 네비게이션 요소들
    navToggle = document.querySelector('.nav-toggle');
    navMenu = document.querySelector('.nav-menu');
}

// 이벤트 리스너 설정
function setupEventListeners() {
    // 텍스트 입력 이벤트
    textInput.addEventListener('input', handleTextInput);
    textInput.addEventListener('paste', handleTextInput);
    textInput.addEventListener('keyup', handleTextInput);
    
    // 버튼 이벤트
    clearBtn.addEventListener('click', clearText);
    copyBtn.addEventListener('click', copyText);
    
    // 윈도우 리사이즈 이벤트
    window.addEventListener('resize', handleWindowResize);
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
}

// 텍스트 입력 처리
function handleTextInput() {
    updateAllCounts();
    animateStatNumbers();
}

// 모든 카운트 업데이트
function updateAllCounts() {
    const text = textInput.value;
    
    // 글자수 (띄어쓰기 포함)
    const charCountWithSpace = text.length;
    charCount.textContent = charCountWithSpace.toLocaleString();
    
    // 글자수 (띄어쓰기 제외)
    const charCountWithoutSpace = text.replace(/\s/g, '').length;
    charCountNoSpace.textContent = charCountWithoutSpace.toLocaleString();
    
    // 단어수
    const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
    wordCount.textContent = words.toLocaleString();
    
    // 줄수
    const lines = text === '' ? 0 : text.split('\n').length;
    lineCount.textContent = lines.toLocaleString();
    
    // 문단수 (빈 줄로 구분)
    const paragraphs = text.trim() === '' ? 0 : text.split(/\n\s*\n/).filter(p => p.trim() !== '').length;
    paragraphCount.textContent = paragraphs.toLocaleString();
    
    // 읽기 시간 (분 단위, 한국어 기준 분당 약 400자)
    const readingTimeMinutes = Math.ceil(charCountWithSpace / 400);
    readingTime.textContent = readingTimeMinutes;
}

// 통계 숫자 애니메이션
function animateStatNumbers() {
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(stat => {
        stat.classList.add('updated');
        setTimeout(() => {
            stat.classList.remove('updated');
        }, 300);
    });
}

// 텍스트 전체 삭제
function clearText() {
    if (textInput.value.trim() === '') {
        return;
    }
    
    if (confirm('모든 텍스트를 삭제하시겠습니까?')) {
        textInput.value = '';
        textInput.focus();
        updateAllCounts();
        animateStatNumbers();
        
        // 삭제 완료 피드백
        clearBtn.textContent = '삭제 완료!';
        clearBtn.style.backgroundColor = '#28a745';
        
        setTimeout(() => {
            clearBtn.textContent = '전체 삭제';
            clearBtn.style.backgroundColor = '';
        }, 1500);
    }
}

// 텍스트 복사
async function copyText() {
    const text = textInput.value;
    
    if (text.trim() === '') {
        alert('복사할 텍스트가 없습니다.');
        return;
    }
    
    try {
        // 최신 브라우저의 Clipboard API 사용
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
        } else {
            // 구형 브라우저 대응
            textInput.select();
            textInput.setSelectionRange(0, 99999); // 모바일 대응
            document.execCommand('copy');
        }
        
        // 복사 완료 피드백
        copyBtn.classList.add('copied');
        copyBtn.textContent = '복사 완료!';
        
        setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyBtn.textContent = '텍스트 복사';
        }, 2000);
        
    } catch (err) {
        console.error('복사 실패:', err);
        alert('텍스트 복사에 실패했습니다. 브라우저 설정을 확인해주세요.');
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
    // Ctrl+L: 전체 삭제
    if (e.ctrlKey && e.key === 'l') {
        e.preventDefault();
        clearText();
    }
    
    // Ctrl+C: 복사 (텍스트가 선택되지 않은 경우)
    if (e.ctrlKey && e.key === 'c' && window.getSelection().toString() === '') {
        e.preventDefault();
        copyText();
    }
    
    // ESC: 모바일 메뉴 닫기
    if (e.key === 'Escape') {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    }
});

// 드래그 앤 드롭 지원
textInput.addEventListener('dragover', function(e) {
    e.preventDefault();
    textInput.style.backgroundColor = '#f0f8ff';
});

textInput.addEventListener('dragleave', function(e) {
    e.preventDefault();
    textInput.style.backgroundColor = '';
});

textInput.addEventListener('drop', function(e) {
    e.preventDefault();
    textInput.style.backgroundColor = '';
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        if (file.type.startsWith('text/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                textInput.value = e.target.result;
                updateAllCounts();
                animateStatNumbers();
            };
            reader.readAsText(file);
        } else {
            alert('텍스트 파일만 업로드할 수 있습니다.');
        }
    }
});

// 성능 최적화를 위한 디바운스 함수
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 대용량 텍스트 처리를 위한 디바운스 적용
const debouncedUpdate = debounce(updateAllCounts, 100);

// 대용량 텍스트 처리
textInput.addEventListener('input', function() {
    if (textInput.value.length > 10000) {
        debouncedUpdate();
    } else {
        updateAllCounts();
    }
    animateStatNumbers();
});

// 에러 핸들링
window.addEventListener('error', function(e) {
    console.error('JavaScript 오류:', e.error);
});