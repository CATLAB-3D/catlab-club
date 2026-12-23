import React, {
    useState, useEffect, useMemo
}

    from 'react';
import {
    Gift, Sparkles, Lock, Unlock, Plus, Minus, CheckCircle2, Clock, Tag, ShoppingBag, MessageCircle, LogOut, Target, X, Edit3, Trash2, Settings, Users, ArrowRight, Copy, Check, Search,
}

    from 'lucide-react';
const Instagram = ({ className = 'w-4 h-4' }) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
);

// --- LOGO "catlab" EN SVG INLINE ---
const CatlabLogo = ({ className = 'h-9 sm:h-10 w-auto' }) => (
    <svg
        viewBox="0 0 340 110"
        className={className}
        role="img"
        aria-label="catlab"
        xmlns="http://www.w3.org/2000/svg"
    >
        {/* Contorno exterior naranja */}
        <g
            fill="none"
            stroke="#E64A00"
            strokeWidth="26"
            strokeLinejoin="round"
            strokeLinecap="round"
        >
            <path
                d="M58 63 H42 C32 63 32 49 43 49 C50 49 55 53 58 58 C60 44 48 33 34 33 C17 33 7 46 7 63 C7 80 18 92 36 92 C48 92 56 87 60 79 Z"
                transform="translate(8, -2)"
            />
            <circle cx="98" cy="61" r="27" />
            <rect x="108" y="34" width="17" height="54" rx="8" />
            <rect x="142" y="18" width="22" height="70" rx="6" />
            <rect x="131" y="35" width="44" height="20" rx="6" />
            <rect x="179" y="16" width="22" height="72" rx="6" />
            <circle cx="232" cy="61" r="27" />
            <rect x="242" y="34" width="17" height="54" rx="8" />
            <rect x="268" y="16" width="21" height="72" rx="6" />
            <circle cx="297" cy="61" r="27" />
        </g>
        {/* Relleno crema */}
        <g fill="#FDF1DC">
            <path d="M68 62 L51 62 C50 58 46 56 42 56 C37 56 35 59 35 62 C35 66 38 68 43 68 C47 68 50 66 52 64 L68 68 C64 81 53 89 40 89 C23 89 12 77 12 61 C12 45 23 33 40 33 C55 33 66 43 68 62 Z" />
            <circle cx="98" cy="61" r="27" />
            <rect x="108" y="34" width="17" height="54" rx="4" />
            <rect x="142" y="18" width="22" height="70" rx="3" />
            <rect x="131" y="35" width="44" height="20" rx="3" />
            <rect x="179" y="16" width="22" height="72" rx="3" />
            <circle cx="232" cy="61" r="27" />
            <rect x="242" y="34" width="17" height="54" rx="4" />
            <rect x="268" y="16" width="21" height="72" rx="3" />
            <circle cx="297" cy="61" r="27" />
        </g>
        {/* Ojales internos naranjas */}
        <g fill="#E64A00">
            <circle cx="96" cy="62" r="5.5" />
            <circle cx="230" cy="62" r="5.5" />
            <circle cx="299" cy="62" r="5.5" />
        </g>
    </svg>
);

// --- DATOS INICIALES DEMO (ARGENTINA) ---
const DEFAULT_DATA = {
    config: {
        puntosPorCada1000: 10, whatsappTienda: '5493515551234', instagramUsuario: '@catlab.ok', pinAdmin: '3854', logoUrl: '',
    }

    ,
    clientes: [{
        id: 'c1', telefono: '3515551234', nombre: 'Sofía Martínez', puntos: 240, metaId: 'r3', fechaAlta: '2026-10-12',
    }

        ,
    {
        id: 'c2', telefono: '3514449876', nombre: 'Lucas Fernández', puntos: 90, metaId: 'r1', fechaAlta: '2026-11-03',
    }

        ,
    ],
    recompensas: [{
        id: 'r1', titulo: '10% OFF en tu próxima compra', descripcion: 'Aplicable a cualquier prenda de temporada en tienda o por WhatsApp.', tipo: 'descuento', costoPuntos: 100, stock: 99, activa: true,
    }

        ,
    {
        id: 'r2', titulo: 'Envío gratis en Córdoba', descripcion: 'Recibí tu pedido sin cargo en tu domicilio.', tipo: 'descuento', costoPuntos: 150, stock: 50, activa: true,
    }

        ,
    {
        id: 'r3', titulo: 'Pañuelo de seda Catlab', descripcion: 'Accesorio exclusivo estampado de la colección cápsula.', tipo: 'producto', costoPuntos: 280, stock: 6, activa: true,
    }

        ,
    {
        id: 'r4', titulo: 'Remera básica de algodón', descripcion: 'Corte relajado, talles S al XL a elección según disponibilidad.', tipo: 'producto', costoPuntos: 450, stock: 4, activa: true,
    }

        ,
    ],
    movimientos: [{
        id: 'm1', clienteId: 'c1', tipo: 'compra', monto: 18000, puntos: 180, fecha: '2026-11-10', nota: 'Pedido #1042 - Vestido lino',
    }

        ,
    {
        id: 'm2', clienteId: 'c1', tipo: 'compra', monto: 6000, puntos: 60, fecha: '2026-12-01', nota: 'Pedido #1089 - Scrunchie + cinto',
    }

        ,
    {
        id: 'm3', clienteId: 'c2', tipo: 'compra', monto: 9000, puntos: 90, fecha: '2026-12-05', nota: 'Pedido #1102 - Gorra bordada',
    }

        ,
    ],
    canjes: [{
        id: 'k1', clienteId: 'c1', clienteNombre: 'Sofía Martínez', clienteTelefono: '3515551234', recompensaId: 'r1', recompensaTitulo: '10% OFF en tu próxima compra', costoPuntos: 100, codigo: 'CAT-8F2K', estado: 'pendiente', fecha: '2026-12-18',
    }

        ,],
}

    ;

const STORAGE_KEY = 'catlab_recompensas_v1';

const generarCodigo = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let res = 'CAT-';

    for(let i = 0; i< 4; i++) {
        res += chars.charAt(Math.floor(Math.random() * chars.length));
    }

return res;
}

;

const normalizarTel = (tel) => String(tel || '').replace(/\D/g, '');

