<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { Boxes, Plus, Search, Sparkles, Trash2, Pencil, X, Send, Bot, PackageOpen, AlertTriangle, CheckCircle2, RefreshCw, Sun, Moon } from 'lucide-vue-next'

const seed = [
  { id: 1, name: 'Taladro percutor 650 W', category: 'Herramientas eléctricas', brand: 'Bosch', price: 685, stock: 4, min: 2, target: 8 },
  { id: 2, name: 'Caja de tornillos 1/2 pulgada', category: 'Fijaciones', brand: 'FixPro', price: 42, stock: 8, min: 6, target: 20 },
  { id: 3, name: 'Cinta métrica 5 metros', category: 'Medición', brand: 'Stanley', price: 68, stock: 3, min: 5, target: 12 },
  { id: 4, name: 'Martillo de uña 16 oz', category: 'Herramientas manuales', brand: 'Tramontina', price: 95, stock: 9, min: 4, target: 15 },
  { id: 5, name: 'Juego de llaves combinadas', category: 'Herramientas manuales', brand: 'Ingco', price: 235, stock: 2, min: 4, target: 10 },
  { id: 6, name: 'Pintura látex blanca 1 galón', category: 'Pinturas', brand: 'Monopol', price: 185, stock: 6, min: 3, target: 12 },
  { id: 7, name: 'Brocha de 3 pulgadas', category: 'Pinturas', brand: 'Pintuco', price: 28, stock: 14, min: 8, target: 30 },
  { id: 8, name: 'Silicona transparente 280 ml', category: 'Adhesivos y selladores', brand: 'Soudal', price: 38, stock: 1, min: 6, target: 18 },
  { id: 9, name: 'Guantes anticorte', category: 'Seguridad', brand: '3M', price: 55, stock: 10, min: 5, target: 20 },
  { id: 10, name: 'Casco de seguridad amarillo', category: 'Seguridad', brand: 'MSA', price: 72, stock: 5, min: 4, target: 12 },
  { id: 11, name: 'Cable eléctrico rollo 20 m', category: 'Electricidad', brand: 'Indeco', price: 210, stock: 3, min: 4, target: 10 },
  { id: 12, name: 'Tomacorriente doble', category: 'Electricidad', brand: 'Bticino', price: 32, stock: 18, min: 8, target: 30 },
  { id: 13, name: 'Llave de paso 1/2 pulgada', category: 'Plomería', brand: 'FV', price: 48, stock: 6, min: 4, target: 14 },
  { id: 14, name: 'Tubo PVC 1/2 pulgada 3 m', category: 'Plomería', brand: 'Plasmar', price: 26, stock: 2, min: 5, target: 15 },
  { id: 15, name: 'Disco de corte para metal', category: 'Accesorios eléctricos', brand: 'Dewalt', price: 22, stock: 12, min: 6, target: 24 }
]
const products = ref(JSON.parse(localStorage.getItem('punto-firme-products-v4') || 'null') || seed)
const ollamaLocalBase = import.meta.env.VITE_OLLAMA_URL || (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? 'http://127.0.0.1:11434' : `http://${window.location.hostname}:11434`)
watch(products, v => localStorage.setItem('punto-firme-products-v4', JSON.stringify(v)), { deep: true })
const form = ref({ name: '', category: '', brand: '', price: '', stock: '', min: 3, target: 10 })
const search = ref(''); const category = ref('Todas'); const editing = ref(null); const showChat = ref(false)
const darkMode = ref(localStorage.getItem('nova-theme') !== 'light')
const messages = ref([{ role: 'assistant', text: '¡Hola! Soy tu asistente de inventario. Pregúntame qué comprar, qué productos están por agotarse o cómo organizar tus categorías.' }])
const aiSuggestions = ref([])
const prompt = ref(''); const loading = ref(false); const ollamaStatus = ref('Detectando Ollama…'); const ollamaModel = ref('')
const ollamaBase = ollamaLocalBase
const categories = computed(() => ['Todas', ...new Set(products.value.map(p => p.category))])
const filtered = computed(() => products.value.filter(p => (category.value === 'Todas' || p.category === category.value) && `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(search.value.toLowerCase())))
const lowStock = computed(() => products.value.filter(p => p.stock <= p.min))
const units = computed(() => products.value.reduce((a, p) => a + Number(p.stock), 0))
const totalValue = computed(() => products.value.reduce((a, p) => a + p.price * p.stock, 0))
const money = n => new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(n)
const state = p => p.stock === 0 ? 'Agotado' : p.stock <= p.min ? 'Reponer' : 'Óptimo'
const stateClass = p => p.stock === 0 ? 'empty' : p.stock <= p.min ? 'low' : 'good'
function saveProduct() { if (!form.value.name || !form.value.category || !form.value.price || form.value.price < 0 || !form.value.stock || form.value.stock < 0) return
  const item = { ...form.value, price: Number(form.value.price), stock: Number(form.value.stock), min: Number(form.value.min), target: Number(form.value.target) }
  if (editing.value) products.value = products.value.map(p => p.id === editing.value ? { ...p, ...item } : p)
  else products.value.push({ id: Date.now(), ...item })
  form.value = { name: '', category: '', brand: '', price: '', stock: '', min: 3, target: 10 }; editing.value = null
}
function editProduct(p) { editing.value = p.id; form.value = { ...p }; window.scrollTo({ top: 0, behavior: 'smooth' }) }
function removeProduct(id) { products.value = products.value.filter(p => p.id !== id) }
function cancelEdit() { editing.value = null; form.value = { name: '', category: '', brand: '', price: '', stock: '', min: 3, target: 10 } }
function toggleTheme() { darkMode.value = !darkMode.value; localStorage.setItem('nova-theme', darkMode.value ? 'dark' : 'light') }
function formatMessage(text) { return text.split(/\n+/).map(line => line.trim()).filter(Boolean) }
function cleanAnswer(text, question = '') {
  let answer = String(text || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/<\|thinking\|>[\s\S]*?<\|end\|>/gi, '').trim()
  const arithmetic = question.replace(/,/g, '.').match(/(-?\d+(?:\.\d+)?)\s*([+\-*x×÷/])\s*(-?\d+(?:\.\d+)?)/)
  if (arithmetic && /(?:equals|is|=)/i.test(answer)) {
    const [, left, operator, right] = arithmetic; const a = Number(left); const b = Number(right); const result = operator === '+' ? a + b : operator === '-' ? a - b : operator === '/' || operator === '÷' ? a / b : a * b
    return `El resultado es ${Number.isInteger(result) ? result : result.toFixed(2)}.`
  }
  const reasoningLine = /^(okay|ok|so|first|second|wait|let me|the user|the inventory|the problem|i need|i should|this means|based on|to answer|now i|let's|alright|hmm|the instructions|the answer|the products|for each product|but)[,:.!?\s]/i
  answer = answer.split(/\r?\n/).filter(line => !reasoningLine.test(line.trim())).join('\n').trim()
  answer = answer.replace(/\s+(Okay|So|First|Wait|Let me|The user|The instructions|The inventory|The answer|The products|For each product|But)\b[\s\S]*$/i, '').trim()
  const markers = [...answer.matchAll(/(?:^|\n)(Ollama\s+(?:es|permite|ejecuta|funciona)|En pocas palabras[:,]?)/gi)]
  if (markers.length && /(?:Okay|Wait|The user|Let me|Hmm|First,|So I need)/i.test(answer.slice(0, markers[0].index))) answer = answer.slice(markers[markers.length - 1].index).trim()
  return answer.replace(/^答[:：]\s*/i, '').trim()
}
function extractSuggestedProducts(answer, question) {
  const normalized = `${answer} ${question}`.toLowerCase()
  const matches = products.value.filter(p => normalized.includes(p.name.toLowerCase()))
  if (matches.length) aiSuggestions.value = matches
  else if (/compr|repon|suger|falt|stock/i.test(normalized)) aiSuggestions.value = lowStock.value.slice(0, 6)
}
function isSuggestionRequest(text) { return /(compr|repon|suger|faltan|agotad|stock bajo|qué.*(debo|conviene).*(compr|pedir)|prioridad)/i.test(text) }
async function askAI(text = prompt.value) { if (!text.trim() || loading.value) return; messages.value.push({ role: 'user', text }); messages.value = messages.value.slice(-12); prompt.value = ''; loading.value = true
  const wantsSuggestions = isSuggestionRequest(text)
  const context = `Inventario: ${products.value.length} productos, ${units.value} unidades. Productos con stock bajo:\n${lowStock.value.slice(0, 6).map(p => `${p.name}: ${p.stock} u. (mín. ${p.min}, objetivo ${p.target})`).join('\n')}`
  const noThink = /qwen3/i.test(ollamaModel.value || '') ? '/no_think\n' : ''
  try { const r = await fetch(`${ollamaBase}/api/generate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: ollamaModel.value || 'qwen3:4b', stream: false, think: false, keep_alive: '5m', system: 'Responde siempre en español. Entrega solo la respuesta final, sin pensamientos, análisis, razonamiento interno ni inglés. Eres un asistente de inventario de una ferretería, pero también puedes responder preguntas generales simples de forma breve. Si la pregunta no tiene relación con el inventario, responde igualmente de forma directa y concisa. Sé completo y directo.', options: { num_ctx: 2048, num_predict: 320, temperature: 0.1, top_p: 0.8 }, prompt: `${noThink}Modelo activo: ${ollamaModel.value || 'modelo local'}\nContexto del inventario:\n${context}\n\nPregunta del usuario: ${text}\n\nRespuesta final en español:` }) }); if (!r.ok) throw Error(`HTTP ${r.status}`); const data = await r.json(); const answer = cleanAnswer(data.response || data.message?.content || data.content || data.output || '', text); if (!answer) throw Error('Respuesta vacía'); if (wantsSuggestions) { extractSuggestedProducts(answer, text); if (!aiSuggestions.value.length) aiSuggestions.value = lowStock.value.slice(0, 6); messages.value.push({ role: 'assistant', text: 'Actualicé la sección “Sugerencias de la IA” con los productos recomendados.' }) } else { messages.value.push({ role: 'assistant', text: answer }) }; messages.value = messages.value.slice(-12); ollamaStatus.value = `Ollama conectado · ${ollamaModel.value || 'modelo local'}` } catch { if (wantsSuggestions) aiSuggestions.value = lowStock.value.slice(0, 6); messages.value.push({ role: 'assistant', text: wantsSuggestions ? 'No pude conectar con Ollama. Actualicé la sección de sugerencias con los productos que están por reponer.' : 'No pude conectar con Ollama en este momento.' }); messages.value = messages.value.slice(-12); ollamaStatus.value = 'Ollama no disponible' } finally { loading.value = false }
}
function suggestion(p) { return `¿Cuánto debo comprar de ${p.name}?` }
async function detectOllama() {
  try {
    const r = await fetch(`${ollamaBase}/api/tags`, { signal: AbortSignal.timeout(1800) })
    if (!r.ok) throw Error()
    const data = await r.json(); const models = (data.models || []).map(m => m.name).filter(Boolean)
    if (!models.length) throw Error()
    ollamaModel.value = models.find(m => m.toLowerCase().includes('qwen')) || models[0]
    ollamaStatus.value = `Ollama local · ${ollamaModel.value}`
  } catch { ollamaStatus.value = 'Ollama local no disponible' }
}
onMounted(detectOllama)
</script>

