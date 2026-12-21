/* ───────── مكتبة «الحمادي»: منطقٌ خالص بلا متصفّح ─────────
   يُستورد في الموقع، ويُختبر في Node، وتُنسخ دوالّ المذكرات منه حرفيًّا إلى سكربت الشيت
   (فما يستخرجه السكربت من المذكرات هو نفسه ما يُختبر هنا) */

// العربية تُكتب بأوجه: همزاتٌ وتاءٌ مربوطة وتشكيل، وقراءةُ الآلة تخلط الثاء بالتاء.
// فالبحث يقارن على صورةٍ واحدة لكل حرف، وإلا فاتت «الثالثة» من كتب «الثالته»
export function norm(s) {
  return String(s || '')
    .replace(/[ً-ٰٟـ‌-‏]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/ث/g, 'ت')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .toLowerCase();
}

/* ── «المادة السادسة عشرة» = ١٦ ──
   الكلمات بعد التطبيع؛ والعشرات تُجمع مع الآحاد، و«عشر» تزيد عشرة، و«بعد المائة» مائة */
const UNITS = { 'الاول': 1, 'الاولي': 1, 'الحاديه': 1, 'الحادي': 1, 'الواحده': 1, 'الثانيه': 2, 'الثاني': 2, 'الثالثه': 3, 'الثالث': 3,
  'الرابعه': 4, 'الرابع': 4, 'الخامسه': 5, 'الخامس': 5, 'السادسه': 6, 'السادس': 6, 'السابعه': 7, 'السابع': 7,
  'الثامنه': 8, 'الثامن': 8, 'التاسعه': 9, 'التاسع': 9, 'العاشره': 10, 'العاشر': 10 };
const TENS = { 'العشرون': 20, 'العشرين': 20, 'الثلاثون': 30, 'الثلاثين': 30, 'الاربعون': 40, 'الاربعين': 40, 'الخمسون': 50, 'الخمسين': 50,
  'الستون': 60, 'الستين': 60, 'السبعون': 70, 'السبعين': 70, 'الثمانون': 80, 'الثمانين': 80, 'التسعون': 90, 'التسعين': 90 };
const key = w => norm(w).replace(/^و(?=ال)/, '');
const UK = Object.fromEntries(Object.entries(UNITS).map(([k, v]) => [key(k), v]));
const TK = Object.fromEntries(Object.entries(TENS).map(([k, v]) => [key(k), v]));
// قراءة الآلة تُسقط حرفًا أو تبدّله («الثلاتثون»): فيُقبل أقرب لفظٍ بفرق حرفٍ واحد في الكلمات الطويلة
function near(w, dict) {
  if (dict[w] != null) return dict[w];
  if (w.length < 6) return null;
  for (const k in dict) if (Math.abs(k.length - w.length) <= 1 && lev1(k, w)) return dict[k];
  return null;
}
export function lev1(a, b) {
  if (a === b) return true;
  if (a.length === b.length) {
    const df = []; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) df.push(i);
    // حرفٌ مبدَّل، أو حرفان متجاوران تبادلا («التلاته» و«التالته»)
    return df.length <= 1 || (df.length === 2 && df[1] === df[0] + 1 && a[df[0]] === b[df[1]] && a[df[1]] === b[df[0]]);
  }
  if (a.length === b.length) return false;
  const [s, l] = a.length < b.length ? [a, b] : [b, a];
  for (let i = 0, j = 0, d = 0; j < l.length; i++, j++) if (s[i] !== l[j]) { if (++d > 1) return false; i--; }
  return true;
}
// يعيد رقم المادة من نصٍّ يلي كلمة «المادة»، أو null
export function ordinal(s) { return ordinalEx(s).n; }
// ومعه ما بقي بعد الترتيب: رأسُ المادة لا يبقى بعده إلا «:» أو نصُّها، لا «ولائحتها التنفيذية.»
export function ordinalEx(s) {
  const t = norm(s).replace(/[()\[\]«»]/g, ' ').trim();
  const m = t.match(/^(\d{1,3})(?!\d)\s*(.*)$/);
  if (m) return { n: +m[1], rest: m[2].replace(/^:\s*/, ''), colon: /^:/.test(m[2]) };
  const ws = t.split(/\s+/);
  let n = 0, seen = false, i = 0, colon = false;
  for (; i < Math.min(ws.length, 6); i++) {
    const w = key(ws[i].replace(/[:.\-–]+$/, ''));
    if (!w) continue;
    const end = /[:.]$/.test(ws[i]);
    // «عشر» تقرؤها الآلة «عشير» و«عدشير» و«عثشير»
    if (seen && /^ع.{0,2}ش.{0,2}ر?ه?$/.test(w) && w.length <= 6) { n += 10; if (end) { colon = /:$/.test(ws[i]); i++; break; } continue; }
    if (/^(بعد)$/.test(w) && seen) continue;
    let v = null;
    if (/^(الماي[هت]|الميه|الماييه|مايه|الماءه)$/.test(w)) v = 100;
    else if (/^(ال)?مايتين$/.test(w)) v = 200;
    else { v = near(w, UK); if (v == null) v = near(w, TK); }
    if (v == null) break;
    n += v; seen = true;
    if (end) { colon = /:$/.test(ws[i]); i++; break; }
  }
  if (!colon && /^:/.test(ws[i] || '')) { colon = true; ws[i] = ws[i].slice(1); }
  return seen ? { n, rest: ws.slice(i).join(' ').trim(), colon } : { n: null, rest: t };
}

/* ── تقطيع النظام إلى مواد ──
   الصفحات بنصّها المقروء آليًّا؛ رأسُ المادة سطرٌ يبدأ بـ«المادة» ويليه رقمٌ أو ترتيبٌ وسطرُه قصير.
   وإذا نزل الرقم إلى الأولى بعد مادةٍ متأخرة فقد بدأ نظامٌ آخر في الملف نفسه (لائحة بعد نظام) */
