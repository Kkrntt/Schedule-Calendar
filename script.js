// =======================================================
// 📌 要素の取得と初期設定
// =======================================================
const dateInput = document.getElementById('todo-date');
const titleInput = document.getElementById('todo-title');
const colorInput = document.getElementById('todo-color');
const isWeeklyCheck = document.getElementById('is-weekly');
const addBtn = document.getElementById('add-btn');
const calendarEl = document.getElementById('calendar');
const todoList = document.getElementById('todo-list');

const exportBtn = document.getElementById('export-btn');
const qrModal = document.getElementById('qr-modal');
const qrcodeEl = document.getElementById('qrcode');
const closeQrBtn = document.getElementById('close-qr-btn');

// ⚠️ ご自身のGitHub PagesのURL（末尾に / ）を記述してください
const MY_SITE_URL = "https://kkrntt.github.io/Schedule-Calendar/"; 

// ユーザー独自のデータの読み込み
let schedules = JSON.parse(localStorage.getItem('proCalendarSchedules')) || [];
let memoList = JSON.parse(localStorage.getItem('proCalendarMemos')) || [];

// =======================================================
// 🏫 学校の固定行事データ（管理者のみコード上で編集可能）
// =======================================================
// ※ display: 'background' を指定したイベントはマス全体の背景色が塗られます
const SCHOOL_EVENTS = [
    { id: 'school-1', title: '📝 記述模試', start: '2026-08-20', color: '#2c3e50', allDay: true, isFixed: true },
    { id: 'school-2', title: '🎪 記念祭', start: '2026-08-29', end: '2026-09-01', color: '#e67e22', allDay: true, isFixed: true }, 
    { id: 'school-3', title: '📝 学力テスト', start: '2026-09-03', color: '#2c3e50', allDay: true, isFixed: true },
    { id: 'school-4', title: '✍️ 2学期中間試験', start: '2026-09-29', end: '2026-10-03', color: '#c0392b', allDay: true, isFixed: true },
    { id: 'school-5', title: '✈ アメリカ海外研修', start: '2026-10-04', end: '2026-10-12', color: '#1B3B6F', allDay: true, isFixed: true },
    { id: 'school-6', title: '🏠️ 代休', start: '2026-10-13', color: '#2c3e50', allDay: true, isFixed: true },
    { id: 'school-7', title: '📝 進研模試', start: '2026-10-24', color: '#2c3e50', allDay: true, isFixed: true },
    { id: 'school-8', title: '🧑‍🤝‍🧑 授業公開', start: '2026-10-31', color: '#e67e22', allDay: true, isFixed: true },
    { id: 'school-9', title: '🏠️ 創立記念日', start: '2026-10-15', color: '#2c3e50', allDay: true, isFixed: true },
    { id: 'school-10', title: '🏠️ 代休', start: '2026-11-18', color: '#2c3e50', allDay: true, isFixed: true },
    { id: 'school-11', title: '📝 2学期期末試験', start: '2026-11-26', end: '2026-11-28', color: '#c0392b', allDay: true, isFixed: true },
    { id: 'school-12', title: '📝 2学期期末試験', start: '2026-11-30', end: '2026-12-03', color: '#c0392b', allDay: true, isFixed: true },
    { id: 'school-13', title: '🧑‍🤝‍🧑 保護者懇談', start: '2026-12-18', color: '#009D59', allDay: true, isFixed: true },
    { id: 'school-14', title: '🧑‍🤝‍🧑 保護者懇談', start: '2026-12-21', end: '2026-12-23', color: '#009D59', allDay: true, isFixed: true },
    { id: 'school-15', title: '🏫 終業式', start: '2026-12-23', color: '#e67e22', allDay: true, isFixed: true },
    
    { id: 'school-16', title: '冬休み', start: '2026-12-24', end: '2027-01-07', color: '#65a5d5', display: 'background', isFixed: true },
    
    { id: 'school-17', title: '📝 学力テスト', start: '2027-01-07', end:'2027-01-09', color: '#c0392b', allDay: true, isFixed: true },
    { id: 'school-18', title: '📝 進研模試', start: '2027-01-15', end:'2027-01-17', color: '#c0392b', allDay: true, isFixed: true },
    { id: 'school-19', title: '📝 駿台模試', start: '2027-02-06', color: '#c0392b', allDay: true, isFixed: true }
]; 

