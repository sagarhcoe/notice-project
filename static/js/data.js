// Shared helpers, demo data and state. Data is kept in localStorage so that
// changes (published notices, read status, new users/offices) survive moving
// between pages.
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d) }, today = ymd(new Date());

const mkStore = area => ({
  get(k, d) { try { const v = window[area].getItem('nb.' + k); return v == null ? d : JSON.parse(v) } catch (e) { return d } },
  set(k, v) { try { window[area].setItem('nb.' + k, JSON.stringify(v)) } catch (e) { } },
  del(k) { try { window[area].removeItem('nb.' + k) } catch (e) { } }
});
const store = mkStore('localStorage'), session = mkStore('sessionStorage');

const ic = d => `<svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC = { board: ic('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h10M7 17h6"/>'), publish: ic('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'), notif: ic('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>'), track: ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'), users: ic('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>'), offices: ic('<path d="M4 21V4h10v17M14 9h6v12M8 8h2M8 12h2M8 16h2M3 21h18"/>'), settings: ic('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'), file: ic('<path d="M7 3h7l5 5v13H7zM14 3v5h5"/>'), mail: ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'), alert: ic('<path d="M12 3 2 20h20zM12 10v4M12 17h0"/>'), clock: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), clip: ic('<path d="m20 11-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7"/>'), bell: ic('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>'), search: ic('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>') };

// ---- Demo seed data (used the first time, or after resetDemo()) ----
const seedOffices = () => ['Administration', 'ICT Unit', 'Training', 'Finance', 'Logistics'];
const seedUsers = () => [['Sita Sharma', 'Training'], ['Ram Thapa', 'ICT Unit'], ['Hari Karki', 'Administration'], ['Gita Rai', 'Finance'], ['Mohan Joshi', 'Logistics'], ['Anita Gurung', 'Training'], ['Bikash Shah', 'ICT Unit'], ['Rina Magar', 'Administration'], ['Dev Basnet', 'Finance'], ['Kiran Lama', 'Logistics']].map((u, i) => ({ id: i, name: u[0], office: u[1], email: u[0].toLowerCase().replace(' ', '.') + '@office.gov' }));
const seedNotices = () => [
  { id: 1, ref: 'CIR/082/101', title: 'Mandatory cybersecurity awareness session', type: 'Circular', pri: 'urgent', date: today, from: 'ICT Unit', to: [], body: 'All staff must attend the cybersecurity awareness session on Sunday at 11:00 in the main hall. Bring your office ID card. Attendance will be recorded.', file: 'cyber-session.pdf', views: { 1: '09:10', 2: '09:40' } },
  { id: 2, ref: 'NOT/082/245', title: 'Revised office hours for winter season', type: 'Notice', pri: 'important', date: today, from: 'Administration', to: [], body: 'Effective next Sunday, office hours will be 10:00 to 16:00 until further notice. Section chiefs should inform their teams.', file: 'office-hours.pdf', views: { 2: '10:05', 3: '10:20', 4: '11:00' } },
  { id: 3, ref: 'DIR/082/019', title: 'Directive on leave application procedure', type: 'Directive', pri: 'normal', date: ago(1), from: 'Administration', to: [], body: 'All leave applications must be submitted through the section chief at least three working days in advance, except emergencies.', file: 'leave-directive.docx', views: { 0: 'yesterday', 1: 'yesterday', 2: 'yesterday', 3: 'yesterday', 5: 'yesterday', 7: 'yesterday' } },
  { id: 4, ref: 'LTR/082/310', title: 'Annual asset inventory verification', type: 'Letter', pri: 'important', date: ago(2), from: 'Logistics', to: ['Logistics', 'Finance', 'ICT Unit'], body: 'Concerned offices are requested to complete asset inventory verification and submit the signed forms by the end of this week.', file: 'inventory-form.xlsx', views: { 4: '2 days ago', 9: '2 days ago' } },
  { id: 5, ref: 'CIR/082/098', title: 'Training schedule for new trainee batch', type: 'Circular', pri: 'normal', date: ago(5), from: 'Training', to: ['Training', 'Administration'], body: 'The schedule for the next trainee batch has been finalised. Instructors should review the attached timetable and confirm availability.', file: 'schedule.pdf', views: { 0: '5 days ago', 5: '5 days ago', 2: '5 days ago' } },
  { id: 6, ref: 'NOT/082/231', title: 'Public holiday notice', type: 'Notice', pri: 'normal', date: ago(12), from: 'Administration', to: [], body: 'The office will remain closed on the upcoming public holiday. Essential services staff will follow the duty roster.', file: 'holiday.pdf', views: { 0: '12 days ago', 1: '12 days ago' } }
];

let offices = store.get('offices', null) || seedOffices();
let users = store.get('users', null) || seedUsers();
let notices = store.get('notices', null) || seedNotices();
let emailLog = session.get('log', []); // per browser session, like before
function save() { store.set('offices', offices); store.set('users', users); store.set('notices', notices); session.set('log', emailLog) }
function resetDemo() { ['offices', 'users', 'notices', 'role'].forEach(k => store.del(k)); session.del('log'); location.reload() }

const ME = 0;
// f/date/q are used by the notice board page (read from its URL).
const S = { f: 'all', date: null, cm: new Date(), role: store.get('role', 'admin'), q: '' };

const recips = n => users.filter(u => !n.to.length || n.to.includes(u.office));
const read = n => n.views[ME] !== undefined;
const canPub = () => S.role !== 'user';
const daysAgo = d => (new Date(today) - new Date(d)) / 864e5;
const flt = { all: ['All notices', n => 1], today: ["Today's notices", n => n.date === today], week: ['This week', n => daysAgo(n.date) < 7], month: ['This month', n => n.date.slice(0, 7) === today.slice(0, 7)], unread: ['Unread notices', n => !read(n) && recips(n).some(u => u.id === ME)], urgent: ['Important / urgent', n => n.pri !== 'normal'] };
const visible = n => !n.to.length || n.to.includes(users[ME].office) || S.role !== 'user';
const rel = d => d === today ? 'Today' : d === ago(1) ? 'Yesterday' : d;
