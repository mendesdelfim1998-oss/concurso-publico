import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'candidaturas.json');
const PORT = Number(process.env.PORT) || 3010;

const DEFAULT_DB = {
  vagas: [
    { id: 1, title: 'Técnico(a) Administrativo(a)', area: 'Administração', location: 'Bissau', vacancies: 2, deadline: '2026-12-31', status: 'Aberto', image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80', description: 'Apoio administrativo, organização de processos, atendimento e arquivo documental.', requirements: ['Ensino médio ou superior', 'Conhecimentos de informática', 'Boa comunicação', 'Organização e responsabilidade'], documents: ['Fotografia tipo passe', 'BI ou Passaporte', 'Currículo Vitae (CV)', 'Certificados de habilitações'] },
    { id: 2, title: 'Assistente de Educação', area: 'Educação', location: 'Regiões', vacancies: 3, deadline: '2026-12-31', status: 'Aberto', image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80', description: 'Apoio a atividades educativas, alfabetização e acompanhamento comunitário.', requirements: ['12.º ano ou equivalente', 'Experiência em educação ou trabalho comunitário', 'Boa comunicação', 'Disponibilidade para campo'], documents: ['Fotografia tipo passe', 'BI ou Passaporte', 'Currículo Vitae (CV)', 'Certificados de habilitações'] },
    { id: 3, title: 'Agente de Saúde Comunitária', area: 'Saúde', location: 'Regiões', vacancies: 2, deadline: '2026-12-31', status: 'Aberto', image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80', description: 'Apoio em sensibilização, promoção de saúde e acompanhamento básico comunitário.', requirements: ['Formação em saúde ou área afim', 'Experiência comunitária', 'Trabalho em equipa', 'Disponibilidade para deslocações'], documents: ['Fotografia tipo passe', 'BI ou Passaporte', 'Currículo Vitae (CV)', 'Certificados de habilitações'] },
    { id: 4, title: 'Técnico(a) de Digitalização de Documentos', area: 'Digitalização e Arquivo Digital', location: 'Bissau / Regiões', vacancies: 45, deadline: '2026-12-05', deadlineStart: '2026-11-30', status: 'Aberto', image: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=900&q=80', description: 'Responsável por digitalizar documentos em papel para formato digital, organizar ficheiros, garantir qualidade das digitalizações e apoiar a gestão do arquivo digital.', requirements: ['Ensino médio ou equivalente', 'Conhecimentos básicos de informática', 'Capacidade de usar scanner/impressora multifunções', 'Atenção ao detalhe e organização', 'Responsabilidade e confidencialidade com documentos'], documents: ['Fotografia tipo passe', 'BI ou Passaporte', 'Currículo Vitae (CV)', 'Certificados de habilitações'] },
    { id: 5, title: 'Engenheiro(a) de Dados', area: 'Tecnologias de Informação', location: 'Bissau / Remoto', vacancies: 3, deadline: '2026-12-31', status: 'Aberto', image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80', description: 'Responsável por estruturar pipelines de dados, organizar bases de dados, criar relatórios e apoiar decisões com informação confiável.', requirements: ['Licenciatura em Informática, Engenharia ou área afim', 'Conhecimentos em SQL e análise de dados', 'Experiência com ETL, dashboards ou bases de dados', 'Atenção ao detalhe e pensamento analítico'], documents: ['Fotografia tipo passe', 'BI ou Passaporte', 'Currículo Vitae (CV)', 'Certificados de habilitações'] },
    { id: 6, title: 'Desenvolvedor(a) de Software', area: 'Tecnologias de Informação', location: 'Bissau / Remoto', vacancies: 3, deadline: '2026-12-31', status: 'Aberto', image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=80', description: 'Desenvolvimento e manutenção de aplicações web, integração de sistemas e suporte técnico a soluções digitais.', requirements: ['Formação em programação ou engenharia de software', 'Conhecimentos em HTML, CSS, JavaScript ou frameworks', 'Capacidade de trabalhar em equipa', 'Boa resolução de problemas'], documents: ['Fotografia tipo passe', 'BI ou Passaporte', 'Currículo Vitae (CV)', 'Certificados de habilitações'] },
    { id: 7, title: 'Técnico(a) de Suporte e Redes', area: 'Tecnologias de Informação', location: 'Bissau / Regiões', vacancies: 3, deadline: '2026-12-31', status: 'Aberto', image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=900&q=80', description: 'Suporte técnico a utilizadores, manutenção de equipamentos, redes e sistemas informáticos.', requirements: ['Formação técnica em informática ou redes', 'Conhecimentos de hardware, software e redes', 'Boa capacidade de diagnóstico e suporte', 'Disponibilidade para atendimento presencial'], documents: ['Fotografia tipo passe', 'BI ou Passaporte', 'Currículo Vitae (CV)', 'Certificados de habilitações'] }
  ],
  candidaturas: [],
  users: [],
  sessions: []
};

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), 'utf8');
}
function loadDb() {
  ensureDb();
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    return {
      vagas: Array.isArray(parsed.vagas) ? parsed.vagas : DEFAULT_DB.vagas,
      candidaturas: Array.isArray(parsed.candidaturas) ? parsed.candidaturas : [],
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : []
    };
  } catch { return JSON.parse(JSON.stringify(DEFAULT_DB)); }
}
function saveDb(db) { ensureDb(); fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8'); }
function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; if (data.length > 25 * 1024 * 1024) { reject(new Error('Payload demasiado grande')); req.destroy(); } });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}
function safeParseJson(raw) {
  try { return JSON.parse(raw || '{}'); } catch { return null; }
}
function contentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return ({ '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml' })[ext] || 'application/octet-stream';
}
function isAllowedFile(dataUrl, allowed) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return false;
  const mime = dataUrl.slice(5, dataUrl.indexOf(';')).toLowerCase();
  return allowed.includes(mime);
}
function approxBase64Bytes(dataUrl) {
  if (typeof dataUrl !== 'string') return 0;
  const idx = dataUrl.indexOf(',');
  const b64 = idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
  return Math.floor((b64.length * 3) / 4);
}
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const check = crypto.scryptSync(password, salt, 64).toString('hex');
  try { return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(check, 'hex')); } catch { return false; }
}
function makeToken() { return crypto.randomBytes(32).toString('hex'); }
function getAuthUser(req, db) {
  const auth = String(req.headers.authorization || '');
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;
  const session = db.sessions.find(s => s.token === token);
  if (!session) return null;
  const user = db.users.find(u => Number(u.id) === Number(session.userId));
  if (!user) return null;
  return { user, token, session };
}