// 日付フォーマット関数 (YYYY-MM-DD)
function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// 初期値設定
if (dateInput) dateInput.value = formatDate(new Date());

// イベントフォーマット生成関数
// 修正後の getFormattedEvents 関数
function getFormattedEvents() {
    const userEvents = schedules.map(item => {
        return {
            id: item.id,
            title: item.completed ? `✅ ${item.title}` : item.title,
            start: item.start,
            color: item.color, // 指定されたカラーコードをそのまま適用
            allDay: true
        };
    });
    return [...SCHOOL_EVENTS, ...userEvents];
}

// =======================================================
// 🗓️ FullCalendar の初期化（1回のみ実行）
// =======================================================
const calendar = new FullCalendar.Calendar(calendarEl, {
    initialView: 'dayGridMonth',
    locale: 'ja',
    events: getFormattedEvents(),
    dateClick: function(info) {
        if (dateInput) {
            dateInput.value = info.dateStr;
        }
        if (titleInput) {
            titleInput.focus();
            titleInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    },
    eventClick: function(info) {
        // 👇【ここに追加】背景色（冬休みなど）がクリックされたときは何もしない
        if (info.event.display === 'background') {
            return;
        }

        // （もとからあるコード：ここから下はそのままでOK）
        const isFixedEvent = SCHOOL_EVENTS.some(item => item.id === info.event.id);
        if (isFixedEvent) {
            alert(`「${info.event.title}」は学校の公式行事のため、変更・削除はできません。`);
            return;
        }
        const targetEvent = schedules.find(item => item.id === info.event.id);
        if (!targetEvent) return;

        if (confirm(`「${targetEvent.title}」をカレンダーから完全に削除しますか？`)) {
            deleteFromList(info.event.id);
        }
    }
});
calendar.render();

// =======================================================
// 🎯 ジャンルごとの入力候補（プリセット）切り替え機能
// =======================================================
const taskPresetsEl = document.getElementById('task-presets');

// ジャンル（カラーコード）ごとの候補リスト（学校の教材名などに自由に編集できます！）
const PRESET_OPTIONS = {
    '#e74c3c': [ // ⚠️ 課題（赤）
        '現代記述講座',
        'グランステップ',
        '数甲FG',
        '数乙FG',
        '数甲サクシード',
        '数乙サクシード',
        'Cutting Edge',
        'GE',
        '化学ワーク',
        '物理センサー'
    ],
    '#3498db': [ // 📖 予習・復習（青）
        '古文予習',
        '英コミ予習',
        'Cutting Edge',
        '論表予習',
        '精錬'
    ],
    '#9b59b6': [ // 📝 小テスト（紫）
        '漢字テスト',
        '古文単語テスト',
        'LEAP',
        'Insight',
    ],
    '#f1c40f': [ // ☕ その他（黄）
        '委員会',
        '補習',
        '面談'
    ]
};

function updatePresetList() {
    if (!colorInput || !taskPresetsEl) return;
    const selectedColor = colorInput.value;
    const options = PRESET_OPTIONS[selectedColor] || [];

    taskPresetsEl.innerHTML = '';
    options.forEach(text => {
        const option = document.createElement('option');
        option.value = text;
        taskPresetsEl.appendChild(option);
    });
}

// ジャンルを変更したときに候補リストを更新
if (colorInput) {
    colorInput.addEventListener('change', updatePresetList);
    // 初期表示時にも最初のジャンル（⚠️ 課題）の候補をセット
    updatePresetList();
}

// =======================================================
// 🔄 データ処理 & 予定の追加・削除機能
// =======================================================
addBtn.addEventListener('click', () => {
    const baseDateStr = dateInput.value;
    const title = titleInput.value.trim();
    const color = colorInput.value;
    const isWeekly = isWeeklyCheck.checked;

    if (!baseDateStr || !title) {
        alert('日付と予定を入力してください！');
        return;
    }

    if (isWeekly) {
        let currentDate = new Date(baseDateStr);
        for (let i = 0; i < 12; i++) {
            const dateString = formatDate(currentDate);
            schedules.push({
                id: String(Date.now() + i + Math.random()), 
                title: title,
                start: dateString,
                color: color, 
                allDay: true,
                completed: false 
            });
            currentDate.setDate(currentDate.getDate() + 7);
        }
    } else {
        schedules.push({
            id: String(Date.now() + Math.random()),
            title: title,
            start: baseDateStr,
            color: color, 
            allDay: true,
            completed: false
        });
    }

    saveAndRefresh();
    titleInput.value = '';
    isWeeklyCheck.checked = false;
});

function saveAndRefresh() {
    localStorage.setItem('proCalendarSchedules', JSON.stringify(schedules));
    calendar.removeAllEvents();
    calendar.addEventSource(getFormattedEvents()); 
    renderCheckList();
}

function deleteFromList(id) {
    schedules = schedules.filter(item => item.id !== id);
    saveAndRefresh();
}

function toggleComplete(id) {
    schedules = schedules.map(item => {
        if (item.id === id) item.completed = !item.completed;
        return item;
    });
    saveAndRefresh();
}


// =======================================================
// 📋 やること・チェックリスト表示
// =======================================================
let currentTab = 'week';

function renderCheckList() {
    todoList.innerHTML = '';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0); 
    
    const oneWeekLater = new Date();
    oneWeekLater.setDate(today.getDate() + 7);
    oneWeekLater.setHours(23, 59, 59, 999); 

    const allItems = [
        ...SCHOOL_EVENTS.filter(e => e.display !== 'background').map(e => ({ ...e, completed: false, isSchool: true })),
        ...schedules
    ];

    const filteredSchedules = allItems.filter(item => {
        const itemStart = new Date(item.start);
        itemStart.setHours(0, 0, 0, 0);

        let itemEnd = item.end ? new Date(item.end) : new Date(item.start);
        if (item.end) {
            itemEnd = new Date(item.end);
            itemEnd.setDate(itemEnd.getDate() - 1); 
        }
        itemEnd.setHours(23, 59, 59, 999);

        if (currentTab === 'today') {
            return itemStart <= today && itemEnd >= today;
        } else {
            return itemStart <= oneWeekLater && itemEnd >= today;
        }
    });

    const sortedSchedules = filteredSchedules.sort((a, b) => new Date(a.start) - new Date(b.start));

    if (sortedSchedules.length === 0) {
        const noTaskMsg = currentTab === 'today' ? '今日の予定はありません' : '直近1週間の予定はありません';
        todoList.innerHTML = `<li class="todo-item" style="color: #aaa; justify-content: center;">${noTaskMsg}</li>`;
        return;
    }

    window.toggleComplete = toggleComplete;

    sortedSchedules.forEach(item => {
        const li = document.createElement('li');
        li.className = 'todo-item';
        const isChecked = item.completed ? 'checked' : '';
        const textClass = item.completed ? 'completed' : '';
        const weekStr = new Date(item.start).toLocaleDateString('ja-JP', { weekday: 'short' });

        if (item.isSchool) {
            li.innerHTML = `
                <div class="todo-left">
                    <input type="checkbox" disabled>
                    <span class="task-date" style="background: #2c3e50; color: #fff;">学校行事</span>
                    <span style="border-left: 4px solid ${item.color || '#34495e'}; padding-left: 6px; font-weight: bold;">${item.title}</span>
                </div>
                <span style="font-size: 12px; color: #7f8c8d; padding-right: 5px;">固定</span>
            `;
        } else {
            li.innerHTML = `
                <div class="todo-left">
                    <input type="checkbox" ${isChecked} onchange="toggleComplete('${item.id}')">
                    <span class="task-date">${item.start}(${weekStr})</span>
                    <span class="${textClass}" style="border-left: 4px solid ${item.color}; padding-left: 6px;">${item.title}</span>
                </div>
            `;
        }
        todoList.appendChild(li);
    });
}

