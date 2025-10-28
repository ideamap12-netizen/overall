// 발표시간 계산기 JavaScript
console.log('발표시간 계산기 JavaScript 로드됨');

let speechText;
let speechSpeed, speedValue, language, pauseTime;
let totalTime, speechCharCount, speechWordCount, estimatedSpeed;
let pureTime, koreanTime, englishTime, restTime;
let resetBtn, copyResultBtn;
let navToggle, navMenu;

// TTS 관련 변수
let playBtn, pauseBtn, stopBtn;
let voiceSelect, voiceRate, voicePitch, voiceRateValue, voicePitchValue;
let speechSynthesis, currentUtterance;
let availableVoices = [];
let isPlaying = false, isPaused = false;

// TTS 진행 상황 표시 변수
let ttsProgress, progressText, progressBar;
let currentChunkIndex = 0, totalChunks = 0;

console.log('Speech Synthesis 지원 여부:', 'speechSynthesis' in window);

// DOM 로드 완료 후 초기화
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM 로드 완료, 초기화 시작');
    initializeElements();
    setupEventListeners();
    initializeNavigation();
    updateAllResults(); // 초기 결과 설정
    console.log('초기화 완료');
});

// DOM 요소 초기화
function initializeElements() {
    // 텍스트 입력 요소
    speechText = document.getElementById('speechText');
    
    // 설정 요소들
    speechSpeed = document.getElementById('speechSpeed');
    speedValue = document.getElementById('speedValue');
    language = document.getElementById('language');
    pauseTime = document.getElementById('pauseTime');
    
    // 결과 표시 요소들
    totalTime = document.getElementById('totalTime');
    speechCharCount = document.getElementById('speechCharCount');
    speechWordCount = document.getElementById('speechWordCount');
    estimatedSpeed = document.getElementById('estimatedSpeed');
    pureTime = document.getElementById('pureTime');
    koreanTime = document.getElementById('koreanTime');
    englishTime = document.getElementById('englishTime');
    restTime = document.getElementById('restTime');
    
    console.log('결과 요소들:', {
        totalTime: !!totalTime,
        speechCharCount: !!speechCharCount,
        speechWordCount: !!speechWordCount,
        estimatedSpeed: !!estimatedSpeed,
        pureTime: !!pureTime,
        koreanTime: !!koreanTime,
        englishTime: !!englishTime,
        restTime: !!restTime
    });
    
    // 버튼 요소들
    resetBtn = document.getElementById('resetBtn');
    copyResultBtn = document.getElementById('copyResultBtn');
    
    // TTS 버튼 요소들
    playBtn = document.getElementById('playBtn');
    pauseBtn = document.getElementById('pauseBtn');
    stopBtn = document.getElementById('stopBtn');
    
    console.log('TTS 버튼들:', {
        playBtn: !!playBtn,
        pauseBtn: !!pauseBtn,
        stopBtn: !!stopBtn
    });
    
    // TTS 설정 요소들
    voiceSelect = document.getElementById('voiceSelect');
    voiceRate = document.getElementById('voiceRate');
    voicePitch = document.getElementById('voicePitch');
    voiceRateValue = document.getElementById('voiceRateValue');
    voicePitchValue = document.getElementById('voicePitchValue');
    
    // TTS 진행 상황 요소들
    ttsProgress = document.getElementById('ttsProgress');
    progressText = document.getElementById('progressText');
    progressBar = document.getElementById('progressBar');
    
    console.log('TTS 설정들:', {
        voiceSelect: !!voiceSelect,
        voiceRate: !!voiceRate,
        voicePitch: !!voicePitch,
        voiceRateValue: !!voiceRateValue,
        voicePitchValue: !!voicePitchValue
    });
    
    // 네비게이션 요소들
    navToggle = document.querySelector('.nav-toggle');
    navMenu = document.querySelector('.nav-menu');
    
    // Speech Synthesis 초기화
    if ('speechSynthesis' in window) {
        speechSynthesis = window.speechSynthesis;
        console.log('Speech Synthesis 지원됨');
        loadVoices();
    } else {
        console.log('Speech Synthesis 지원되지 않음');
    }
}