const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL || 'mendesdelfim1998@gmail.com';
async function sendNotificationEmail(subject, text) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    console.log('[EMAIL SKIPPED - SMTP não configurado]', subject, text);
    return { ok: false, skipped: true };
  }
  try {
    const transporter = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
    await transporter.sendMail({ from: `"Candidatura Online" <${user}>`, to: NOTIFY_EMAIL, subject, text });
    console.log('[EMAIL SENT]', subject);
    return { ok: true };
  } catch (e) {
    console.error('[EMAIL ERROR]', e.message);
    return { ok: false, error: e.message };
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'GET' && url.pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, service: 'candidatura-online', time: new Date().toISOString() });
    }

    if (req.method === 'GET' && url.pathname === '/api/vagas') {
      const db = loadDb();
      return sendJson(res, 200, db.vagas.filter(v => v.status === 'Aberto'));
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/register') {
      const body = safeParseJson(await readBody(req));
      if (!body) return sendJson(res, 400, { success: false, message: 'Pedido JSON inválido.' });
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (name.length < 3) return sendJson(res, 400, { success: false, message: 'Nome deve ter pelo menos 3 caracteres.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return sendJson(res, 400, { success: false, message: 'Email inválido.' });
      if (password.length < 6) return sendJson(res, 400, { success: false, message: 'A palavra-passe deve ter pelo menos 6 caracteres.' });
      const db = loadDb();
      if (db.users.some(u => String(u.email).toLowerCase() === email)) return sendJson(res, 409, { success: false, message: 'Já existe uma conta com este email.' });
      const user = { id: db.users.length ? Math.max(...db.users.map(u => Number(u.id)||0)) + 1 : 1, name, email, passwordHash: hashPassword(password), createdAt: new Date().toISOString() };
      db.users.push(user);
      saveDb(db);
      await sendNotificationEmail(
        `[Candidatura Online] Novo registo: ${name}`,
        `Novo utilizador registado no portal.\n\nNome: ${name}\nEmail: ${email}\nData: ${user.createdAt}\n`
      );
      return sendJson(res, 201, { success: true, message: 'Conta criada com sucesso. Agora faça login.' });
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/login') {
      const body = safeParseJson(await readBody(req));
      if (!body) return sendJson(res, 400, { success: false, message: 'Pedido JSON inválido.' });
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const db = loadDb();
      const user = db.users.find(u => String(u.email).toLowerCase() === email);
      if (!user || !verifyPassword(password, user.passwordHash)) return sendJson(res, 401, { success: false, message: 'Email ou palavra-passe incorretos.' });
      const token = makeToken();
      db.sessions.push({ token, userId: user.id, createdAt: new Date().toISOString() });
      saveDb(db);
      return sendJson(res, 200, { success: true, token, user: { id: user.id, name: user.name, email: user.email } });
    }

    if (req.method === 'GET' && url.pathname === '/api/auth/me') {
      const db = loadDb();
      const auth = getAuthUser(req, db);
      if (!auth) return sendJson(res, 401, { success: false, message: 'Não autenticado.' });
      return sendJson(res, 200, { success: true, user: { id: auth.user.id, name: auth.user.name, email: auth.user.email } });
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/logout') {
      const db = loadDb();
      const auth = getAuthUser(req, db);
      if (auth) { db.sessions = db.sessions.filter(s => s.token !== auth.token); saveDb(db); }
      return sendJson(res, 200, { success: true });
    }

    if (req.method === 'GET' && url.pathname === '/api/minhas-candidaturas') {
      const db = loadDb();
      const auth = getAuthUser(req, db);
      if (!auth) return sendJson(res, 401, { success: false, message: 'Faça login para continuar.' });
      const mine = db.candidaturas.filter(c => Number(c.userId) === Number(auth.user.id)).map(c => ({ ...c, photoDataUrl: undefined, idDocumentDataUrl: undefined, cvDataUrl: undefined, certificatesDataUrl: undefined }));
      return sendJson(res, 200, mine);
    }

    if (req.method === 'POST' && url.pathname === '/api/candidaturas') {
      const db = loadDb();
      const auth = getAuthUser(req, db);
      if (!auth) return sendJson(res, 401, { success: false, message: 'Faça login para submeter a candidatura.' });
      const body = safeParseJson(await readBody(req));
      if (!body) return sendJson(res, 400, { success: false, message: 'Pedido JSON inválido.' });
      const vagaId = Number(body.vagaId);
      const vaga = db.vagas.find(v => Number(v.id) === vagaId);
      if (!vaga || vaga.status !== 'Aberto') return sendJson(res, 400, { success: false, message: 'Vaga inválida ou encerrada.' });

      const fullName = String(body.fullName || '').trim();
      const birthDate = String(body.birthDate || '').trim();
      const gender = String(body.gender || '').trim();
      const nationality = String(body.nationality || '').trim();
      const documentType = String(body.documentType || '').trim();
      const documentNumber = String(body.documentNumber || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const phone = String(body.phone || '').trim();
      const address = String(body.address || '').trim();
      const educationLevel = String(body.educationLevel || '').trim();
      const experience = String(body.experience || '').trim();
      const motivation = String(body.motivation || '').trim();
      const photoDataUrl = String(body.photoDataUrl || '').trim();
      const photoName = String(body.photoName || 'foto').trim();
      const idDocumentDataUrl = String(body.idDocumentDataUrl || '').trim();
      const idDocumentName = String(body.idDocumentName || 'documento').trim();
      const cvDataUrl = String(body.cvDataUrl || '').trim();
      const cvName = String(body.cvName || 'cv').trim();
      const certificatesDataUrl = String(body.certificatesDataUrl || '').trim();
      const certificatesName = String(body.certificatesName || '').trim();

      if (fullName.length < 3) return sendJson(res, 400, { success: false, message: 'Nome completo inválido.' });
      if (!birthDate) return sendJson(res, 400, { success: false, message: 'Data de nascimento obrigatória.' });
      if (!gender) return sendJson(res, 400, { success: false, message: 'Género obrigatório.' });
      if (nationality.length < 2) return sendJson(res, 400, { success: false, message: 'Nacionalidade obrigatória.' });
      if (!documentType || documentNumber.length < 3) return sendJson(res, 400, { success: false, message: 'Documento inválido.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return sendJson(res, 400, { success: false, message: 'Email inválido.' });
      if (phone.replace(/\D/g, '').length < 7) return sendJson(res, 400, { success: false, message: 'Telefone inválido.' });
      if (address.length < 5) return sendJson(res, 400, { success: false, message: 'Morada obrigatória.' });
      if (!educationLevel) return sendJson(res, 400, { success: false, message: 'Habilitações obrigatórias.' });
      if (experience.length < 10) return sendJson(res, 400, { success: false, message: 'Experiência obrigatória.' });
      if (motivation.length < 15) return sendJson(res, 400, { success: false, message: 'Motivação obrigatória.' });
      if (!isAllowedFile(photoDataUrl, ['image/jpeg','image/png','image/webp']) || approxBase64Bytes(photoDataUrl) > 2*1024*1024) return sendJson(res, 400, { success: false, message: 'Foto inválida (máx 2MB).' });
      if (!isAllowedFile(idDocumentDataUrl, ['image/jpeg','image/png','image/webp','application/pdf']) || approxBase64Bytes(idDocumentDataUrl) > 5*1024*1024) return sendJson(res, 400, { success: false, message: 'Documento de identificação inválido (máx 5MB).' });
      if (!isAllowedFile(cvDataUrl, ['application/pdf','image/jpeg','image/png','image/webp']) || approxBase64Bytes(cvDataUrl) > 5*1024*1024) return sendJson(res, 400, { success: false, message: 'CV inválido (máx 5MB).' });
      if (certificatesDataUrl && (!isAllowedFile(certificatesDataUrl, ['application/pdf','image/jpeg','image/png','image/webp']) || approxBase64Bytes(certificatesDataUrl) > 5*1024*1024)) return sendJson(res, 400, { success: false, message: 'Certificados inválidos (máx 5MB).' });
      if (db.candidaturas.some(c => Number(c.vagaId) === vagaId && Number(c.userId) === Number(auth.user.id))) return sendJson(res, 409, { success: false, message: 'Já submeteu candidatura para esta vaga.' });

      const candidatura = { id: db.candidaturas.length ? Math.max(...db.candidaturas.map(c=>Number(c.id)||0))+1 : 1, userId: auth.user.id, vagaId, vagaTitle: vaga.title, area: vaga.area, fullName, birthDate, gender, nationality, documentType, documentNumber, email, phone, address, educationLevel, experience, motivation, photoDataUrl, photoName, idDocumentDataUrl, idDocumentName, cvDataUrl, cvName, certificatesDataUrl, certificatesName, status: 'Pendente', submittedAt: new Date().toISOString().replace('T',' ').substring(0,19) };
      db.candidaturas.push(candidatura);
      saveDb(db);
      await sendNotificationEmail(
        `[Candidatura Online] Nova candidatura: ${fullName} — ${vaga.title}`,
        `Nova candidatura submetida.\n\nVaga: ${vaga.title}\nÁrea: ${vaga.area}\nNome: ${fullName}\nEmail: ${email}\nTelefone: ${phone}\nDocumento: ${documentType} ${documentNumber}\nNacionalidade: ${nationality}\nHabilitações: ${educationLevel}\nData: ${candidatura.submittedAt}\n\nExperiência:\n${experience}\n\nMotivação:\n${motivation}\n`
      );
      return sendJson(res, 201, { success: true, id: candidatura.id });
    }

    let filePath = path.join(PUBLIC_DIR, url.pathname === '/' ? 'index.html' : url.pathname);
    if (!filePath.startsWith(PUBLIC_DIR)) { res.writeHead(403); res.end('Forbidden'); return; }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const body = fs.readFileSync(filePath);
      res.writeHead(200, { 'Content-Type': contentType(filePath), 'Content-Length': body.length });
      res.end(body); return;
    }
    const index = path.join(PUBLIC_DIR, 'index.html');
    const body = fs.readFileSync(index);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': body.length });
    res.end(body);
  } catch (err) {
    console.error(err);
    sendJson(res, 500, { success: false, message: err.message || 'Erro interno.' });
  }
});

ensureDb();
server.listen(PORT, '0.0.0.0', () => console.log(`Concurso Público a correr em http://localhost:${PORT}`));