<template>
  <div :class="['app-shell', { 'light-mode': !darkMode }]">
    <header class="topbar"><div class="brand"><div class="brand-mark"><Boxes :size="20" /></div><div><span>PUNTO FIRME · FERRETERÍA</span><strong>Punto Firme / Inventario</strong></div></div><div class="top-actions"><button class="btn btn-ghost theme-toggle" @click="toggleTheme" :title="darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'"><Sun v-if="darkMode" :size="16" /><Moon v-else :size="16" /> {{ darkMode ? 'Modo claro' : 'Modo oscuro' }}</button><button class="btn btn-ghost" @click="showChat = true"><Sparkles :size="16" /> Consultar IA</button><button class="btn btn-primary" @click="document.getElementById('form').scrollIntoView({behavior:'smooth'})"><Plus :size="16" /> Nuevo producto</button></div></header>
    <main class="container">
      <section class="hero"><div><p class="eyebrow">Centro de operaciones / ferretería</p><h1>Todo lo que necesitas<br><em>en un solo lugar.</em></h1><p class="hero-copy">Controla herramientas, materiales y suministros para atender cada proyecto a tiempo.</p></div><div class="hero-note"><Sparkles :size="18" /><div><b>Punto Firme AI disponible</b><small>Consulta tus existencias en lenguaje natural</small></div></div></section>
      <section class="stats"><div class="stat"><span>PRODUCTOS REGISTRADOS</span><b>{{ products.length }}</b><small>{{ categories.length - 1 }} categorías activas</small></div><div class="stat"><span>UNIDADES EN ESTANTE</span><b>{{ units }}</b><small>Stock total disponible</small></div><div class="stat warn"><span>POR REPONER</span><b>{{ lowStock.length }}</b><small>En o bajo stock mínimo</small></div><div class="stat accent"><span>VALOR DEL INVENTARIO</span><b>{{ money(totalValue) }}</b><small>Calculado en bolivianos</small></div></section>
      <section class="workspace">
        <form id="form" class="card product-form" @submit.prevent="saveProduct"><div class="card-title"><div><p class="eyebrow">{{ editing ? 'Editar registro' : 'Entrada de ferretería' }}</p><h2>{{ editing ? 'Actualizar producto' : 'Nuevo producto' }}</h2></div><button v-if="editing" type="button" class="icon-btn" @click="cancelEdit"><X :size="17" /></button></div><p class="muted">Registra herramientas, materiales y suministros de obra.</p><label>Nombre del producto *<input v-model="form.name" placeholder="Ej. Taladro percutor 650 W" /></label><div class="two"><label>Categoría *<input v-model="form.category" placeholder="Ej. Herramientas eléctricas" /></label><label>Marca<input v-model="form.brand" placeholder="Ej. Bosch" /></label></div><div class="two"><label>Precio (Bs) *<input v-model="form.price" type="number" min="0" step="0.01" placeholder="0.00" /></label><label>Stock actual *<input v-model="form.stock" type="number" min="0" placeholder="0" /></label></div><div class="two"><label>Stock mínimo<input v-model="form.min" type="number" min="0" /></label><label>Stock objetivo<input v-model="form.target" type="number" min="0" /></label></div><p class="hint">La IA sugerirá comprar hasta el stock objetivo cuando llegues al mínimo.</p><button class="btn btn-primary submit" type="submit"><Plus :size="17" /> {{ editing ? 'Guardar cambios' : 'Agregar producto' }}</button></form>
        <section class="card catalog"><div class="catalog-head"><div><p class="eyebrow">Catálogo del negocio</p><h2>Productos <span class="count">{{ filtered.length }}</span></h2></div><button class="btn btn-soft" @click="showChat = true; askAI('¿Qué productos debería comprar primero?')"><Sparkles :size="16" /> Sugerir compras</button></div><div class="filters"><div class="search"><Search :size="17" /><input v-model="search" placeholder="Buscar nombre, marca o categoría…" /></div><select v-model="category"><option v-for="c in categories" :key="c">{{ c }}</option></select></div><div class="table-wrap"><table><thead><tr><th>PRODUCTO</th><th>CATEGORÍA</th><th>PRECIO</th><th>NIVEL DE STOCK</th><th>ACCIONES</th></tr></thead><tbody><tr v-for="p in filtered" :key="p.id"><td><b>{{ p.name }}</b><small>{{ p.brand || 'Sin marca' }}</small></td><td><span class="tag">{{ p.category }}</span></td><td>{{ money(p.price) }}</td><td><div class="stock"><b>{{ p.stock }} u.</b><span :class="['pill', stateClass(p)]">{{ state(p) }}</span><div class="meter"><i :class="stateClass(p)" :style="{width: Math.min(100, (p.stock / p.target) * 100) + '%'}"></i></div><small>Mín: {{ p.min }} · Obj: {{ p.target }}</small></div></td><td><div class="row-actions"><button class="icon-btn" title="Editar" @click="editProduct(p)"><Pencil :size="15" /></button><button class="icon-btn danger" title="Eliminar" @click="removeProduct(p.id)"><Trash2 :size="15" /></button></div></td></tr></tbody></table><div v-if="!filtered.length" class="empty-state"><PackageOpen :size="30" />No hay productos que coincidan con tu búsqueda.</div></div></section>
      </section>
      <section v-if="aiSuggestions.length" class="ai-results card"><div class="catalog-head"><div><p class="eyebrow">Resultado de consulta</p><h2>Sugerencias de la IA <span class="ai-badge">FILTRADO</span></h2></div><button class="text-btn" @click="aiSuggestions = []">Limpiar resultado <X :size="14" /></button></div><p class="muted">Estos productos coinciden con la recomendación del modelo y se muestran directamente desde tu inventario.</p><div class="ai-product-grid"><article v-for="p in aiSuggestions" :key="p.id" class="ai-product"><div><b>{{ p.name }}</b><small>{{ p.category }} · {{ p.brand }}</small></div><strong>{{ money(p.price) }}</strong><span :class="['pill', stateClass(p)]">{{ state(p) }} · {{ p.stock }} u.</span></article></div></section>
      <section v-if="aiSuggestions.length" class="suggestions card"><div class="catalog-head"><div><p class="eyebrow">Recomendaciones automáticas</p><h2>Compras sugeridas <span class="ai-badge">IA LOCAL</span></h2></div><button class="text-btn" @click="showChat = true; askAI('¿Qué productos debería comprar primero?')">Actualizar sugerencias <Sparkles :size="14" /></button></div><div class="suggestion-grid"><button v-for="p in aiSuggestions" :key="p.id" class="suggestion" @click="showChat = true; askAI(suggestion(p))"><div><b>{{ p.name }}</b><small>{{ p.category }} · {{ p.brand }}</small></div><strong>Comprar {{ Math.max(1, p.target - p.stock) }} u.</strong><span :class="['pill', stateClass(p)]">{{ p.stock === 0 ? 'PRIORIDAD ALTA' : 'REPONER' }}</span></button></div></section>
    </main>
    <div v-if="showChat" class="overlay" @click.self="showChat = false"><aside class="chat"><div class="chat-head"><div class="bot-avatar"><Bot :size="20" /></div><div><b>Asistente de inventario</b><small><i></i>{{ ollamaStatus }}</small></div><button class="icon-btn" @click="showChat = false"><X :size="18" /></button></div><div class="messages"><div v-for="(m, i) in messages" :key="i" :class="['message', m.role]"><span v-if="m.role === 'assistant'" class="mini-bot"><Bot :size="13" /></span><span v-for="(line, j) in formatMessage(m.text)" :key="j" class="chat-line">{{ line }}</span></div><div v-if="loading" class="message assistant"><RefreshCw class="spin" :size="15" /> Pensando…</div></div><div class="quick"><button @click="askAI('¿Qué productos debería comprar primero?')">¿Qué compro primero?</button><button @click="askAI('Dame un resumen del inventario')">Resumen rápido</button></div><form class="chat-input" @submit.prevent="askAI()"><input v-model="prompt" placeholder="Escribe tu pregunta…" /><button class="send" :disabled="loading"><Send :size="17" /></button></form><small class="privacy">La consulta se realiza en tu Ollama local. Tus datos no salen de este equipo.</small></aside></div>
  </div>
</template>