const tabWeekBtn = document.getElementById('tab-week');
const tabTodayBtn = document.getElementById('tab-today');

if (tabWeekBtn && tabTodayBtn) {
    tabWeekBtn.addEventListener('click', () => {
        currentTab = 'week';
        tabWeekBtn.classList.add('active');
        tabTodayBtn.classList.remove('active');
        renderCheckList();
    });

    tabTodayBtn.addEventListener('click', () => {
        currentTab = 'today';
        tabTodayBtn.classList.add('active');
        tabWeekBtn.classList.remove('active');
        renderCheckList();
    });
}


// =======================================================
// 🔗 【同期機能】予定＆メモの複合QRコード共有システム
// =======================================================
exportBtn.addEventListener('click', () => {
    const todayStr = formatDate(new Date());

    const futureSchedules = schedules.filter(item => item.start >= todayStr);

    if (futureSchedules.length === 0 && memoList.length === 0) {
        alert('共有対象（今日以降の予定またはメモ）がありません。');
        return;
    }

    try {
        const exportData = {
            s: futureSchedules.map(e => ({ i: e.id, t: e.title, d: e.start, c: e.color })),
            m: memoList.map(m => ({ i: m.id, t: m.text, c: m.completed ? 1 : 0 }))
        };

        const jsonString = JSON.stringify(exportData);
        const encoder = new TextEncoder();
        const byteArray = encoder.encode(jsonString);
        const compressed = pako.deflate(byteArray);
        
        let binary = '';
        const len = compressed.byteLength;
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(compressed[i]);
        }
        
        const base64Str = btoa(binary)
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');

        const shareUrl = `${MY_SITE_URL}?q=${base64Str}`;

        qrcodeEl.innerHTML = '';
        new QRCode(qrcodeEl, {
            text: shareUrl,
            width: 256,
            height: 256,
            colorDark : "#000000",
            colorLight : "#ffffff",
            correctLevel : QRCode.CorrectLevel.L
        });

        qrModal.style.display = 'flex';

    } catch (e) {
        alert('QRコードの作成に失敗しました。データ量が多すぎる可能性があります。');
        console.error(e);
    }
});

