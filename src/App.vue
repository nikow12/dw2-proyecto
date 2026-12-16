<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { Boxes, Plus, Search, Sparkles, Trash2, Pencil, X, Send, Bot, PackageOpen, AlertTriangle, CheckCircle2, RefreshCw, Sun, Moon } from 'lucide-vue-next'

const seed = [
  { id: 1, name: 'Kit teclado mecánico 75%', category: 'Periféricos', brand: 'Keychron', price: 690, stock: 3, min: 4, target: 10 },
  { id: 2, name: 'Monitor IPS 27 pulgadas', category: 'Monitores', brand: 'AOC', price: 1690, stock: 6, min: 3, target: 8 },
  { id: 3, name: 'SSD NVMe 1 TB Gen4', category: 'Almacenamiento', brand: 'Kingston', price: 720, stock: 2, min: 5, target: 12 },
  { id: 4, name: 'Memoria RAM DDR5 16 GB', category: 'Componentes', brand: 'Corsair', price: 510, stock: 9, min: 4, target: 14 },
  { id: 5, name: 'Hub USB-C 8 en 1', category: 'Accesorios', brand: 'Ugreen', price: 245, stock: 1, min: 5, target: 15 },
  { id: 6, name: 'Webcam Full HD con micrófono', category: 'Periféricos', brand: 'Logitech', price: 340, stock: 8, min: 3, target: 12 },
  { id: 7, name: 'Router Wi-Fi 6 AX1800', category: 'Redes', brand: 'TP-Link', price: 480, stock: 4, min: 3, target: 9 },
  { id: 8, name: 'Fuente de poder 650W 80+ Bronze', category: 'Componentes', brand: 'Cooler Master', price: 610, stock: 0, min: 2, target: 6 },
  { id: 9, name: 'Pasta térmica 4 g', category: 'Mantenimiento', brand: 'Arctic', price: 65, stock: 11, min: 5, target: 20 },
  { id: 10, name: 'Cable HDMI 2.1 trenzado', category: 'Cables', brand: 'Baseus', price: 95, stock: 7, min: 6, target: 18 },
  { id: 11, name: 'Base refrigerante para laptop', category: 'Accesorios', brand: 'DeepCool', price: 185, stock: 3, min: 4, target: 10 },
  { id: 12, name: 'Mouse inalámbrico silencioso', category: 'Periféricos', brand: 'Razer', price: 290, stock: 14, min: 5, target: 18 },
  { id: 13, name: 'Adaptador Bluetooth 5.3', category: 'Conectividad', brand: 'Orico', price: 75, stock: 5, min: 4, target: 12 },
  { id: 14, name: 'Kit destornilladores precisión', category: 'Herramientas', brand: 'Jakemy', price: 155, stock: 2, min: 3, target: 8 },
  { id: 15, name: 'Regleta 6 tomas con protección', category: 'Energía', brand: 'Forza', price: 210, stock: 6, min: 3, target: 10 }
]
const products = ref(JSON.parse(localStorage.getItem('nova-stock-products-v2') || 'null') || seed)
const ollamaBase = import.meta.env.VITE_OLLAMA_URL || 'http://127.0.0.1:11434'
watch(products, v => localStorage.setItem('nova-stock-products-v2', JSON.stringify(v)), { deep: true })
const form = ref({ name: '', category: '', brand: '', price: '', stock: '', min: 3, target: 10 })
const search = ref(''); const category = ref('Todas'); const editing = ref(null); const showChat = ref(false)
const darkMode = ref(localStorage.getItem('nova-theme') !== 'light')
const messages = ref([{ role: 'assistant', text: '¡Hola! Soy tu asistente de inventario. Pregúntame qué comprar, qué productos están por agotarse o cómo organizar tus categorías.' }])
const prompt = ref(''); const loading = ref(false); const ollamaStatus = ref('Detectando Ollama…'); const ollamaModel = ref('')
const categories = computed(() => ['Todas', ...new Set(products.value.map(p => p.category))])
const filtered = computed(() => products.value.filter(p => (category.value === 'Todas' || p.category === category.value) && `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(search.value.toLowerCase())))
const lowStock = computed(() => products.value.filter(p => p.stock <= p.min))
const units = computed(() => products.value.reduce((a, p) => a + Number(p.stock), 0))
const totalValue = computed(() => products.value.reduce((a, p) => a + p.price * p.stock, 0))
const money = n => new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(n)
const state = p => p.stock === 0 ? 'Agotado' : p.stock <= p.min ? 'Reponer' : 'Óptimo'
const stateClass = p => p.stock === 0 ? 'empty' : p.stock <= p.min ? 'low' : 'good'
function saveProduct() { if (!form.value.name || !form.value.category || form.value.price === '' || form.value.stock === '') return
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
async function askAI(text = prompt.value) { if (!text.trim() || loading.value) return; messages.value.push({ role: 'user', text }); messages.value = messages.value.slice(-12); prompt.value = ''; loading.value = true
  const context = `Productos registrados: ${products.value.length}. Unidades: ${units.value}. Por reponer: ${lowStock.value.length}.\n${lowStock.value.slice(0, 8).map(p => `${p.name}: ${p.stock} u. (mín. ${p.min}, objetivo ${p.target})`).join('\n')}`
  try { const r = await fetch(`${ollamaBase}/api/generate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: ollamaModel.value || 'qwen3:4b', stream: false, options: { num_ctx: 2048, temperature: 0.25 }, prompt: `Eres un asesor de inventario para una tienda tecnológica. Responde en español, breve, claro y con saltos de línea. No repitas el inventario completo. Contexto:\n${context}\nPregunta: ${text}` }) }); if (!r.ok) throw Error(); const data = await r.json(); messages.value.push({ role: 'assistant', text: data.response }); messages.value = messages.value.slice(-12); ollamaStatus.value = `Ollama conectado · ${ollamaModel.value || 'qwen3:4b'}` } catch { messages.value.push({ role: 'assistant', text: 'No pude conectar con Ollama. Revisa los productos marcados como “Reponer”: hay ' + lowStock.value.length + ' sugerencias.' }); messages.value = messages.value.slice(-12); ollamaStatus.value = 'Ollama no disponible' } finally { loading.value = false }
}
function suggestion(p) { return `¿Cuánto debo comprar de ${p.name}?` }
async function detectOllama() {
  try {
    const r = await fetch(`${ollamaBase}/api/tags`, { signal: AbortSignal.timeout(1800) })
    if (!r.ok) throw Error()
    const data = await r.json(); const models = (data.models || []).map(m => m.name).filter(Boolean)
    if (!models.length) throw Error()
    ollamaModel.value = models.find(m => m.toLowerCase().includes('qwen')) || models[0]
    ollamaStatus.value = `Ollama conectado · ${ollamaModel.value}`
  } catch { ollamaStatus.value = 'Ollama no disponible en este navegador' }
}
onMounted(detectOllama)
</script>

