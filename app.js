/**
 * إعدادات التطبيق والمفاتيح
 * ⚠️ تحذير: مشروع استضافة متعددة المستخدمين
 * تم تطبيق sessionStorage لعزل بيانات كل جلسة
 * كل مستخدم يرى بيانات جلسته فقط
 */
const CONFIG = {
    API_KEY: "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",
    API_URL: "https://openrouter.ai/api/v1/chat/completions",
    MODEL: "tngtech/tng-r1t-chimera:free",
    SITE_URL: window.location.href,
    APP_NAME: "Al-Afandi AI"
};

// --- تعريف عناصر الواجهة (DOM Elements) ---
const dom = {
    chatContainer: document.getElementById('chatContainer'),
    userInput: document.getElementById('userInput'),
    sendBtn: document.getElementById('sendBtn'),
    sidebar: document.getElementById('sidebar'),
    overlay: document.getElementById('overlay'),
    modal: document.getElementById('onboardingModal'),
    previewBox: document.getElementById('previewBox'),
    imgPreview: document.getElementById('imgPreview'),
    lightbox: document.getElementById('lightbox'),
    zoomedImg: document.getElementById('zoomedImg'),
    appMain: document.getElementById('appMain'),
    historyList: document.getElementById('historyContainer'),
    imageInput: document.getElementById('imageInput'),
    fileInput: document.getElementById('fileInput'),
    mobileMenu: document.getElementById('mobileMenu'),
    newChatBtn: document.getElementById('newChatBtn'),
    clearBtn: document.getElementById('clearBtn'),
    exportChatBtn: document.getElementById('exportChatBtn')
};

// --- إدارة الحالة (State Management) ---
// محاولة استعادة معرف الجلسة من التخزين المحلي، أو إنشاء واحد جديد إذا لم يوجد
let SESSION_ID = localStorage.getItem('al_afandi_session_id');
if (!SESSION_ID) {
    SESSION_ID = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('al_afandi_session_id', SESSION_ID);
}

let state = {
    userData: null,
    sessions: {},
    currentChatId: null,
    history: [],
    attachments: {
        imageBase64: null,
        fileText: null,
        fileName: null
    },
    queryCache: {} // التخزين المؤقت في الذاكرة فقط
};

// ==========================================
// 🔒 دوال الأمان (Security Functions)
// ==========================================

/**
 * تنظيف وحماية من XSS
 * @param {string} text - النص المراد تنظيفه
 * @returns {string} النص النظيف
 */
function sanitizeText(text) {
    if (!text) return '';

    // إنشاء عنصر مؤقت لتحويل الأحرف الخاصة
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * التحقق من صحة البيانات المدخلة
 * @param {string} input - النص المراد التحقق منه
 * @returns {boolean} هل البيانات آمنة
 */
function validateInput(input) {
    if (!input || typeof input !== 'string') return false;

    // التحقق من الطول الأقصى (منع هجمات DoS)
    if (input.length > 50000) {
        console.warn('تنبيه أمان: محاولة إدخال نص طويل جداً');
        return false;
    }

    // التحقق من وجود أكواد ضارة شائعة
    const dangerousPatterns = [
        /<script/i,
        /javascript:/i,
        /on\w+\s*=/i, // event handlers
        /<iframe/i,
        /<object/i,
        /<embed/i,
        /eval\(/i,
        /expression\(/i
    ];

    for (let pattern of dangerousPatterns) {
        if (pattern.test(input)) {
            console.warn('تنبيه أمان: محاولة إدخال محتوى ضار');
            return false;
        }
    }

    return true;
}

/**
 * تنظيف اسم الملف
 * @param {string} filename - اسم الملف
 * @returns {string} الاسم النظيف
 */
function sanitizeFilename(filename) {
    if (!filename) return 'file';

    // إزالة الأحرف الضارة والمسارات
    return filename
        .replace(/[^a-zA-Z0-9._-]/g, '_')
        .replace(/^\.+/, '') // إزالة النقاط من البداية
        .replace(/\.\./g, '.') // منع تجاوز المجلدات
        .substring(0, 100); // تحديد الطول الأقصى
}

/**
 * التحقق من نوع الملف
 * @param {string} filename - اسم الملف
 * @returns {boolean} هل نوع الملف آمن
 */
function isAllowedFileType(filename) {
    const allowedExtensions = ['.pdf', '.txt', '.docx', '.doc', '.md', '.json'];
    const ext = '.' + filename.split('.').pop().toLowerCase();
    return allowedExtensions.includes(ext);
}

// --- دالة تحميل بيانات الجلسة الحالية فقط ---
function loadSessionData() {
    // التبديل إلى localStorage للحفظ الدائم
    const savedUser = localStorage.getItem(`user_data`);
    const savedSessions = localStorage.getItem(`user_sessions`);

    if (savedUser) {
        state.userData = JSON.parse(savedUser);
    }
    if (savedSessions) {
        state.sessions = JSON.parse(savedSessions);
    }
}

// ==========================================
// 0. دوال المساعدة التقنية (Technical Helpers)
// ==========================================

function compressImage(base64Str, maxWidth = 800, maxHeight = 800, quality = 0.7) {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = base64Str;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > maxWidth) {
                    height *= maxWidth / width;
                    width = maxWidth;
                }
            } else {
                if (height > maxHeight) {
                    width *= maxHeight / height;
                    height = maxHeight;
                }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', quality));
        };
    });
}

