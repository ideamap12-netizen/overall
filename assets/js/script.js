// 전역 변수
let textInput;
let charCount, charCountNoSpace, wordCount, lineCount, paragraphCount, readingTime;
let clearBtn, copyBtn;
let navToggle, navMenu;

// DOM 로드 완료 후 초기화
document.addEventListener('DOMContentLoaded', function() {
    initializeElements();
    setupEventListeners();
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
    
    // 네비게이션 토글
    navToggle.addEventListener('click', toggleNavigation);
    
    // 네비게이션 링크 클릭 (모바일에서 메뉴 닫기)
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });
    
    // 윈도우 리사이즈 이벤트
    window.addEventListener('resize', handleWindowResize);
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

// 네비게이션 토글
function toggleNavigation() {
    navMenu.classList.toggle('active');
    navToggle.classList.toggle('active');
}

// 윈도우 리사이즈 처리
function handleWindowResize() {
    // 화면이 커지면 모바일 메뉴 닫기
    if (window.innerWidth > 768) {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    }
}

// 부드러운 스크롤 (구형 브라우저 대응)
function smoothScrollTo(targetId) {
    const target = document.querySelector(targetId);
    if (target) {
        const offsetTop = target.offsetTop - 80; // 헤더 높이 고려
        
        if ('scrollBehavior' in document.documentElement.style) {
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        } else {
            // 구형 브라우저 대응 애니메이션
            const startPosition = window.pageYOffset;
            const distance = offsetTop - startPosition;
            const duration = 800;
            let startTime = null;
            
            function animation(currentTime) {
                if (startTime === null) startTime = currentTime;
                const timeElapsed = currentTime - startTime;
                const run = easeInOutQuad(timeElapsed, startPosition, distance, duration);
                window.scrollTo(0, run);
                if (timeElapsed < duration) requestAnimationFrame(animation);
            }
            
            requestAnimationFrame(animation);
        }
    }
}

// 이징 함수
function easeInOutQuad(t, b, c, d) {
    t /= d / 2;
    if (t < 1) return c / 2 * t * t + b;
    t--;
    return -c / 2 * (t * (t - 2) - 1) + b;
}

// 텍스트 분석 유틸리티 함수들
const TextAnalyzer = {
    // 한글/영어/숫자 분류
    getCharacterTypes: function(text) {
        const korean = (text.match(/[가-힣]/g) || []).length;
        const english = (text.match(/[a-zA-Z]/g) || []).length;
        const numbers = (text.match(/[0-9]/g) || []).length;
        const special = text.length - korean - english - numbers - (text.match(/\s/g) || []).length;
        
        return { korean, english, numbers, special };
    },
    
    // 문장 개수 계산
    getSentenceCount: function(text) {
        if (text.trim() === '') return 0;
        return text.split(/[.!?]+/).filter(s => s.trim() !== '').length;
    },
    
    // 평균 단어 길이
    getAverageWordLength: function(text) {
        const words = text.trim().split(/\s+/).filter(w => w.length > 0);
        if (words.length === 0) return 0;
        const totalLength = words.reduce((sum, word) => sum + word.length, 0);
        return Math.round((totalLength / words.length) * 10) / 10;
    },
    
    // 가장 긴 단어
    getLongestWord: function(text) {
        const words = text.trim().split(/\s+/).filter(w => w.length > 0);
        if (words.length === 0) return '';
        return words.reduce((longest, current) => 
            current.length > longest.length ? current : longest
        );
    },
    
    // 예상 타이핑 시간 (분당 40타 기준)
    getTypingTime: function(text) {
        const chars = text.length;
        const wordsPerMinute = 40;
        const charsPerMinute = wordsPerMinute * 5; // 평균 단어 길이 5자 가정
        return Math.ceil(chars / charsPerMinute);
    }
};

// 키보드 단축키 지원
document.addEventListener('keydown', function(e) {
    // Ctrl+A: 전체 선택 (텍스트 영역에 포커스가 있을 때)
    if (e.ctrlKey && e.key === 'a' && document.activeElement === textInput) {
        // 기본 동작 허용
        return;
    }
    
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

// 페이지 가시성 API (탭이 활성화될 때 카운트 업데이트)
document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
        updateAllCounts();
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

// 디바운스 적용된 업데이트 함수 (대용량 텍스트 대응)
const debouncedUpdate = debounce(updateAllCounts, 100);

// 대용량 텍스트 처리를 위한 이벤트 리스너 교체
if (textInput) {
    textInput.removeEventListener('input', handleTextInput);
    textInput.addEventListener('input', function() {
        if (textInput.value.length > 10000) {
            debouncedUpdate();
        } else {
            updateAllCounts();
        }
        animateStatNumbers();
    });
}

// 브라우저 호환성 검사 및 폴백
function checkBrowserSupport() {
    const features = {
        clipboard: !!(navigator.clipboard && window.isSecureContext),
        smoothScroll: 'scrollBehavior' in document.documentElement.style,
        customProperties: CSS.supports('color', 'var(--test)'),
        grid: CSS.supports('display', 'grid')
    };
    
    console.log('브라우저 지원 기능:', features);
    return features;
}

// 초기화 시 브라우저 지원 상태 확인
document.addEventListener('DOMContentLoaded', function() {
    checkBrowserSupport();
});

// 에러 핸들링
window.addEventListener('error', function(e) {
    console.error('JavaScript 오류:', e.error);
    // 사용자에게는 알리지 않고 로그만 남김
});

// 접근성 향상
document.addEventListener('keydown', function(e) {
    // Tab 키로 포커스 이동 시 시각적 피드백 강화
    if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
    }
});

document.addEventListener('mousedown', function() {
    document.body.classList.remove('keyboard-navigation');
});

// 모듈 패턴으로 전역 네임스페이스 보호
const LetterCounter = {
    init: function() {
        initializeElements();
        setupEventListeners();
        updateAllCounts();
    },
    
    updateCounts: updateAllCounts,
    clearText: clearText,
    copyText: copyText,
    analyzer: TextAnalyzer
};

// 전역 객체로 노출 (디버깅 및 확장 용도)
window.LetterCounter = LetterCounter;