closeQrBtn.addEventListener('click', () => {
    qrModal.style.display = 'none';
});

function checkIncomingShare() {
    const urlParams = new URLSearchParams(window.location.search);
    const compressedBase64 = urlParams.get('q');

    if (!compressedBase64) return;

    window.history.replaceState({}, document.title, window.location.pathname);

    if (!confirm('📥 共有データ（予定・メモ）が届きました！\nあなたのカレンダーとメモ帳に同期しますか？')) {
        return;
    }

    try {
        let base64 = compressedBase64.replace(/-/g, '+').replace(/_/g, '/');
        while (base64.length % 4) { base64 += '='; }
        
        const binaryString = atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }

        const decompressed = pako.inflate(bytes);
        const decoder = new TextDecoder('utf-8');
        const jsonString = decoder.decode(decompressed);
        
        const importedData = JSON.parse(jsonString);

        let importedSchedules = [];
        let importedMemos = [];

        if (Array.isArray(importedData)) {
            importedSchedules = importedData;
        } else if (typeof importedData === 'object' && importedData !== null) {
            if (importedData.s) {
                importedSchedules = importedData.s.map(e => ({
                    id: e.i || String(Date.now() + Math.random()),
                    title: e.t,
                    start: e.d,
                    color: e.c || '#3498db',
                    allDay: true,
                    completed: false
                }));
            }
            if (importedData.m) {
                importedMemos = importedData.m.map(m => ({
                    id: m.i || 'memo-' + Date.now() + Math.random(),
                    text: m.t,
                    completed: Boolean(m.c)
                }));
            }
        }

        importedSchedules.forEach(newIn => {
            if (newIn && newIn.id) {
                const isExist = schedules.some(oldIn => oldIn.id === newIn.id);
                if (!isExist) schedules.push(newIn);
            }
        });

        importedMemos.forEach(newMemo => {
            if (newMemo && newMemo.id) {
                const isExist = memoList.some(oldMemo => oldMemo.id === newMemo.id);
                if (!isExist) memoList.push(newMemo);
            }
        });

        saveAndRefresh();
        saveAndRefreshMemos();
        alert('🎉 予定とメモの同期に成功しました！');

    } catch (e) {
        alert('データの読み込みに失敗しました。URLまたはQRコードが破損しています。');
        console.error(e);
    }
}


