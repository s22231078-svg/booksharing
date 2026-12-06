const seedBooks=[
  {title:'The Little Prince',author:'Antoine de Saint-Exupéry',category:'Fiction',description:'A timeless story of wonder and friendship.',color:'#315a73'},
  {title:'Sapiens',author:'Yuval Noah Harari',category:'Non-fiction',description:'A sweeping history of humankind.',color:'#b87552'},
  {title:'Educated',author:'Tara Westover',category:'Biography',description:'A memoir about family, faith, and learning.',color:'#2a9d8f'},
  {title:'The Creative Act',author:'Rick Rubin',category:'Non-fiction',description:'An invitation to live creatively.',color:'#c19a55'}
];

const saved=JSON.parse(localStorage.getItem('booksharing-books')||'null');
let books=Array.isArray(saved)&&saved.length?saved:seedBooks;
let activeCategory='All';

const grid=document.querySelector('#bookGrid');
const search=document.querySelector('#searchInput');
const empty=document.querySelector('#emptyState');

function renderBooks(){
  const term=search.value.trim().toLowerCase();
  const shown=books.filter(book=>{
    const matchesCategory=activeCategory==='All'||book.category===activeCategory;
    const matchesSearch=!term||`${book.title} ${book.author}`.toLowerCase().includes(term);
    return matchesCategory&&matchesSearch;
  });
  grid.innerHTML=shown.map((book,index)=>`
    <article class="book-card">
      <div class="book-cover"><div class="mini-book" style="background:${book.color||'#315a73'}"><small>BOOKSHARING</small><strong>${escapeHTML(book.title)}</strong></div></div>
      <div class="book-info"><h3>${escapeHTML(book.title)}</h3><p>by ${escapeHTML(book.author)}</p><div class="book-footer"><span class="category">${escapeHTML(book.category)}</span><button class="borrow-button" type="button" data-index="${index}" data-title="${escapeHTML(book.title)}">Request →</button></div></div>
    </article>`).join('');
  empty.hidden=shown.length!==0;
}

function escapeHTML(value){const div=document.createElement('div');div.textContent=value;return div.innerHTML}

search.addEventListener('input',renderBooks);
document.querySelector('#filters').addEventListener('click',event=>{
  const button=event.target.closest('.filter');
  if(!button)return;
  document.querySelectorAll('.filter').forEach(item=>item.classList.remove('active'));
  button.classList.add('active');activeCategory=button.dataset.category;renderBooks();
});

document.querySelectorAll('[data-scroll]').forEach(button=>button.addEventListener('click',()=>document.querySelector(`#${button.dataset.scroll}`).scrollIntoView({behavior:'smooth'})));

grid.addEventListener('click',event=>{
  const button=event.target.closest('.borrow-button');
  if(button)showToast(`Request sent for “${button.dataset.title}”`);
});

document.querySelector('#bookForm').addEventListener('submit',event=>{
  event.preventEvent;
});

// The add-book form handler is intentionally below so fields are read before submit.
document.querySelector('#bookForm').addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(event.currentTarget);
  const book={title:data.get('title').trim(),author:data.get('author').trim(),category:data.get('category'),description:data.get('description').trim(),color:['#315a73','#b87552','#2a9d8f','#c19a55'][books.length%4]};
  if(!book.title||!book.author)return;
  books.unshift(book);localStorage.setItem('booksharing-books',JSON.stringify(books));
  event.currentTarget.reset();activeCategory='All';search.value='';
  document.querySelectorAll('.filter').forEach((item,index)=>item.classList.toggle('active',index===0));
  renderBooks();document.querySelector('#books').scrollIntoView({behavior:'smooth'});showToast('Your book was added to the shelf');
});

const modal=document.querySelector('#authModal');
let authMode='login';
function openAuth(mode){authMode=mode;document.querySelectorAll('.modal-tab').forEach(tab=>tab.classList.toggle('active',tab.dataset.mode===mode));document.querySelector('.register-only').hidden=mode==='login';document.querySelector('#modalTitle').textContent=mode==='login'?'Welcome back':'Create your account';document.querySelector('#authSubmit').textContent=mode==='login'?'Log in':'Create account';modal.showModal()}
document.querySelector('#loginButton').addEventListener('click',()=>openAuth('login'));document.querySelector('#registerButton').addEventListener('click',()=>openAuth('register'));
document.querySelectorAll('.modal-tab').forEach(tab=>tab.addEventListener('click',()=>openAuth(tab.dataset.mode)));
document.querySelector('.modal-close').addEventListener('click',()=>modal.close());
modal.addEventListener('click',event=>{if(event.target===modal)modal.close()});
document.querySelector('#authForm').addEventListener('submit',event=>{event.preventDefault();const email=document.querySelector('#email').value;modal.close();showToast(authMode==='login'?`Welcome back, ${email}`:'Your account has been created')});

function showToast(message){const toast=document.querySelector('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),2600)}
renderBooks();