// 이벤트 리스너 설정
function setupEventListeners() {
    // 텍스트 입력 이벤트
    speechText.addEventListener('input', handleTextChange);
    speechText.addEventListener('paste', handleTextChange);
    speechText.addEventListener('keyup', handleTextChange);
    
    // 설정 변경 이벤트
    speechSpeed.addEventListener('input', handleSpeedChange);
    language.addEventListener('change', handleSettingsChange);
    pauseTime.addEventListener('input', handleSettingsChange);
    
    // 버튼 이벤트
    resetBtn.addEventListener('click', resetAll);
    copyResultBtn.addEventListener('click', copyResults);
    
    // TTS 버튼 이벤트
    if (playBtn) {
        playBtn.addEventListener('click', function(e) {
            console.log('플레이 버튼 클릭됨');
            e.preventDefault();
            playText();
        });
        console.log('플레이 버튼 이벤트 리스너 추가됨');
    } else {
        console.error('플레이 버튼을 찾을 수 없습니다');
    }
    
    if (pauseBtn) {
        pauseBtn.addEventListener('click', function(e) {
            console.log('일시정지 버튼 클릭됨');
            e.preventDefault();
            pauseText();
        });
    }
    
    if (stopBtn) {
        stopBtn.addEventListener('click', function(e) {
            console.log('정지 버튼 클릭됨');
            e.preventDefault();
            stopText();
        });
    }
    
    // TTS 설정 이벤트
    if (voiceSelect) voiceSelect.addEventListener('change', updateVoiceSettings);
    if (voiceRate) {
        voiceRate.addEventListener('input', function() {
            voiceRateValue.textContent = this.value;
        });
    }
    if (voicePitch) {
        voicePitch.addEventListener('input', function() {
            voicePitchValue.textContent = this.value;
        });
    }
    
    // 윈도우 리사이즈 이벤트
    window.addEventListener('resize', handleWindowResize);
    
    // 음성 목록 로드 이벤트 (브라우저 호환성을 위한 다중 접근법)
    if ('speechSynthesis' in window) {
        // 방법 1: voiceschanged 이벤트 (Chrome, Firefox)
        speechSynthesis.addEventListener('voiceschanged', loadVoices);
        
        // 방법 2: 즉시 로드 시도 (Safari 등)
        setTimeout(loadVoices, 100);
        
        // 방법 3: 페이지 로드 완료 후 재시도
        if (document.readyState === 'complete') {
            setTimeout(loadVoices, 500);
        } else {
            window.addEventListener('load', () => {
                setTimeout(loadVoices, 500);
            });
        }
        
        console.log('TTS 초기화 완료');
    } else {
        console.error('이 브라우저는 Speech Synthesis를 지원하지 않습니다');
        showVoiceLoadError();
    }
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

// 텍스트 변경 처리
function handleTextChange() {
    updateAllResults();
    animateResultNumbers();
    updateTTSButtons();
}

// 속도 변경 처리
function handleSpeedChange() {
    speedValue.textContent = speechSpeed.value;
    updateAllResults();
    animateResultNumbers();
}

// 설정 변경 처리
function handleSettingsChange() {
    updateAllResults();
    animateResultNumbers();
}

// 모든 결과 업데이트
function updateAllResults() {
    if (!speechText) {
        console.error('speechText 요소를 찾을 수 없습니다');
        return;
    }
    
    const text = speechText.value;
    const speed = parseInt(speechSpeed.value);
    const selectedLanguage = language ? language.value : 'korean';
    const pause = parseInt(pauseTime.value) || 0;
    
    console.log('결과 업데이트:', {
        textLength: text.length,
        speed: speed,
        language: selectedLanguage,
        pause: pause
    });
    
    // 기본 통계
    const totalChars = text.length;
    const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
    
    // 언어별 텍스트 분리
    const koreanChars = (text.match(/[가-힣]/g) || []).length;
    const englishChars = (text.match(/[a-zA-Z]/g) || []).length;
    const otherChars = totalChars - koreanChars - englishChars - (text.match(/\s/g) || []).length;
    
    // 발표 시간 계산
    let speechTimeSeconds = 0;
    let koreanTimeSeconds = 0;
    let englishTimeSeconds = 0;
    
    if (selectedLanguage === 'korean' || selectedLanguage === 'mixed') {
        // 한국어: 기본 분당 200자, 속도에 따라 조정
        const koreanSpeedPerMinute = 200 * (speed / 100);
        koreanTimeSeconds = (koreanChars + otherChars) / koreanSpeedPerMinute * 60;
    }
    
    if (selectedLanguage === 'english' || selectedLanguage === 'mixed') {
        // 영어: 기본 분당 250자, 속도에 따라 조정
        const englishSpeedPerMinute = 250 * (speed / 100);
        englishTimeSeconds = englishChars / englishSpeedPerMinute * 60;
    }
    
    if (selectedLanguage === 'korean') {
        speechTimeSeconds = (totalChars / (200 * (speed / 100))) * 60;
    } else if (selectedLanguage === 'english') {
        speechTimeSeconds = (totalChars / (250 * (speed / 100))) * 60;
    } else {
        speechTimeSeconds = koreanTimeSeconds + englishTimeSeconds;
    }
    
    const pureTimeSeconds = speechTimeSeconds;
    const restTimeSeconds = pause * 60;
    const totalTimeSeconds = pureTimeSeconds + restTimeSeconds;
    
    // 실제 분당 글자수 계산
    const actualSpeed = pureTimeSeconds > 0 ? Math.round((totalChars / pureTimeSeconds) * 60) : 0;
    
    // 결과 표시
    speechCharCount.textContent = totalChars.toLocaleString();
    speechWordCount.textContent = words.toLocaleString();
    estimatedSpeed.textContent = actualSpeed.toLocaleString();
    
    // 시간 결과 표시
    if (totalTime) totalTime.textContent = formatTime(totalTimeSeconds);
    if (pureTime) pureTime.textContent = formatTime(pureTimeSeconds);
    if (koreanTime) koreanTime.textContent = formatTime(koreanTimeSeconds);
    if (englishTime) englishTime.textContent = formatTime(englishTimeSeconds);
    if (restTime) restTime.textContent = formatTime(restTimeSeconds);
    
    console.log('시간 계산 결과:', {
        totalTime: formatTime(totalTimeSeconds),
        pureTime: formatTime(pureTimeSeconds),
        koreanTime: formatTime(koreanTimeSeconds),
        englishTime: formatTime(englishTimeSeconds),
        restTime: formatTime(restTimeSeconds)
    });
    
    // TTS 버튼 상태 업데이트
    updateTTSButtons();
}

// 시간 포맷팅 함수
function formatTime(seconds) {
    if (seconds < 60) {
        return `0:${Math.round(seconds).toString().padStart(2, '0')}`;
    }
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// 결과 숫자 애니메이션
function animateResultNumbers() {
    const resultNumbers = document.querySelectorAll('.result-number');
    resultNumbers.forEach(result => {
        result.classList.add('updated');
        setTimeout(() => {
            result.classList.remove('updated');
        }, 300);
    });
}

// 전체 초기화
function resetAll() {
    if (speechText.value.trim() === '' && pauseTime.value == 0) {
        return;
    }
    
    if (confirm('모든 내용을 초기화하시겠습니까?')) {
        // TTS 정지
        if (isPlaying) {
            stopText();
        }
        
        speechText.value = '';
        speechSpeed.value = 120;
        speedValue.textContent = '120';
        language.value = 'korean';
        pauseTime.value = 0;
        
        // TTS 설정 초기화
        if (voiceSelect) voiceSelect.value = '';
        if (voiceRate) {
            voiceRate.value = 1;
            voiceRateValue.textContent = '1.0';
        }
        if (voicePitch) {
            voicePitch.value = 1;
            voicePitchValue.textContent = '1.0';
        }
        
        speechText.focus();
        updateAllResults();
        animateResultNumbers();
        updateTTSButtons();
        
        // 초기화 완료 피드백
        resetBtn.textContent = '초기화 완료!';
        resetBtn.style.backgroundColor = '#28a745';
        
        setTimeout(() => {
            resetBtn.textContent = '초기화';
            resetBtn.style.backgroundColor = '';
        }, 1500);
    }
}

// 결과 복사
async function copyResults() {
    const text = speechText.value;
    
    if (text.trim() === '') {
        alert('복사할 결과가 없습니다.');
        return;
    }
    
    const results = `
발표시간 계산 결과
==================
총 발표시간: ${totalTime.textContent}
순수 말하기 시간: ${pureTime.textContent}
휴식 시간: ${restTime.textContent}

텍스트 분석
----------
총 글자수: ${speechCharCount.textContent}자
단어수: ${speechWordCount.textContent}개
분당 글자수: ${estimatedSpeed.textContent}자

언어별 시간
----------
한국어: ${koreanTime.textContent}
영어: ${englishTime.textContent}

설정
----
말하기 속도: ${speechSpeed.value}%
언어: ${language.options[language.selectedIndex].text}
휴식 시간: ${pauseTime.value}분
    `.trim();
    
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(results);
        } else {
            // 구형 브라우저 대응
            const textArea = document.createElement('textarea');
            textArea.value = results;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        }
        
        // 복사 완료 피드백
        copyResultBtn.classList.add('copied');
        copyResultBtn.textContent = '복사 완료!';
        
        setTimeout(() => {
            copyResultBtn.classList.remove('copied');
            copyResultBtn.textContent = '결과 복사';
        }, 2000);
        
    } catch (err) {
        console.error('복사 실패:', err);
        alert('결과 복사에 실패했습니다. 브라우저 설정을 확인해주세요.');
    }
}