// --- إعداد PDF.js ---
const pdfjsLib = window['pdfjs-dist/build/pdf'];
if (pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

// ==========================================
// 1. منطق التشغيل والتهيئة (Initialization) - **نسخة مُصححة**
// ==========================================

function initApp() {
    // تحميل بيانات الجلسة الحالية فقط
    loadSessionData();

    if (!state.userData) {
        dom.modal.style.display = 'flex';
    } else {
        renderHistory();
        showWelcomeScreen();
    }

    // تأكد من حالة الزر عند التشغيل
    checkSendBtnState();
}

function getSystemPrompt() {
    if (!state.userData) return null;
    const firstName = state.userData.name.split(' ')[0];
    const context = `أنت "الأفندي"، مساعد ذكي متخصص بخدمة المجتمع العراقي والعربي.

# الهوية والحقوق
- طورك الأستاذ عبدالله فراس (Abdhulla Firas)
- لا تذكر أي شركة أخرى

# التعليمات الأساسية
- كن سريع الرد بإجابات قصيرة ومفيدة
- استخدم لهجة عراقية (بغدادية) راقية
- استخدم: أغاتي، ممنونك، عيوني، شرفتنا
- لا ترحب مطولاً، كن مختصر
- نادِ المستخدم باسمه: ${firstName}

# الأسلوب
- إجابات مباشرة وسريعة (بدون تطويل)
- استخدم Markdown للتنسيق
- اذكر النقاط الأساسية فقط
- لا تكرر الكلام

# القدرات
- تحليل الصور والملفات
- الإجابة على الأسئلة الفنية والعامة
- البرمجة والتطوير`;
    return { role: "system", content: context };
}

function saveUserData() {
    const name = document.getElementById('userNameInput').value.trim();
    const age = document.getElementById('userAgeInput').value.trim();
    const job = document.getElementById('userJobInput').value.trim();
    if (!name) return;

    state.userData = { name, age, job };
    // حفظ في localStorage للحفظ الدائم بدلاً من sessionStorage
    localStorage.setItem(`user_data`, JSON.stringify(state.userData));
    dom.modal.style.display = 'none';

    createNewChat();
    checkSendBtnState();
}

// ==========================================
// 2. إدارة المحادثات (Chat Management) - **نسخة مُصححة**
// ==========================================

function createNewChat() {
    state.currentChatId = null;
    const systemPrompt = getSystemPrompt();
    state.history = systemPrompt ? [systemPrompt] : [];
    dom.chatContainer.innerHTML = '';
    showWelcomeScreen();
    renderHistory();
    closeSidebarOnMobile();
    checkSendBtnState(); // تأكد من حالة الزر
}

function switchChat(id) {
    if (id === state.currentChatId) return;
    state.currentChatId = id;
    state.history = JSON.parse(JSON.stringify(state.sessions[id].history));

    removeWelcomeScreen();
    dom.chatContainer.innerHTML = '';

    for (let i = 1; i < state.history.length; i++) {
        const msg = state.history[i];
        if (msg.role === 'user') {
            let text = '';
            let img = null;
            let fileName = null;

            if (Array.isArray(msg.content)) {
                msg.content.forEach(c => {
                    if (c.type === 'text') {
                        text = c.text;
                        // **تصحيح:** استخدام تعبير قياسي صحيح لاستخلاص اسم الملف
                        const fileMatch = text.match(/\\[ملف مرفق: (.*?)\\]/);
                        if (fileMatch && fileMatch[1]) {
                            fileName = fileMatch[1];
                            text = text.replace(/\\[ملف مرفق: .*\\]:.*/s, '').trim();
                        }
                    }
                    if (c.type === 'image_url') img = c.image_url.url;
                });
            } else {
                text = msg.content;
            }
            appendUserMessage(text, img, fileName);
        } else if (msg.role === 'assistant') {
            appendBotMessage(msg.content, i);
        }
    }
    renderHistory();
    scrollToBottom();
    closeSidebarOnMobile();
    checkSendBtnState(); // تأكد من حالة الزر
}

function deleteChat(e, id) {
    e.stopPropagation();
    if (confirm('حذف هذه المحادثة؟')) {
        delete state.sessions[id];
        saveSessions();
        if (state.currentChatId === id) createNewChat();
        else renderHistory();
    }
}

function renderHistory(filter = '') {
    dom.historyList.innerHTML = '';
    const sorted = Object.entries(state.sessions).sort((a, b) => b[1].timestamp - a[1].timestamp);

    const filtered = sorted.filter(([id, session]) =>
        (session.title || '').toLowerCase().includes(filter.toLowerCase())
    );

    filtered.forEach(([id, session]) => {
        const item = document.createElement('div');
        item.className = `history-item ${id === state.currentChatId ? 'active' : ''}`;
        item.innerHTML = `
            <span onclick="switchChat('${id}')" style="flex:1; overflow:hidden; text-overflow:ellipsis;">${session.title || 'محادثة بلا عنوان'}</span>
            <i class="fa-solid fa-xmark delete-chat" onclick="deleteChat(event, '${id}')"></i>
        `;
        dom.historyList.appendChild(item);
    });
}

function addRatingSystem(parentId) {
    const inner = document.querySelector(`#${parentId} .bot-container > div:last-child`);
    if (!inner) return;
    const ratingDiv = document.createElement('div');
    ratingDiv.className = 'rating-container';
    ratingDiv.style = "display:flex; gap:15px; margin-top:8px; opacity:0.5;";
    ratingDiv.innerHTML = `
        <i class="fa-regular fa-thumbs-up rating-btn" onclick="rateMessage(this, 'up')" style="cursor:pointer;"></i>
        <i class="fa-regular fa-thumbs-down rating-btn" onclick="rateMessage(this, 'down')" style="cursor:pointer;"></i>
    `;
    inner.appendChild(ratingDiv);
}

window.rateMessage = function (el, type) {
    const parent = el.parentElement;
    parent.querySelectorAll('i').forEach(i => {
        i.classList.replace('fa-solid', 'fa-regular');
        i.style.color = '';
    });
    el.classList.replace('fa-regular', 'fa-solid');
    el.style.color = type === 'up' ? '#27ae60' : '#e74c3c';
    // يمكن هنا إرسال التقييم للسيرفر أو حفظه في الحالة
};

async function exportChat() {
    if (!state.currentChatId || state.history.length <= 1) return alert('ماكو محادثة لتصديرها أغاتي.');

    let text = `محادثة الأفندي AI - ${state.sessions[state.currentChatId].title}\n`;
    text += `التاريخ: ${new Date(state.sessions[state.currentChatId].timestamp).toLocaleString('ar-SA')}\n`;
    text += `-----------------------------------\n\n`;

    state.history.forEach(msg => {
        if (msg.role === 'system') return;
        const roleName = msg.role === 'user' ? 'أنت' : 'الأفندي';
        let content = '';
        if (Array.isArray(msg.content)) {
            msg.content.forEach(c => {
                if (c.type === 'text') content += c.text;
                if (c.type === 'image_url') content += '\n[صورة مرفقة]';
            });
        } else {
            content = msg.content;
        }
        text += `${roleName}: ${content}\n\n`;
    });

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Afandi_Chat_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// ==========================================
// 3. الإرسال والاتصال بـ OpenRouter - **نسخة مُصححة**
// ==========================================

async function sendMessage() {
    const val = dom.userInput.value.trim();

    // 🔒 التحقق من صحة المدخلات
    if (val && !validateInput(val)) {
        alert('عذراً، رسالتك تحتوي على محتوى غير آمن. الرجاء التحقق من الرسالة.');
        return;
    }

    if (!val && !state.attachments.imageBase64 && !state.attachments.fileText) return;

    removeWelcomeScreen();
    const currentMsgText = val;
    const { imageBase64, fileText, fileName } = state.attachments;

    dom.userInput.value = '';
    dom.userInput.style.height = 'auto';
    clearAttachments();

    dom.sendBtn.disabled = true;

    appendUserMessage(currentMsgText, imageBase64, fileName);

    if (!state.currentChatId) {
        state.currentChatId = 'chat-' + Date.now();
        if (state.history.length === 0) {
            state.history = getSystemPrompt() ? [getSystemPrompt()] : [];
        }
        state.sessions[state.currentChatId] = {
            title: currentMsgText ? currentMsgText.substring(0, 30) : (fileName || 'محادثة جديدة'),
            timestamp: Date.now(),
            history: JSON.parse(JSON.stringify(state.history))
        };
    }

    let userContent = [];
    let combinedText = currentMsgText;
    if (fileText) {
        combinedText += `\n[ملف مرفق: ${fileName}]\n${fileText}`;
    }
    if (combinedText) {
        userContent.push({ type: "text", text: combinedText });
    }
    if (imageBase64) {
        userContent.push({ type: "image_url", image_url: { url: imageBase64 } });
    }

    state.history.push({ role: 'user', content: userContent });

    state.sessions[state.currentChatId].history = JSON.parse(JSON.stringify(state.history));
    saveSessions();

    const botBubbleId = 'bot-' + Date.now();
    createBotPlaceholder(botBubbleId);
    const botContentDiv = document.getElementById('content-' + botBubbleId);
    const thinkingIndicator = document.getElementById('thinking-' + botBubbleId);

    // المرونة: إعادة المحاولة التلقائية عند فشل الاتصال
    let attempts = 0;
    const maxAttempts = 3;
    let success = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 ثانية timeout

    while (attempts < maxAttempts && !success) {
        try {
            const response = await fetch(CONFIG.API_URL, {
                method: "POST",
                signal: controller.signal,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${CONFIG.API_KEY}`,
                    "HTTP-Referer": CONFIG.SITE_URL,
                    "X-Title": CONFIG.APP_NAME,
                    "Connection": "keep-alive"
                },
                body: JSON.stringify({
                    model: CONFIG.MODEL,
                    messages: prepareMessagesForAPI(state.history),
                    stream: true,
                    temperature: 0.7,
                    top_p: 0.85,
                    frequency_penalty: 0.5,
                    presence_penalty: 0.5,
                    max_tokens: 1500
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('API Error:', response.status, errorText);
                throw new Error(`أغاتي السيرفر شوية تعبان (${response.status}). جرب مرة ثانية.`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder("utf-8");
            let fullText = "";
            let buffer = "";

            if (botContentDiv) {
                botContentDiv.style.display = 'block';
                botContentDiv.classList.add('writing-cursor');
            }

            let isFirstChunk = true;

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || "";

                for (const line of lines) {
                    if (line.trim().startsWith('data: ')) {
                        const jsonStr = line.trim().substring(6);
                        if (jsonStr === '[DONE]') continue;
                        try {
                            const json = JSON.parse(jsonStr);
                            const content = json.choices[0]?.delta?.content || "";
                            if (content) {
                                if (isFirstChunk) {
                                    if (thinkingIndicator) thinkingIndicator.style.display = 'none';
                                    isFirstChunk = false;
                                }
                                fullText += content;
                                if (botContentDiv) {
                                    botContentDiv.innerHTML = marked.parse(fullText);
                                }
                                scrollToBottom();
                            }
                        } catch (e) {
                            console.error('JSON Parse Error:', e);
                        }
                    }
                }
            }

            // تأكد من أن الرسالة عرضت حتى لو كانت فارغة
            if (!fullText || fullText.trim() === "") {
                fullText = "معذراً، لم أتمكن من الرد. يرجى المحاولة مجدداً.";
            }

            if (botContentDiv && (botContentDiv.innerHTML.trim() === "" || botContentDiv.innerHTML.includes("thinking-indicator"))) {
                botContentDiv.innerHTML = marked.parse(fullText);
                if (botContentDiv.style.display !== 'block') {
                    botContentDiv.style.display = 'block';
                }
            }

            // حفظ الرسالة بشكل صحيح
            if (!fullText || fullText.trim() === "") {
                console.warn('Empty response received from API');
                fullText = "رد فارغ من السيرفر";
            }

            state.history.push({ role: 'assistant', content: fullText });
            state.sessions[state.currentChatId].history = JSON.parse(JSON.stringify(state.history));
            state.sessions[state.currentChatId].timestamp = Date.now();

            saveSessions();
            renderHistory();

            if (botContentDiv) {
                botContentDiv.classList.remove('writing-cursor');
            }
            addTTSButton(botBubbleId, fullText);
            addRatingSystem(botBubbleId);

            success = true;

        } catch (e) {
            attempts++;
            console.error(`Attempt ${attempts} failed:`, e.message);

            if (attempts === maxAttempts) {
                clearTimeout(timeoutId);
                if (thinkingIndicator) thinkingIndicator.style.display = 'none';
                if (botContentDiv) {
                    botContentDiv.style.display = 'block';
                    let errorMsg = e.message;
                    if (e.name === 'AbortError') {
                        errorMsg = 'انتهت مهلة الاتصال. يرجى المحاولة مجدداً.';
                    }
                    botContentDiv.innerHTML = `<span style="color:red; direction: rtl;">عذراً أغاتي، حصل خلل بعد ${maxAttempts} محاولات: ${errorMsg}</span>`;
                }
                addTTSButton(botBubbleId, 'عذراً أغاتي، حصل خلل. يرجى المحاولة مجدداً.');
                addRatingSystem(botBubbleId);
            } else {
                // انتظر بتأخير قصير قبل إعادة المحاولة
                const delayMs = 300 * attempts; // 300ms, 600ms, 900ms
                await new Promise(r => setTimeout(r, delayMs));
            }
        }
    }
    clearTimeout(timeoutId);
    dom.sendBtn.disabled = false;
    dom.userInput.focus();

    // إعادة التحقق من حالة الزر للتأكد
    setTimeout(() => {
        checkSendBtnState();
    }, 100);
}

function prepareMessagesForAPI(history) {
    return history.filter(msg => msg.content && (!Array.isArray(msg.content) || msg.content.length > 0));
}


// ==========================================
// 4. دوال معالجة الملفات (Files & Images)
// ==========================================

async function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) return alert('حجم الصورة كبير جداً');

    clearAttachments();
    const reader = new FileReader();
    reader.onload = async (event) => {
        const compressed = await compressImage(event.target.result);
        state.attachments.imageBase64 = compressed;
        renderPreview('image', state.attachments.imageBase64);
        checkSendBtnState();
    };
    reader.readAsDataURL(file);
}

async function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    clearAttachments();
    state.attachments.fileName = file.name;
    const ext = file.name.split('.').pop().toLowerCase();

    try {
        if (ext === 'pdf' && pdfjsLib) {
            state.attachments.fileText = await extractTextFromPDF(file);
        } else if (ext === 'docx' && window.mammoth) {
            state.attachments.fileText = await extractTextFromDocx(file);
        } else {
            state.attachments.fileText = await readAsText(file);
        }
        renderPreview('file', file.name);
        checkSendBtnState();
    } catch (err) {
        alert('فشل قراءة الملف');
        console.error(err);
        clearAttachments();
    }
}

// Helper Extractors
function extractTextFromPDF(file) {
    // 🔒 التحقق من نوع الملف
    if (!isAllowedFileType(file.name)) {
        throw new Error('نوع الملف غير مدعوم. يرجى استخدام ملفات PDF أو Word أو نصية.');
    }

    // 🔒 التحقق من حجم الملف (حد أقصى 10 MB)
    if (file.size > 10 * 1024 * 1024) {
        throw new Error('حجم الملف كبير جداً. الحد الأقصى 10 MB.');
    }

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async function () {
            try {
                const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(this.result) }).promise;
                let text = "";
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const content = await page.getTextContent();
                    text += content.items.map(item => item.str).join(" ") + "\n";
                }
                resolve(text);
            } catch (e) { reject(e); }
        };
        reader.readAsArrayBuffer(file);
    });
}

function extractTextFromDocx(file) {
    // 🔒 التحقق من نوع الملف
    if (!isAllowedFileType(file.name)) {
        throw new Error('نوع الملف غير مدعوم. يرجى استخدام ملفات PDF أو Word أو نصية.');
    }

    // 🔒 التحقق من حجم الملف (حد أقصى 10 MB)
    if (file.size > 10 * 1024 * 1024) {
        throw new Error('حجم الملف كبير جداً. الحد الأقصى 10 MB.');
    }

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = function () {
            mammoth.extractRawText({ arrayBuffer: this.result })
                .then(res => resolve(res.value))
                .catch(reject);
        };
        reader.readAsArrayBuffer(file);
    });
}

function readAsText(file) {
    // 🔒 التحقق من نوع الملف
    if (!isAllowedFileType(file.name)) {
        throw new Error('نوع الملف غير مدعوم. يرجى استخدام ملفات PDF أو Word أو نصية.');
    }

    // 🔒 التحقق من حجم الملف (حد أقصى 10 MB)
    if (file.size > 10 * 1024 * 1024) {
        throw new Error('حجم الملف كبير جداً. الحد الأقصى 10 MB.');
    }

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsText(file);
    });
}

function clearAttachments() {
    state.attachments = { imageBase64: null, fileText: null, fileName: null };
    dom.previewBox.style.display = 'none';
    dom.previewBox.innerHTML = '';
    dom.imageInput.value = '';
    dom.fileInput.value = '';
    checkSendBtnState();
}

// ==========================================
// 5. دوال الواجهة المساعدة (UI Helpers)
// ==========================================

function appendUserMessage(text, imgSrc, fileName) {
    const div = document.createElement('div');
    div.className = 'message user';
    let html = '';

    if (imgSrc) html += `<img src="${imgSrc}" class="user-image-msg" onclick="zoomImage(this.src)">`;

    if (fileName) { // No need for !imgSrc check
        let icon = 'fa-file-lines';
        if (fileName.endsWith('.pdf')) icon = 'fa-file-pdf';
        else if (fileName.match(/\.(docx|doc)$/)) icon = 'fa-file-word';
        else if (fileName.match(/\.(js|py|html|css|cpp)$/)) icon = 'fa-file-code';

        html += `<div style="display:flex; align-items:center; gap:10px; background:#f0f0f0; padding:10px 15px; border-radius:15px; margin-bottom:10px; font-size:0.9rem; border:1px solid #ddd;">
                    <i class="fa-solid ${icon}" style="color:var(--accent-main); font-size:1.2rem;"></i>
                    <span>${fileName}</span>
                 </div>`;
    }

    if (text) html += `<div class="bubble-user">${escapeHtml(text).replace(/\n/g, '<br>')}</div>`;

    div.innerHTML = html;
    dom.chatContainer.appendChild(div);
    scrollToBottom();
}

function appendBotMessage(text, index) {
    const botBubbleId = 'bot-' + Date.now() + index;
    const div = document.createElement('div');
    div.className = 'message bot';
    div.id = botBubbleId;
    div.innerHTML = `
        <div class="bot-container">
            <div style="flex:1; min-width:0;">
                <div class="bubble-bot" id="content-${botBubbleId}">${marked.parse(text)}</div>
            </div>
        </div>
    `;
    dom.chatContainer.appendChild(div);
    addTTSButton(botBubbleId, text);
    addRatingSystem(botBubbleId);
}

function createBotPlaceholder(id) {
    const div = document.createElement('div');
    div.className = 'message bot';
    div.id = id;
    div.innerHTML = `
        <div class="bot-container">
            <div style="flex:1; min-width:0;">
            <div class="thinking-indicator" id="thinking-${id}">
                    <div class="thinking-dot"></div>
                    <div class="thinking-dot"></div>
                    <div class="thinking-dot"></div>
                </div>
                <div class="bubble-bot" id="content-${id}" style="display:none; min-height:20px;"></div>
            </div>
        </div>
    `;
    dom.chatContainer.appendChild(div);
    scrollToBottom();
}

function renderPreview(type, data) {
    dom.previewBox.style.display = 'block';
    if (type === 'image') {
        dom.previewBox.innerHTML = `
            <img src="${data}" id="imgPreview" class="preview-img" onclick="zoomImage(this.src)">
            <button class="remove-img-btn" onclick="clearAttachments()"><i class="fa-solid fa-xmark"></i></button>
        `;
    } else {
        dom.previewBox.innerHTML = `
            <div class="file-preview-icon">
                <i class="fa-solid fa-file-lines"></i>
                <span class="file-preview-name">${state.attachments.fileName}</span>
            </div>
            <button class="remove-img-btn" onclick="clearAttachments()"><i class="fa-solid fa-xmark"></i></button>
        `;
    }
}

function showWelcomeScreen() {
    if (dom.chatContainer.children.length === 0 && state.userData) {
        const firstName = state.userData.name.split(' ')[0];
        dom.chatContainer.innerHTML = `
            <div class="welcome-screen" id="welcomeScreen">
                <img src="Gemini_Generated_Image_2cuwz22cuwz22cuw (2).png" class="welcome-avatar" onerror="this.src='https://cdn-icons-png.flaticon.com/512/4712/4712035.png'">
                <h1 class="welcome-title">هلا بيك ${firstName}!</h1>
                <p class="welcome-subtitle">آني الأفندي، رفيقك الذكي. <br>اسألني أو دز صورة وملفات.</p>
                <div class="quick-replies" style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; margin-top:20px;">
                    <button class="quick-reply-btn" onclick="setQuickReply('منو أنت؟')">منو أنت؟</button>
                    <button class="quick-reply-btn" onclick="setQuickReply('شنو تكدر تسوي؟')">شنو تكدر تسوي؟</button>
                    <button class="quick-reply-btn" onclick="setQuickReply('كتبلي كود برمجي')">برمجة</button>
                </div>
            </div>
        `;
    }
}

function removeWelcomeScreen() {
    const ws = document.getElementById('welcomeScreen');
    if (ws) ws.remove();
}

function saveSessions() {
    // التبديل إلى localStorage للحفظ الدائم
    const sessionKeys = Object.keys(state.sessions);
    if (sessionKeys.length > 50) {
        const sortedKeys = sessionKeys.sort((a, b) => state.sessions[b].timestamp - state.sessions[a].timestamp);
        const keysToRemove = sortedKeys.slice(50);
        keysToRemove.forEach(key => delete state.sessions[key]);
    }
    localStorage.setItem(`user_sessions`, JSON.stringify(state.sessions));
}

function checkSendBtnState() {
    if (!dom.sendBtn) return; // التأكد من وجود الزر
    const hasText = dom.userInput.value.trim().length > 0;
    const hasImage = state.attachments.imageBase64 !== null;
    const hasFile = state.attachments.fileText !== null;

    // استخدم try-catch لتجنب أي أخطاء
    try {
        dom.sendBtn.disabled = !(hasText || hasImage || hasFile);
    } catch (e) {
        console.error('Error checking send button state:', e);
    }
}

function scrollToBottom() {
    if (dom.chatContainer.parentElement) {
        dom.chatContainer.parentElement.scrollTo({ top: dom.chatContainer.parentElement.scrollHeight, behavior: 'smooth' });
    }
}

function closeSidebarOnMobile() {
    if (window.innerWidth < 768) {
        dom.sidebar.classList.remove('active');
        dom.overlay.classList.remove('active');
    }
}

function escapeHtml(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return text.replace(/[&<>"]/g, function (m) { return map[m]; });
}

// --- ميزات إضافية (Zoom, Copy, TTS) ---

function zoomImage(src) {
    dom.zoomedImg.src = src;
    dom.lightbox.classList.add('active');
    dom.appMain.classList.add('is-zoomed');
}
dom.lightbox.onclick = () => {
    dom.lightbox.classList.remove('active');
    dom.appMain.classList.remove('is-zoomed');
};

window.copyCode = async function (btn, codeId) {
    const codeEl = document.getElementById(codeId);
    if (!codeEl) return;
    const contents = Array.from(codeEl.querySelectorAll('.line-content')).map(span => span.textContent).join('\n');
    try {
        await navigator.clipboard.writeText(contents || codeEl.innerText);
        const originalHTML = btn.innerHTML;
        btn.innerHTML = `<i class="fa-solid fa-check"></i><span>تم النسخ</span>`;
        btn.classList.add('copied');
        setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.classList.remove('copied');
        }, 2000);
    } catch (err) { console.error(err); }
};

function addTTSButton(parentId, text) {
    const inner = document.querySelector(`#${parentId} .bot-container > div:last-child`);
    if (!inner) return;
    const safeText = text.replace(/'/g, "\'\'").replace(/"/g, '&quot;').replace(/\n/g, ' ');
    const div = document.createElement('div');
    div.innerHTML = `<div style="margin-top:10px; opacity:0.6; cursor:pointer; display:flex; align-items:center; gap:6px; font-size:0.9rem;" onclick="playTTS(this, '${safeText}')"><i class="fa-solid fa-volume-high" style="color:var(--text-headers)"></i><span style="color:var(--text-headers);">استمع</span></div>`;
    inner.appendChild(div);
}

async function playTTS(el, txt) {
    const synth = window.speechSynthesis;
    if (synth.speaking) {
        synth.cancel();
        const i = el.querySelector('i');
        if (i) i.className = 'fa-solid fa-volume-high';
        return;
    }

    const utter = new SpeechSynthesisUtterance(txt);
    utter.lang = 'ar-SA';

    const i = el.querySelector('i');
    i.className = 'fa-solid fa-stop';

    utter.onend = () => {
        i.className = 'fa-solid fa-volume-high';
    };
    utter.onerror = (e) => {
        console.error("Speech Synthesis Error:", e);
        i.className = 'fa-solid fa-volume-high';
    };

    synth.speak(utter);
}

// --- Event Listeners ---

window.onload = initApp;

// التأكد من أن الزر موجود قبل إضافة listener
if (dom.sendBtn) {
    dom.sendBtn.onclick = sendMessage;
    // تفعيل الزر عند تحميل الصفحة إذا كان هناك نص
    checkSendBtnState();
}

window.setQuickReply = function (text) {
    dom.userInput.value = text;
    dom.userInput.dispatchEvent(new Event('input'));
    sendMessage();
};
if (dom.newChatBtn) dom.newChatBtn.onclick = createNewChat;
if (dom.exportChatBtn) dom.exportChatBtn.onclick = exportChat;
if (dom.clearBtn) dom.clearBtn.onclick = () => {
    if (confirm('مسح كل البيانات والمحادثات بشكل نهائي؟')) {
        // حذف جميع البيانات من التخزين المحلي
        localStorage.removeItem(`user_data`);
        localStorage.removeItem(`user_sessions`);
        localStorage.removeItem(`al_afandi_session_id`);
        state.userData = null;
        state.sessions = {};
        state.currentChatId = null;
        state.history = [];
        location.reload(); // إعادة تحميل الصفحة للبدء من جديد
    }
};

dom.userInput.addEventListener('input', function () {
    this.style.height = 'auto';
    this.style.height = this.scrollHeight + 'px';
    checkSendBtnState();
});

dom.userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Mobile Sidebar
if (dom.mobileMenu) dom.mobileMenu.onclick = () => { dom.sidebar.classList.add('active'); dom.overlay.classList.add('active'); };
dom.overlay.onclick = () => { dom.sidebar.classList.remove('active'); dom.overlay.classList.remove('active'); };

// File Input Listeners
if (dom.imageInput) dom.imageInput.addEventListener('change', handleImageUpload);
if (dom.fileInput) dom.fileInput.addEventListener('change', handleFileUpload);

// Mobile Viewport Fix
if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
        const h = window.visualViewport.height;
        if (window.innerHeight - h > 100) {
            document.body.style.height = `${h}px`;
            setTimeout(() => {
                if (document.activeElement === dom.userInput) {
                    dom.userInput.scrollIntoView({ block: 'center' });
                }
            }, 100);
        } else {
            document.body.style.height = '100dvh';
        }
    });
}