import {language} from './i18n.js';
const level={
vi:'Nhập trình độ của VĐV, ví dụ 3.5. Có thể để trống nếu chưa có đánh giá.',
en:'Enter the player’s skill level, for example 3.5. Leave blank if no rating is available.',
de:'Spielstärke eintragen, z. B. 3.5. Ohne Einstufung kann das Feld leer bleiben.',
es:'Introduce el nivel del jugador, por ejemplo 3.5. Déjalo vacío si no tiene clasificación.',
fr:'Indiquez le niveau du joueur, par exemple 3.5. Laissez vide si aucun classement n’est disponible.',
it:'Inserisci il livello del giocatore, ad esempio 3.5. Lascia vuoto se non è disponibile.',
pt:'Informe o nível do jogador, por exemplo 3.5. Deixe em branco se não houver avaliação.',
nl:'Vul het niveau van de speler in, bijvoorbeeld 3.5. Laat leeg als er geen beoordeling is.',
pl:'Podaj poziom zawodnika, np. 3.5. Zostaw puste, jeśli nie ma oceny.',
ru:'Укажите уровень игрока, например 3.5. Если оценки нет, оставьте поле пустым.',
uk:'Вкажіть рівень гравця, наприклад 3.5. Якщо оцінки немає, залиште поле порожнім.',
sv:'Ange spelarens nivå, till exempel 3.5. Lämna tomt om bedömning saknas.',
tr:'Oyuncunun seviyesini girin, örneğin 3.5. Derecelendirme yoksa boş bırakın.',
ar:'أدخل مستوى اللاعب، مثل 3.5. اترك الحقل فارغًا إذا لم يتوفر تقييم.',
hi:'खिलाड़ी का कौशल स्तर दर्ज करें, जैसे 3.5। रेटिंग उपलब्ध न हो तो खाली छोड़ें।',
id:'Masukkan tingkat kemampuan pemain, misalnya 3.5. Kosongkan jika belum ada penilaian.',
ms:'Masukkan tahap kemahiran pemain, contohnya 3.5. Biarkan kosong jika tiada penilaian.',
th:'ระบุระดับฝีมือของผู้เล่น เช่น 3.5 เว้นว่างได้หากยังไม่มีการประเมิน',
ja:'選手のスキルレベル（例：3.5）を入力します。評価がない場合は空欄にできます。',
ko:'선수의 실력 수준(예: 3.5)을 입력하세요. 평가가 없으면 비워 두세요.',
'zh-Hans':'填写选手的技术等级，例如 3.5。暂无评级时可留空。',
'zh-Hant':'填寫選手的技術等級，例如 3.5。暫無評級時可留空。'
};
export function levelHelp(){return level[{'en-IN':'en','es-MX':'es','pt-BR':'pt'}[language]||language]||level.en;}