<template>
  <div :class="['app-shell', { 'light-mode': !darkMode }]">
    <header class="topbar"><div class="brand"><div class="brand-mark"><Boxes :size="20" /></div><div><span>NOVA STOCK · TALLER & TIENDA TECH</span><strong>NOVA / Inventario</strong></div></div><div class="top-actions"><button class="btn btn-ghost theme-toggle" @click="toggleTheme" :title="darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'"><Sun v-if="darkMode" :size="16" /><Moon v-else :size="16" /> {{ darkMode ? 'Modo claro' : 'Modo oscuro' }}</button><button class="btn btn-ghost" @click="showChat = true"><Sparkles :size="16" /> Consultar IA</button><button class="btn btn-primary" @click="document.getElementById('form').scrollIntoView({behavior:'smooth'})"><Plus :size="16" /> Nuevo artículo</button></div></header>
    <main class="container">
      <section class="hero"><div><p class="eyebrow">Centro de operaciones / 01</p><h1>El stock que<br><em>piensa contigo.</em></h1><p class="hero-copy">Una vista rápida para saber qué tienes, qué falta y qué conviene mover en tu tienda tech.</p></div><div class="hero-note"><Sparkles :size="18" /><div><b>NOVA AI disponible</b><small>Pregúntale a tu inventario en lenguaje natural</small></div></div></section>
      <section class="stats"><div class="stat"><span>PRODUCTOS REGISTRADOS</span><b>{{ products.length }}</b><small>{{ categories.length - 1 }} categorías activas</small></div><div class="stat"><span>UNIDADES EN ESTANTE</span><b>{{ units }}</b><small>Stock total disponible</small></div><div class="stat warn"><span>POR REPONER</span><b>{{ lowStock.length }}</b><small>En o bajo stock mínimo</small></div><div class="stat accent"><span>VALOR DEL INVENTARIO</span><b>{{ money(totalValue) }}</b><small>Calculado en bolivianos</small></div></section>
      <section class="workspace">
        <form id="form" class="card product-form" @submit.prevent="saveProduct"><div class="card-title"><div><p class="eyebrow">{{ editing ? 'Editar registro' : 'Nuevo registro' }}</p><h2>{{ editing ? 'Actualizar producto' : 'Agregar producto' }}</h2></div><button v-if="editing" type="button" class="icon-btn" @click="cancelEdit"><X :size="17" /></button></div><p class="muted">Completa los datos para mantener tu catálogo al día.</p><label>Nombre del producto *<input v-model="form.name" placeholder="Ej. Leche entera Pil 1 L" /></label><div class="two"><label>Categoría *<input v-model="form.category" placeholder="Ej. Lácteos" /></label><label>Marca<input v-model="form.brand" placeholder="Ej. Pil" /></label></div><div class="two"><label>Precio (Bs) *<input v-model="form.price" type="number" min="0" step="0.01" placeholder="0.00" /></label><label>Stock actual *<input v-model="form.stock" type="number" min="0" placeholder="0" /></label></div><div class="two"><label>Stock mínimo<input v-model="form.min" type="number" min="0" /></label><label>Stock objetivo<input v-model="form.target" type="number" min="0" /></label></div><p class="hint">La IA sugerirá comprar hasta el stock objetivo cuando llegues al mínimo.</p><button class="btn btn-primary submit" type="submit"><Plus :size="17" /> {{ editing ? 'Guardar cambios' : 'Agregar producto' }}</button></form>
        <section class="card catalog"><div class="catalog-head"><div><p class="eyebrow">Catálogo del negocio</p><h2>Productos <span class="count">{{ filtered.length }}</span></h2></div><button class="btn btn-soft" @click="showChat = true"><Sparkles :size="16" /> Sugerir compras</button></div><div class="filters"><div class="search"><Search :size="17" /><input v-model="search" placeholder="Buscar nombre, marca o categoría…" /></div><select v-model="category"><option v-for="c in categories" :key="c">{{ c }}</option></select></div><div class="table-wrap"><table><thead><tr><th>PRODUCTO</th><th>CATEGORÍA</th><th>PRECIO</th><th>NIVEL DE STOCK</th><th>ACCIONES</th></tr></thead><tbody><tr v-for="p in filtered" :key="p.id"><td><b>{{ p.name }}</b><small>{{ p.brand || 'Sin marca' }}</small></td><td><span class="tag">{{ p.category }}</span></td><td>{{ money(p.price) }}</td><td><div class="stock"><b>{{ p.stock }} u.</b><span :class="['pill', stateClass(p)]">{{ state(p) }}</span><div class="meter"><i :class="stateClass(p)" :style="{width: Math.min(100, (p.stock / p.target) * 100) + '%'}"></i></div><small>Mín: {{ p.min }} · Obj: {{ p.target }}</small></div></td><td><div class="row-actions"><button class="icon-btn" title="Editar" @click="editProduct(p)"><Pencil :size="15" /></button><button class="icon-btn danger" title="Eliminar" @click="removeProduct(p.id)"><Trash2 :size="15" /></button></div></td></tr></tbody></table><div v-if="!filtered.length" class="empty-state"><PackageOpen :size="30" />No hay productos que coincidan con tu búsqueda.</div></div></section>
      </section>
      <section class="suggestions card"><div class="catalog-head"><div><p class="eyebrow">Recomendaciones automáticas</p><h2>Compras sugeridas <span class="ai-badge">IA LOCAL</span></h2></div><button class="text-btn" @click="showChat = true">Abrir Chatbot IA <Sparkles :size="14" /></button></div><div v-if="lowStock.length" class="suggestion-grid"><button v-for="p in lowStock" :key="p.id" class="suggestion" @click="showChat = true; askAI(suggestion(p))"><div><b>{{ p.name }}</b><small>{{ p.category }} · {{ p.brand }}</small></div><strong>Comprar {{ Math.max(1, p.target - p.stock) }} u.</strong><span :class="['pill', stateClass(p)]">{{ p.stock === 0 ? 'PRIORIDAD ALTA' : 'REPONER' }}</span></button></div><div v-else class="all-good"><CheckCircle2 :size="20" /> Todo está en buen nivel. ¡Buen trabajo!</div></section>
    </main>
    <div v-if="showChat" class="overlay" @click.self="showChat = false"><aside class="chat"><div class="chat-head"><div class="bot-avatar"><Bot :size="20" /></div><div><b>Asistente de inventario</b><small><i></i>{{ ollamaStatus }}</small></div><button class="icon-btn" @click="showChat = false"><X :size="18" /></button></div><div class="messages"><div v-for="(m, i) in messages" :key="i" :class="['message', m.role]"><span v-if="m.role === 'assistant'" class="mini-bot"><Bot :size="13" /></span><span v-for="(line, j) in formatMessage(m.text)" :key="j" class="chat-line">{{ line }}</span></div><div v-if="loading" class="message assistant"><RefreshCw class="spin" :size="15" /> Pensando…</div></div><div class="quick"><button @click="askAI('¿Qué productos debería comprar primero?')">¿Qué compro primero?</button><button @click="askAI('Dame un resumen del inventario')">Resumen rápido</button></div><form class="chat-input" @submit.prevent="askAI()"><input v-model="prompt" placeholder="Escribe tu pregunta…" /><button class="send" :disabled="loading"><Send :size="17" /></button></form><small class="privacy">La consulta se realiza en tu Ollama local. Tus datos no salen de este equipo.</small></aside></div>
  </div>
</template>
