import {language} from './i18n.js';
// Navigation labels for the guide; feature descriptions reuse the app catalogs.
const labels={
vi:['Chào mừng đến với Tourney','Bỏ qua','Tiếp','Trước','Hướng dẫn sử dụng','Hoàn tất','Bắt đầu hướng dẫn'],
en:['Welcome to Tourney','Skip','Next','Back','Getting started','Done','Start tutorial'],
de:['Willkommen bei Tourney','Überspringen','Weiter','Zurück','Erste Schritte','Fertig','Tutorial starten'],
es:['Te damos la bienvenida a Tourney','Omitir','Siguiente','Atrás','Primeros pasos','Listo','Iniciar tutorial'],
fr:['Bienvenue sur Tourney','Passer','Suivant','Retour','Premiers pas','Terminé','Lancer le tutoriel'],
it:['Benvenuto su Tourney','Salta','Avanti','Indietro','Per iniziare','Fine','Avvia tutorial'],
pt:['Bem-vindo ao Tourney','Pular','Próximo','Voltar','Primeiros passos','Concluir','Iniciar tutorial'],
nl:['Welkom bij Tourney','Overslaan','Volgende','Terug','Aan de slag','Klaar','Start uitleg'],
pl:['Witaj w Tourney','Pomiń','Dalej','Wstecz','Pierwsze kroki','Gotowe','Rozpocznij samouczek'],
ru:['Добро пожаловать в Tourney','Пропустить','Далее','Назад','Начало работы','Готово','Начать обучение'],
uk:['Вітаємо в Tourney','Пропустити','Далі','Назад','Початок роботи','Готово','Почати навчання'],
sv:['Välkommen till Tourney','Hoppa över','Nästa','Tillbaka','Kom igång','Klart','Starta guiden'],
tr:['Tourney’e hoş geldiniz','Atla','İleri','Geri','Başlarken','Bitti','Öğreticiyi başlat'],
ar:['مرحبًا بك في Tourney','تخطي','التالي','السابق','بدء الاستخدام','تم','بدء الدليل'],
hi:['Tourney में आपका स्वागत है','छोड़ें','आगे','पीछे','शुरुआत करें','पूरा हुआ','ट्यूटोरियल शुरू करें'],
id:['Selamat datang di Tourney','Lewati','Lanjut','Kembali','Memulai','Selesai','Mulai panduan'],
ms:['Selamat datang ke Tourney','Langkau','Seterusnya','Kembali','Bermula','Selesai','Mulakan panduan'],
th:['ยินดีต้อนรับสู่ Tourney','ข้าม','ถัดไป','ย้อนกลับ','เริ่มต้นใช้งาน','เสร็จสิ้น','เริ่มบทแนะนำ'],
ja:['Tourneyへようこそ','スキップ','次へ','戻る','使い方','完了','ガイドを開始'],
ko:['Tourney에 오신 것을 환영합니다','건너뛰기','다음','이전','시작하기','완료','가이드 시작'],
'zh-Hans':['欢迎使用 Tourney','跳过','下一步','上一步','使用指南','完成','开始引导'],
'zh-Hant':['歡迎使用 Tourney','略過','下一步','上一步','使用指南','完成','開始引導']
};
export function onboardingText(key){const base={'en-IN':'en','es-MX':'es','pt-BR':'pt'}[language]||language;return (labels[base]||labels.en)[['welcome','skip','next','back','help','done','start'].indexOf(key)]||key;}