// =======================================================
// 🎒 持ち物・メモ帳システム
// =======================================================
const memoInput = document.getElementById('memo-input');
const memoAddBtn = document.getElementById('memo-add-btn');
const memoListEl = document.getElementById('memo-list');

if (memoAddBtn && memoInput) {
    memoAddBtn.addEventListener('click', addMemoItem);
    memoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addMemoItem();
    });
}

function addMemoItem() {
    const text = memoInput.value.trim();
    if (!text) return;

    const newMemo = {
        id: 'memo-' + Date.now(),
        text: text,
        completed: false
    };

    memoList.push(newMemo);
    saveAndRefreshMemos();
    memoInput.value = '';
}

function renderMemoList() {
    if (!memoListEl) return;
    memoListEl.innerHTML = '';

    if (memoList.length === 0) {
        memoListEl.innerHTML = '<li class="todo-item" style="color: #aaa; justify-content: center;">メモはありません</li>';
        return;
    }

    window.toggleMemoComplete = toggleMemoComplete;
    window.deleteMemo = deleteMemo;

    memoList.forEach(item => {
        const li = document.createElement('li');
        li.className = 'todo-item';
        
        const isChecked = item.completed ? 'checked' : '';
        const textClass = item.completed ? 'completed' : '';

        li.innerHTML = `
            <div class="todo-left">
                <input type="checkbox" ${isChecked} onchange="toggleMemoComplete('${item.id}')">
                <span class="${textClass}">${item.text}</span>
            </div>
            <button class="del-task-btn" onclick="deleteMemo('${item.id}')">削除</button>
        `;
        memoListEl.appendChild(li);
    });
}

function toggleMemoComplete(id) {
    memoList = memoList.map(item => {
        if (item.id === id) item.completed = !item.completed;
        return item;
    });
    saveAndRefreshMemos();
}

function deleteMemo(id) {
    memoList = memoList.filter(item => item.id !== id);
    saveAndRefreshMemos();
}

function saveAndRefreshMemos() {
    localStorage.setItem('proCalendarMemos', JSON.stringify(memoList));
    renderMemoList();
}


