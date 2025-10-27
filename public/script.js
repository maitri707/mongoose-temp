async function api(path, method = 'GET', body) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(path, opts);
  return res.json();
}

async function refreshItems(){
  const list = document.getElementById('itemsList');
  list.innerHTML = 'Loading...';
  try{
    const items = await api('/api/items');
    if (!Array.isArray(items)) { list.innerHTML = 'No items'; return; }
    list.innerHTML = '';
    items.forEach(it => {
      const li = document.createElement('li');
      li.textContent = `${new Date(it.createdAt).toLocaleString()} — ${it.name}`;
      list.appendChild(li);
    });
  }catch(e){
    list.innerHTML = 'Failed to load items';
  }
}

document.getElementById('refreshBtn').addEventListener('click', refreshItems);

document.getElementById('createBtn').addEventListener('click', async ()=>{
  const nameEl = document.getElementById('itemName');
  const resultEl = document.getElementById('createResult');
  const name = nameEl.value.trim();
  if(!name){ resultEl.textContent = 'Enter a name'; return; }
  resultEl.textContent = 'Creating...';
  try{
    const created = await api('/api/items', 'POST', { name });
    if (created && created._id) {
      resultEl.textContent = 'Created: ' + created.name;
      nameEl.value = '';
      refreshItems();
    } else {
      resultEl.textContent = JSON.stringify(created);
    }
  }catch(e){
    resultEl.textContent = 'Create failed';
  }
});

// initial load
refreshItems();
