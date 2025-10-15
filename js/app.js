// Simple client-side job board using localStorage
const STORAGE_KEY = 'brgy_jobs_v1'

function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}

function readJobs(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  }catch(e){console.error('readJobs parse', e); return []}
}

function writeJobs(jobs){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs))
}

function seedSample(){
  const sample = [
    {id:uid(), title:'Barangay Health Worker', company:'Brgy Health Center', location:'Poblacion', salary:'12,000', description:'Assist with community health programs.', contact:'09171234567', category:'Healthcare', created:Date.now()},
    {id:uid(), title:'Grade School Teacher (Substitute)', company:'Brgy Elementary School', location:'San Isidro', salary:'18,000', description:'Part-time classroom teacher.', contact:'school@barangay.edu.ph', category:'Education', created:Date.now()},
    {id:uid(), title:'Construction Laborer', company:'Local Contractor', location:'Zone 2', salary:'15,000', description:'General labor for small projects.', contact:'09179876543', category:'Construction', created:Date.now()}
  ]
  writeJobs(sample)
  renderJobs()
}

function addJob(data){
  const jobs = readJobs()
  jobs.unshift(Object.assign({id:uid(), created:Date.now()}, data))
  writeJobs(jobs)
  renderJobs()
}

function deleteJob(id){
  const jobs = readJobs().filter(j => j.id !== id)
  writeJobs(jobs)
  renderJobs()
}

function formatDate(ts){ const d=new Date(ts); return d.toLocaleString() }

function renderJobs(){
  const listEl = document.getElementById('jobsList')
  const q = (document.getElementById('searchInput').value || '').toLowerCase()
  const cat = document.getElementById('filterCategory').value
  const jobs = readJobs().filter(j => {
    if(cat && j.category !== cat) return false
    if(!q) return true
    return (j.title||'').toLowerCase().includes(q) || (j.company||'').toLowerCase().includes(q) || (j.location||'').toLowerCase().includes(q)
  })

  if(!jobs.length){ listEl.innerHTML = '<p class="muted">No jobs found. Use "Seed Sample Data" to add examples.</p>'; return }

  listEl.innerHTML = jobs.map(j => `
    <article class="jobCard">
      <h3>${escapeHtml(j.title)}</h3>
      <div class="jobMeta">${escapeHtml(j.company || '')} • ${escapeHtml(j.location || '')} • ${escapeHtml(j.category || '')}</div>
      <div class="jobMeta">Salary: ${escapeHtml(j.salary || '—')}</div>
      <p style="margin-top:8px">${escapeHtml(j.description || '')}</p>
      <div class="cardActions">
        <button onclick="copyContact('${j.id}')">Copy Contact</button>
        <button onclick="confirmDelete('${j.id}')" class="secondary">Delete</button>
      </div>
      <div style="margin-top:8px;color:#6b7280;font-size:12px">Posted: ${formatDate(j.created)}</div>
    </article>
  `).join('\n')
}

function escapeHtml(s){ return (s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;') }

function copyContact(id){
  const job = readJobs().find(j=>j.id===id)
  if(!job) return alert('Job not found')
  navigator.clipboard?.writeText(job.contact||'')
  alert('Contact copied to clipboard: ' + (job.contact||''))
}

function confirmDelete(id){
  if(confirm('Delete this job posting? This cannot be undone.')) deleteJob(id)
}

// Wire up form
window.addEventListener('DOMContentLoaded', ()=>{
  const form = document.getElementById('jobForm')
  form.addEventListener('submit', e=>{
    e.preventDefault()
    const data = {
      title:document.getElementById('title').value.trim(),
      company:document.getElementById('company').value.trim(),
      location:document.getElementById('location').value.trim(),
      salary:document.getElementById('salary').value.trim(),
      description:document.getElementById('description').value.trim(),
      contact:document.getElementById('contact').value.trim(),
      category:document.getElementById('category').value
    }
    if(!data.title) return alert('Please provide a job title')
    addJob(data)
    form.reset()
  })

  document.getElementById('clearBtn').addEventListener('click', ()=>document.getElementById('jobForm').reset())
  document.getElementById('seedBtn').addEventListener('click', seedSample)
  document.getElementById('searchInput').addEventListener('input', renderJobs)
  document.getElementById('filterCategory').addEventListener('change', renderJobs)

  renderJobs()
})