export default function App() {
    const [data, setData] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed && parsed.config && Array.isArray(parsed.clientes)) {
                    return parsed;
                }
            }
        } catch {
            // Ignorar errores de parseo
        }
        return DEFAULT_DATA;
    });

    const [vista, setVista] = useState('cliente'); // 'cliente' | 'admin'
    const [clienteTelInput, setClienteTelInput] = useState('');
    const [clienteActivoId, setClienteActivoId] = useState(null);
    const [filtroTipo, setFiltroTipo] = useState('todos'); // 'todos' | 'descuento' | 'producto'
    const [canjeReciente, setCanjeReciente] = useState(null);
    const [copiado, setCopiado] = useState(false);
    const [toast, setToast] = useState(null);

    // Admin state
    const [adminAutenticado, setAdminAutenticado] = useState(false);
    const [pinInput, setPinInput] = useState('');
    const [tabAdmin, setTabAdmin] = useState('compras'); // 'compras' | 'canjes' | 'catalogo' | 'config'

    // Form compra admin
    const [compraTel, setCompraTel] = useState('');
    const [compraNombre, setCompraNombre] = useState('');
    const [compraMonto, setCompraMonto] = useState('');
    const [compraNota, setCompraNota] = useState('');

    // Form recompensa admin
    const [editRecompensaId, setEditRecompensaId] = useState(null);
    const [recTitulo, setRecTitulo] = useState('');
    const [recDesc, setRecDesc] = useState('');
    const [recTipo, setRecTipo] = useState('producto');
    const [recCosto, setRecCosto] = useState('');
    const [recStock, setRecStock] = useState('');

    // Búsqueda canjes admin
    const [busquedaCanje, setBusquedaCanje] = useState('');

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch {
            // Ignorar si localStorage no está disponible
        }
    }, [data]);

    const mostrarToast = (mensaje, tipo = 'ok') => {
        setToast({ mensaje, tipo });
        setTimeout(() => setToast(null), 3200);
}

;

const {
    puntosPorCada1000, whatsappTienda, instagramUsuario, pinAdmin, logoUrl
}

    = data.config;
const clienteActivo = useMemo(() => data.clientes.find((c) => c.id === clienteActivoId) || null, [data.clientes, clienteActivoId]);

const metaCliente = useMemo(() => {
    if (!clienteActivo || !clienteActivo.metaId) return null;
    return data.recompensas.find((r) => r.id === clienteActivo.metaId && r.activa) || null;
}, [clienteActivo, data.recompensas]);

const movimientosCliente = useMemo(() => {
    if (!clienteActivo) return [];
    return data.movimientos
        .filter((m) => m.clienteId === clienteActivo.id)
        .sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
}, [data.movimientos, clienteActivo]);

const recompensasVisibles = useMemo(() => {
    return data.recompensas.filter((r) => {
        if (!r.activa) return false;
        if (filtroTipo !== 'todos' && r.tipo !== filtroTipo) return false;
        return true;
    });
}, [data.recompensas, filtroTipo]);

const whatsappLinkGeneral = `https://wa.me/$ {
        normalizarTel( whatsappTienda )
    }

    ?text=$ {
        encodeURIComponent('¡Hola Catlab! Quería hacer una consulta.')
    }

    `;

const instagramLink = `https://instagram.com/${
        instagramUsuario .replace(/^@/, '')
    }

    `;
    // --- ACCIONES CLIENTE ---
    const handleIngresarCliente = (e, telForzado) =>

{
    if (e) e.preventDefault();
    const tel = normalizarTel(telForzado ?? clienteTelInput);

    if (!tel) {
        mostrarToast('Ingresá tu número de teléfono.', 'error');
        return;
    }

    const existente = data.clientes.find((c) => normalizarTel(c.telefono) === tel);

    if (!existente) {
        mostrarToast('No encontramos ese número. Pedí que te registren en tu próxima compra.', 'error');
        return;
    }

    setClienteActivoId(existente.id);
    setClienteTelInput('');
    mostrarToast(`¡Hola ${existente.nombre}!`);
}

;

const handleFijarMeta = (recompensaId) => {
    if(!clienteActivo) return;
    const nuevaMeta = clienteActivo.metaId === recompensaId ? null : recompensaId;
    setData((prev) => ({
        ...prev,
        clientes: prev.clientes.map((c) =>
            c.id === clienteActivo.id ? { ...c, metaId: nuevaMeta } : c
        ),
    }));
mostrarToast(nuevaMeta ? 'Meta actualizada.' : 'Quitaste tu meta actual.');
}

;

const handleCanjear = (recompensa) => {
    if(!clienteActivo) return;

    if(clienteActivo.puntos < recompensa.costoPuntos) {
        mostrarToast('Todavía no te alcanzan los puntos para este premio.', 'error');
return;
    }

if (recompensa.stock <= 0) {
    mostrarToast('Este premio se quedó sin stock por el momento.', 'error');
    return;
}

const codigo = generarCodigo();
const hoy = new Date().toISOString().slice(0, 10);

const nuevoCanje = {
    id: `k-$ {
            Date .now()
        }

        `, clienteId: clienteActivo.id, clienteNombre: clienteActivo.nombre, clienteTelefono: clienteActivo.telefono, recompensaId: recompensa.id, recompensaTitulo: recompensa.titulo, costoPuntos: recompensa.costoPuntos, codigo, estado: 'pendiente', fecha: hoy,
}

    ;

const nuevoMov = {
    id: `m-$ {
            Date .now()
        }

        `,
    clienteId: clienteActivo.id,
    tipo: 'canje',
    monto: 0,
    puntos: -recompensa.costoPuntos,
    fecha: hoy,
    nota: `Canje: $ {
            recompensa .titulo
        }

        (${codigo})`,
}

    ;

setData((prev) => ({
    ...prev,
    clientes: prev.clientes.map((c) =>
        c.id === clienteActivo.id
            ? {
                ...c,
                puntos: c.puntos - recompensa.costoPuntos,
                metaId: c.metaId === recompensa.id ? null : c.metaId,
            }
            : c
    ),
    recompensas: prev.recompensas.map((r) =>
        r.id === recompensa.id ? { ...r, stock: Math.max(0, r.stock - 1) } : r
    ),
    movimientos: [nuevoMov, ...prev.movimientos],
    canjes: [nuevoCanje, ...prev.canjes],
}));

setCanjeReciente(nuevoCanje);
setCopiado(false);
mostrarToast('¡Canje realizado! Guardá tu código.');
}