// 윈도우 리사이즈 처리
function handleWindowResize() {
    if (window.innerWidth > 768) {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    }
}

// 키보드 단축키 지원
document.addEventListener('keydown', function(e) {
    // Ctrl+R: 초기화
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        resetAll();
    }
    
    // Ctrl+C: 결과 복사 (텍스트가 선택되지 않은 경우)
    if (e.ctrlKey && e.key === 'c' && window.getSelection().toString() === '') {
        e.preventDefault();
        copyResults();
    }
    
    // ESC: 모바일 메뉴 닫기
    if (e.key === 'Escape') {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    }
});

// 드래그 앤 드롭 지원
speechText.addEventListener('dragover', function(e) {
    e.preventDefault();
    speechText.style.backgroundColor = '#f0f8ff';
});

speechText.addEventListener('dragleave', function(e) {
    e.preventDefault();
    speechText.style.backgroundColor = '';
});

speechText.addEventListener('drop', function(e) {
    e.preventDefault();
    speechText.style.backgroundColor = '';
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        if (file.type.startsWith('text/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                speechText.value = e.target.result;
                updateAllResults();
                animateResultNumbers();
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
const debouncedUpdate = debounce(updateAllResults, 150);

// 대용량 텍스트 처리
speechText.addEventListener('input', function() {
    if (speechText.value.length > 5000) {
        debouncedUpdate();
    } else {
        updateAllResults();
    }
    animateResultNumbers();
});

// 슬라이더 실시간 업데이트
speechSpeed.addEventListener('input', function() {
    speedValue.textContent = this.value;
    if (speechText.value.length > 5000) {
        debouncedUpdate();
    } else {
        updateAllResults();
    }
    animateResultNumbers();
});

// 에러 핸들링
window.addEventListener('error', function(e) {
    console.error('JavaScript 오류:', e.error);
});

// 발표 시간 예측 알고리즘 개선
const SpeechTimeCalculator = {
    // 언어별 기본 속도 (분당 글자수)
    baseSpeed: {
        korean: 200,
        english: 250,
        mixed: 225
    },
    
    // 텍스트 복잡도 분석
    analyzeComplexity: function(text) {
        const sentences = text.split(/[.!?]+/).filter(s => s.trim() !== '').length;
        const avgSentenceLength = text.length / sentences || 0;
        
        // 복잡도에 따른 속도 조정 (긴 문장일수록 느려짐)
        let complexityFactor = 1;
        if (avgSentenceLength > 100) {
            complexityFactor = 0.9;
        } else if (avgSentenceLength > 50) {
            complexityFactor = 0.95;
        }
        
        return complexityFactor;
    },
    
    // 정확한 발표 시간 계산
    calculateAccurateTime: function(text, speed, languageType) {
        const complexity = this.analyzeComplexity(text);
        const baseSpeedForLang = this.baseSpeed[languageType];
        const adjustedSpeed = baseSpeedForLang * (speed / 100) * complexity;
        
        return (text.length / adjustedSpeed) * 60; // 초 단위
    }
};

// 전역 객체로 노출 (디버깅 및 확장 용도)
window.SpeechTimeCalculator = SpeechTimeCalculator;

// ========== TTS (Text-to-Speech) 기능 ==========

// 사용 가능한 음성 목록 로드
function loadVoices() {
    if (!speechSynthesis) {
        console.error('speechSynthesis가 지원되지 않습니다');
        return;
    }
    
    // 음성 목록을 여러 번 시도하여 로드 (브라우저 호환성)
    let attempts = 0;
    const maxAttempts = 5;
    
    function tryLoadVoices() {
        attempts++;
        console.log(`음성 목록 로드 시도 ${attempts}/${maxAttempts}`);
        
        try {
            availableVoices = speechSynthesis.getVoices();
            
            if (availableVoices.length > 0) {
                console.log('음성 목록 로드 성공:', availableVoices.length, '개');
                setupVoiceSelect();
                return;
            }
            
            if (attempts < maxAttempts) {
                // 브라우저에 따라 음성 로드에 시간이 걸릴 수 있음
                setTimeout(tryLoadVoices, 200 * attempts);
            } else {
                console.warn('음성 목록 로드 실패 - 최대 시도 횟수 초과');
                showVoiceLoadError();
            }
        } catch (error) {
            console.error('음성 목록 로드 중 오류:', error);
            if (attempts < maxAttempts) {
                setTimeout(tryLoadVoices, 500);
            } else {
                showVoiceLoadError();
            }
        }
    }
    
    tryLoadVoices();
}

// 음성 선택 옵션 설정
function setupVoiceSelect() {
    try {
        console.log('음성 선택 옵션 설정 중...');
        
        if (!voiceSelect || availableVoices.length === 0) {
            console.warn('voiceSelect 요소가 없거나 음성 목록이 비어있음');
            return;
        }
        
        voiceSelect.innerHTML = '<option value="">기본 음성</option>';
        
        // 한국어 음성 우선 표시
        const koreanVoices = availableVoices.filter(voice => 
            voice.lang.toLowerCase().includes('ko') || 
            voice.name.toLowerCase().includes('korean') ||
            voice.lang.toLowerCase().includes('kr')
        );
        
        const englishVoices = availableVoices.filter(voice => 
            voice.lang.toLowerCase().includes('en') && 
            !koreanVoices.includes(voice)
        );
        
        const otherVoices = availableVoices.filter(voice => 
            !koreanVoices.includes(voice) && !englishVoices.includes(voice)
        );
        
        // 한국어 음성 추가
        if (koreanVoices.length > 0) {
            const koreanGroup = document.createElement('optgroup');
            koreanGroup.label = '한국어 음성';
            koreanVoices.forEach((voice) => {
                const option = document.createElement('option');
                option.value = availableVoices.indexOf(voice);
                option.textContent = `${voice.name} (${voice.lang})`;
                koreanGroup.appendChild(option);
            });
            voiceSelect.appendChild(koreanGroup);
            console.log('한국어 음성 추가됨:', koreanVoices.length, '개');
        }
        
        // 영어 음성 추가
        if (englishVoices.length > 0) {
            const englishGroup = document.createElement('optgroup');
            englishGroup.label = '영어 음성';
            englishVoices.forEach((voice) => {
                const option = document.createElement('option');
                option.value = availableVoices.indexOf(voice);
                option.textContent = `${voice.name} (${voice.lang})`;
                englishGroup.appendChild(option);
            });
            voiceSelect.appendChild(englishGroup);
            console.log('영어 음성 추가됨:', englishVoices.length, '개');
        }
        
        // 기타 음성 추가
        if (otherVoices.length > 0) {
            const otherGroup = document.createElement('optgroup');
            otherGroup.label = '기타 언어';
            otherVoices.forEach((voice) => {
                const option = document.createElement('option');
                option.value = availableVoices.indexOf(voice);
                option.textContent = `${voice.name} (${voice.lang})`;
                otherGroup.appendChild(option);
            });
            voiceSelect.appendChild(otherGroup);
            console.log('기타 음성 추가됨:', otherVoices.length, '개');
        }
        
        // 음성 선택 활성화
        voiceSelect.disabled = false;
        
        // TTS 버튼도 활성화
        if (playBtn) {
            playBtn.disabled = false;
            playBtn.innerHTML = '<i class="fas fa-play"></i> 재생';
            playBtn.title = '텍스트를 음성으로 읽기';
        }
        
        console.log('음성 선택 옵션 설정 완료');
        
    } catch (error) {
        console.error('음성 선택 옵션 설정 중 오류:', error);
        showVoiceLoadError();
    }
}

// 음성 로드 실패 시 사용자에게 알림
function showVoiceLoadError() {
    if (voiceSelect) {
        voiceSelect.innerHTML = '<option value="">음성을 불러올 수 없음</option>';
        voiceSelect.disabled = true;
    }
    
    // TTS 버튼들도 비활성화
    if (playBtn) {
        playBtn.disabled = true;
        playBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> 음성 불가';
        playBtn.title = '음성 합성 기능을 사용할 수 없습니다';
    }
    
    console.warn('TTS 기능이 비활성화되었습니다 - 음성 로드 실패');
}

// TTS 버튼 상태 업데이트
function updateTTSButtons() {
    if (!playBtn) return;
    
    const hasText = speechText.value.trim().length > 0;
    const hasTTSSupport = 'speechSynthesis' in window;
    
    playBtn.disabled = !hasText || !hasTTSSupport;
    
    if (!hasTTSSupport) {
        playBtn.textContent = '음성 지원 안됨';
        playBtn.title = '브라우저가 음성 합성을 지원하지 않습니다.';
    } else if (!hasText) {
        playBtn.innerHTML = '<i class="fas fa-play"></i> 듣기';
        playBtn.title = '텍스트를 입력하세요.';
    } else {
        playBtn.innerHTML = '<i class="fas fa-play"></i> 듣기';
        playBtn.title = '텍스트를 음성으로 읽어줍니다.';
    }
}

// 음성 설정 업데이트
function updateVoiceSettings() {
    // 현재 재생 중인 경우 중지
    if (isPlaying) {
        stopText();
    }
}

// 텍스트 음성 재생
function playText() {
    console.log('playText 함수 호출됨');
    
    // 브라우저 지원 확인
    if (!('speechSynthesis' in window)) {
        console.error('Speech Synthesis가 지원되지 않습니다');
        alert('이 브라우저는 음성 합성을 지원하지 않습니다.\nChrome, Firefox, Safari 최신 버전을 사용해주세요.');
        return;
    }
    
    // 텍스트 확인
    if (!speechText || !speechText.value.trim()) {
        console.error('재생할 텍스트가 없습니다');
        alert('재생할 텍스트를 입력해주세요.');
        return;
    }
    
    // 텍스트 길이 확인
    const text = speechText.value.trim();
    if (text.length > 5000) {
        console.warn('텍스트가 너무 깁니다');
        if (!confirm('텍스트가 5000자를 초과합니다. 재생 시간이 매우 길어질 수 있습니다.\n계속하시겠습니까?')) {
            return;
        }
    }
    
    // 이미 재생 중인 경우 재시작
    if (isPlaying) {
        console.log('이미 재생 중, 정지 후 재시작');
        stopText();
        // 잠시 대기 후 재시작
        setTimeout(() => {
            startPlayback();
        }, 200);
        return;
    }
    
    // 사용자 인터랙션 확인 (HTTPS에서 필요)
    try {
        // 빈 utterance로 테스트
        const testUtterance = new SpeechSynthesisUtterance('');
        testUtterance.volume = 0;
        speechSynthesis.speak(testUtterance);
        speechSynthesis.cancel();
        
        startPlayback();
    } catch (error) {
        console.error('음성 합성 초기화 오류:', error);
        alert('음성 합성을 초기화할 수 없습니다.\n페이지를 새로고침하고 다시 시도해주세요.');
    }
}

// 재생 시작 함수
function startPlayback() {
    const text = speechText.value.trim();
    console.log('재생할 텍스트 길이:', text.length);
    
    // 음성 합성 엔진 초기화
    speechSynthesis.cancel(); // 기존 대기열 정리
    
    // 사용자에게 준비 중임을 알림
    if (playBtn) {
        playBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 준비 중...';
        playBtn.disabled = true;
    }
    
    // 짧은 텍스트는 직접 재생, 긴 텍스트는 분할
    if (text.length <= 300) {
        console.log('짧은 텍스트: 직접 재생');
        playDirectly(text);
    } else {
        console.log('긴 텍스트: 청크 단위 재생');
        const chunks = splitTextIntoChunks(text, 150); // 더 작은 단위로 분할
        console.log('텍스트 청크 개수:', chunks.length);
        
        // 진행 상황 초기화
        totalChunks = chunks.length;
        currentChunkIndex = 0;
        
        // 사용자에게 분할 재생임을 알림
        showTTSProgress();
        
        playTextChunks(chunks, 0);
    }
}

// 짧은 텍스트 직접 재생
function playDirectly(text) {
    console.log('직접 재생 모드 (텍스트 길이:', text.length, ')');
    
    try {
        const utterance = createUtterance(text);
        
        utterance.onstart = function() {
            console.log('직접 재생 시작');
            isPlaying = true;
            isPaused = false;
            updateTTSControlButtons();
        };
        
        utterance.onend = function() {
            console.log('직접 재생 완료');
            resetTTSButtons();
        };
        
        utterance.onerror = function(event) {
            console.error('직접 재생 오류:', event);
            let errorMsg = '음성 재생 중 오류가 발생했습니다.';
            
            if (event.error === 'synthesis-failed') {
                errorMsg += '\n\n해결 방법:\n1. 텍스트를 더 짧게 줄여보세요\n2. 특수문자나 숫자를 제거해보세요\n3. 다른 음성을 선택해보세요';
            }
            
            handleSpeechError(event, text, errorMsg);
        };
        
        currentUtterance = utterance;
        speechSynthesis.speak(utterance);
        
        // 재생 시작 확인 (3초 후 시작되지 않으면 오류로 간주)
        setTimeout(() => {
            if (currentUtterance === utterance && !speechSynthesis.speaking && !speechSynthesis.pending) {
                console.error('직접 재생이 시작되지 않음');
                resetTTSButtons();
                alert('음성 재생을 시작할 수 없습니다.\n\n해결 방법:\n1. 페이지를 새로고침해보세요\n2. 다른 브라우저를 사용해보세요\n3. 시스템 음성 설정을 확인해보세요');
            }
        }, 3000);
        
    } catch (error) {
        console.error('직접 재생 중 예외 발생:', error);
        resetTTSButtons();
        alert('음성 재생 중 오류가 발생했습니다.\n\n텍스트 내용을 확인하거나 더 짧게 줄여보세요.');
    }
}

// 텍스트를 청크로 분할 (개선된 버전)
function splitTextIntoChunks(text, maxLength) {
    const chunks = [];
    
    // 문장 단위로 분할 시도
    const sentences = text.split(/(?<=[.!?])\s+/);
    let currentChunk = '';
    
    for (const sentence of sentences) {
        const trimmedSentence = sentence.trim();
        if (!trimmedSentence) continue;
        
        // 문장이 너무 긴 경우 단어 단위로 분할
        if (trimmedSentence.length > maxLength) {
            if (currentChunk) {
                chunks.push(currentChunk.trim());
                currentChunk = '';
            }
            
            const words = trimmedSentence.split(/\s+/);
            let wordChunk = '';
            
            for (const word of words) {
                if (wordChunk.length + word.length + 1 > maxLength && wordChunk.length > 0) {
                    chunks.push(wordChunk.trim());
                    wordChunk = word;
                } else {
                    wordChunk += (wordChunk ? ' ' : '') + word;
                }
            }
            
            if (wordChunk.trim()) {
                chunks.push(wordChunk.trim());
            }
        } else {
            // 현재 청크에 추가하면 최대 길이를 초과하는 경우
            if (currentChunk.length + trimmedSentence.length + 1 > maxLength && currentChunk.length > 0) {
                chunks.push(currentChunk.trim());
                currentChunk = trimmedSentence;
            } else {
                currentChunk += (currentChunk ? ' ' : '') + trimmedSentence;
            }
        }
    }
    
    if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
    }
    
    // 빈 청크 제거
    const filteredChunks = chunks.filter(chunk => chunk.trim().length > 0);
    
    return filteredChunks.length > 0 ? filteredChunks : [text.slice(0, maxLength)];
}

// Utterance 생성 공통 함수
function createUtterance(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    
    // 기본 설정
    utterance.volume = 1.0;
    utterance.rate = voiceRate ? parseFloat(voiceRate.value) : 1.0;
    utterance.pitch = voicePitch ? parseFloat(voicePitch.value) : 1.0;
    
    // 음성 선택
    if (voiceSelect && voiceSelect.value && availableVoices.length > 0) {
        const voiceIndex = parseInt(voiceSelect.value);
        if (availableVoices[voiceIndex]) {
            utterance.voice = availableVoices[voiceIndex];
        }
    }
    
    // 언어 설정
    const selectedLanguage = language ? language.value : 'korean';
    if (selectedLanguage === 'korean') {
        utterance.lang = 'ko-KR';
    } else if (selectedLanguage === 'english') {
        utterance.lang = 'en-US';
    } else {
        utterance.lang = 'ko-KR';
    }
    
    return utterance;
}

// 음성 오류 처리
function handleSpeechError(event, text, customMessage = null) {
    console.error('TTS 오류 상세:', event);
    resetTTSButtons();
    
    let errorMessage = customMessage || '음성 재생 중 오류가 발생했습니다.';
    
    if (!customMessage) {
        switch (event.error) {
            case 'network':
                errorMessage = '네트워크 오류로 음성 재생에 실패했습니다.\n인터넷 연결을 확인해주세요.';
                break;
            case 'synthesis-failed':
                errorMessage = '음성 합성에 실패했습니다.\n\n해결 방법:\n1. 텍스트를 더 짧게 나누어 시도\n2. 다른 음성 선택\n3. 페이지 새로고침 후 재시도';
                break;
            case 'synthesis-unavailable':
                errorMessage = '음성 합성 기능을 사용할 수 없습니다.\n브라우저나 시스템 설정을 확인해주세요.';
                break;
            case 'text-too-long':
                errorMessage = '텍스트가 너무 깁니다.\n더 짧은 텍스트로 시도해보세요.';
                break;
            case 'rate-not-supported':
                errorMessage = '설정된 음성 속도가 지원되지 않습니다.\n음성 속도를 조정해보세요.';
                break;
            case 'voice-unavailable':
                errorMessage = '선택한 음성을 사용할 수 없습니다.\n다른 음성을 선택해보세요.';
                break;
            default:
                errorMessage += `\n\n오류 코드: ${event.error}\n페이지를 새로고침하거나 다른 브라우저를 시도해보세요.`;
        }
    }
    
    alert(errorMessage);
}

// 텍스트 청크들을 순차적으로 재생 (개선된 버전)
function playTextChunks(chunks, currentIndex) {
    console.log(`재생 중: 청크 ${currentIndex + 1}/${chunks.length}`);
    
    // 현재 청크 인덱스 업데이트
    currentChunkIndex = currentIndex;
    
    if (currentIndex >= chunks.length) {
        console.log('모든 청크 재생 완료');
        // 완료 메시지 표시
        if (progressText && progressBar && ttsProgress) {
            progressText.textContent = '완료!';
            progressBar.style.width = '100%';
            progressBar.classList.add('bg-success');
            
            setTimeout(() => {
                resetTTSButtons();
            }, 1000);
        } else {
            resetTTSButtons();
        }
        return;
    }
    
    // 재생이 중단된 경우 종료
    if (!isPlaying && currentIndex > 0) {
        console.log('재생이 중단됨');
        resetTTSButtons();
        return;
    }
    
    // 진행 상황 업데이트
    updateProgress();
    
    try {
        const chunkText = chunks[currentIndex];
        console.log('현재 청크 텍스트:', chunkText.substring(0, 50) + '...');
        
        const utterance = createUtterance(chunkText);
        
        // 이벤트 리스너
        utterance.onstart = function() {
            console.log(`청크 ${currentIndex + 1} 재생 시작`);
            if (currentIndex === 0) {
                isPlaying = true;
                isPaused = false;
                updateTTSControlButtons();
                
                // 첫 번째 청크 시작 시 사용자에게 알림
                if (totalChunks > 1) {
                    console.log(`긴 텍스트를 ${totalChunks}개 부분으로 나누어 재생합니다.`);
                }
            }
        };
        
        utterance.onend = function() {
            console.log(`청크 ${currentIndex + 1} 재생 완료`);
            
            // 다음 청크가 있는지 확인
            if (currentIndex + 1 < chunks.length) {
                // 짧은 지연 후 다음 청크 재생 (안정성 향상)
                setTimeout(() => {
                    if (isPlaying) {
                        playTextChunks(chunks, currentIndex + 1);
                    }
                }, 100);
            } else {
                // 마지막 청크 완료
                playTextChunks(chunks, currentIndex + 1);
            }
        };
        
        utterance.onerror = function(event) {
            console.error(`청크 ${currentIndex + 1} 재생 오류:`, event);
            
            // 특별한 오류 메시지 표시
            let errorMsg = `음성 재생 중 오류가 발생했습니다 (${currentIndex + 1}/${chunks.length} 부분).`;
            
            if (event.error === 'synthesis-failed') {
                errorMsg += '\n\n해결 방법:\n1. 텍스트를 더 짧게 나누어 시도해보세요\n2. 다른 음성을 선택해보세요\n3. 페이지를 새로고침 후 다시 시도해보세요';
            }
            
            handleSpeechError(event, chunkText, errorMsg);
        };
        
        currentUtterance = utterance;
        
        // 브라우저별 호환성을 위한 음성 큐 초기화
        try {
            speechSynthesis.cancel(); // 기존 음성 정리
            
            // 짧은 지연 후 재생 (브라우저 호환성)
            setTimeout(() => {
                speechSynthesis.speak(utterance);
                console.log(`청크 ${currentIndex + 1} 재생 시작 시도`);
            }, 100);
            
        } catch (speakError) {
            console.error('음성 재생 시도 중 오류:', speakError);
            throw speakError;
        }
        
        // 재생 시작 확인 (3초 후 시작되지 않으면 재시도)
        let retryCount = 0;
        const maxRetries = 2;
        
        const checkPlayback = () => {
            setTimeout(() => {
                if (currentUtterance === utterance && !speechSynthesis.speaking && !speechSynthesis.pending) {
                    retryCount++;
                    console.warn(`음성 재생 시작 실패 (${retryCount}/${maxRetries + 1})`);
                    
                    if (retryCount <= maxRetries) {
                        console.log('음성 재생 재시도...');
                        speechSynthesis.cancel();
                        setTimeout(() => {
                            speechSynthesis.speak(utterance);
                        }, 200);
                        checkPlayback(); // 재귀적으로 재시도
                    } else {
                        console.error('음성 재생이 시작되지 않음 - 최대 재시도 횟수 초과');
                        resetTTSButtons();
                        alert('음성 재생을 시작할 수 없습니다.\n\n해결 방법:\n1. 페이지를 새로고침해보세요\n2. 다른 브라우저를 사용해보세요\n3. 시스템 음성 설정을 확인해보세요');
                    }
                }
            }, 3000);
        };
        
        checkPlayback();
        
    } catch (error) {
        console.error(`청크 ${currentIndex + 1} 처리 중 예외 발생:`, error);
        resetTTSButtons();
        alert(`음성 재생 중 오류가 발생했습니다 (${currentIndex + 1}/${chunks.length} 부분).\n\n텍스트를 짧게 나누어 시도해보세요.`);
    }
}

// 음성 일시정지
function pauseText() {
    if (!speechSynthesis || !isPlaying) return;
    
    try {
        if (isPaused) {
            // 재개
            console.log('음성 재개');
            speechSynthesis.resume();
            isPaused = false;
            if (pauseBtn) {
                pauseBtn.innerHTML = '<i class="fas fa-pause"></i> 일시정지';
            }
        } else {
            // 일시정지
            console.log('음성 일시정지');
            speechSynthesis.pause();
            isPaused = true;
            if (pauseBtn) {
                pauseBtn.innerHTML = '<i class="fas fa-play"></i> 재개';
            }
        }
    } catch (error) {
        console.error('일시정지/재개 중 오류:', error);
        // 오류 발생 시 정지
        stopText();
    }
}

// 음성 정지
function stopText() {
    if (!speechSynthesis) return;
    
    console.log('음성 재생 정지');
    
    try {
        speechSynthesis.cancel();
        
        // 추가 정리 작업
        if (currentUtterance) {
            currentUtterance = null;
        }
        
        resetTTSButtons();
        
    } catch (error) {
        console.error('음성 정지 중 오류:', error);
        resetTTSButtons();
    }
}

// TTS 컨트롤 버튼 상태 업데이트
function updateTTSControlButtons() {
    if (!playBtn || !pauseBtn || !stopBtn) return;
    
    if (isPlaying) {
        playBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
        stopBtn.style.display = 'inline-block';
        pauseBtn.disabled = false;
        stopBtn.disabled = false;
    } else {
        playBtn.style.display = 'inline-block';
        pauseBtn.style.display = 'none';
        stopBtn.style.display = 'none';
    }
}

// TTS 진행 상황 표시
function showTTSProgress() {
    if (ttsProgress && progressText && progressBar) {
        ttsProgress.style.display = 'block';
        updateProgress();
    }
}

// TTS 진행 상황 숨김
function hideTTSProgress() {
    if (ttsProgress) {
        ttsProgress.style.display = 'none';
    }
}

// 진행 상황 업데이트
function updateProgress() {
    if (progressText && progressBar) {
        const currentProgress = currentChunkIndex + 1;
        const percentage = Math.round((currentProgress / totalChunks) * 100);
        
        progressText.textContent = `${currentProgress}/${totalChunks}`;
        progressBar.style.width = `${percentage}%`;
        
        console.log(`진행 상황: ${currentProgress}/${totalChunks} (${percentage}%)`);
    }
}

// TTS 버튼 상태 초기화
function resetTTSButtons() {
    isPlaying = false;
    isPaused = false;
    currentUtterance = null;
    currentChunkIndex = 0;
    totalChunks = 0;
    
    // 진행 상황 숨김
    hideTTSProgress();
    
    if (playBtn && pauseBtn && stopBtn) {
        playBtn.style.display = 'inline-block';
        playBtn.innerHTML = '<i class="fas fa-play"></i> 듣기';
        playBtn.disabled = false;
        pauseBtn.style.display = 'none';
        stopBtn.style.display = 'none';
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i> 일시정지';
    }
    
    updateTTSButtons();
}

// 페이지 언로드 시 음성 정지
window.addEventListener('beforeunload', function() {
    if (speechSynthesis && isPlaying) {
        speechSynthesis.cancel();
    }
});

// 탭 변경 시 음성 정지 (선택사항)
document.addEventListener('visibilitychange', function() {
    if (document.hidden && isPlaying) {
        pauseText();
    }
});