// =======================================================
// 🏫 クラス別時間割機能
// =======================================================
const TIMETABLE_DATA = {
    '21H': [
        ['1限', '生基', 'コミ', '世探', '論表', '数乙'],
        ['2限', '論文', '数甲', '論文', '地基', '日探'],
        ['3限', 'ＧＥ', '古探', '数乙', '数甲', 'コミ'],
        ['4限', '数乙', '日探', 'コミ', '論文', '生基'],
        ['5限', '世探', '体育', '保健', '世探', '数甲'],
        ['6限', '論表', '探究', '公共', '体育', '古探'],
        ['7限', '公共', '探究', '地基', 'HR', 'ー']
    ],

    '22H': [
        ['1限', 'ＧＥ', 'コミ', '世探', 'コミ', '論表'],
        ['2限', '世探', '数甲', '日地', '生基', '世探'],
        ['3限', '公共', '日地', '古探', '数甲', '数乙'],
        ['4限', '地基', '論文', '数乙', '公共', '論文'],
        ['5限', '論表', '体育', '保健', '論文', '数甲'],
        ['6限', '古探', '探究', 'コミ', '体育', '地基'],
        ['7限', '数乙', '探究', '生基', 'HR', 'ー']
    ],

    '23H': [
        ['1限', '論表', 'コミ', 'ＧＥ', '日地', '数乙'],
        ['2限', '古探', '数甲', '地基', '論文', '論文'],
        ['3限', '日地', '世探', '公共', '数甲', '公共'],
        ['4限', '数乙', '論文', 'コミ', '地基', '生基'],
        ['5限', '保健', '体育', '数乙', '論表', '数甲'],
        ['6限', '生基', '探究', '古探', '体育', 'コミ'],
        ['7限', '世探', '探究', '世探', 'HR', 'ー']
    ],
    
    '24H 文型': [
        ['1限', '地基', '古探', '体育', '日地', '世探'],
        ['2限', '公共', '論表', '数乙', '数乙', 'コミ'],
        ['3限', '日地', '数甲', 'コミ', '論表', '地基'],
        ['4限', 'コミ', '生基', '論文', '生基', '数甲'],
        ['5限', '論文', '世探', '世探', '古探', '論文'],
        ['6限', '数甲', '保健', '探究', 'ＧＥ', '数乙'],
        ['7限', '体育', '公共', '探究', 'HR', 'ー']
    ],
    
    '24H 理型': [
        ['1限', '論国', '古探', '体育', '物生', '理基'],
        ['2限', '公共', '論表', '数乙', '数乙', 'コミ'],
        ['3限', '物生', '数甲', 'コミ', '論表', '日地'],
        ['4限', 'コミ', '物生', '論国', '化学', '数甲'],
        ['5限', '理基', '日地', '化学', '古探', '物生'],
        ['6限', '数甲', '保健', '探究', 'ＧＥ', '数乙'],
        ['7限', '体育', '公共', '探究', 'HR', 'ー']
    ],
    
    '25H': [
        ['1限', '数甲', '数乙', '体育', '物生', '理基'],
        ['2限', '論国', '古探', '数乙', '保健', '数甲'],
        ['3限', '物生', '論表', 'コミ', '古探', '日地'],
        ['4限', 'コミ', '物生', '数甲', '論表', '公共'],
        ['5限', '理基', '日地', '化学', '数乙', '物生'],
        ['6限', 'ＧＥ', '探究', '公共', '化学', 'コミ'],
        ['7限', '体育', '探究', '論国', 'HR', 'ー']
    ],
    
    '26H': [
        ['1限', '論国', '論表', '体育', '物生', '理基'],
        ['2限', 'コミ', 'ＧＥ', '保健', '化学', '数甲'],
        ['3限', '物生', '数甲', '古探', 'コミ', '論表'],
        ['4限', '公共', '物生', '化学', '公共', '地探'],
        ['5限', '理基', '数乙', '数乙', '数乙', '物生'],
        ['6限', '数甲', '探究', 'コミ', '論国', '古探'],
        ['7限', '体育', '探究', '地探', 'HR', 'ー']
    ],

    '27H': [
        ['1限', '数乙', '化学', '数甲', '保健', '数甲'],
        ['2限', '数甲', '数乙', '体育', '物理', '公共'],
        ['3限', '論表', 'ＧＥ', '公共', '数乙', '化学'],
        ['4限', '生物', '物理', '論表', '論国', 'コミ'],
        ['5限', '論国', 'コミ', '物理', '地理', '体育'],
        ['6限', '物理', '探究', '生物', 'コミ', '古典'],
        ['7限', '地理', '探究', '古典', 'HR', 'ー']
    ],

    '28H': [
        ['1限', '数甲', '論表', '生基', '論国', '化学'],
        ['2限', '数乙', '公共', '体育', '数甲', 'コミ'],
        ['3限', '古探', '物理', 'コミ', '地探', '数乙'],
        ['4限', '地探', '論国', '物理', '論表', '公共'],
        ['5限', '物理', '数甲', '保健', 'ＧＥ', '体育'],
        ['6限', '化学', '探究', '古探', '物理', '生基'],
        ['7限', 'コミ', '探究', '数乙', 'HR', 'ー']
    ],

    '29H': [
        ['1限', '物理', '論国', '論国', '化学', '数乙'],
        ['2限', 'ＧＥ', '地理', '数甲', '数乙', '物理'],
        ['3限', '化学', '生基', '体育', '公共', '数甲'],
        ['4限', '公共', 'コミ', 'コミ', 'コミ', '論表'],
        ['5限', '古探', '数甲', '地理', '保健', '古探'],
        ['6限', '数乙', '探究', '生基', '物理', '体育'],
        ['7限', '論表', '探究', '物理', 'HR', 'ー']
    ],

    '20H': [
        ['1限', '理化', '数甲', '理物', '論国', '古探'],
        ['2限', '数乙', '理物', '論表', '理化', '数甲'],
        ['3限', '理物', '情報', '体育', '論表', '日地'],
        ['4限', '数甲', '論国', '数乙', '情報', 'コミ'],
        ['5限', '公共', '日地', 'ＳＥ', '公共', '理物'],
        ['6限', 'コミ', '保健', '理数', '数乙', '体育'],
        ['7限', '古探', 'コミ', '理数', 'HR', 'ー']
    ]
};