;

const handleCopiarCodigo = (codigo) => {
    try {
        navigator .clipboard.writeText(codigo);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2000);
    }

    catch {
    mostrarToast(`Código: ${codigo}`);
}
}

;

// --- ACCIONES ADMIN ---
const handleLoginAdmin = (e) => {
    e .preventDefault();

    if(pinInput === String(pinAdmin || '3854')) {
        setAdminAutenticado(true);
setPinInput('');
mostrarToast('Ingresaste al panel de administrador.');
    }

    else {
    mostrarToast('PIN incorrecto.', 'error');
}
}

;

const handleRegistrarCompra = (e) => {
    e .preventDefault();
    const tel = normalizarTel(compraTel);
    const monto = Number(compraMonto);

    if(!tel || !monto || monto <= 0) {
        mostrarToast('Completá teléfono y un monto válido.', 'error');
return;
    }

const puntosSumar = Math.floor((monto / 1000) * (Number(puntosPorCada1000) || 10));
const hoy = new Date().toISOString().slice(0, 10);

setData((prev) => {
    const existente = prev.clientes.find((c) => normalizarTel(c.telefono) === tel);
    let clienteId;
    let clientesActualizados;

    if (existente) {
        clienteId = existente.id;
        clientesActualizados = prev.clientes.map((c) =>
            c.id === existente.id ? { ...c, puntos: c.puntos + puntosSumar } : c
        );
    } else {
        clienteId = `c-${Date.now()}`;
        clientesActualizados = [
            ...prev.clientes,
            {
                id: clienteId,
                telefono: tel,
                nombre: compraNombre.trim() || 'Cliente Catlab',
                puntos: puntosSumar,
                metaId: null,
                fechaAlta: hoy,
            },
        ];
    }

    const nuevoMov = {
        id: `m-${Date.now()}`,
        clienteId,
        tipo: 'compra',
        monto,
        puntos: puntosSumar,
        fecha: hoy,
        nota: compraNota.trim() || 'Compra registrada',
    };

    return {
        ...prev,
        clientes: clientesActualizados,
        movimientos: [nuevoMov, ...prev.movimientos],
    };
});

setCompraTel('');
setCompraNombre('');
setCompraMonto('');
setCompraNota('');
mostrarToast(`Se sumaron +${puntosSumar} puntos.`);
}

;

const handleToggleEstadoCanje = (canjeId) => {
    setData((prev) => ({
        ...prev,
        canjes: prev.canjes.map((k) =>
            k.id === canjeId
                ? { ...k, estado: k.estado === 'pendiente' ? 'entregado' : 'pendiente' }
                : k
        ),
    }));
mostrarToast('Estado de canje actualizado.');
}

;

const handleGuardarRecompensa = (e) => {
    e .preventDefault();

    if(!recTitulo.trim() || !Number(recCosto)) {
        mostrarToast('Completá título y costo en puntos.', 'error');
return;
    }

const payload = {
    titulo: recTitulo.trim(), descripcion: recDesc.trim(), tipo: recTipo, costoPuntos: Number(recCosto), stock: Number(recStock) || 0, activa: true,
}

    ;

if (editRecompensaId) {
    setData((prev) => ({
        ...prev,
        recompensas: prev.recompensas.map((r) =>
            r.id === editRecompensaId ? { ...r, ...payload } : r
        ),
    }));
    mostrarToast('Recompensa actualizada.');
}

else {
    setData((prev) => ({
        ...prev,
        recompensas: [{ id: `r-${Date.now()}`, ...payload }, ...prev.recompensas],
    }));
    mostrarToast('Recompensa creada.');
}

setEditRecompensaId(null);
setRecTitulo('');
setRecDesc('');
setRecTipo('producto');
setRecCosto('');
setRecStock('');
}

;

const handleEditarRecompensa = (r) => {
    setEditRecompensaId(r.id);
setRecTitulo(r.titulo);
setRecDesc(r.descripcion);
setRecTipo(r.tipo);
setRecCosto(String(r.costoPuntos));
setRecStock(String(r.stock));
}

;

const handleEliminarRecompensa = (id) => {
    setData((prev) => ({
        ...prev,
        recompensas: prev.recompensas.filter((r) => r.id !== id),
    }));
mostrarToast('Recompensa eliminada.');
}

;

const handleGuardarConfig = (e) => {
    e .preventDefault();
    mostrarToast('Configuración guardada.');
}

    ;

const handleSubirLogo = (e) => {
    const file = e.target.files?.[0];
    if(!file) return;

    if(!file.type.startsWith('image/')) {
        mostrarToast('Seleccioná un archivo de imagen (PNG, JPG, SVG o WEBP).', 'error');
return;
    }

if (file.size > 2 * 1024 * 1024) {
    mostrarToast('La imagen es muy pesada (máximo 2 MB).', 'error');
    return;
}

const reader = new FileReader();

reader.onload = () => {
    setData((prev) => ({
        ...prev,
        config: {
            ...prev.config,
            logoUrl: String(reader.result || ''),
        },
    }));
mostrarToast('Logo actualizado.');
    }

;

reader.onerror = () => {
    mostrarToast('No se pudo leer la imagen.', 'error');
}

    ;
reader.readAsDataURL(file);
e.target.value = '';
}

;

const handleQuitarLogo = () => {
    setData((prev) => ({
        ...prev,
        config: {
            ...prev.config,
            logoUrl: '',
        },
    }));
mostrarToast('Volviste al logo original.');
}

;

const canjesFiltrados = useMemo(() => {
    const q = busquedaCanje.trim().toLowerCase();
    if (!q) return data.canjes;
    return data.canjes.filter(
        (k) =>
            k.codigo.toLowerCase().includes(q) ||
            k.clienteNombre.toLowerCase().includes(q) ||
            k.clienteTelefono.includes(q)
    );
}, [data.canjes, busquedaCanje]);

const progresoMeta = metaCliente
    ? Math.min(100, Math.round(((clienteActivo?.puntos || 0) / metaCliente.costoPuntos) * 100))
    : 0;