// تذييل الصفحة وشعارها تقرؤه الآلة حروفًا مبعثرة («هلظ_الندك | 84937 |»)، وروابط الوزارة وأرقام الصفحات
function noise(l) {
  if (/(www\.|\.gov\.sa|Page \d+ of|Ministry of|MOH|@)/i.test(l)) return true;
  if (/^(وزارة الصحة|وزارة الصـحة|المملكة العربية السعودية)$/.test(l)) return true;
  const ar = (l.match(/[\u0621-\u064A]/g) || []).length, all = l.replace(/\s/g, '').length;
  if ((l.match(/[|©<>_]/g) || []).length >= 2) return true;
  return all > 3 && ar / all < 0.45;
}
// آخر الصفحة تذييلٌ مصوَّر (رقم الصفحة وشعارٌ مقروءٌ حروفًا): سطورٌ قصيرة فيها أرقام بلا نهاية جملة
function dropFooter(lines) {
  const out = lines.slice();
  const junk = l => noise(l) || (l.length < 34 && /\d/.test(l) && !/[.:؛،)]$/.test(l) && !/ماد[ةه]/.test(l) && !/^[\d٠-٩]+\s*[-–]/.test(l));
  // من الأسفل (التذييل) ومن الأعلى (الترويسة)، حتى أول سطرٍ من المتن
  for (const dir of [-1, 1]) {
    for (let k = 0, i = dir < 0 ? out.length - 1 : 0; i >= 0 && i < out.length && k < 7; i += dir) {
      const l = out[i].trim();
      if (!l) continue;
      k++;
      if (junk(l)) out[i] = ''; else break;
    }
  }
  return out;
}
// صفحةٌ من ملفٍ بلا مواد (المرفقات والتعاميم): بلا ترويسة ولا تذييل ولا سطور الشعار
export function cleanPage(txt) {
  return dropFooter(String(txt || '').split('\n')).map(l => l.trim()).filter(l => l && !/^[\d\s|.\-_]+$/.test(l) && !noise(l)).join('\n');
}
const HEAD = /^[\s\-–•|«"'\u200e\u200f]*(?:ال)?ماد[تة]*[ةه]\s*[:\-–]?\s*(.+)$/;
export function articles(pages) {
  const out = [];
  let cur = null, part = 1, pre = [], recent = [];
  const parts = {};
  pages.forEach((txt, pi) => {
    for (const raw of dropFooter(String(txt || '').split('\n'))) {
      const line = raw.replace(/\s+/g, ' ').trim();
      const h = line.match(HEAD);
      const words = line.split(' ').length;
      const o = h ? ordinalEx(h[1]) : { n: null };
      // ما بعد الترتيب: لا شيء، أو «:» ثم نص المادة. غير ذلك إحالةٌ في سطر («المادة الأربعون ولائحتها»)، لا رأس
      const n = o.n != null && ((!o.rest && words <= 8) || o.colon) ? o.n : null;
      if (n != null && n > 0 && n < 400) {
        if (cur && n === 1 && cur.n > 3) {
          part++;
          // عنوان الجزء الجديد: أقرب سطرٍ قبله يسمّي نظامًا أو لائحة أو قواعد
          const t = recent.slice().reverse().find(x => /(نظام|لائح|قواعد|ضوابط|تنظيم)/.test(x) && x.length < 120);
          if (t) parts[part] = t.replace(/[:.]+$/, '');
        }
        cur = { n, part, label: line.replace(/[:\s]+$/, ''), page: pi + 1, lines: [] };
        out.push(cur);
        if (o.colon && o.rest) cur.lines.push(line.replace(/^[^:]*:\s*/, ''));
        continue;
      }
      if (!line || /^[\d\s|.\-_]+$/.test(line) || noise(line)) { if (cur && cur.lines.length && cur.lines[cur.lines.length - 1] !== '') cur.lines.push(''); continue; }
      recent.push(line); if (recent.length > 6) recent.shift();
      if (cur) cur.lines.push(line); else pre.push(line);
    }
  });
  return { pre: pre.join('\n'), parts, list: out.map(a => ({ n: a.n, part: a.part, page: a.page, text: a.lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() })) };
}

/* ───────── المذكرات ───────── */

// «مذكرة رد من فلان» و«مقدمة من» مذكرةُ الخصم، لا مذكرتنا
/* مذكرتنا أم مذكرة الخصم؟ لا علامة واحدة تكفي: محامي الخصم يقول «موكلي» و«موكلتي» كذلك.
   فتُوزن العلامات معًا:
   - العنوان: «… من فلان» أو «مقدمة من» مذكرة خصم (أقوى العلامات)
   - الصيغة: ما نكتبه مستند أو وورد، وما يصلنا من الخصم PDF غالبًا
   - الحمادي موكلتنا: «موكلتي شركة الحمادي»، «مستشفى موكلتي»، «يدفع لموكلتي»
   - الحمادي خصمٌ في النص: «المستشفى المدعي»، «ضد مستشفى الحمادي»، «المدعية شركة الحمادي»
   - أسماء محامي الفريق في النص (التوقيع أو «ويمثلها …»)
   - ولا «موكل» أبدًا: كتبها الخصم بنفسه
   والنتيجة اقتراح؛ والفريق يصحّحها من الموقع لكل مذكرة */
export function memoScore(title, text, mime, team = []) {
  const t = String(text || ''), n = norm(t), why = [];
  let sc = 0;
  const add = (v, w) => { sc += v; why.push(w); };
  // «الدعوى المقامة من مستشفى الحمادي ضد موكلتنا فلانة»: وكيل الخصم يكتبها، ولا يكتبها إلا هو
  // («ضد موكلتي شركة الحمادي» نكتبها نحن حين تُقاضى الحمادي، فالعبرة بمن قبل «ضد»: الحمادي المدعيةُ ضد موكلهم)
  const against = /الحماد[\s\S]{0,80}ضد موكل(ت|ي|نا)/.test(t) && !/ضد موكل(ت|ي|نا)[\s/:]*(شركة |مستشفى |مجموعة )?(مستشفيات )?الحماد/.test(t);
  const ourClient = !against && /موكلت(ي|نا)[^.\n]{0,40}الحماد|الحماد[^.\n]{0,40}موكلت(ي|نا)|(مستشف(ى|يات)|منشأة|منشاة) موكلت(ي|نا)|(ل|إلى |الى )موكلت(ي|نا)/.test(t);
  if (memoTheirs(title)) add(-4, 'العنوان «من فلان»');
  if (/google-apps\.document|word|msword/.test(mime || '')) add(1, 'مستند كتبناه');
  else if (/pdf/.test(mime || '')) add(-1, 'ملف PDF');
  const mk = /موكل/.test(t);
  if (!mk) add(-2, 'لا «موكلي» فيها');
  // مذكرة المريض أو وكيله تسمّي المستشفى «المدعية» وتطلب «رد دعوى المدعية»؛ ونحن نسمّيه «موكلتي»
  if (!/موكلت/.test(t) && (t.match(/المدعية/g) || []).length >= 2) add(-2, 'المستشفى «المدعية» في نصّها');
  // وردودنا القصيرة قد تخلو من «موكلتي»: «نفيد فضيلتكم…»، «ردنا على ما أثاره المدعى عليه»، «إلزام المدعى عليه»
  if (!against && /ردنا|نجيب|نفيد فضيلتكم|نوضح لفضيلتكم|[إا]لزام المدعى عليه/.test(t)) add(1, 'صيغة ردّنا');
  // (ولا تُحسب مع «الحمادي موكلتنا»: علامةٌ واحدة لا مرتين)
  if (!ourClient && !against && /(مستشفيات|مستشفى|شركة|مجموعة) (مستشفيات )?الحماد/.test(t) && !/المدعية/.test(t)) add(1, 'الحمادي بلا «المدعية»');
  if (against) add(-4, '«ضد موكلنا»');
  else if (ourClient) add(2, 'الحمادي موكلتنا');
  // «المدعى عليها شركة الحمادي» في رأس مذكرتنا وصفٌ لا خصومة، فلا يُحسب؛ «المستشفى المدعي» لا يكتبه إلا الخصم
  if (/(المستشفى|المنشأة) (المدعي|المدعية|المدعى عليه|المدعى عليها)|ضد (مستشفى|مستشفيات|شركة) الحماد|تقصير المستشفى|المستشفى المدعي/.test(t)) add(-3, 'الحمادي خصمٌ في النص');
  const names = team.filter(x => x && x.length > 2 && new RegExp(`(^|[^\u0621-\u064A])${norm(x)}([^\u0621-\u064A]|$)`).test(n));
  if (names.length) add(2, 'باسم ' + names.join('، '));
  return { ours: sc >= 0, score: sc, why };
}
export function memoOurs(title, text, mime, team) { return memoScore(title, text, mime, team).ours; }
export function memoTheirs(title) {
  return /(^|[\s_\-])(من|مقدمه|مقدمة)(?=[\s_\-]|$)/.test(String(title || '').replace(/\.[a-z]{2,5}$/i, ''));
}
/* الحكم والصك: يُعرفان من كلمةٍ مستقلة في العنوان («حكم استئناف فلان»، «صك حكم الابتدائي»)، لا من «محكمة».
   وما فيه «مذكرة» أو «لائحة» أو «مرفقات» ليس حكمًا وإن ذكره («لائحة اعتراض على الحكم») */
export function isJudgment(title) {
  const t = norm(String(title || '').replace(/\.[a-z]{2,5}$/i, ''));
  return !/مذكر|لايح|صحيف|كليش|مرفقات/.test(t) && /(^|[\s_\-])(صك|حكم|الحكم)([\s_\-]|$)/.test(t);
}
/* نتيجة الحكم للحمادي من منطوقه: 'win' لنا، 'loss' علينا، 'part' جزئي، وnull إن لم يتبيّن.
   يُقرأ آخرُ منطوقٍ في النص، لأن ما قبله يحكي طلبات الخصوم («طلب الحكم بإلزام…») وقد يحكي حكمًا سابقًا.
   والنتيجة لا تُفهم إلا بصفة الحمادي: «ردّ الدعوى» خسارةٌ لها مدّعيةً وكسبٌ مدّعًى عليها،
   و«تأييد الحكم» لا يُعرف إلا بمن استأنف — فإن لم تتبيّن الصفة في الاستئناف تُرك بلا نتيجة ولا يُخمَّن */
const HAM = '(?:شركه\\s*|مستشفي\\s*|مستشفيات\\s*|مجموعه\\s*)*(?:مستشفيات\\s*)?الحمادي';
export function judgmentRole(text) {
  const t = norm(text).replace(/\s+/g, ' ');
  if (new RegExp('(المستانف|المعترض|طالب النقض)ه?\\s*[:\\-]?\\s*' + HAM).test(t)) return 'app';
  if (new RegExp('(المستانف|المعترض) (ضده|ضدها|عليه|عليها)\\s*[:\\-]?\\s*' + HAM).test(t)) return 'resp';
  if (new RegExp('المدعي (عليها|عليه)\\s*[:\\-]?\\s*' + HAM).test(t)) return 'def';
  return 'pl';
}
export function judgmentOutcome(text) {
  const t = norm(text).replace(/\s+/g, ' ');
  let i = t.lastIndexOf('منطوق');
  if (i < 0) { const all = [...t.matchAll(/حكمت|قررت الداير|لذلك حكم/g)]; if (all.length) i = all[all.length - 1].index; }
  if (i < 0) return null;
  const d = t.slice(i, i + 700), role = judgmentRole(t);
  const upheld = /تاييد الحكم|بتاييد|رد (الاعتراض|الاستيناف)|عدم قبول (الاعتراض|الاستيناف)/.test(d);
  const reversed = /نقض الحكم|الغاء الحكم|بنقض|بالغاء/.test(d);
  if (role === 'app' || role === 'resp') {
    if (!upheld && !reversed) return null;
    return (reversed === (role === 'app')) ? 'win' : 'loss';
  }
  if (upheld || reversed) return null;
  const rejected = /(رد|برد) (الدعوي|دعوي)|عدم (قبول|سماع) (الدعوي|دعوي)|صرف النظر عن (الدعوي|دعوي)|عدم اختصاص/.test(d);
  const ob = d.match(/(?:الزام|يلزم)\s+(.{0,40})/);
  const partial = /(رد|ورد) (ما عدا|ما زاد|باقي|ما سوي)|(رد|ورد) (بقيه|سائر)/.test(d);
  if (ob) {
    // من أُلزم: المدعى عليه، أو المدعي/الحمادي (كما في الدعوى المتقابلة)
    const who = ob[1];
    const onDef = /^(ال)?مدعي (عليه|عليها)/.test(who);
    const onPl = !onDef && (/^(ال)?مدعي(ه)?(\s|$)/.test(who) || new RegExp('^' + HAM).test(who));
    if (onDef) return partial ? 'part' : role === 'pl' ? 'win' : 'loss';
    if (onPl) return role === 'pl' ? 'loss' : 'win';
  }
  if (rejected) return role === 'pl' ? 'loss' : 'win';
  return null;
}
export const OUTCOME = { win: 'لصالح الحمادي', loss: 'ضد الحمادي', part: 'جزئي' };
/* مرجع الأحكام: خلاصة ما حكمت به المحاكم في قضايا الحمادي، ملفٌّ واحد في درايف المكتب (لا في الشيفرة، فالمستودع عام).
   يُكتب بعناوين «## القسم» و«### الفرع»، فيُقطَّع عليها: كل فرعٍ نتيجةُ بحثٍ وحده، وعنوانه يحمل قسمه
   ليُفهم وحده («الحالات الإسعافية — لماذا نخسر»). والجدول يصير سطورًا تُقرأ، والإبراز يُنزع */
export const isRef = title => /مرجع الاحكام/.test(norm(title));
export function refSections(text) {
  const secs = []; let top = '', cur = null;
  const push = () => { if (cur && cur.t.some(l => l.trim())) secs.push({ h: cur.h, t: cur.t.join('\n').replace(/\n{3,}/g, '\n\n').trim() }); };
  // ونسخةٌ مصدَّرة من مستند جوجل قد تحمل علامات الكتابة مهرَّبة («\\#\\#»): تُعاد كما كُتبت
  for (let l of String(text || '').replace(/\r/g, '').replace(/\\([#*>|\-_.])/g, '$1').split('\n')) {
    const m = l.match(/^\s*(#{1,3})\s+(.*)$/);
    if (m) {
      const h = m[2].replace(/\*\*/g, '').trim();
      if (m[1].length === 1) continue;
      push();
      if (m[1].length === 2) { top = h; cur = { h, t: [] }; } else cur = { h: (top ? top.replace(/\s*\(.*\)\s*$/, '') + ' — ' : '') + h, t: [] };
      continue;
    }
    if (/^\s*\|?\s*-{3,}/.test(l) || /^\s*-{3,}\s*$/.test(l)) continue;
    if (/^\s*\|/.test(l)) l = l.replace(/^\s*\||\|\s*$/g, '').split('|').map(x => x.trim()).filter(Boolean).join(' — ');
    l = l.replace(/\*\*/g, '').replace(/^\s*>\s?/, '');
    if (!cur) cur = { h: 'مقدمة المرجع', t: [] };
    cur.t.push(l);
  }
  push();
  return secs;
}
export function memoKind(title) {
  if (isRef(title)) return 'مرجع';
  if (isJudgment(title)) return 'حكم';
  const t = norm(title);
  if (/صحيف|لايحه دعوي|لايحة دعوي|^دعوي/.test(t) && !/جوابي|(^|\s)رد(\s|_|$)/.test(t)) return 'صحيفة دعوى';
  if (/جوابي/.test(t)) return 'مذكرة جوابية';
  if (/مذكر[هة]\s*[_\s]*رد/.test(t) || /(^|\s)رد(\s|_|$)/.test(t)) return 'مذكرة رد';
  if (/كليش/.test(t)) return 'كليشة';
  if (/لايح|اعتراض|استيناف/.test(t)) return 'لائحة';
  return 'مذكرة';
}
/* صحيفة الدعوى ليست ردًّا: تُكتب ابتداءً بصيغةٍ واحدة تتكرر في عشرات القضايا («نستشهد بالمادة (94)…»)،
   فإن دخلت المكتبة غطّت على الرد الذي يُبحث عنه. تُعرف من عنوانها، أو من رأسها («صحيفة دعوى»)
   إن خلا أولها مما يكتبه الرادّ («إشارة إلى المذكرة…»، «الرد على…»، «نجيب») */
export function isClaim(title, text) {
  if (memoKind(title) === 'صحيفة دعوى') return true;
  const head = norm(String(text || '').slice(0, 1500));
  const claimHead = /صحيفه (ال)?دعوي|لايحه (ال)?دعوي|صحيفه الدعوي المقدمه/.test(norm(String(text || '').slice(0, 600)));
  const reply = /الرد علي|ردا علي|ردنا|نرد|نجيب|جوابا|اشاره الي (ال)?(مذكره|مذكرات|لايحه|صحيفه|الدعوي)|المذكره (الجوابيه|التعقيبيه)|مذكره رد|مذكره جوابيه/.test(head);
  return claimHead && !reply;
}

/* صيغٌ متطابقة: الفقرة نفسها تُنسخ من مذكرةٍ إلى أخرى بتغيير الاسم والرقم. فتُجمع النتائج المتشابهة
   (كلماتٌ مشتركة فوق الحد) تحت أولها، ويظهر معها «نفس الصياغة في كذا مذكرة» بدل تكرارها */
export function groupSimilar(items, textOf, thr = 0.72) {
  const words = t => new Set(norm(t).replace(/[^\u0621-\u064A\s]/g, ' ').split(/\s+/).filter(w => w.length > 2).slice(0, 120));
  const groups = [];
  for (const it of items) {
    const w = words(textOf(it));
    let g = null;
    if (w.size >= 8) for (const x of groups) {
      if (x.w.size < 8) continue;
      let inter = 0; for (const a of w) if (x.w.has(a)) inter++;
      if (inter / Math.min(w.size, x.w.size) >= thr) { g = x; break; }
    }
    if (g) g.more.push(it); else groups.push({ rep: it, more: [], w });
  }
  return groups.map(({ rep, more }) => ({ rep, more }));
}

// رقم القضية عشرُ خانات يبدأ بـ٤ في محاكم المملكة
export function caseNoOf(title, text) {
  const m = norm(title).match(/(?<!\d)4\d{9}(?!\d)/) || norm(String(text || '').slice(0, 3000)).match(/(?<!\d)4\d{9}(?!\d)/);
  return m ? m[0] : '';
}
// اسم الخصم من العنوان: ما بقي بعد نوع المذكرة والأرقام
export function oppOf(title) {
  return String(title || '').replace(/\.[a-z]{2,5}$/i, '').replace(/_/g, ' ')
    .replace(/مذكر[ةه]\s*(جوابي[ةه]|رد)?/g, '').replace(/(^|\s)(صك|حكم|الحكم)(?=\s|$)/g, ' ').replace(/\((كليشة|القاسم)\)/g, '')
    .replace(/(القضية|قضية)\s*رقم\s*\(?\d+\)?/g, '').replace(/\d{6,}/g, '').replace(/[-–×]/g, ' ')
    .replace(/^\s*(على|علي)\s+(اعتراض|الاستئناف|استئناف|أسئلة الدائرة|مذكرات المدعى عليه)\s*/, '').replace(/(^|\s)(استئناف|مسودة|من|مقدمة)(?=\s|$)/g, ' ').replace(/\s+\d{1,2}\s*$/, '').replace(/\s+/g, ' ').trim();
}

/* أقسام المذكرة: «أولاً: الرد على …» و«الطلبات». كل قسمٍ فقرةُ بحث، يحمل عنوانه ليُعرف
   في أي دفعٍ قيلت الجملة */
// تُقارن بعد التطبيع، والتطبيع يجعل الثاء تاءً: «ثانيًا» تصير «تانيا»
const ORD = /^(اولا|تانيا|تالتا|رابعا|خامسا|سادسا|سابعا|تامنا|تاسعا|عاشرا|الحادي عشر|التاني عشر)\s*[:\-–/]/;
export function memoSections(text) {
  const lines = String(text || '').replace(/\r/g, '').split('\n').map(l => l.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim());
  const secs = [];
  let cur = { h: '', t: [] };
  for (const l of lines) {
    if (!l) continue;
    const n = norm(l);
    const isHead = (ORD.test(n) && l.length < 160) || (/^(الطلبات|الخاتمه|الوقايع|الموضوع|الدفوع|الدفع)\s*:?$/.test(n));
    if (isHead) {
      if (cur.t.length || cur.h) secs.push(cur);
      // «أولاً: الرد على كذا:» عنوانٌ كله؛ و«أولاً: إن موكلي لم يوقّع …» عنوانه «أولاً» وما بعده متن
      const i = l.indexOf(':'), after = i >= 0 ? l.slice(i + 1).replace(/:\s*$/, '').trim() : '';
      const long = after.length > 70 || (after && !/:\s*$/.test(l) && /[.،]$/.test(after));
      cur = { h: long ? l.slice(0, i).trim() : l.replace(/:\s*$/, ''), t: long ? [after] : [] };
      continue;
    }
    cur.t.push(l);
  }
  if (cur.t.length || cur.h) secs.push(cur);
  return secs.map(s => ({ h: s.h, t: s.t.join('\n') }));
}

/* الاستشهاد كما يكتبه الفريق (من مذكراتٍ حقيقية):
   «المادة (15) من نظام …»، «الفقرة (2) من المادة (7) من اللائحة التنفيذية لنظام …»،
   «الفقرة (2/7) من اللائحة» (الفقرة ثم المادة بلا كلمة «المادة»)، «البند (7) من المادة (التاسعة)»،
   «المادتان (53) و(54)»، «للمادتين (14) و(17)»، «المادة (29) من الأدلة الإجرائية لنظام الإثبات»،
   «… منه» و«من النظام ذاته» و«من ذات النظام» (إحالةٌ إلى آخر نظامٍ سُمّي ولو في فقرةٍ سابقة).
   ومادةٌ بلا اسم نظام تأخذ نظام ما قبلها في الفقرة إن قرب (سلسلة «ونصت المادة (15)… ونصت المادة (26)»)،
   وإلا تبقى بلا نظام: الربط الخاطئ أسوأ من عدمه */
// بحدّ كلمة: «الدليل الرقمي» ليس «دليل»؛ و«بنظام» و«ولائحة» تُقبلان بسابقتهما. و«النظام ذاته» إحالةٌ لا اسم
const REG = /(?<![\u0621-\u064A])(?:[وبل](?=نظام|لائحة))?((?:اللائحة التنفيذية ل|الأدلة الإجرائية ل|الادلة الاجرائية ل)?(?:نظام|لائحة|اللائحة|وثيقة|تنظيم|قواعد|معايير|دليل)\s+(?!ذاته|ذاتها|نفسه|نفسها)[^،,.؛:"«»()\n]{3,70})/;
const REG_STOP = /\s+(على|في|أن|ان|إذ|اذ|وقد|حيث|والتي|التي|الذي|بأن|بان|وما|ما|بشأن|للمدعي|للمدعى|للمحكمة|للخصم|لمن|وهو|وهي|فقد|فإن|فهو|ولم|لم|ثم|كما|بقوله|بنص|من|منه|عن|إلى|الى|حال|حين|عند|بعد|قبل|وذلك|ذلك|و?يكون|تعديلها|بتوفير|بتحمل|حجة|وفق|وفقا|وفقاً|يجب|ويجب|تلتزم|يلتزم|نصت|ونصت|وأن|وإن|إن|لا|ولا|قد|كل|هو|هي|و?تكون|بحقه|بحقها|بحقهم|ذاته|ذاتها|نفسه|نفسها|عليه|عليها|له|لها|إنما|انما|قرر|قررت|تقرر|أوجب|أوجبت|أجاز|أجازت|حدد|حددت|اشترط|اشترطت|استثنى|استثنت|تضمن|تضمنت|يقرر|يوجب|بين|بيّن|بينت|غير|المشار|الحالية)(\s.*)?$/;
function regName(s, at0) {
  // بعد «من» مباشرةً: الاسم أول ما يأتي (وقد يكون بين قوسين «من (نظام الإثبات)»)، لا نظامٌ يُذكر بعد سطرين
  if (at0) s = s.replace(/^\s*\(\s*/, '');
  const m = s.match(REG);
  if (!m || (at0 && m.index > 0)) return '';
  return m[1].replace(REG_STOP, '').replace(/[\s،,]+$/, '').trim();
}
const NUM = String.raw`[0-9٠-٩]{1,3}`;
const ART = String.raw`\(?\s*(${NUM}(?:\s*[/\\-]\s*[0-9٠-٩أ-ي]{1,3})?|[^\s()]+(?:\s+(?:عشر[ةه]?|و[^\s()]+|بعد\s+[^\s()]+)){0,3})\s*\)?`;
// ثلاثة أشكال، يُجمع ما يطابقها ثم يُرتَّب بموضعه في الفقرة
const RE_ART = new RegExp(String.raw`(?:(?:ال)?(?:فقر[ةه]|بند|البند)\s*\(?([^()\s]{1,4})\)?\s*من\s*)?(?:ال|لل|بال|و?ب?ال)?ماد[ةه]\s*(?:رقم\s*)?` + ART, 'g');
// «المادتان (53) و(54)»، «المادتين (الثانية) و(الثالثة)»، «المادة (٦٥ و ٦٩)»
const RE_PAIR = new RegExp(String.raw`(?:ال|لل|بال)?مادت(?:ان|ين)\s*\(?\s*([^()،,]{1,25}?)\s*\)?\s*(?:و|،|,)\s*\(?\s*([^()،,]{1,25}?)\s*\)(?=\s|$|[،,.:])|(?:ال|لل|بال)?ماد[ةه]\s*\(\s*(${NUM})\s*(?:و|،|,)\s*(${NUM})\s*\)`, 'g');
// «المرفق (66) من اللائحة التنفيذية…»: مرفقٌ من اللائحة، لا «المرفق رقم ٢» من مرفقات المذكرة
const RE_AX = new RegExp(String.raw`(?:ال)?مرفق\s*(?:رقم\s*)?\(?\s*(${NUM})\s*\)?(?=\s*(?:\([^()]{0,60}\)\s*)?من\s*(?:ال)?لائح)`, 'g');
const RE_SUBART = new RegExp(String.raw`(?:ال)?(?:فقر[ةه]|بند)\s*\(\s*([0-9٠-٩أ-ي]{1,3})\s*/\s*(${NUM})\s*\)(?!\s*من\s*(?:ال)?ماد)`, 'g');
export function citations(text, ctx = { last: '' }) {
  const out = [];
  const paras = String(text || '').replace(/\*\*/g, '').split(/\n+/);
  for (const p of paras) {
    const regsBefore = [];
    for (let mm, r2 = new RegExp(REG.source, 'g'); (mm = r2.exec(p));) regsBefore.push({ at: mm.index, end: mm.index + mm[0].length, name: regName(mm[0]) });
    const hits = [];
    for (let m; (m = RE_ART.exec(p));) {
      const raw = m[2].trim(), sub = raw.match(/^([0-9٠-٩]+)\s*[/\\-]\s*(.+)$/);
      const n = sub ? +norm(sub[1]) : ordinal(raw);
      if (n == null || !(n > 0 && n < 1000)) continue;
      hits.push({ at: m.index, end: m.index + m[0].length, list: [{ n, sub: sub ? norm(sub[2]) : (m[1] ? norm(m[1]) : '') }] });
    }
    for (let m; (m = RE_PAIR.exec(p));) {
      const a = m[1] != null ? ordinal(m[1]) : +norm(m[3]), b = m[2] != null ? ordinal(m[2]) : +norm(m[4]);
      if (a > 0 && b > 0 && a < 1000 && b < 1000) hits.push({ at: m.index, end: m.index + m[0].length, list: [{ n: a, sub: '' }, { n: b, sub: '' }] });
    }
    for (let m; (m = RE_AX.exec(p));) hits.push({ at: m.index, end: m.index + m[0].length, ax: true, list: [{ n: +norm(m[1]), sub: '', ax: +norm(m[1]) }] });
    // «الفقرة (2/7)»: الأول الفقرة والثاني المادة (كما في «الفقرة (12/83) من لائحته»)
    for (let m; (m = RE_SUBART.exec(p));) hits.push({ at: m.index, end: m.index + m[0].length, list: [{ n: +norm(m[2]), sub: norm(m[1]) }] });
    hits.sort((a, b) => a.at - b.at || b.end - a.end);
    // «المادتين (14) و(17)» يطابقها نمطان: يُبقى الأطول ويُترك ما وقع داخله
    for (let i = hits.length - 1; i > 0; i--) if (hits.slice(0, i).some(h => h.at <= hits[i].at && h.end >= hits[i].end)) hits.splice(i, 1);
    let chain = null;
    const res = [];
    for (const h of hits) {
      const tail = p.slice(h.end, h.end + 140);
      const near = tail.match(/^\s*(?:من|في|ب)\s*(.*)$/);
      const back = /^\s*(منه|منها|ذاته|ذاتها)(\s|$|[،,.])/.test(tail) || (near && /^(النظام|ذات النظام|نفس النظام|اللائحة(?!\s+التنفيذية\s+ل)|لائحته|لائحتها|ذات اللائحة)(\s|$|[،,.])/.test(near[1]));
      const before = regsBefore.filter(r => r.end <= h.at).pop();
      // القريب يُورَث ما لم تنتهِ الجملة بينهما («… إذ نصت المادة (9) …، ونصت المادة (15)» نعم؛ «… . وإنما عُدّل إلى المادة (144)» لا)
      const near2 = (from, txt) => from != null && h.at - from < 250 && !/[.!؟](\s|$)/.test(p.slice(from, h.at).replace(/["“«][^"”»]*["”»]/g, '')) ? txt : '';
      const prevNear = (before && near2(before.end, before.name)) || (chain && near2(chain.end, chain.reg)) || '';
      const prevAny = prevNear || (before && before.name) || ctx.last;
      let reg = '';
      if (h.ax) {
        const nm = regName(tail.replace(/^\s*(?:\([^()]{0,60}\)\s*)?من\s*/, ''), true);
        res.push({ h, reg: nm, items: h.list.map(c => ({ reg: nm, n: 0, sub: '', ax: c.ax, quote: '', ctx: p.slice(Math.max(0, h.at - 160), h.end + 260).trim() })) });
        continue;
      }
      if (back) {
        const base = prevAny.replace(/^(اللائحة التنفيذية|الأدلة الإجرائية) ل/, '');
        // «من النظام» يعني النظام نفسه لا لائحته، و«من اللائحة» لائحتَه، و«منه/ذاته» ما سُمّي كما هو
        reg = !near || !base ? prevAny : /^(اللائحة|لائحته|لائحتها|ذات اللائحة)/.test(near[1]) ? 'اللائحة التنفيذية ل' + base : /^(النظام|ذات النظام|نفس النظام)/.test(near[1]) ? base : prevAny;
      } else if (near) reg = regName(near[1], true);
      if (!reg) reg = prevNear;
      if (reg) { ctx.last = reg; chain = { reg, end: h.end }; }
      // النص المنقول: قبل الاستشهاد إن لاصقه («…» بنص المادة (94))، وإلا بعده ما لم يسبقه استشهادٌ آخر
      const nextAt = (hits[hits.indexOf(h) + 1] || { at: p.length }).at;
      const pre = p.slice(Math.max(0, h.at - 800), h.at).match(/["“«]([^"”»]{8,700})["”»]([^"“«”»]{0,30})$/);
      let quote = pre && /^\s*(و?(ب|وفق|وفقا|وفقاً|حسب|استنادا|استناداً|عملا|عملاً)?\s*(ل|ب)?\s*(نص|بنص|ل?ل?(ال)?(فقر|ماد|بند)|$))/.test(pre[2]) && !/[.؛]/.test(pre[2]) ? pre[1] : '';
      if (!quote) {
        const after = p.slice(h.end, Math.min(nextAt, h.end + 900));
        const q = after.match(/["“«]([^"”»]{8,700})["”»]/);
        // ونصٌّ يليه «بنص المادة …» مباشرةً هو للمادة التالية لا لهذه
        const tailQ = q ? after.slice(q.index + q[0].length) : '';
        if (q && !/[.؛]\s/.test(after.slice(0, q.index)) && !(nextAt < h.end + 900 && /^\s*(بنص|وفق|وفقا|وفقاً|حسب|استنادا|استناداً|عملا|عملاً|طبقا|طبقاً)/.test(tailQ))) quote = q[1];
      }
      const q = quote ? [0, quote] : null;
      res.push({ h, reg, items: h.list.map(c => ({ reg, n: c.n, sub: c.sub, ...(c.ax ? { ax: c.ax } : {}), quote: q ? q[1].trim() : '', ctx: p.slice(Math.max(0, h.at - 160), h.end + 260).trim() })) });
    }
    // «الفقرة (ط) من المادة (17) والمادة (57) من نظام المرافعات»: الأولى تأخذ نظام التالية المعطوفة عليها
    for (let i = res.length - 2; i >= 0; i--) if (!res[i].reg && res[i + 1].reg && /^[\s،,و]*$/.test(p.slice(res[i].h.end, res[i + 1].h.at))) { res[i].reg = res[i + 1].reg; res[i].items.forEach(c => { c.reg = res[i].reg; }); }
    for (const r of res) out.push(...r.items);
  }
  return out;
}

/* الحجة كاملة: المذكرة تستشهد بالمادة ثم تعلّق عليها، فالمقصود ليس النص المنقول وحده بل
   النقطة كلها — من فقرة الاستشهاد إلى آخر قسمها («أولاً: …»)، أو إلى أول فقرةٍ بعدها تستشهد
   بمادةٍ غير التي فيها (فتلك حجةٌ أخرى) */
export function memoCites(secs) {
  const out = [], ctx = { last: '' };
  secs.forEach((sec, si) => {
    const paras = String(sec.t || '').split('\n').map(x => x.trim()).filter(Boolean);
    const cs = paras.map(p => citations(p, ctx));
    cs.forEach((list, pi) => {
      if (!list.length) return;
      const mine = new Set(list.map(c => c.n));
      let end = pi + 1;
      while (end < paras.length && !cs[end].some(c => !mine.has(c.n))) end++;
      const arg = paras.slice(pi, end).join('\n');
      for (const c of list) out.push({ ...c, h: sec.h, sec: si, arg });
    });
  });
  // مادةٌ بقيت بلا نظام: إن سمّى نظامَها استشهادٌ آخر بالرقم نفسه في المذكرة أُخذ منه
  for (const c of out) if (!c.reg) { const o = out.find(x => x.reg && x.n === c.n); if (o) c.reg = o.reg; }
  return out;
}

/* نصّ الـPDF المحوَّل قد تأتي بعض كلماته مقلوبة («ةليضفلا» = «الفضيلة»، «يتلكوم» = «موكلتي»):
   الملف يحفظ الحروف بترتيب رسمها لا قراءتها. فتُقلب الكلمة إن لم تكن في مفردات النصوص السليمة
   (مستنداتنا والوورد والأنظمة) وكان مقلوبها فيها. والأرقام لا تُمسّ */
export function vocabOf(texts) {
  const v = new Map();
  for (const t of texts) for (const w of String(t || '').match(/[\u0621-\u064A\u0640]{2,}/g) || []) { const n = norm(w); v.set(n, (v.get(n) || 0) + 1); }
  return v;
}
// بالتكرار لا بالوجود: «يف» قد ترد خطأً في نصٍّ ما، لكن «في» أكثر منها بمئات المرات
export function unreverse(text, vocab) {
  return String(text || '').replace(/[\u0621-\u064A\u064B-\u0652\u0640]{2,}/g, w => {
    const r = [...w].reverse().join('');
    const a = vocab.get(norm(w)) || 0, b = vocab.get(norm(r)) || 0;
    return b >= 2 && b > a * 8 ? r : w;
  });
}

/* ───────── البحث ─────────
   الاستعلام كلماتٌ حرّة، وقد يحمل رقم مادة («م ١٦»، «المادة 16»، «المادة السادسة عشرة»)
   واسمَ نظام («المؤسسات الصحية»). فيُفصل الرقم، وكلماتُ الاسم تُرشّح النظام، والباقي يُبحث في النص */
const STOP = new Set(['من', 'في', 'على', 'الى', 'او', 'و', 'عن', 'ما', 'هو', 'هي', 'ان', 'التي', 'الذي', 'مع', 'ذلك', 'هذا', 'هذه', 'كل', 'لا', 'نظام', 'لايحه', 'اللايحه', 'ماده', 'الماده', 'م', 'التنفيذيه']);
export function parseQuery(q) {
  let t = norm(q).replace(/[«»"()،,.؛:]/g, ' ');
  let art = null;
  const m = t.match(/(?:^|\s)(?:ال)?(?:ماده|م)\s*\/?\s*(\d{1,3})(?:\s*[/\-]\s*(\d{1,2}))?(?=\s|$)/) || t.match(/(?:^|\s)(\d{1,3})(?:\s*[/\-]\s*(\d{1,2}))?(?=\s|$)/);
  let sub = null;
  if (m) { art = +m[1]; sub = m[2] ? +m[2] : null; t = t.replace(m[0], ' '); }
  else {
    const w = t.match(/(?:^|\s)(?:ال)?ماده\s+(.*)$/);
    if (w) { const o = ordinalEx(w[1]); if (o.n) { art = o.n; t = t.slice(0, w.index) + ' ' + o.rest; } }
  }
  const words = t.split(/\s+/).filter(w => w && !STOP.has(w) && !/^\d+$/.test(w));
  return { art, sub, words };
}
// الكلمة تطابق بسوابقها ولواحقها («الموافقة» = «بموافقة» و«موافقته») لا داخل كلمةٍ أخرى («بذل» ≠ «بذلك»)
const AL = '\u0621-\u064A';
const RE = new Map();
function wordRe(w) {
  if (RE.has(w)) return RE.get(w);
  let core = w.replace(/^(و|ف|ب|ك)?(ال|لل)/, '');
  // اللاحقة تُنزع إن بقي بعدها جذرٌ من ثلاثة أحرف («الخطية» لا تصير «خط» فتطابق «الخطة»)
  const cut = core.replace(/(ه|ات|ين|ون|يه)$/, '');
  if (cut.length >= 3) core = cut;
  if (core.length < 2) core = w;
  const esc = core.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const src = `(?<![${AL}])(?:[وفبكل]?(?:ال|لل)?|ل)${esc}(?:ه|ات|ين|ون|ها|هم|هما|ي|يه|يات|تها|ته|تهم|ا)?(?![${AL}])`;
  const r = { t: new RegExp(src), g: () => new RegExp(src, 'g'), G: new RegExp(src, 'g') };
  RE.set(w, r);
  return r;
}
const stem = w => w;
export function matchWord(hayNorm, w) {
  if (hayNorm.includes(w) && w.length >= 5) return true;
  return wordRe(w).t.test(hayNorm);
}
// يُبرز الكلمات في مقتطفٍ حول أول تطابق؛ يعيد [قبل، مطابق، بعد…] قطعًا يرسمها الموقع
export function snippet(text, words, size = 220) {
  const t = String(text || '');
  if (!words.length) return [{ t: t.slice(0, size) + (t.length > size ? '…' : '') }];
  const n = norm(t);
  // التطبيع يحفظ الطول إلا التشكيل؛ فنبني خريطةً من موضع المطبَّع إلى الأصل
  const map = [];
  for (let i = 0; i < t.length; i++) { const c = norm(t[i]); for (let j = 0; j < c.length; j++) map.push(i); }
  let first = -1;
  const hits = [];
  for (const w of words) {
    const r = wordRe(w).g();
    let m;
    while ((m = r.exec(n))) { const i = m.index; hits.push([map[i], map[Math.min(i + m[0].length - 1, map.length - 1)] + 1]); if (first < 0 || i < first) first = i; if (m[0].length === 0) r.lastIndex++; }
  }
  const at = first < 0 ? 0 : map[first];
  const a = Math.max(0, at - Math.floor(size / 3)), b = Math.min(t.length, a + size);
  hits.sort((x, y) => x[0] - y[0]);
  const out = [];
  let p = a;
  if (a > 0) out.push({ t: '…' });
  for (const [s, e] of hits) {
    if (e <= p || s >= b) continue;
    const s2 = Math.max(s, p), e2 = Math.min(e, b);
    if (s2 > p) out.push({ t: t.slice(p, s2) });
    out.push({ t: t.slice(s2, e2), hit: true });
    p = e2;
  }
  if (p < b) out.push({ t: t.slice(p, b) });
  if (b < t.length) out.push({ t: '…' });
  return out;
}

// كلماتٌ كلها في نافذةٍ واحدة من النص (أي ترتيب): «الموافقة … الخطية» قريبتان
function phraseNear(xn, ws, win) {
  const r0 = wordRe(ws[0]).g();
  let m;
  while ((m = r0.exec(xn))) { const seg = xn.slice(Math.max(0, m.index - win), m.index + win); if (ws.every(w => matchWord(seg, w))) return true; }
  return false;
}
/* المستند: {kind, title, n?, label?, text, docTitle?} — النتيجة مرتّبة بتغطية الكلمات ثم قربها.
   رقم المادة إن طُلب صار شرطًا، واسم النظام يرفع ولا يحجب إلا إذا طابق بعضُ الأنظمة */
export function search(docs, q, limit = 60) {
  const { art, sub, words } = parseQuery(q);
  if (!art && !words.length) return { art, words, hits: [] };
  // كلماتٌ تطابق عنوان نظامٍ بعينه تُعامل مرشِّحًا لا نصًّا
  const titleWords = words.filter(w => docs.some(d => d.kind === 'ماده' && matchWord(d.tn || (d.tn = norm(d.docTitle)), w)));
  const narrowing = art != null && titleWords.length > 0;
  const textWords = narrowing ? words.filter(w => !titleWords.includes(w)) : words;
  const hits = [];
  for (const d of docs) {
    if (art != null && d.n !== art && !(d.cites || []).some(c => c.n === art)) continue;
    const tn = d.tn || (d.tn = norm(d.docTitle || d.title || ''));
    const xn = d.xn || (d.xn = norm(d.text));
    let score = 0;
    if (narrowing) {
      // المذكرة لا تحمل اسم النظام في عنوانها: يُطابَق اسمه في استشهاداتها بالمادة نفسها
      const names = d.kind === 'مذكره' ? (d.cites || []).filter(c => c.n === art).map(c => norm(c.reg)).join(' | ') : tn;
      const tw = titleWords.filter(w => matchWord(names, w)).length; if (!tw) continue; score += tw * 3;
    }
    let got = 0;
    for (const w of textWords) {
      if (matchWord(xn, w)) {
        got++;
        score += xn.includes(w) ? 4 : 3;
        // تكرار الكلمة يرفع قليلًا، بسقف: المادة التي موضوعها الكلمة تتكرّر فيها
        const r = wordRe(w).G; r.lastIndex = 0; let k = 0; while (k < 6 && r.exec(xn)) k++;
        score += k * 0.6;
      } else if (matchWord(tn, w)) { got++; score += 2; }
    }
    if (textWords.length && !got) continue;
    if (textWords.length > 1 && got < Math.ceil(textWords.length * 0.6)) continue;
    if (got === textWords.length && textWords.length > 1) {
      // العبارة كما كُتبت أقوى ما يكون، ثم الكلمات متقاربة
      if (xn.includes(textWords.join(' '))) score += 10;
      else if (phraseNear(xn, textWords, 60)) score += 5;
    }
    if (art != null && d.n === art) score += 10;
    // النص القصير الذي فيه كل الكلمات أقرب للمقصود من صفحةٍ طويلة ذُكرت فيها عرضًا
    score -= Math.log2(1 + xn.length / 1500) * 1.5;
    if (d.kind === 'مذكره') score += 1.5;
    if (d.n === 0 || d.kind === 'صفحه') score -= 1;
    hits.push({ d, score });
  }
  hits.sort((a, b) => b.score - a.score);
  return { art, sub, words: textWords, hits: hits.slice(0, limit) };
}

/* ───────── المذكرة على كليشة المكتب ─────────
   نصٌّ ملصوق ← فقراتٌ بأنواعها كما في كليشة المكتب (مأخوذة من مذكرةٍ فعلية على الكليشة):
   البسملة في الوسط عريضة، والمخاطبة عريضة، و«الموضوع:» ونحوه عنوانه عريض، والنقاط («أولاً-»،
   «الطلبات:») عريضة تحتها خط، ورقم البند («1-»، «أ-») عريض، والختام في الوسط عريض والتوقيع بعده.
   و**هكذا** يبقى عريضًا كما لُصق، و__هكذا__ تحته خط */
const KL_ORD = /^(اولا|تانيا|تالتا|رابعا|خامسا|سادسا|سابعا|تامنا|تاسعا|عاشرا|الحادي عشر|التاني عشر|التالت عشر)\s*[-–:/)]/;
const KL_HEAD = /^(الطلبات|المرفقات|الاسانيد|الوقايع|الدفوع|الخلاصه|الخلاصه والطلبات|الدفوع الشكليه|الدفوع الموضوعيه|الاسانيد النظاميه|المستندات|الاطراف|اطراف الدعوي|الوقايع والاسانيد)\s*:?\s*$/;
// «الوجه الأول: الخطأ في التقرير:» عنوانٌ في لوائح الاستئناف
const KL_FACE = /^الوجه (الاول|التاني|التالت|الرابع|الخامس|السادس|السابع|التامن|التاسع|العاشر)\s*[:\-–]/;
const KL_CLOSE = /^(والله (يحفظكم|ولي|الموفق|يرعاكم|اعلم)|وتفضلوا|وفقكم الله|هذا والله|والسلام عليكم)/;
export function klRuns(s) {
  // **عريض** و__تحته خط__ كما لُصقا؛ وما سواهما نصٌّ عادي
  const out = [];
  let b = false, u = false, cur = '';
  const push = () => { if (cur) out.push({ t: cur, b, u }); cur = ''; };
  for (let i = 0; i < s.length; i++) {
    if (s.startsWith('**', i)) { push(); b = !b; i++; continue; }
    if (s.startsWith('__', i)) { push(); u = !u; i++; continue; }
    cur += s[i];
  }
  push();
  return out;
}
// ما بعد أول n حرفٍ من النص المجرّد، مأخوذًا من السطر بعلامات ** و__ — فالعريضُ داخل البند كان يُطوّل
// السطرَ فيُقصّ من أول الكلمة بعد الرقم بقدر علاماته («2- مسؤولية» تخرج «2- ة»)
function klAfter(line, n) {
  let i = 0, pre = '';
  while (n > 0 && i < line.length) {
    if (line.startsWith('**', i) || line.startsWith('__', i)) { pre += line.slice(i, i + 2); i += 2; continue; }
    i++; n--;
  }
  // علامةٌ فُتحت داخل الرقم تبقى مفتوحة على المتن
  const keep = ['**', '__'].filter(k => pre.split(k).length % 2 === 0).join('');
  return keep + line.slice(i).replace(/^\s+/, '');
}
export function klBlocks(text, opt = {}) {
  const closeBold = opt.closeBold !== false;
  const lines = String(text || '').replace(/\r/g, '').split('\n');
  const out = [];
  let addrDone = false, closed = false;
  const plain = l => l.replace(/\*\*|__/g, '').trim();
  for (const raw of lines) {
    const line = raw.replace(/[ \t]+/g, ' ').trim();
    if (!line) { if (out.length) out[out.length - 1].gap = true; continue; }
    const p = plain(line), n = norm(p);
    const all = (b, u) => [{ t: p, b, u }];
    let blk;
    if (closed) blk = { type: 'sign', runs: all(true) };
    else if (/^بسم الله الرحمن الرحيم/.test(n.replace(/ه/g, 'ة')) || /^بسم الله الرحمن الرحيم/.test(p)) blk = { type: 'basmala', runs: all(true) };
    else if (!addrDone && /^(صاحب|اصحاب|فضيله|معالي|سعاده|الي صاحب|الي اصحاب)/.test(n)) { blk = { type: 'addr', runs: all(true) }; addrDone = true; }
    else if (/^السلام عليكم/.test(p)) blk = { type: 'salam', runs: klRuns(line) };
    else if (KL_CLOSE.test(n) && p.length < 80) { blk = { type: 'close', runs: all(closeBold) }; closed = true; }
    // سطرٌ قصير بعد البسملة وقبل المخاطبة عنوانُ الورقة («لائحة استئناف ( مرافعة )»، «مذكرة جوابية»)
    else if (!addrDone && out.length && out[out.length - 1].type === 'basmala' && p.length < 60 && !/[.،:]$/.test(p)) blk = { type: 'title', runs: all(true, true) };
    else if (KL_FACE.test(n)) {
      const i = p.search(/[:\-–]/), rest = p.slice(i + 1).trim();
      blk = rest.length > 70 && !/:$/.test(p) ? { type: 'p', runs: [{ t: p.slice(0, i + 1) + ' ', b: true, u: true }, ...klRuns(rest)] } : { type: 'head', runs: all(true, true) };
    }
    else if (KL_HEAD.test(n) || KL_ORD.test(n)) {
      // «أولاً- الوقائع:» عنوانٌ كله؛ و«أولاً: إن موكلي لم يوقّع …» عنوانه «أولاً:» والباقي متن
      const i = p.search(/[:\-–/)]/), rest = i >= 0 ? p.slice(i + 1).trim() : '';
      if (KL_ORD.test(n) && rest && (rest.length > 110 || /[.،]$/.test(rest)))
        blk = { type: 'p', runs: [{ t: p.slice(0, i + 1) + ' ', b: true, u: true }, ...klRuns(rest)] };
      else blk = { type: 'head', runs: all(true, true) };
    }
    else {
      const m = p.match(/^((?:[\d٠-٩]{1,2}|[أ-ي]|هـ)\s*[-–)]|[\d٠-٩]{1,2}\.)\s*/);
      if (m) {
        const body = p.slice(m[0].length);
        // بندٌ قصير ينتهي بنقطتين («1- الدفع بعدم جواز نظر الدعوى:») عنوانٌ فرعي عريضٌ كله
        // (أما البند الطويل المنتهي بـ«وهي:» فرقمه وحده العريض)
        const sub = body.length < 75 && (/:$/.test(body) || (/^الدفع ب/.test(body) && !/[.،]$/.test(body)));
        // «1- عدم وجود خطأ طبي يوجب التعويض: ذكر مصدر …»: رقمه وعنوانه قبل النقطتين عريضان، والباقي متن
        const il = !sub && body.match(/^([^:()«"]{3,60}):\s*(\S.*)$/);
        blk = { type: 'item', runs: sub ? all(true) : il && !/\*\*/.test(line) ? [{ t: m[0].trim() + '  ', b: true }, { t: il[1] + ': ', b: true }, ...klRuns(il[2])] : [{ t: m[0].trim() + '  ', b: true }, ...klRuns(klAfter(line, m[0].length))] };
      } else {
        // «الموضوع: …» و«السند المطلوب إيقاف تنفيذه: …»: عنوانٌ قصير قبل النقطتين ثم المتن
        const lb = p.match(/^([^:()\d«"]{2,45}):\s*(\S.*)$/);
        if (lb && lb[1].trim().split(/\s+/).length <= 6 && !/[.،]/.test(lb[1])) blk = { type: 'label', runs: [{ t: lb[1].trim() + ': ', b: true }, ...klRuns(lb[2])] };
        else blk = { type: 'p', runs: klRuns(line) };
      }
    }
    if (blk.type === 'label' && /^الموضوع/.test(p)) blk.gap = true;
    // قبل كل عنوانٍ فراغ (٨ نقاط) كما في الكليشة
    if ((blk.type === 'head' || blk.type === 'close') && out.length && out[out.length - 1].type !== 'title') out[out.length - 1].gap = true;
    out.push(blk);
  }
  return out;
}