const classSelect = document.getElementById('class-select');
const timetableBody = document.getElementById('timetable-body');

function renderTimetable(classKey) {
    if (!timetableBody) return;
    timetableBody.innerHTML = '';

    const data = TIMETABLE_DATA[classKey] || [];

    data.forEach((row) => {
        const tr = document.createElement('tr');
        row.forEach((cellText) => {
            const td = document.createElement('td');
            td.textContent = cellText;
            tr.appendChild(td);
        });
        timetableBody.appendChild(tr);
    });
}

if (classSelect) {
    classSelect.addEventListener('change', (e) => {
        const selectedClass = e.target.value;
        renderTimetable(selectedClass);
        localStorage.setItem('selectedClass', selectedClass);
    });

    const savedClass = localStorage.getItem('selectedClass') || '24H 文型';
    classSelect.value = savedClass;
    renderTimetable(savedClass);
}

// 初期実行
renderCheckList();
renderMemoList();
checkIncomingShare();

// =======================================================
// 📖 取扱説明書モーダル制御（初回自動表示 ＆ 「？」ボタン）
// =======================================================
const guideModal = document.getElementById('guide-modal');
const helpBtn = document.getElementById('help-btn');
const closeGuideBtn = document.getElementById('close-guide-btn');
const closeGuideX = document.getElementById('close-guide-x');

function openGuideModal() {
    if (guideModal) guideModal.style.display = 'flex';
}

function closeGuideModal() {
    if (guideModal) guideModal.style.display = 'none';
    // 「一度見た」という記録をブラウザに保存
    localStorage.setItem('taskLogGuideSeen', 'true');
}

// 「？ 使い方」ボタンを押したら開く
if (helpBtn) {
    helpBtn.addEventListener('click', openGuideModal);
}

// 「OK、はじめる！」「✕」「背景クリック」で閉じる
if (closeGuideBtn) closeGuideBtn.addEventListener('click', closeGuideModal);
if (closeGuideX) closeGuideX.addEventListener('click', closeGuideModal);
if (guideModal) {
    guideModal.addEventListener('click', (e) => {
        if (e.target === guideModal) closeGuideModal();
    });
}

