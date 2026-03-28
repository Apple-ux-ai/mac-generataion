const fs = require('fs');
const path = require('path');

const localesDir = path.join(__dirname, '../src/locales');
const en = JSON.parse(fs.readFileSync(path.join(localesDir, 'en-US.json'), 'utf8'));

// Map: English value -> { pt-BR, vi, th, uk }
const T = (pt, vi, th, uk) => ({ pt, vi, th, uk });

const translations = {
  'Back to Toolbox': T('Voltar à Caixa de Ferramentas', 'Quay lại Bộ công cụ', 'กลับไปกล่องเครื่องมือ', 'Назад до набору інструментів'),
  'Tool Detail': T('Detalhe da Ferramenta', 'Chi tiết công cụ', 'รายละเอียดเครื่องมือ', 'Деталі інструмента'),
  'Welcome': T('Bem-vindo', 'Chào mừng', 'ยินดีต้อนรับ', 'Ласкаво просимо'),
  'Custom Software': T('Software Personalizado', 'Phần mềm tùy chỉnh', 'ซอฟต์แวร์กำหนดเอง', 'Власне ПЗ'),
  'Module in development...': T('Módulo em desenvolvimento...', 'Mô-đun đang phát triển...', 'โมดูลกำลังพัฒนา...', 'Модуль у розробці...'),
  'Home': T('Início', 'Trang chủ', 'หน้าแรก', 'Головна'),
  'Tools': T('Ferramentas', 'Công cụ', 'เครื่องมือ', 'Інструменти'),
  'Random Password': T('Senha Aleatória', 'Mật khẩu ngẫu nhiên', 'รหัสผ่านสุ่ม', 'Випадковий пароль'),
  'GUID Generator': T('Gerador de GUID', 'Trình tạo GUID', 'ตัวสร้าง GUID', 'Генератор GUID'),
  'UUID Generator': T('Gerador de UUID', 'Trình tạo UUID', 'ตัวสร้าง UUID', 'Генератор UUID'),
  'Random MAC Address': T('Endereço MAC Aleatório', 'Địa chỉ MAC ngẫu nhiên', 'ที่อยู่ MAC สุ่ม', 'Випадкова MAC-адреса'),
  'Random Number': T('Número Aleatório', 'Số ngẫu nhiên', 'ตัวเลขสุ่ม', 'Випадкове число'),
  'Barcode Generator': T('Gerador de Código de Barras', 'Trình tạo mã vạch', 'ตัวสร้างบาร์โค้ด', 'Генератор штрих-кодів'),
  'Name Generator': T('Gerador de Nomes', 'Trình tạo tên', 'ตัวสร้างชื่อ', 'Генератор імен'),
  'Ancient Name Generator': T('Gerador de Nomes Antigos', 'Trình tạo tên cổ', 'ตัวสร้างชื่อโบราณ', 'Генератор давніх імен'),
  'Random IP Generator': T('Gerador de IP Aleatório', 'Trình tạo IP ngẫu nhiên', 'ตัวสร้าง IP สุ่ม', 'Генератор випадкових IP'),
  'CSR Generator & Viewer': T('Gerador e Visualizador de CSR', 'Trình tạo và xem CSR', 'ตัวสร้างและดู CSR', 'Генератор та переглядач CSR'),
  'Directory Tree': T('Árvore de Diretórios', 'Cây thư mục', 'ต้นไม้ไดเรกทอรี', 'Дерево каталогів'),
  'Open Toolbox': T('Abrir Caixa de Ferramentas', 'Mở Bộ công cụ', 'เปิดกล่องเครื่องมือ', 'Відкрити набір інструментів'),
  'All Tools': T('Todas as Ferramentas', 'Tất cả công cụ', 'เครื่องมือทั้งหมด', 'Усі інструменти'),
  'Overview': T('Visão Geral', 'Tổng quan', 'ภาพรวม', 'Огляд'),
  'A lightweight, all-in-one toolkit for developers, security practitioners, and office workers.': T('Um kit de ferramentas leve e completo para desenvolvedores, profissionais de segurança e usuários de escritório.', 'Bộ công cụ nhẹ, all-in-one cho nhà phát triển, chuyên gia bảo mật và nhân viên văn phòng.', 'ชุดเครื่องมือน้ำหนักเบาอเนกประสงค์สำหรับนักพัฒนา ผู้เชี่ยวชาญด้านความปลอดภัย และพนักงานออฟฟิศ', 'Легкий універсальний набір інструментів для розробників, фахівців безпеки та офісних працівників.'),
  'Features': T('Recursos', 'Tính năng', 'คุณสมบัติ', 'Можливості'),
  '11 essential tools: passwords, identifiers, network utilities, and creative naming.': T('11 ferramentas essenciais: senhas, identificadores, utilitários de rede e nomenclatura criativa.', '11 công cụ thiết yếu: mật khẩu, định danh, tiện ích mạng và đặt tên sáng tạo.', '11 เครื่องมือสำคัญ: รหัสผ่าน ตัวระบุ ยูทิลิตี้เครือข่าย และการตั้งชื่อ', '11 важливих інструментів: паролі, ідентифікатори, мережеві утиліти та творче іменування.'),
  'Tech': T('Tecnologia', 'Công nghệ', 'เทคโนโลยี', 'Технології'),
  'Built with React and TypeScript. All processing is local; your data never leaves your device.': T('Desenvolvido com React e TypeScript. Todo o processamento é local; seus dados nunca saem do seu dispositivo.', 'Xây dựng bằng React và TypeScript. Mọi xử lý đều local; dữ liệu của bạn không rời thiết bị.', 'สร้างด้วย React และ TypeScript การประมวลผลทั้งหมดเป็นแบบท้องถิ่น ข้อมูลของคุณไม่ออกจากอุปกรณ์', 'Побудовано на React та TypeScript. Уся обробка локальна; ваші дані не залишають пристрій.'),
  'Experience': T('Experiência', 'Trải nghiệm', 'ประสบการณ์', 'Досвід'),
  'Responsive layout with full mobile support for a smooth experience.': T('Layout responsivo com suporte total a dispositivos móveis para uma experiência fluida.', 'Bố cục responsive, hỗ trợ đầy đủ mobile cho trải nghiệm mượt mà.', 'เลย์เอาต์ตอบสนอง รองรับมือถือเต็มรูปแบบ สำหรับประสบการณ์ที่ลื่นไหล', 'Адаптивна верстка з повною підтримкою мобільних для плавного досвіду.'),
  'Development & Debug': T('Desenvolvimento e Depuração', 'Phát triển và Gỡ lỗi', 'พัฒนาและดีบัก', 'Розробка та налагодження'),
  'Password & Security': T('Senha e Segurança', 'Mật khẩu và Bảo mật', 'รหัสผ่านและความปลอดภัย', 'Пароль та безпека'),
  'Network Testing': T('Teste de Rede', 'Kiểm tra mạng', 'การทดสอบเครือข่าย', 'Тестування мережі'),
  'Naming & Copy': T('Nomenclatura e Cópia', 'Đặt tên và Sao chép', 'การตั้งชื่อและคัดลอก', 'Іменування та копіювання'),
  'File & Directory': T('Arquivo e Diretório', 'Tệp và Thư mục', 'ไฟล์และไดเรกทอรี', 'Файл та каталог'),
  'Security & Identifiers': T('Segurança e Identificadores', 'Bảo mật và Định danh', 'ความปลอดภัยและตัวระบุ', 'Безпека та ідентифікатори'),
  'Network & Dev': T('Rede e Desenvolvimento', 'Mạng và Phát triển', 'เครือข่ายและพัฒนา', 'Мережа та розробка'),
  'Data & Naming': T('Dados e Nomenclatura', 'Dữ liệu và Đặt tên', 'ข้อมูลและการตั้งชื่อ', 'Дані та іменування'),
  'Strong random password generator': T('Gerador de senhas aleatórias fortes', 'Trình tạo mật khẩu ngẫu nhiên mạnh', 'ตัวสร้างรหัสผ่านสุ่มที่แข็งแกร่ง', 'Генератор надійних випадкових паролів'),
  'Standard 128-bit unique identifier': T('Identificador único padrão de 128 bits', 'Định danh duy nhất 128 bit chuẩn', 'ตัวระบุเฉพาะ 128 บิตมาตรฐาน', 'Стандартний 128-бітний унікальний ідентифікатор'),
  'RFC standard unique identifier': T('Identificador único padrão RFC', 'Định danh duy nhất chuẩn RFC', 'ตัวระบุเฉพาะมาตรฐาน RFC', 'Унікальний ідентифікатор стандарту RFC'),
  'Parse and view SSL certificate requests': T('Analisar e visualizar solicitações de certificado SSL', 'Phân tích và xem yêu cầu chứng chỉ SSL', 'แยกวิเคราะห์และดูคำขอใบรับรอง SSL', 'Розбір і перегляд запитів сертифікатів SSL'),
  'Virtual network interface address': T('Endereço de interface de rede virtual', 'Địa chỉ giao diện mạng ảo', 'ที่อยู่อินเทอร์เฟซเครือข่ายเสมือน', 'Адреса віртуального мережевого інтерфейсу'),
  'IPv4/IPv6 address generator': T('Gerador de endereços IPv4/IPv6', 'Trình tạo địa chỉ IPv4/IPv6', 'ตัวสร้างที่อยู่ IPv4/IPv6', 'Генератор адрес IPv4/IPv6'),
  'One-dimensional barcodes in multiple formats': T('Códigos de barras unidimensionais em vários formatos', 'Mã vạch một chiều nhiều định dạng', 'บาร์โค้ดหนึ่งมิติหลายรูปแบบ', 'Одновимірні штрих-коди у різних форматах'),
  'Visualize folder structure': T('Visualizar estrutura de pastas', 'Hiển thị cấu trúc thư mục', 'แสดงโครงสร้างโฟลเดอร์', 'Візуалізація структури папок'),
  'High-quality pseudo-random numbers': T('Números pseudoaleatórios de alta qualidade', 'Số giả ngẫu nhiên chất lượng cao', 'ตัวเลขสุ่มเทียมคุณภาพสูง', 'Високоякісні псевдовипадкові числа'),
  'Random names in various styles': T('Nomes aleatórios em vários estilos', 'Tên ngẫu nhiên nhiều phong cách', 'ชื่อสุ่มหลากหลายสไตล์', 'Випадкові імена у різних стилях'),
  'Traditional-style name generator': T('Gerador de nomes em estilo tradicional', 'Trình tạo tên phong cách truyền thống', 'ตัวสร้างชื่อสไตล์ดั้งเดิม', 'Генератор імен у традиційному стилі'),
  'Check for Updates': T('Verificar Atualizações', 'Kiểm tra cập nhật', 'ตรวจสอบการอัปเดต', 'Перевірити оновлення'),
  'Login': T('Entrar', 'Đăng nhập', 'เข้าสู่ระบบ', 'Увійти'),
  'Login / Register': T('Entrar / Registrar', 'Đăng nhập / Đăng ký', 'เข้าสู่ระบบ / ลงทะเบียน', 'Увійти / Реєстрація'),
  'Logout': T('Sair', 'Đăng xuất', 'ออกจากระบบ', 'Вийти'),
  'Please complete login in browser...': T('Conclua o login no navegador...', 'Vui lòng hoàn tất đăng nhập trên trình duyệt...', 'กรุณาเข้าสู่ระบบในเบราว์เซอร์...', 'Завершіть вхід у браузері...'),
  'Login successful!': T('Login realizado com sucesso!', 'Đăng nhập thành công!', 'เข้าสู่ระบบสำเร็จ!', 'Вхід виконано!'),
  'Login cancelled': T('Login cancelado', 'Đăng nhập đã hủy', 'ยกเลิกการเข้าสู่ระบบ', 'Вхід скасовано'),
  'Login timeout, please try again': T('Tempo de login esgotado, tente novamente', 'Hết thời gian đăng nhập, vui lòng thử lại', 'หมดเวลาการเข้าสู่ระบบ กรุณาลองอีกครั้ง', 'Час входу вийшов, спробуйте знову'),
  'Login failed': T('Falha no login', 'Đăng nhập thất bại', 'เข้าสู่ระบบล้มเหลว', 'Помилка входу'),
  'Cancel': T('Cancelar', 'Hủy', 'ยกเลิก', 'Скасувати'),
  'Logging in': T('Entrando', 'Đang đăng nhập', 'กำลังเข้าสู่ระบบ', 'Вхід'),
  'Please complete login in your browser...': T('Conclua o login no seu navegador...', 'Vui lòng hoàn tất đăng nhập trên trình duyệt...', 'กรุณาเข้าสู่ระบบในเบราว์เซอร์...', 'Завершіть вхід у браузері...'),
  'User': T('Usuário', 'Người dùng', 'ผู้ใช้', 'Користувач'),
  'Logged out': T('Desconectado', 'Đã đăng xuất', 'ออกจากระบบแล้ว', 'Вийдено'),
  'Failed to get custom link': T('Falha ao obter link personalizado', 'Không lấy được liên kết tùy chỉnh', 'ไม่สามารถดึงลิงก์ที่กำหนดเอง', 'Не вдалося отримати власне посилання'),
};

function deepMap(obj, fn) {
  if (typeof obj === 'string') return fn(obj);
  if (Array.isArray(obj)) return obj.map((v) => deepMap(v, fn));
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const k of Object.keys(obj)) out[k] = deepMap(obj[k], fn);
    return out;
  }
  return obj;
}

const locales = ['pt-BR', 'vi', 'th', 'uk'];
const localeIndex = { 'pt-BR': 0, vi: 1, th: 2, uk: 3 };

for (const loc of locales) {
  const idx = localeIndex[loc];
  const translated = deepMap(en, (val) => {
    if (typeof val !== 'string') return val;
    const t = translations[val];
    return t ? t[['pt', 'vi', 'th', 'uk'][idx]] : val;
  });
  const outPath = path.join(localesDir, loc === 'pt-BR' ? 'pt-BR.json' : `${loc}.json`);
  fs.writeFileSync(outPath, JSON.stringify(translated), 'utf8');
  console.log('Written', outPath);
}

console.log('Done. Add more keys to translations for complete coverage.');