const faltanMeta = metaCliente
    ? Math.max(0, metaCliente.costoPuntos - (clienteActivo?.puntos || 0))
    : 0;

return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#1C1917] font-sans flex flex-col">
        {/* HEADER */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-[#E7E2DC]">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
                <div className="flex items-center">
                    {logoUrl ? (
                        <img
                            src={logoUrl}
                            alt="catlab"
                            className="h-10 sm:h-11 w-auto max-w-[180px] object-contain"
                        />
                    ) : (
                        <CatlabLogo className="h-10 sm:h-11 w-auto" />
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <a
                        href={instagramLink}
                        target="_blank"
                        rel="noreferrer"
                        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FDF1DC] text-[#E64A00] text-xs font-semibold hover:brightness-95 transition"
                        title="Seguinos en Instagram"
                    >
                        <Instagram className="w-3.5 h-3.5" />
                        <span>Instagram</span>
                    </a>
                    <a
                        href={whatsappLinkGeneral}
                        target="_blank"
                        rel="noreferrer"
                        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FDF1DC] text-[#E64A00] text-xs font-semibold hover:brightness-95 transition"
                        title="Consultas por WhatsApp"
                    >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                    </a>

                    <div className="flex items-center bg-[#F3F0EC] p-1 rounded-xl">
                        <button
                            type="button"
                            onClick={() => setVista('cliente')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${vista === 'cliente'
                                    ? 'bg-[#C2CEFF] text-[#1C1917] shadow-sm'
                                    : 'text-[#57534E] hover:text-[#1C1917]'
                                }`}
                        >
                            Cliente
                        </button>
                        <button
                            type="button"
                            onClick={() => setVista('admin')}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${vista === 'admin'
                                    ? 'bg-[#C2CEFF] text-[#1C1917] shadow-sm'
                                    : 'text-[#57534E] hover:text-[#1C1917]'
                                }`}
                        >
                            {adminAutenticado ? (
                                <Unlock className="w-3.5 h-3.5" />
                            ) : (
                                <Lock className="w-3.5 h-3.5" />
                            )}
                            <span>Admin</span>
                        </button>
                    </div>
                </div>
            </div>
        </header>

        {/* CONTENIDO PRINCIPAL */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {vista === 'cliente' ? (
                <div className="space-y-6">
                    {/* INGRESO / TARJETA CLIENTE */}
                    {!clienteActivo ? (
                        <div className="bg-white rounded-3xl border border-[#E7E2DC] p-6 sm:p-8 shadow-sm">
                            <div className="max-w-lg mx-auto text-center">
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF1DC] text-[#E64A00] text-xs font-semibold mb-4">
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>Cada $1.000 sumás {puntosPorCada1000} puntos</span>
                                </div>
                                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1917] mb-2">
                                    Consultá tus puntos y elegí tu premio
                                </h1>
                                <p className="text-sm text-[#57534E] mb-6">
                                    Ingresá tu número de WhatsApp para ver tu saldo, fijar tu meta y canjear
                                    descuentos o productos gratis.
                                </p>

                                <form
                                    onSubmit={(e) => handleIngresarCliente(e)}
                                    className="flex flex-col sm:flex-row gap-2.5"
                                >
                                    <input
                                        type="tel"
                                        placeholder="Ej: 3515551234"
                                        value={clienteTelInput}
                                        onChange={(e) => setClienteTelInput(e.target.value)}
                                        className="flex-1 rounded-2xl border border-[#E7E2DC] bg-[#FAF9F7] px-4 py-3 text-sm text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                    />
                                    <button
                                        type="submit"
                                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#C2CEFF] text-[#1C1917] font-bold text-sm hover:brightness-95 transition"
                                    >
                                        <span>Ver mis puntos</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                </form>

                                <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-[#57534E]">
                                    <span>Cuentas demo:</span>
                                    <button
                                        type="button"
                                        onClick={() => handleIngresarCliente(null, '3515551234')}
                                        className="px-2.5 py-1 rounded-lg bg-[#FDF1DC] text-[#E64A00] font-semibold hover:brightness-95 transition"
                                    >
                                        Sofía (3515551234)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleIngresarCliente(null, '3514449876')}
                                        className="px-2.5 py-1 rounded-lg bg-[#FDF1DC] text-[#E64A00] font-semibold hover:brightness-95 transition"
                                    >
                                        Lucas (3514449876)
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-[#C2CEFF] rounded-3xl p-6 sm:p-8 shadow-sm text-[#1C1917]">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-[#1C1917]/70 mb-1">
                                        Hola, {clienteActivo.nombre}
                                    </p>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-4xl sm:text-5xl font-extrabold">
                                            {clienteActivo.puntos}
                                        </span>
                                        <span className="text-sm font-bold text-[#E64A00]">puntos</span>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setClienteActivoId(null)}
                                    className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/70 text-[#1C1917] text-xs font-semibold hover:bg-white transition"
                                >
                                    <LogOut className="w-3.5 h-3.5" />
                                    <span>Salir</span>
                                </button>
                            </div>

                            {/* META A ALCANZAR */}
                            <div className="mt-6 bg-white/80 backdrop-blur rounded-2xl p-4">
                                {metaCliente ? (
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-2">
                                            <div className="flex items-center gap-2 text-xs font-bold text-[#1C1917]">
                                                <Target className="w-4 h-4 text-[#E64A00]" />
                                                <span>Tu meta: {metaCliente.titulo}</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleFijarMeta(metaCliente.id)}
                                                className="text-xs text-[#57534E] hover:text-[#1C1917] font-medium"
                                            >
                                                Quitar
                                            </button>
                                        </div>
                                        <div className="w-full h-3 rounded-full bg-[#FDF1DC] overflow-hidden">
                                            <div
                                                className="h-full rounded-full bg-[#E64A00] transition-all duration-500"
                                                style={{ width: `${progresoMeta}%` }}
                                            />
                                        </div>
                                        <div className="mt-2 flex items-center justify-between text-xs">
                                            <span className="font-semibold text-[#57534E]">
                                                {progresoMeta}% completado ({clienteActivo.puntos}/{metaCliente.costoPuntos} pts)
                                            </span>
                                            {faltanMeta === 0 ? (
                                                <button
                                                    type="button"
                                                    onClick={() => handleCanjear(metaCliente)}
                                                    className="px-3 py-1 rounded-lg bg-[#E64A00] text-white font-bold hover:brightness-110 transition"
                                                >
                                                    ¡Canjear ahora!
                                                </button>
                                            ) : (
                                                <span className="font-bold text-[#E64A00]">
                                                    Te faltan {faltanMeta} pts
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                                        <div className="flex items-center gap-2 text-[#1C1917] font-medium">
                                            <Target className="w-4 h-4 text-[#E64A00]" />
                                            <span>Elegí un premio del catálogo para fijarlo como tu meta.</span>
                                        </div>
                                        {data.recompensas[0] && (
                                            <button
                                                type="button"
                                                onClick={() => handleFijarMeta(data.recompensas[0].id)}
                                                className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-[#FDF1DC] text-[#E64A00] font-semibold hover:brightness-95 transition"
                                            >
                                                Sugerir meta
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* CATÁLOGO DE RECOMPENSAS */}
                    <section>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                            <div>
                                <h2 className="text-lg font-extrabold text-[#1C1917]">
                                    Catálogo de Recompensas
                                </h2>
                                <p className="text-xs text-[#57534E]">
                                    Descuentos y productos exclusivos para canjear con tus puntos.
                                </p>
                            </div>

                            <div className="flex items-center gap-1.5 bg-white border border-[#E7E2DC] p-1 rounded-xl self-start">
                                {[
                                    { id: 'todos', label: 'Todos' },
                                    { id: 'descuento', label: 'Descuentos' },
                                    { id: 'producto', label: 'Productos' },
                                ].map((f) => (
                                    <button
                                        key={f.id}
                                        type="button"
                                        onClick={() => setFiltroTipo(f.id)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${filtroTipo === f.id
                                                ? 'bg-[#C2CEFF] text-[#1C1917]'
                                                : 'text-[#57534E] hover:text-[#1C1917]'
                                            }`}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {recompensasVisibles.map((r) => {
                                const esMeta = clienteActivo?.metaId === r.id;
                                const alcanza = clienteActivo ? clienteActivo.puntos >= r.costoPuntos : false;
                                const sinStock = r.stock <= 0;

                                return (
                                    <div
                                        key={r.id}
                                        className={`bg-white rounded-2xl p-5 border-2 transition flex flex-col justify-between shadow-sm ${esMeta ? 'border-[#E64A00]' : 'border-[#E7E2DC]'
                                            }`}
                                    >
                                        <div>
                                            <div className="flex items-start justify-between gap-2 mb-3">
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FDF1DC] text-[#E64A00] text-[11px] font-bold uppercase">
                                                    {r.tipo === 'descuento' ? (
                                                        <Tag className="w-3 h-3" />
                                                    ) : (
                                                        <Gift className="w-3 h-3" />
                                                    )}
                                                    <span>{r.tipo}</span>
                                                </span>
                                                <span className="text-sm font-extrabold text-[#1C1917] bg-[#C2CEFF] px-2.5 py-1 rounded-xl">
                                                    {r.costoPuntos} pts
                                                </span>
                                            </div>

                                            <h3 className="font-bold text-base text-[#1C1917] mb-1">{r.titulo}</h3>
                                            <p className="text-xs text-[#57534E] mb-3">{r.descripcion}</p>
                                            <p className="text-[11px] font-medium text-[#57534E] mb-4">
                                                {sinStock ? 'Sin stock' : `Stock disponible: ${r.stock}`}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2 pt-3 border-t border-[#F3F0EC]">
                                            {clienteActivo && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleFijarMeta(r.id)}
                                                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${esMeta
                                                            ? 'bg-[#FDF1DC] text-[#E64A00]'
                                                            : 'bg-[#FAF9F7] border border-[#E7E2DC] text-[#1C1917] hover:bg-[#FDF1DC] hover:text-[#E64A00]'
                                                        }`}
                                                >
                                                    <Target className="w-3.5 h-3.5" />
                                                    <span>{esMeta ? 'Tu meta' : 'Fijar como meta'}</span>
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                disabled={!clienteActivo || !alcanza || sinStock}
                                                onClick={() => handleCanjear(r)}
                                                className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold transition ${!clienteActivo || !alcanza || sinStock
                                                        ? 'bg-[#F3F0EC] text-[#A8A29E] cursor-not-allowed'
                                                        : 'bg-[#C2CEFF] text-[#1C1917] hover:brightness-95'
                                                    }`}
                                            >
                                                {sinStock
                                                    ? 'Agotado'
                                                    : !clienteActivo
                                                        ? 'Ingresá tu tel.'
                                                        : alcanza
                                                            ? 'Canjear'
                                                            : `Faltan ${r.costoPuntos - clienteActivo.puntos} pts`}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* HISTORIAL DEL CLIENTE */}
                    {clienteActivo && (
                        <section className="bg-white rounded-2xl border border-[#E7E2DC] p-5 sm:p-6 shadow-sm">
                            <h2 className="text-base font-extrabold text-[#1C1917] mb-3">
                                Tu historial de movimientos
                            </h2>
                            {movimientosCliente.length === 0 ? (
                                <p className="text-xs text-[#57534E]">Todavía no tenés movimientos registrados.</p>
                            ) : (
                                <div className="divide-y divide-[#F3F0EC]">
                                    {movimientosCliente.map((m) => (
                                        <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                                            <div>
                                                <p className="text-sm font-semibold text-[#1C1917]">{m.nota}</p>
                                                <p className="text-xs text-[#57534E]">
                                                    {m.fecha}
                                                    {m.monto > 0 ? ` · $${m.monto.toLocaleString('es-AR')}` : ''}
                                                </p>
                                            </div>
                                            <span
                                                className={`text-sm font-extrabold ${m.puntos >= 0 ? 'text-[#E64A00]' : 'text-[#57534E]'
                                                    }`}
                                            >
                                                {m.puntos >= 0 ? `+${m.puntos}` : m.puntos} pts
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {/* ACCESOS RÁPIDOS REDES EN MOBILE */}
                    <div className="flex sm:hidden items-center justify-center gap-3 pt-2">
                        <a
                            href={instagramLink}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#FDF1DC] text-[#E64A00] text-sm font-semibold"
                        >
                            <Instagram className="w-4 h-4" />
                            <span>Instagram</span>
                        </a>
                        <a
                            href={whatsappLinkGeneral}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#C2CEFF] text-[#1C1917] text-sm font-semibold"
                        >
                            <MessageCircle className="w-4 h-4" />
                            <span>WhatsApp</span>
                        </a>
                    </div>
                </div>
            ) : (
                /* ================= VISTA ADMIN ================= */
                <div>
                    {!adminAutenticado ? (
                        <div className="max-w-sm mx-auto bg-white rounded-3xl border border-[#E7E2DC] p-6 sm:p-8 shadow-sm text-center mt-8">
                            <div className="w-12 h-12 rounded-2xl bg-[#C2CEFF] text-[#1C1917] flex items-center justify-center mx-auto mb-4">
                                <Lock className="w-6 h-6" />
                            </div>
                            <h1 className="text-xl font-extrabold text-[#1C1917] mb-1">Panel Administrador</h1>
                            <p className="text-xs text-[#57534E] mb-5">
                                Ingresá tu PIN para gestionar compras, canjes y catálogo. (Demo: 3854)
                            </p>
                            <form onSubmit={handleLoginAdmin} className="space-y-3">
                                <input
                                    type="password"
                                    inputMode="numeric"
                                    placeholder="PIN de 4 dígitos"
                                    value={pinInput}
                                    onChange={(e) => setPinInput(e.target.value)}
                                    className="w-full text-center tracking-[0.3em] text-lg rounded-2xl border border-[#E7E2DC] bg-[#FAF9F7] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                />
                                <button
                                    type="submit"
                                    className="w-full py-3 rounded-2xl bg-[#C2CEFF] text-[#1C1917] font-bold text-sm hover:brightness-95 transition"
                                >
                                    Ingresar
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* TABS ADMIN */}
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-1.5 bg-white border border-[#E7E2DC] p-1 rounded-2xl">
                                    {[
                                        { id: 'compras', label: 'Cargar Compra', icon: ShoppingBag },
                                        { id: 'canjes', label: 'Canjes', icon: CheckCircle2 },
                                        { id: 'catalogo', label: 'Catálogo', icon: Gift },
                                        { id: 'config', label: 'Configuración', icon: Settings },
                                    ].map((t) => {
                                        const Icon = t.icon;
                                        return (
                                            <button
                                                key={t.id}
                                                type="button"
                                                onClick={() => setTabAdmin(t.id)}
                                                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${tabAdmin === t.id
                                                        ? 'bg-[#C2CEFF] text-[#1C1917]'
                                                        : 'text-[#57534E] hover:text-[#1C1917]'
                                                    }`}
                                            >
                                                <Icon className="w-3.5 h-3.5" />
                                                <span>{t.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setAdminAutenticado(false)}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E7E2DC] text-xs font-semibold text-[#57534E] hover:text-[#1C1917]"
                                >
                                    <LogOut className="w-3.5 h-3.5" />
                                    <span>Bloquear</span>
                                </button>
                            </div>

                            {/* TAB: CARGAR COMPRA */}
                            {tabAdmin === 'compras' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <form
                                        onSubmit={handleRegistrarCompra}
                                        className="bg-white rounded-2xl border border-[#E7E2DC] p-6 shadow-sm space-y-4"
                                    >
                                        <h2 className="text-base font-extrabold text-[#1C1917]">
                                            Registrar nueva compra
                                        </h2>
                                        <div>
                                            <label className="block text-xs font-medium text-[#57534E] mb-1">
                                                Teléfono del cliente
                                            </label>
                                            <input
                                                type="tel"
                                                required
                                                placeholder="Ej: 3515551234"
                                                value={compraTel}
                                                onChange={(e) => setCompraTel(e.target.value)}
                                                className="w-full rounded-xl border border-[#E7E2DC] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-[#57534E] mb-1">
                                                Nombre (si es cliente nuevo)
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="Ej: Martina Gómez"
                                                value={compraNombre}
                                                onChange={(e) => setCompraNombre(e.target.value)}
                                                className="w-full rounded-xl border border-[#E7E2DC] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-[#57534E] mb-1">
                                                Monto gastado (ARS)
                                            </label>
                                            <input
                                                type="number"
                                                required
                                                min="1"
                                                placeholder="Ej: 25000"
                                                value={compraMonto}
                                                onChange={(e) => setCompraMonto(e.target.value)}
                                                className="w-full rounded-xl border border-[#E7E2DC] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                            />
                                            {Number(compraMonto) > 0 && (
                                                <p className="text-xs font-semibold text-[#E64A00] mt-1">
                                                    Sumará +{Math.floor((Number(compraMonto) / 1000) * puntosPorCada1000)}{' '}
                                                    puntos
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-[#57534E] mb-1">
                                                Nota / detalle (opcional)
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="Ej: Remera + tote bag"
                                                value={compraNota}
                                                onChange={(e) => setCompraNota(e.target.value)}
                                                className="w-full rounded-xl border border-[#E7E2DC] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            className="w-full py-2.5 rounded-xl bg-[#C2CEFF] text-[#1C1917] font-bold text-sm hover:brightness-95 transition"
                                        >
                                            Sumar puntos
                                        </button>
                                    </form>

                                    <div className="bg-white rounded-2xl border border-[#E7E2DC] p-6 shadow-sm">
                                        <div className="flex items-center gap-2 mb-4">
                                            <Users className="w-4 h-4 text-[#E64A00]" />
                                            <h2 className="text-base font-extrabold text-[#1C1917]">
                                                Clientes ({data.clientes.length})
                                            </h2>
                                        </div>
                                        <div className="divide-y divide-[#F3F0EC] max-h-80 overflow-y-auto">
                                            {data.clientes.map((c) => (
                                                <div key={c.id} className="py-3 flex items-center justify-between gap-2">
                                                    <div>
                                                        <p className="text-sm font-bold text-[#1C1917]">{c.nombre}</p>
                                                        <p className="text-xs text-[#57534E]">{c.telefono}</p>
                                                    </div>
                                                    <span className="px-2.5 py-1 rounded-xl bg-[#FDF1DC] text-[#E64A00] text-xs font-extrabold">
                                                        {c.puntos} pts
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* TAB: CANJES */}
                            {tabAdmin === 'canjes' && (
                                <div className="bg-white rounded-2xl border border-[#E7E2DC] p-6 shadow-sm space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <h2 className="text-base font-extrabold text-[#1C1917]">
                                            Validar canjes
                                        </h2>
                                        <div className="relative">
                                            <Search className="w-4 h-4 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
                                            <input
                                                type="text"
                                                placeholder="Buscar código o cliente..."
                                                value={busquedaCanje}
                                                onChange={(e) => setBusquedaCanje(e.target.value)}
                                                className="pl-9 pr-3 py-2 rounded-xl border border-[#E7E2DC] text-xs focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                            />
                                        </div>
                                    </div>

                                    {canjesFiltrados.length === 0 ? (
                                        <p className="text-xs text-[#57534E]">No hay canjes para mostrar.</p>
                                    ) : (
                                        <div className="divide-y divide-[#F3F0EC]">
                                            {canjesFiltrados.map((k) => (
                                                <div
                                                    key={k.id}
                                                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                                >
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-0.5">
                                                            <span className="font-mono text-xs font-bold bg-[#FDF1DC] text-[#E64A00] px-2 py-0.5 rounded-lg">
                                                                {k.codigo}
                                                            </span>
                                                            <span className="text-sm font-bold text-[#1C1917]">
                                                                {k.recompensaTitulo}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-[#57534E]">
                                                            {k.clienteNombre} ({k.clienteTelefono}) · {k.fecha}
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggleEstadoCanje(k.id)}
                                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition self-start sm:self-auto ${k.estado === 'entregado'
                                                                ? 'bg-[#FDF1DC] text-[#E64A00]'
                                                                : 'bg-[#C2CEFF] text-[#1C1917]'
                                                            }`}
                                                    >
                                                        {k.estado === 'entregado' ? (
                                                            <>
                                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                                <span>Entregado</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Clock className="w-3.5 h-3.5" />
                                                                <span>Marcar entregado</span>
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* TAB: CATÁLOGO */}
                            {tabAdmin === 'catalogo' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <form
                                        onSubmit={handleGuardarRecompensa}
                                        className="bg-white rounded-2xl border border-[#E7E2DC] p-6 shadow-sm space-y-3"
                                    >
                                        <h2 className="text-base font-extrabold text-[#1C1917]">
                                            {editRecompensaId ? 'Editar recompensa' : 'Nueva recompensa'}
                                        </h2>
                                        <input
                                            type="text"
                                            required
                                            placeholder="Título del premio"
                                            value={recTitulo}
                                            onChange={(e) => setRecTitulo(e.target.value)}
                                            className="w-full rounded-xl border border-[#E7E2DC] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                        />
                                        <textarea
                                            rows={2}
                                            placeholder="Descripción breve"
                                            value={recDesc}
                                            onChange={(e) => setRecDesc(e.target.value)}
                                            className="w-full rounded-xl border border-[#E7E2DC] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                        />
                                        <div className="grid grid-cols-3 gap-2">
                                            <select
                                                value={recTipo}
                                                onChange={(e) => setRecTipo(e.target.value)}
                                                className="rounded-xl border border-[#E7E2DC] px-2 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                            >
                                                <option value="producto">Producto</option>
                                                <option value="descuento">Descuento</option>
                                            </select>
                                            <input
                                                type="number"
                                                required
                                                min="1"
                                                placeholder="Puntos"
                                                value={recCosto}
                                                onChange={(e) => setRecCosto(e.target.value)}
                                                className="rounded-xl border border-[#E7E2DC] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                            />
                                            <input
                                                type="number"
                                                min="0"
                                                placeholder="Stock"
                                                value={recStock}
                                                onChange={(e) => setRecStock(e.target.value)}
                                                className="rounded-xl border border-[#E7E2DC] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                            />
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                type="submit"
                                                className="flex-1 py-2.5 rounded-xl bg-[#C2CEFF] text-[#1C1917] font-bold text-sm hover:brightness-95 transition"
                                            >
                                                {editRecompensaId ? 'Guardar cambios' : 'Agregar premio'}
                                            </button>
                                            {editRecompensaId && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditRecompensaId(null);
                                                        setRecTitulo('');
                                                        setRecDesc('');
                                                        setRecCosto('');
                                                        setRecStock('');
                                                    }}
                                                    className="px-4 py-2.5 rounded-xl border border-[#E7E2DC] text-xs font-semibold"
                                                >
                                                    Cancelar
                                                </button>
                                            )}
                                        </div>
                                    </form>

                                    <div className="bg-white rounded-2xl border border-[#E7E2DC] p-6 shadow-sm space-y-3">
                                        <h2 className="text-base font-extrabold text-[#1C1917]">
                                            Premios cargados ({data.recompensas.length})
                                        </h2>
                                        <div className="divide-y divide-[#F3F0EC] max-h-96 overflow-y-auto">
                                            {data.recompensas.map((r) => (
                                                <div key={r.id} className="py-3 flex items-center justify-between gap-2">
                                                    <div>
                                                        <p className="text-sm font-bold text-[#1C1917]">{r.titulo}</p>
                                                        <p className="text-xs text-[#57534E]">
                                                            {r.costoPuntos} pts · Stock: {r.stock}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleEditarRecompensa(r)}
                                                            className="p-2 rounded-lg hover:bg-[#FDF1DC] text-[#E64A00]"
                                                            title="Editar"
                                                        >
                                                            <Edit3 className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleEliminarRecompensa(r.id)}
                                                            className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                                                            title="Eliminar"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* TAB: CONFIGURACIÓN */}
                            {tabAdmin === 'config' && (
                                <div className="bg-white rounded-2xl border border-[#E7E2DC] p-6 shadow-sm max-w-xl">
                                    <h2 className="text-base font-extrabold text-[#1C1917] mb-1">
                                        Configuración de Catlab
                                    </h2>
                                    <p className="text-xs text-[#57534E] mb-5">
                                        Ajustá la regla de puntos, el logo y los canales de contacto de tu emprendimiento.
                                    </p>

                                    <form onSubmit={handleGuardarConfig} className="space-y-4">
                                        {/* LOGO PNG PERSONALIZADO */}
                                        <div className="p-4 rounded-2xl bg-[#FAF9F7] border border-[#E7E2DC] space-y-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <div>
                                                    <p className="text-xs font-bold text-[#1C1917]">
                                                        Logo del encabezado (PNG / imagen)
                                                    </p>
                                                    <p className="text-[11px] text-[#57534E]">
                                                        Subí tu archivo PNG transparente para reemplazar el logo actual.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-3">
                                                <div className="h-12 px-3 rounded-xl bg-white border border-[#E7E2DC] flex items-center justify-center">
                                                    {logoUrl ? (
                                                        <img
                                                            src={logoUrl}
                                                            alt="Vista previa del logo"
                                                            className="h-9 w-auto max-w-[140px] object-contain"
                                                        />
                                                    ) : (
                                                        <CatlabLogo className="h-9 w-auto" />
                                                    )}
                                                </div>

                                                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDF1DC] text-[#E64A00] text-xs font-bold cursor-pointer hover:brightness-95 transition">
                                                    <span>Subir imagen</span>
                                                    <input
                                                        type="file"
                                                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                                        onChange={handleSubirLogo}
                                                        className="hidden"
                                                    />
                                                </label>

                                                {logoUrl && (
                                                    <button
                                                        type="button"
                                                        onClick={handleQuitarLogo}
                                                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#E7E2DC] bg-white text-xs font-semibold text-[#57534E] hover:text-[#1C1917] transition"
                                                    >
                                                        <X className="w-3.5 h-3.5" />
                                                        <span>Quitar logo</span>
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-[#57534E] mb-1">
                                                Puntos por cada $1.000 gastados
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={puntosPorCada1000}
                                                onChange={(e) =>
                                                    setData((prev) => ({
                                                        ...prev,
                                                        config: {
                                                            ...prev.config,
                                                            puntosPorCada1000: Number(e.target.value) || 0,
                                                        },
                                                    }))
                                                }
                                                className="w-full rounded-xl border border-[#E7E2DC] bg-white px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-[#57534E] mb-1">
                                                WhatsApp de la tienda
                                            </label>
                                            <input
                                                type="text"
                                                value={whatsappTienda}
                                                onChange={(e) =>
                                                    setData((prev) => ({
                                                        ...prev,
                                                        config: {
                                                            ...prev.config,
                                                            whatsappTienda: e.target.value,
                                                        },
                                                    }))
                                                }
                                                className="w-full rounded-xl border border-[#E7E2DC] bg-white px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-[#57534E] mb-1">
                                                Usuario de Instagram
                                            </label>
                                            <input
                                                type="text"
                                                value={instagramUsuario}
                                                onChange={(e) =>
                                                    setData((prev) => ({
                                                        ...prev,
                                                        config: {
                                                            ...prev.config,
                                                            instagramUsuario: e.target.value,
                                                        },
                                                    }))
                                                }
                                                className="w-full rounded-xl border border-[#E7E2DC] bg-white px-3 py-2 text-sm text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#C2CEFF]"
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#C2CEFF] text-[#1C1917] font-bold text-sm hover:brightness-95 transition"
                                        >
                                            Guardar configuración
                                        </button>
                                    </form>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </main>

        {/* MODAL CANJE EXITOSO */}
        {canjeReciente && (
            <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-xl border border-[#E7E2DC] relative">
                    <button
                        type="button"
                        onClick={() => setCanjeReciente(null)}
                        className="absolute right-4 top-4 p-1 rounded-lg hover:bg-[#F3F0EC]"
                    >
                        <X className="w-4 h-4" />
                    </button>
                    <div className="w-12 h-12 rounded-2xl bg-[#FDF1DC] text-[#E64A00] flex items-center justify-center mx-auto mb-3">
                        <Gift className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-extrabold text-[#1C1917] mb-1">
                        ¡Premio canjeado!
                    </h3>
                    <p className="text-xs text-[#57534E] mb-4">{canjeReciente.recompensaTitulo}</p>

                    <div className="bg-[#FAF9F7] border border-dashed border-[#E64A00] rounded-2xl p-4 mb-4">
                        <p className="text-[11px] text-[#57534E] mb-1">Tu código único</p>
                        <div className="flex items-center justify-center gap-2">
                            <span className="font-mono text-2xl font-extrabold text-[#E64A00]">
                                {canjeReciente.codigo}
                            </span>
                            <button
                                type="button"
                                onClick={() => handleCopiarCodigo(canjeReciente.codigo)}
                                className="p-1.5 rounded-lg bg-[#FDF1DC] text-[#E64A00]"
                                title="Copiar código"
                            >
                                {copiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <a
                        href={`https://wa.me/${normalizarTel(whatsappTienda)}?text=${encodeURIComponent(
                            `¡Hola Catlab! Canjeé "${canjeReciente.recompensaTitulo}" con mis puntos. Mi código es ${canjeReciente.codigo}.`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#C2CEFF] text-[#1C1917] font-bold text-sm hover:brightness-95 transition"
                    >
                        <MessageCircle className="w-4 h-4" />
                        <span>Enviar código por WhatsApp</span>
                    </a>
                </div>
            </div>
        )}

        {/* FOOTER */}
        <footer className="border-t border-[#E7E2DC] bg-white py-5 mt-8">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#57534E]">
                <div className="flex items-center gap-2">
                    <span className="font-bold tracking-normal text-[#1C1917]">CATLAB</span>
                    <span>· Club de Recompensas</span>
                </div>
                <div className="flex items-center gap-4">
                    <a
                        href={instagramLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#E64A00] transition"
                    >
                        <Instagram className="w-3.5 h-3.5" />
                        <span>{instagramUsuario}</span>
                    </a>
                    <a
                        href={whatsappLinkGeneral}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#E64A00] transition"
                    >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                    </a>
                </div>
            </div>
        </footer>

        {/* TOAST */}
        {toast && (
            <div
                className={`fixed bottom-4 right-4 z-50 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg ${toast.tipo === 'error'
                        ? 'bg-[#E64A00] text-white'
                        : 'bg-[#C2CEFF] text-[#1C1917]'
                    }`}
            >
                {toast.mensaje}
            </div>
        )}
    </div>
);
}