// 初めてのアクセス時のみ自動で開く（共有QRから開いた時は確認ダイアログを優先して邪魔しない）
const urlParamsForGuide = new URLSearchParams(window.location.search);
if (!localStorage.getItem('taskLogGuideSeen') && !urlParamsForGuide.get('q')) {
    openGuideModal();
}

// =======================================================
// 📢 お知らせ・Q&A掲示板データ（ここを書き換えると全員に反映されます）
// =======================================================
// ※ 新しいお知らせを追加するときは「LATEST_BOARD_ID」の数字を1つ増やすと、
//    みんなの画面の「📢 お知らせ」ボタンに赤い「NEW」バッジが自動で付きます！
const LATEST_BOARD_ID = 3;

const ANNOUNCEMENTS = [
    {
        date: '2026-12-03',
        tag: 'Q&A / 使い方',
        title: '「毎週繰り返す」機能について',
        body: '毎週繰り返すボタンをチェックしなければ、指定日だけに予定が入るようになっています。チェックをすると3ヶ月間同じ予定が繰り返されます。現在試しに3ヶ月単位で繰り返されるようにしているので、他の期間のほうが便利だと感じましたら、ぜびフォームでお知らせください。'
    },
    {
        date: '2026-12-03',
        tag: 'お知らせ',
        title: '20Hの時間割について',
        body: '月曜日の時間割を修正しました。誤りがあり、申し訳ございません。'
    },
    {
        date: '2026-12-08',
        tag: 'お知らせ',
        title: '日付選択について',
        body: 'カレンダー上で日付を選ぶと自動的に入力欄でその日が選ばれる機能を追加しました。'
    },
    {
        date: '2026-12-09',
        tag: 'お知らせ',
        title: '課題内容の選択について',
        body: '予定に追加する課題を入力しなくても選択できる機能を追加しました。最初にジャンルを選び、入力欄または右の▼を押すと選択肢が表示されます。選択後に更に内容を付け足すこともできます。選択肢にない場合は自由に入力できます。'
    }
];

const boardModal = document.getElementById('board-modal');
const boardBtn = document.getElementById('board-btn');
const closeBoardBtn = document.getElementById('close-board-btn');
const closeBoardX = document.getElementById('close-board-x');
const boardListEl = document.getElementById('board-list');
const boardBadge = document.getElementById('board-badge');

function renderBoard() {
    if (!boardListEl) return;
    boardListEl.innerHTML = '';

    ANNOUNCEMENTS.forEach(item => {
        const div = document.createElement('div');
        div.className = 'board-item';
        div.innerHTML = `
            <div class="board-meta">
                <span class="board-tag">${item.tag}</span>
                <span>${item.date}</span>
            </div>
            <div class="board-title">${item.title}</div>
            <div class="board-body">${item.body}</div>
        `;
        boardListEl.appendChild(div);
    });
}

// 未読の最新お知らせがあれば「NEW」バッジを表示
if (boardBadge) {
    const seenBoardId = Number(localStorage.getItem('taskLogSeenBoardId') || 0);
    if (LATEST_BOARD_ID > seenBoardId) {
        boardBadge.style.display = 'inline-block';
    }
}

if (boardBtn) {
    boardBtn.addEventListener('click', () => {
        renderBoard();
        if (boardModal) boardModal.style.display = 'flex';
        // 開いたら既読にしてNEWバッジを消す
        localStorage.setItem('taskLogSeenBoardId', String(LATEST_BOARD_ID));
        if (boardBadge) boardBadge.style.display = 'none';
    });
}

if (closeBoardBtn) closeBoardBtn.addEventListener('click', () => boardModal.style.display = 'none');
if (closeBoardX) closeBoardX.addEventListener('click', () => boardModal.style.display = 'none');
if (boardModal) {
    boardModal.addEventListener('click', (e) => {
        if (e.target === boardModal) boardModal.style.display = 'none';
    });
}