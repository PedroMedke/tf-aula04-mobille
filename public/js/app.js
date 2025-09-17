


// Aguarda o carregamento completo do DOM antes de executar o código
document.addEventListener("DOMContentLoaded", async (event) => {

    /** CODAR */
let currentPage = 1;
const pageSize = 10;

const $users = document.querySelector('#users');
const $pagination = document.querySelector('#pagination');

if (!$users || !$pagination) {
  console.error('Elementos #users e/ou #pagination não encontrados em ./public/index.html');
}


async function fetchUsers(page = 1) {
  const offset = (page - 1) * pageSize;
  const url = `/api/users?offset=${offset}&limit=${pageSize}`;

  try {
    const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const body = await res.json();

    let items = null;
    let total = null;

    if (Array.isArray(body)) {
      items = body;
    } else if (body.data && Array.isArray(body.data)) {
      items = body.data;
    } else if (body.users && Array.isArray(body.users)) {
      items = body.users;
    } else if (body.items && Array.isArray(body.items)) {
      items = body.items;
    }

    if (typeof body.total === 'number') total = body.total;
    else if (body.meta && typeof body.meta.total === 'number') total = body.meta.total;
    else if (body.pagination && typeof body.pagination.total === 'number') total = body.pagination.total;

    if (total === null) {
      const headerCount = res.headers.get('X-Total-Count');
      if (headerCount) total = parseInt(headerCount, 10);
    }


    if (total === null && items) {

      if (items.length < pageSize) total = (page - 1) * pageSize + items.length;
    }

    return { items: items || [], total };
  } catch (err) {
    console.error('Erro ao buscar usuários:', err);
    return { items: [], total: null };
  }
}

function clearChildren(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

function renderUsers(items) {
  clearChildren($users);

  if (!items.length) {
    const p = document.createElement('p');
    p.textContent = 'Nenhum usuário encontrado nesta página.';
    $users.appendChild(p);
    return;
  }

  const ul = document.createElement('ul');
  ul.style.listStyle = 'none';
  ul.style.padding = '0';

  items.forEach(user => {
    const li = document.createElement('li');
    li.style.padding = '8px 6px';
    li.style.borderBottom = '1px solid rgba(0,0,0,0.06)';

    const name = user.nome || user.name || user.fullName || user.username || user.email || '';
    li.textContent = name || JSON.stringify(user);

    ul.appendChild(li);
  });

  $users.appendChild(ul);
}

function renderPagination(total, page) {
  clearChildren($pagination);

  if (!total || typeof total !== 'number' || total <= 0) {
    const info = document.createElement('div');
    info.textContent = `Página ${page}`;

    const prev = document.createElement('button');
    prev.textContent = '‹ Anterior';
    prev.disabled = page <= 1;
    prev.addEventListener('click', () => goToPage(page - 1));

    const next = document.createElement('button');
    next.textContent = 'Próxima ›';

    next.disabled = false; 
    next.addEventListener('click', () => goToPage(page + 1));

    $pagination.appendChild(prev);
    $pagination.appendChild(info);
    $pagination.appendChild(next);
    return;
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  for (let p = 1; p <= totalPages; p++) {
    const a = document.createElement('a');
    a.href = '#';
    a.dataset.page = String(p);
    a.textContent = String(p);
    a.style.margin = '0 6px';
    a.style.padding = '6px 8px';
    a.style.textDecoration = 'none';
    a.style.borderRadius = '4px';

    if (p === page) {
      a.style.fontWeight = '700';
      a.style.boxShadow = '0 0 0 2px rgba(0,0,0,0.06)';
      a.style.background = 'rgba(0,0,0,0.06)';
    }

    a.addEventListener('click', (ev) => {
      ev.preventDefault();
      const targetPage = Number(ev.currentTarget.dataset.page);
      if (targetPage && targetPage !== currentPage) goToPage(targetPage);
    });

    $pagination.appendChild(a);
  }
}

async function goToPage(page) {
  if (page < 1) return;
  currentPage = page;
  const { items, total } = await fetchUsers(currentPage);
  renderUsers(items);
  renderPagination(total, currentPage);
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  goToPage(currentPage);
});

});
