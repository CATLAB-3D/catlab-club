import React, { useEffect, useMemo, useState } from 'react';
import {
    Gift,
    MessageCircle,
    Lock,
    LogOut,
    Plus,
    ShoppingBag,
    Settings,
    Target,
    Trash2,
    Pencil,
    CheckCircle2,
    ArrowLeft,
    Sparkles,
    UserCheck,
    RefreshCw,
    Upload,
    X,
    Search,
    Download,
    SlidersHorizontal,
    Trophy,
    TrendingUp,
    Cake,
    Award,
    Zap,
} from 'lucide-react';
import { supabase } from './supabaseClient';

const limpiarDNI = (valor = '') => String(valor).replace(/\D/g, '').slice(0, 8);
const esDNIValido = (valor = '') => {
    const limpio = limpiarDNI(valor);
    return limpio.length >= 7 && limpio.length <= 8;
};
const limpiarTelefono = (valor = '') => String(valor).replace(/\D/g, '');
const formatearPesos = (monto) =>
    new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        maximumFractionDigits: 0,
    }).format(Number(monto || 0));

// Niveles según puntos ACTUALES del cliente
const obtenerNivel = (puntosActuales = 0, puntosBaseBronce = 10) => {
    const total = Number(puntosActuales || 0);
    if (total >= 800) {
        return {
            nombre: 'Oro',
            rank: 3,
            puntosPorMil: 20,
            bonoCumple: 80,
            siguiente: null,
            faltan: 0,
            progreso: 100,
            badgeClass: 'bg-amber-300 text-[#2A1D17] border-amber-200',
            badgeAdminClass: 'bg-amber-100 text-amber-900 border-amber-300',
            cardGradient: 'from-[#2A1D17] via-[#4D3418] to-[#C98A00]',
            avatarBorder: 'border-amber-300',
            barColor: 'bg-amber-300',
        };
    }
    if (total >= 300) {
        const faltan = 800 - total;
        const progreso = Math.min(100, Math.round(((total - 300) / (800 - 300)) * 100));
        return {
            nombre: 'Plata',
            rank: 2,
            puntosPorMil: 15,
            bonoCumple: 50,
            siguiente: 'Oro',
            faltan,
            progreso,
            badgeClass: 'bg-[#C2CEFF] text-[#2A1D17] border-white/70',
            badgeAdminClass: 'bg-[#C2CEFF]/55 text-[#2A1D17] border-[#8FA5FF]',
            cardGradient: 'from-[#2A1D17] via-[#343C59] to-[#6C8CFF]',
            avatarBorder: 'border-[#C2CEFF]',
            barColor: 'bg-[#C2CEFF]',
        };
    }
    const faltan = 300 - total;
    const progreso = Math.min(100, Math.round((total / 300) * 100));
    return {
        nombre: 'Bronce',
        rank: 1,
        puntosPorMil: Number(puntosBaseBronce || 10),
        bonoCumple: 30,
        siguiente: 'Plata',
        faltan,
        progreso,
        badgeClass: 'bg-[#FDF1DC]/95 text-[#2A1D17] border-[#E64A00]/40',
        badgeAdminClass: 'bg-orange-100 text-orange-900 border-orange-300',
        cardGradient: 'from-[#2A1D17] via-[#3A2820] to-[#E64A00]',
        avatarBorder: 'border-[#FDF1DC]/70',
        barColor: 'bg-[#FDF1DC]',
    };
};

// Determina qué nivel requiere un premio (prioriza nivel_requerido guardado en Supabase)
const obtenerNivelRequeridoPremio = (recompensa = {}) => {
    const nivelGuardado = String(recompensa?.nivel_requerido || '').trim().toLowerCase();
    if (nivelGuardado === 'oro') {
        return { nombre: 'Oro', rank: 3, badge: 'bg-amber-200 text-amber-950' };
    }
    if (nivelGuardado === 'plata') {
        return { nombre: 'Plata', rank: 2, badge: 'bg-[#C2CEFF] text-[#2A1D17]' };
    }
    if (nivelGuardado === 'bronce') {
        return { nombre: 'Bronce', rank: 1, badge: 'bg-orange-100 text-orange-900' };
    }

    const pts = Number(recompensa?.puntos_requeridos || 0);
    if (pts >= 800) return { nombre: 'Oro', rank: 3, badge: 'bg-amber-200 text-amber-950' };
    if (pts >= 300) return { nombre: 'Plata', rank: 2, badge: 'bg-[#C2CEFF] text-[#2A1D17]' };
    return { nombre: 'Bronce', rank: 1, badge: 'bg-orange-100 text-orange-900' };
};

// Calcula días restantes hasta el próximo cumpleaños (ignora el año de nacimiento)
const calcularDiasHastaCumple = (fechaStr) => {
    if (!fechaStr) return null;
    const partes = String(fechaStr).split('-');
    if (partes.length < 3) return null;
    const mes = Number(partes[1]);
    const dia = Number(partes[2]);
    if (!mes || !dia) return null;

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    let proximo = new Date(hoy.getFullYear(), mes - 1, dia);
    proximo.setHours(0, 0, 0, 0);

    if (proximo < hoy) {
        proximo = new Date(hoy.getFullYear() + 1, mes - 1, dia);
        proximo.setHours(0, 0, 0, 0);
    }

    const diffMs = proximo - hoy;
    const dias = Math.round(diffMs / (1000 * 60 * 60 * 24));
    const fechaCorta = `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}`;
    return { dias, fechaCorta };
};

// Silueta minimalista de gato para la credencial digital
const SiluetaGato = ({ className = 'h-10 w-10' }) => (
    <svg viewBox="0 0 64 64" fill="currentColor" className={className} aria-hidden="true">
        <path d="M18 10L25 22C27.2 21.3 29.5 21 32 21C34.5 21 36.8 21.3 39 22L46 10C46.8 8.7 48.8 9.1 49 10.6L50.8 24.5C53.4 27.6 55 31.6 55 36C55 47.6 44.7 56 32 56C19.3 56 9 47.6 9 36C9 31.6 10.6 27.6 13.2 24.5L15 10.6C15.2 9.1 17.2 8.7 18 10Z" />
    </svg>
);

// Confeti sin librerías externas
const Confeti = ({ activo }) => {
    const piezas = useMemo(
        () =>
            Array.from({ length: 48 }, (_, i) => ({
                id: i,
                left: `${(i * 2.13) % 100}%`,
                delay: `${(i % 10) * 0.08}s`,
                duration: `${2.2 + (i % 5) * 0.35}s`,
                color: ['#E64A00', '#C2CEFF', '#FDF1DC', '#FFB703', '#2A1D17', '#6C8CFF'][i % 6],
                size: i % 3 === 0 ? 'w-3 h-3 rounded-full' : 'w-2.5 h-4 rounded-sm',
                rotate: (i * 37) % 360,
            })),
        []
    );

    if (!activo) return null;

    return (
        <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
            <style>{`
        @keyframes catlab-confeti-fall {
          0% {
            transform: translateY(-10vh) rotate(0deg);
            opacity: 1;
          }
          85% {
            opacity: 1;
          }
          100% {
            transform: translateY(105vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
            {piezas.map((p) => (
                <span
                    key={p.id}
                    className={`absolute top-0 ${p.size}`}
                    style={{
                        left: p.left,
                        backgroundColor: p.color,
                        animation: `catlab-confeti-fall ${p.duration} ease-in ${p.delay} forwards`,
                        transform: `rotate(${p.rotate}deg)`,
                    }}
                />
            ))}
        </div>
    );
};

const CONFIG_INICIAL = {
    whatsapp: '5493518085027',
    instagram: 'catlab.3d',
    puntos_por_mil: 10,
    logo_url: '',
    puntos_dobles: false,
    motivo_puntos_dobles: '',
};

export default function App() {
    const [modo, setModo] = useState('cliente'); // 'cliente' | 'admin'
    const [cargando, setCargando] = useState(true);
    const [aviso, setAviso] = useState(null); // { tipo: 'ok' | 'error', texto: string }
    const [mostrarConfeti, setMostrarConfeti] = useState(false);

    // Modal de felicitación por canje
    const [canjeExitoso, setCanjeExitoso] = useState(null);

    // Datos desde Supabase
    const [config, setConfig] = useState(CONFIG_INICIAL);
    const [recompensas, setRecompensas] = useState([]);
    const [clientes, setClientes] = useState([]);
    const [canjes, setCanjes] = useState([]);
    const [movimientosTodos, setMovimientosTodos] = useState([]);

    // Sesión de cliente
    const [clienteActual, setClienteActual] = useState(null);
    const [dniLogin, setDniLogin] = useState('');
    const [nombreRegistro, setNombreRegistro] = useState('');
    const [telefonoRegistro, setTelefonoRegistro] = useState('');
    const [cumpleRegistro, setCumpleRegistro] = useState('');
    const [necesitaRegistro, setNecesitaRegistro] = useState(false);
    const [movimientosCliente, setMovimientosCliente] = useState([]);
    const [procesandoCliente, setProcesandoCliente] = useState(false);

    // Sesión de admin
    const [adminAutenticado, setAdminAutenticado] = useState(false);
    const [pinInput, setPinInput] = useState('');
    const [verificandoPin, setVerificandoPin] = useState(false);
    const [tabAdmin, setTabAdmin] = useState('compra'); // 'compra' | 'catalogo' | 'canjes' | 'config'
    const [clienteCanjesFiltro, setClienteCanjesFiltro] = useState('todos');

    // Buscador de clientes en Admin
    const [busquedaCliente, setBusquedaCliente] = useState('');

    // Form Admin: cargar compra
    const [compraDni, setCompraDni] = useState('');
    const [compraNombre, setCompraNombre] = useState('');
    const [compraTelefono, setCompraTelefono] = useState('');
    const [compraCumple, setCompraCumple] = useState('');
    const [compraMonto, setCompraMonto] = useState('');
    const [compraNota, setCompraNota] = useState('');
    const [clienteCompraSeleccionado, setClienteCompraSeleccionado] = useState(null);

    // Edición rápida de teléfono y cumple de cliente en Admin
    const [clienteEditandoId, setClienteEditandoId] = useState(null);
    const [telefonoEditando, setTelefonoEditando] = useState('');
    const [cumpleEditando, setCumpleEditando] = useState('');

    // Ajuste manual de puntos en Admin
    const [clienteAjusteId, setClienteAjusteId] = useState(null);
    const [ajustePuntos, setAjustePuntos] = useState('');
    const [ajusteTipo, setAjusteTipo] = useState('sumar');
    const [ajusteMotivo, setAjusteMotivo] = useState('');

    // Form Admin: nueva o editar recompensa
    const [premioEditandoId, setPremioEditandoId] = useState(null);
    const [premioTitulo, setPremioTitulo] = useState('');
    const [premioDesc, setPremioDesc] = useState('');
    const [premioPuntos, setPremioPuntos] = useState('');
    const [premioCategoria, setPremioCategoria] = useState('Descuento');
    const [premioNivel, setPremioNivel] = useState('Bronce');

    // Form Admin: configuración
    const [cfgWhatsapp, setCfgWhatsapp] = useState(CONFIG_INICIAL.whatsapp);
    const [cfgInstagram, setCfgInstagram] = useState(CONFIG_INICIAL.instagram);
    const [cfgPuntosPorMil, setCfgPuntosPorMil] = useState(CONFIG_INICIAL.puntos_por_mil);
    const [cfgLogoUrl, setCfgLogoUrl] = useState(CONFIG_INICIAL.logo_url);
    const [cfgPuntosDobles, setCfgPuntosDobles] = useState(false);
    const [cfgMotivoPuntosDobles, setCfgMotivoPuntosDobles] = useState('');

    const factorPuntos = config.puntos_dobles ? 2 : 1;

    const mostrarAviso = (texto, tipo = 'ok') => {
        setAviso({ texto, tipo });
        setTimeout(() => setAviso(null), 4000);
    };

    const lanzarConfeti = () => {
        setMostrarConfeti(false);
        setTimeout(() => setMostrarConfeti(true), 10);
        setTimeout(() => setMostrarConfeti(false), 3800);
    };

    const nivelClienteActual = useMemo(() => {
        if (!clienteActual) return null;
        return obtenerNivel(Number(clienteActual.puntos || 0), config.puntos_por_mil);
    }, [clienteActual, config.puntos_por_mil]);

    const premiosPorNivel = useMemo(() => {
        const grupos = { Bronce: [], Plata: [], Oro: [] };
        recompensas.forEach((r) => {
            const nivelReq = obtenerNivelRequeridoPremio(r);
            grupos[nivelReq.nombre].push({ ...r, nivelReq });
        });
        return [
            { key: 'Bronce', titulo: 'Nivel Bronce', rango: '0 – 299 pts', rank: 1, items: grupos.Bronce },
            { key: 'Plata', titulo: 'Nivel Plata', rango: '300 – 799 pts', rank: 2, items: grupos.Plata },
            { key: 'Oro', titulo: 'Nivel Oro', rango: '800+ pts', rank: 3, items: grupos.Oro },
        ].filter((g) => g.items.length > 0);
    }, [recompensas]);

    const cargarDatos = async () => {
        setCargando(true);
        try {
            const [resCfg, resRec, resCli, resCan, resMov] = await Promise.all([
                supabase.from('configuracion').select('*').limit(1),
                supabase.from('recompensas').select('*').order('puntos_requeridos', { ascending: true }),
                supabase.from('clientes').select('*').order('created_at', { ascending: false }),
                supabase.from('canjes').select('*').order('created_at', { ascending: false }),
                supabase.from('movimientos').select('*').order('created_at', { ascending: false }),
            ]);

            if (resCfg.data && resCfg.data.length > 0) {
                const c = resCfg.data[0];
                const cfgNormalizada = {
                    id: c.id,
                    whatsapp: c.whatsapp || CONFIG_INICIAL.whatsapp,
                    instagram: (c.instagram || CONFIG_INICIAL.instagram).replace('@', ''),
                    puntos_por_mil: Number(c.puntos_por_mil || CONFIG_INICIAL.puntos_por_mil),
                    logo_url: c.logo_url || '',
                    puntos_dobles: Boolean(c.puntos_dobles),
                    motivo_puntos_dobles: c.motivo_puntos_dobles || '',
                };
                setConfig(cfgNormalizada);
                setCfgWhatsapp(cfgNormalizada.whatsapp);
                setCfgInstagram(cfgNormalizada.instagram);
                setCfgPuntosPorMil(cfgNormalizada.puntos_por_mil);
                setCfgLogoUrl(cfgNormalizada.logo_url);
                setCfgPuntosDobles(cfgNormalizada.puntos_dobles);
                setCfgMotivoPuntosDobles(cfgNormalizada.motivo_puntos_dobles);
            }

            if (resRec.data) setRecompensas(resRec.data);
            if (resCli.data) setClientes(resCli.data);
            if (resCan.data) setCanjes(resCan.data);
            if (resMov.data) setMovimientosTodos(resMov.data);

            if (clienteActual && resCli.data) {
                const actualizado = resCli.data.find((x) => x.id === clienteActual.id);
                if (actualizado) {
                    setClienteActual(actualizado);
                    cargarMovimientosCliente(actualizado.id);
                }
            }
        } catch (err) {
            mostrarAviso('No se pudieron cargar los datos de Supabase.', 'error');
        } finally {
            setCargando(false);
        }
    };

    const cargarMovimientosCliente = async (clienteId) => {
        const { data } = await supabase
            .from('movimientos')
            .select('*')
            .eq('cliente_id', clienteId)
            .order('created_at', { ascending: false })
            .limit(10);
        setMovimientosCliente(data || []);
    };

    useEffect(() => {
        cargarDatos();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const metaActual = useMemo(() => {
        if (!clienteActual) return null;
        if (clienteActual.meta_recompensa_id) {
            return recompensas.find((r) => r.id === clienteActual.meta_recompensa_id) || null;
        }
        return recompensas[0] || null;
    }, [clienteActual, recompensas]);

    const progresoMeta = useMemo(() => {
        if (!clienteActual || !metaActual || !metaActual.puntos_requeridos) return 0;
        return Math.min(
            100,
            Math.round((Number(clienteActual.puntos || 0) / Number(metaActual.puntos_requeridos)) * 100)
        );
    }, [clienteActual, metaActual]);

    const resumenAdmin = useMemo(() => {
        const ahora = new Date();
        const mesActual = ahora.getMonth();
        const anioActual = ahora.getFullYear();

        const puntosEsteMes = movimientosTodos
            .filter((m) => {
                if (Number(m.puntos || 0) <= 0) return false;
                if (!m.created_at) return false;
                const fecha = new Date(m.created_at);
                return fecha.getMonth() === mesActual && fecha.getFullYear() === anioActual;
            })
            .reduce((acc, m) => acc + Number(m.puntos || 0), 0);

        const canjesPendientes = canjes.filter((c) => c.estado !== 'Entregado').length;

        const topClientes = [...clientes]
            .sort((a, b) => Number(b.puntos || 0) - Number(a.puntos || 0))
            .slice(0, 3);

        const proximosCumples = clientes
            .map((c) => {
                const info = calcularDiasHastaCumple(c.cumpleanos);
                return info ? { ...c, diasFaltantes: info.dias, fechaCorta: info.fechaCorta } : null;
            })
            .filter(Boolean)
            .sort((a, b) => a.diasFaltantes - b.diasFaltantes);

        const proximoCumple = proximosCumples[0] || null;

        return { puntosEsteMes, canjesPendientes, topClientes, proximoCumple };
    }, [movimientosTodos, canjes, clientes]);

    const nivelProximoCumple = useMemo(() => {
        if (!resumenAdmin.proximoCumple) return null;
        return obtenerNivel(Number(resumenAdmin.proximoCumple.puntos || 0), config.puntos_por_mil);
    }, [resumenAdmin.proximoCumple, config.puntos_por_mil]);

    const clientesFiltrados = useMemo(() => {
        const q = busquedaCliente.trim().toLowerCase();
        if (!q) return clientes;
        return clientes.filter(
            (c) =>
                String(c.nombre || '').toLowerCase().includes(q) ||
                String(c.dni || '').toLowerCase().includes(q)
        );
    }, [clientes, busquedaCliente]);

    const clienteSeleccionadoCanjes = useMemo(() => {
        if (clienteCanjesFiltro === 'todos') return null;
        return clientes.find((c) => String(c.id) === String(clienteCanjesFiltro)) || null;
    }, [clienteCanjesFiltro, clientes]);

    const canjesFiltrados = useMemo(() => {
        if (clienteCanjesFiltro === 'todos') return canjes;
        return canjes.filter((c) => String(c.cliente_id) === String(clienteCanjesFiltro));
    }, [canjes, clienteCanjesFiltro]);

    const linkWhatsapp = (mensaje) =>
        `https://wa.me/${limpiarTelefono(config.whatsapp)}?text=${encodeURIComponent(mensaje)}`;

    const linkWhatsappCliente = (telefono, mensaje) => {
        let tel = limpiarTelefono(telefono);
        if (!tel) return null;
        if (tel.length === 10) {
            tel = `549${tel}`;
        }
        return `https://wa.me/${tel}?text=${encodeURIComponent(mensaje)}`;
    };

    const linkInstagram = `https://instagram.com/${(config.instagram || '').replace('@', '')}`;

    const exportarClientesCSV = () => {
        if (!clientes.length) {
            mostrarAviso('No hay clientes para exportar.', 'error');
            return;
        }

        const encabezados = ['Nombre', 'DNI', 'Telefono', 'Cumpleanos', 'PuntosActuales', 'Nivel'];
        const filas = clientes.map((c) => {
            const nivel = obtenerNivel(Number(c.puntos || 0), config.puntos_por_mil);
            return [
                `"${String(c.nombre || '').replace(/"/g, '""')}"`,
                `"${String(c.dni || '')}"`,
                `"${String(c.telefono || '')}"`,
                `"${String(c.cumpleanos || '')}"`,
                Number(c.puntos || 0),
                `"${nivel.nombre}"`,
            ];
        });

        const contenido = [encabezados.join(','), ...filas.map((f) => f.join(','))].join('\n');
        const blob = new Blob([`\uFEFF${contenido}`], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `clientes-catlab-${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        mostrarAviso('Archivo CSV descargado.');
    };

    // -------------------- TOGGLE RÁPIDO DE PUNTOS DOBLES --------------------
    const alternarPuntosDobles = async () => {
        const nuevoEstado = !config.puntos_dobles;
        try {
            if (config.id) {
                const { error } = await supabase
                    .from('configuracion')
                    .update({ puntos_dobles: nuevoEstado })
                    .eq('id', config.id);
                if (error) throw error;
            } else {
                const { error } = await supabase
                    .from('configuracion')
                    .insert({ ...CONFIG_INICIAL, puntos_dobles: nuevoEstado });
                if (error) throw error;
            }
            setConfig((prev) => ({ ...prev, puntos_dobles: nuevoEstado }));
            setCfgPuntosDobles(nuevoEstado);
            mostrarAviso(
                nuevoEstado
                    ? '¡Puntos Dobles (x2) ACTIVADOS! Todas las compras suman el doble.'
                    : 'Puntos Dobles desactivados. Volvió el puntaje normal.'
            );
        } catch (err) {
            mostrarAviso(
                'No se pudo actualizar. Revisá haber creado la columna puntos_dobles en Supabase.',
                'error'
            );
        }
    };

    // -------------------- CLIENTE: LOGIN / REGISTRO POR DNI --------------------
    const manejarIngresoCliente = async (e) => {
        e.preventDefault();
        const dniLimpio = limpiarDNI(dniLogin);

        if (!esDNIValido(dniLimpio)) {
            mostrarAviso('Ingresá un DNI válido de 7 u 8 dígitos (sin puntos).', 'error');
            return;
        }

        setProcesandoCliente(true);
        try {
            const { data: existente, error } = await supabase
                .from('clientes')
                .select('*')
                .eq('dni', dniLimpio)
                .maybeSingle();

            if (error) throw error;

            if (existente) {
                setClienteActual(existente);
                setNecesitaRegistro(false);
                await cargarMovimientosCliente(existente.id);
                mostrarAviso(`¡Hola de nuevo, ${existente.nombre}!`);
            } else {
                setNecesitaRegistro(true);
            }
        } catch (err) {
            mostrarAviso('Error al consultar tu DNI. Revisá que la columna dni exista en Supabase.', 'error');
        } finally {
            setProcesandoCliente(false);
        }
    };

    const manejarRegistroCliente = async (e) => {
        e.preventDefault();
        const dniLimpio = limpiarDNI(dniLogin);
        const nombreLimpio = nombreRegistro.trim();
        const telLimpio = limpiarTelefono(telefonoRegistro);

        if (!esDNIValido(dniLimpio)) {
            mostrarAviso('Ingresá un DNI válido de 7 u 8 dígitos (sin puntos).', 'error');
            return;
        }
        if (nombreLimpio.length < 2) {
            mostrarAviso('Ingresá tu nombre para completar el registro.', 'error');
            return;
        }
        if (telLimpio.length < 8) {
            mostrarAviso('Ingresá un número de WhatsApp válido.', 'error');
            return;
        }
        if (!cumpleRegistro) {
            mostrarAviso('Ingresá tu fecha de cumpleaños para completar el registro.', 'error');
            return;
        }

        setProcesandoCliente(true);
        try {
            const nuevoCliente = {
                dni: dniLimpio,
                nombre: nombreLimpio,
                telefono: telLimpio,
                cumpleanos: cumpleRegistro,
                puntos: 0,
            };

            const { data, error } = await supabase
                .from('clientes')
                .insert(nuevoCliente)
                .select()
                .single();

            if (error) throw error;

            setClienteActual(data);
            setClientes((prev) => [data, ...prev]);
            setNecesitaRegistro(false);
            setMovimientosCliente([]);
            mostrarAviso(`¡Bienvenido/a al Club Catlab, ${data.nombre}!`);
        } catch (err) {
            mostrarAviso(
                'No se pudo registrar el DNI. Verificá que la columna cumpleanos exista en Supabase.',
                'error'
            );
        } finally {
            setProcesandoCliente(false);
        }
    };

    const elegirMeta = async (recompensaId) => {
        if (!clienteActual) return;
        try {
            const { error } = await supabase
                .from('clientes')
                .update({ meta_recompensa_id: recompensaId })
                .eq('id', clienteActual.id);

            if (error) throw error;

            setClienteActual({ ...clienteActual, meta_recompensa_id: recompensaId });
            mostrarAviso('Meta actualizada.');
        } catch (err) {
            setClienteActual({ ...clienteActual, meta_recompensa_id: recompensaId });
            mostrarAviso('Meta seleccionada.');
        }
    };

    const solicitarCanje = async (recompensa) => {
        if (!clienteActual) return;
        const puntosCliente = Number(clienteActual.puntos || 0);
        const costo = Number(recompensa.puntos_requeridos || 0);
        const nivelCliente = obtenerNivel(puntosCliente, config.puntos_por_mil);
        const nivelReq = obtenerNivelRequeridoPremio(recompensa);

        if (nivelCliente.rank < nivelReq.rank) {
            mostrarAviso(`Este premio requiere Nivel ${nivelReq.nombre}.`, 'error');
            return;
        }

        if (puntosCliente < costo) {
            mostrarAviso(`Te faltan ${costo - puntosCliente} puntos para este premio.`, 'error');
            return;
        }

        try {
            const nuevosPuntos = puntosCliente - costo;
            const codigoCanje = String(Math.floor(1000 + Math.random() * 9000));

            const { error: errUpd } = await supabase
                .from('clientes')
                .update({ puntos: nuevosPuntos })
                .eq('id', clienteActual.id);
            if (errUpd) throw errUpd;

            await supabase.from('canjes').insert({
                cliente_id: clienteActual.id,
                cliente_nombre: clienteActual.nombre,
                recompensa_id: recompensa.id,
                recompensa_titulo: recompensa.titulo,
                puntos_usados: costo,
                codigo: codigoCanje,
                estado: 'Pendiente',
            });

            await supabase.from('movimientos').insert({
                cliente_id: clienteActual.id,
                tipo: 'canje',
                puntos: -costo,
                descripcion: `Canje: ${recompensa.titulo} (Cód: ${codigoCanje})`,
            });

            const actualizado = { ...clienteActual, puntos: nuevosPuntos };
            setClienteActual(actualizado);
            await cargarDatos();

            const waUrl = linkWhatsapp(
                `¡Hola Catlab! Soy ${clienteActual.nombre} (DNI ${clienteActual.dni}) y canjeé "${recompensa.titulo}" por ${costo} pts. Mi código de seguridad es: ${codigoCanje}`
            );
            lanzarConfeti();
            setCanjeExitoso({
                titulo: recompensa.titulo,
                codigo: codigoCanje,
                costo,
                waUrl,
            });
        } catch (err) {
            mostrarAviso('No se pudo completar el canje. Intentá de nuevo.', 'error');
        }
    };

    // -------------------- ADMIN (PIN validado en Supabase) --------------------
    const manejarLoginAdmin = async (e) => {
        e.preventDefault();
        const pin = pinInput.trim();
        if (!pin) {
            mostrarAviso('Ingresá el PIN.', 'error');
            return;
        }

        setVerificandoPin(true);
        try {
            const { data: esValido, error } = await supabase.rpc('verificar_pin_admin', {
                pin_ingresado: pin,
            });

            if (error) throw error;

            if (esValido) {
                setAdminAutenticado(true);
                setPinInput('');
                mostrarAviso('Acceso concedido al Panel Administrador.');
            } else {
                mostrarAviso('PIN incorrecto.', 'error');
            }
        } catch (err) {
            mostrarAviso(
                'Error al verificar el PIN. Revisá haber creado la función verificar_pin_admin en Supabase.',
                'error'
            );
        } finally {
            setVerificandoPin(false);
        }
    };

    const verCanjesDeCliente = (clienteId) => {
        setClienteCanjesFiltro(String(clienteId));
        setTabAdmin('canjes');
    };

    const seleccionarClienteParaCompra = (cliente) => {
        setClienteCompraSeleccionado(cliente);
        setCompraDni(limpiarDNI(cliente.dni || ''));
        setCompraNombre(cliente.nombre || '');
        setCompraTelefono(cliente.telefono || '');
        setCompraCumple(cliente.cumpleanos || '');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        mostrarAviso(`Cliente seleccionado: ${cliente.nombre}`);
    };

    const limpiarSeleccionCompra = () => {
        setClienteCompraSeleccionado(null);
        setCompraDni('');
        setCompraNombre('');
        setCompraTelefono('');
        setCompraCumple('');
    };

    const cargarCompraAdmin = async (e) => {
        e.preventDefault();
        const dniLimpio = limpiarDNI(compraDni);
        const montoNum = Number(compraMonto);
        const telLimpio = limpiarTelefono(compraTelefono);

        if (!esDNIValido(dniLimpio)) {
            mostrarAviso('Ingresá un DNI válido de 7 u 8 dígitos (sin puntos).', 'error');
            return;
        }
        if (!montoNum || montoNum <= 0) {
            mostrarAviso('Ingresá un monto de compra válido.', 'error');
            return;
        }

        try {
            let { data: cliente } = await supabase
                .from('clientes')
                .select('*')
                .eq('dni', dniLimpio)
                .maybeSingle();

            const puntosActuales = cliente ? Number(cliente.puntos || 0) : 0;
            const nivelActual = obtenerNivel(puntosActuales, config.puntos_por_mil);
            const multiplicadorBase = nivelActual.puntosPorMil;
            const multiplicadorFinal = multiplicadorBase * factorPuntos;
            const puntosGanados = Math.max(1, Math.floor((montoNum / 1000) * multiplicadorFinal));

            if (!cliente) {
                const nombreFinal = compraNombre.trim() || `Cliente ${dniLimpio}`;
                const { data: creado, error: errCre } = await supabase
                    .from('clientes')
                    .insert({
                        dni: dniLimpio,
                        nombre: nombreFinal,
                        telefono: telLimpio || null,
                        cumpleanos: compraCumple || null,
                        puntos: puntosGanados,
                    })
                    .select()
                    .single();
                if (errCre) throw errCre;
                cliente = creado;
            } else {
                const datosActualizar = {
                    puntos: Number(cliente.puntos || 0) + puntosGanados,
                };
                if (telLimpio) datosActualizar.telefono = telLimpio;
                if (compraCumple) datosActualizar.cumpleanos = compraCumple;

                const { data: actualizado, error: errAct } = await supabase
                    .from('clientes')
                    .update(datosActualizar)
                    .eq('id', cliente.id)
                    .select()
                    .single();
                if (errAct) throw errAct;
                cliente = actualizado;
            }

            const detalleBase = compraNota.trim() || `Compra ${formatearPesos(montoNum)}`;
            const etiquetaX2 = config.puntos_dobles ? ' (x2 Puntos Dobles)' : '';
            await supabase.from('movimientos').insert({
                cliente_id: cliente.id,
                tipo: 'compra',
                monto: montoNum,
                puntos: puntosGanados,
                descripcion: `${detalleBase} · Nivel ${nivelActual.nombre} ($1.000 = ${multiplicadorFinal} pts)${etiquetaX2}`,
            });

            setCompraDni('');
            setCompraNombre('');
            setCompraTelefono('');
            setCompraCumple('');
            setCompraMonto('');
            setCompraNota('');
            setClienteCompraSeleccionado(null);
            await cargarDatos();
            mostrarAviso(
                `Sumados +${puntosGanados} pts a ${cliente.nombre} (Nivel ${nivelActual.nombre}: $1.000 = ${multiplicadorFinal} pts${etiquetaX2}).`
            );
        } catch (err) {
            mostrarAviso('Error al registrar la compra en Supabase.', 'error');
        }
    };

    const regalarBonoCumple = async (cliente) => {
        const nivelCliente = obtenerNivel(Number(cliente.puntos || 0), config.puntos_por_mil);
        const bono = nivelCliente.bonoCumple;
        try {
            const nuevosPuntos = Number(cliente.puntos || 0) + bono;
            const { error: errUpd } = await supabase
                .from('clientes')
                .update({ puntos: nuevosPuntos })
                .eq('id', cliente.id);
            if (errUpd) throw errUpd;

            await supabase.from('movimientos').insert({
                cliente_id: cliente.id,
                tipo: 'ajuste',
                puntos: bono,
                descripcion: `Regalo de cumpleaños (${new Date().getFullYear()}) · Nivel ${nivelCliente.nombre}`,
            });

            await cargarDatos();
            mostrarAviso(
                `¡Regalados +${bono} pts de cumpleaños a ${cliente.nombre} (Nivel ${nivelCliente.nombre})!`
            );
        } catch (err) {
            mostrarAviso('No se pudo sumar el regalo de cumpleaños.', 'error');
        }
    };

    const iniciarAjustePuntos = (cliente) => {
        setClienteEditandoId(null);
        setClienteAjusteId(cliente.id);
        setAjustePuntos('');
        setAjusteTipo('sumar');
        setAjusteMotivo('');
    };

    const cancelarAjustePuntos = () => {
        setClienteAjusteId(null);
        setAjustePuntos('');
        setAjusteTipo('sumar');
        setAjusteMotivo('');
    };

    const guardarAjustePuntos = async (cliente) => {
        const cantidad = Math.floor(Number(ajustePuntos));
        if (!cantidad || cantidad <= 0) {
            mostrarAviso('Ingresá una cantidad de puntos válida.', 'error');
            return;
        }

        const delta = ajusteTipo === 'sumar' ? cantidad : -cantidad;
        const puntosActuales = Number(cliente.puntos || 0);
        const nuevosPuntos = Math.max(0, puntosActuales + delta);
        const motivoFinal =
            ajusteMotivo.trim() || (ajusteTipo === 'sumar' ? 'Ajuste manual (+)' : 'Ajuste manual (-)');

        try {
            const { error: errUpd } = await supabase
                .from('clientes')
                .update({ puntos: nuevosPuntos })
                .eq('id', cliente.id);
            if (errUpd) throw errUpd;

            await supabase.from('movimientos').insert({
                cliente_id: cliente.id,
                tipo: 'ajuste',
                puntos: delta,
                descripcion: motivoFinal,
            });

            cancelarAjustePuntos();
            await cargarDatos();
            mostrarAviso(
                `${ajusteTipo === 'sumar' ? 'Sumados' : 'Restados'} ${cantidad} pts a ${cliente.nombre}.`
            );
        } catch (err) {
            mostrarAviso('No se pudo realizar el ajuste manual.', 'error');
        }
    };

    const iniciarEdicionDatosCliente = (cliente) => {
        setClienteAjusteId(null);
        setClienteEditandoId(cliente.id);
        setTelefonoEditando(cliente.telefono || '');
        setCumpleEditando(cliente.cumpleanos || '');
    };

    const cancelarEdicionDatosCliente = () => {
        setClienteEditandoId(null);
        setTelefonoEditando('');
        setCumpleEditando('');
    };

    const guardarDatosCliente = async (clienteId) => {
        const telLimpio = limpiarTelefono(telefonoEditando);
        try {
            const { error } = await supabase
                .from('clientes')
                .update({
                    telefono: telLimpio || null,
                    cumpleanos: cumpleEditando || null,
                })
                .eq('id', clienteId);
            if (error) throw error;

            cancelarEdicionDatosCliente();
            await cargarDatos();
            mostrarAviso('Datos del cliente actualizados.');
        } catch (err) {
            mostrarAviso('No se pudieron actualizar los datos del cliente.', 'error');
        }
    };

    const iniciarEdicionRecompensa = (recompensa) => {
        const nivelActualPremio = obtenerNivelRequeridoPremio(recompensa);
        setPremioEditandoId(recompensa.id);
        setPremioTitulo(recompensa.titulo || '');
        setPremioDesc(recompensa.descripcion || '');
        setPremioPuntos(String(recompensa.puntos_requeridos ?? ''));
        setPremioCategoria(recompensa.categoria || 'Descuento');
        setPremioNivel(nivelActualPremio.nombre);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelarEdicionRecompensa = () => {
        setPremioEditandoId(null);
        setPremioTitulo('');
        setPremioDesc('');
        setPremioPuntos('');
        setPremioCategoria('Descuento');
        setPremioNivel('Bronce');
    };

    const guardarRecompensa = async (e) => {
        e.preventDefault();
        const pts = Number(premioPuntos);
        if (!premioTitulo.trim() || !pts || pts <= 0) {
            mostrarAviso('Completá el título y los puntos requeridos.', 'error');
            return;
        }

        const payload = {
            titulo: premioTitulo.trim(),
            descripcion: premioDesc.trim(),
            puntos_requeridos: pts,
            categoria: premioCategoria,
            nivel_requerido: premioNivel,
        };

        try {
            if (premioEditandoId) {
                const { error } = await supabase
                    .from('recompensas')
                    .update(payload)
                    .eq('id', premioEditandoId);
                if (error) throw error;
                mostrarAviso('Premio actualizado correctamente.');
            } else {
                const { error } = await supabase.from('recompensas').insert(payload);
                if (error) throw error;
                mostrarAviso('Premio agregado al catálogo.');
            }

            cancelarEdicionRecompensa();
            await cargarDatos();
        } catch (err) {
            mostrarAviso(
                'No se pudo guardar. Revisá haber creado la columna nivel_requerido en la tabla recompensas de Supabase.',
                'error'
            );
        }
    };

    const eliminarRecompensa = async (id) => {
        try {
            await supabase.from('recompensas').delete().eq('id', id);
            if (premioEditandoId === id) {
                cancelarEdicionRecompensa();
            }
            await cargarDatos();
            mostrarAviso('Premio eliminado.');
        } catch (err) {
            mostrarAviso('No se pudo eliminar el premio.', 'error');
        }
    };

    const marcarCanjeEntregado = async (id) => {
        try {
            await supabase.from('canjes').update({ estado: 'Entregado' }).eq('id', id);
            await cargarDatos();
            mostrarAviso('Canje marcado como entregado.');
        } catch (err) {
            mostrarAviso('No se pudo actualizar el canje.', 'error');
        }
    };

    const manejarArchivoLogo = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            mostrarAviso('La imagen es muy pesada (máximo 2 MB).', 'error');
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            setCfgLogoUrl(String(reader.result || ''));
            mostrarAviso('Imagen cargada. Tocá "Guardar configuración" para aplicarla.');
        };
        reader.readAsDataURL(file);
    };

    const guardarConfiguracion = async (e) => {
        e.preventDefault();
        const payload = {
            whatsapp: limpiarTelefono(cfgWhatsapp),
            instagram: cfgInstagram.trim().replace('@', ''),
            puntos_por_mil: Math.max(1, Number(cfgPuntosPorMil || 10)),
            logo_url: cfgLogoUrl.trim() || null,
            puntos_dobles: Boolean(cfgPuntosDobles),
            motivo_puntos_dobles: cfgMotivoPuntosDobles.trim(),
        };

        try {
            if (config.id) {
                const { error } = await supabase.from('configuracion').update(payload).eq('id', config.id);
                if (error) throw error;
            } else {
                const { error } = await supabase.from('configuracion').insert(payload);
                if (error) throw error;
            }
            await cargarDatos();
            mostrarAviso('Configuración guardada.');
        } catch (err) {
            mostrarAviso(
                'No se pudo guardar. Revisá que las columnas logo_url, puntos_dobles y motivo_puntos_dobles existan en configuracion.',
                'error'
            );
        }
    };

    const nivelCompraPreview = useMemo(() => {
        if (clienteCompraSeleccionado) {
            return obtenerNivel(Number(clienteCompraSeleccionado.puntos || 0), config.puntos_por_mil);
        }
        const dniLimpio = limpiarDNI(compraDni);
        if (esDNIValido(dniLimpio)) {
            const encontrado = clientes.find((c) => limpiarDNI(c.dni) === dniLimpio);
            if (encontrado) {
                return obtenerNivel(Number(encontrado.puntos || 0), config.puntos_por_mil);
            }
        }
        return obtenerNivel(0, config.puntos_por_mil);
    }, [clienteCompraSeleccionado, compraDni, clientes, config.puntos_por_mil]);

    return (
        <div className="min-h-screen bg-[#FDF1DC] text-[#2A1D17] font-sans">
            <Confeti activo={mostrarConfeti} />

            {/* Modal de Felicitación al Canjear */}
            {canjeExitoso && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1D17]/55 p-4 backdrop-blur-sm">
                    <div className="relative w-full max-w-sm rounded-3xl border border-[#E64A00]/20 bg-white p-7 text-center shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setCanjeExitoso(null)}
                            aria-label="Cerrar"
                            className="absolute right-4 top-4 rounded-full p-1 text-[#2A1D17]/45 transition hover:bg-[#FDF1DC] hover:text-[#2A1D17]"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#C2CEFF] text-[#E64A00] shadow-sm">
                            <Gift className="h-8 w-8" />
                        </div>

                        <h3 className="text-2xl font-black text-[#2A1D17]">¡Felicitaciones!</h3>
                        <p className="mt-2 text-sm text-[#2A1D17]/80">
                            Canjeaste <strong>{canjeExitoso.titulo}</strong> por{' '}
                            <strong>{canjeExitoso.costo} pts</strong> con el código:
                        </p>

                        <div className="my-4 rounded-2xl border-2 border-dashed border-[#E64A00]/40 bg-[#FDF1DC]/70 py-3">
                            <p className="text-[11px] font-bold uppercase tracking-widest text-[#2A1D17]/60">
                                Código de seguridad
                            </p>
                            <p className="mt-0.5 text-3xl font-black tracking-widest text-[#E64A00]">
                                {canjeExitoso.codigo}
                            </p>
                        </div>

                        <p className="mb-5 text-xs text-[#2A1D17]/65">
                            Tocá el botón para enviarnos tu código por WhatsApp y coordinar tu premio.
                        </p>

                        <div className="flex flex-col gap-2">
                            <a
                                href={canjeExitoso.waUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-black text-white shadow-sm transition hover:bg-emerald-700"
                            >
                                <MessageCircle className="h-4 w-4" />
                                Enviar por WhatsApp
                            </a>
                            <button
                                type="button"
                                onClick={() => setCanjeExitoso(null)}
                                className="w-full rounded-xl border border-[#2A1D17]/15 py-2.5 text-xs font-bold text-[#2A1D17]/75 transition hover:bg-[#FDF1DC]"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <header className="sticky top-0 z-20 border-b border-[#E64A00]/15 bg-[#FDF1DC]/95 backdrop-blur">
                <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
                    <button
                        type="button"
                        onClick={() => {
                            setModo('cliente');
                            setNecesitaRegistro(false);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        title="Volver al inicio"
                        className="flex cursor-pointer items-center gap-2 transition hover:opacity-85"
                    >
                        {config.logo_url ? (
                            <img
                                src={config.logo_url}
                                alt="Catlab"
                                className="h-9 max-w-[160px] object-contain"
                            />
                        ) : (
                            <span
                                className="text-2xl font-black tracking-tight text-[#E64A00]"
                                style={{ letterSpacing: '-0.03em' }}
                            >
                                catlab
                            </span>
                        )}
                        <span className="rounded-full bg-[#C2CEFF] px-2.5 py-0.5 text-xs font-bold text-[#2A1D17]">
                            Club
                        </span>
                    </button>

                    <div className="flex items-center gap-2">
                        <a
                            href={linkInstagram}
                            target="_blank"
                            rel="noreferrer"
                            title="Instagram Catlab"
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E64A00]/25 bg-white text-[#E64A00] transition hover:bg-[#E64A00] hover:text-white"
                        >
                            <svg
                                className="h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                            </svg>
                        </a>
                        <a
                            href={linkWhatsapp('¡Hola Catlab! Quiero consultar por el Club de Puntos.')}
                            target="_blank"
                            rel="noreferrer"
                            title="WhatsApp Catlab"
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E64A00]/25 bg-white text-[#E64A00] transition hover:bg-[#E64A00] hover:text-white"
                        >
                            <MessageCircle className="h-4 w-4" />
                        </a>
                        <button
                            onClick={() => setModo(modo === 'cliente' ? 'admin' : 'cliente')}
                            className="flex items-center gap-1.5 rounded-full bg-[#E64A00] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#c84000]"
                        >
                            {modo === 'cliente' ? (
                                <>
                                    <Lock className="h-3.5 w-3.5" />
                                    Admin
                                </>
                            ) : (
                                <>
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    Cliente
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </header>

            {/* Notificación flotante */}
            {aviso && (
                <div className="fixed bottom-5 right-5 z-50">
                    <div
                        className={`rounded-2xl px-4 py-3 text-sm font-semibold shadow-lg ${aviso.tipo === 'error'
                                ? 'bg-[#2A1D17] text-white'
                                : 'bg-[#E64A00] text-white'
                            }`}
                    >
                        {aviso.texto}
                    </div>
                </div>
            )}

            <main className="mx-auto max-w-4xl px-4 py-8">
                {cargando && !clientes.length && !recompensas.length ? (
                    <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
                        <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#E64A00]" />
                        <p className="mt-3 text-sm font-medium text-[#2A1D17]/70">
                            Conectando con Catlab Club...
                        </p>
                    </div>
                ) : modo === 'cliente' ? (
                    /* ======================= VISTA CLIENTE ======================= */
                    <div className="space-y-8">
                        {/* Banner activo cuando hay Días de Puntos Dobles */}
                        {config.puntos_dobles && (
                            <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E64A00] via-[#FF6B00] to-[#E64A00] px-4 py-3 text-center text-white shadow-md">
                                <Zap className="h-5 w-5 shrink-0 fill-amber-200 text-amber-200" />
                                <p className="text-sm font-black tracking-wide">
                                    ¡HOY PUNTOS DOBLES (x2)!
                                </p>
                                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold">
                                    {config.motivo_puntos_dobles?.trim() || 'Todas tus compras suman el doble'}
                                </span>
                            </div>
                        )}

                        {/* Banner: Cómo funciona (en 3 pasos) + Niveles */}
                        <section className="rounded-3xl border border-[#E64A00]/10 bg-white p-5 shadow-sm">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-xs font-black uppercase tracking-wider text-[#E64A00]">
                                    ¿Cómo funciona Catlab Club?
                                </h2>
                                <div className="flex flex-wrap gap-1.5 text-[10px] font-black">
                                    <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-orange-900">
                                        Bronce: $1.000 = {config.puntos_por_mil * factorPuntos} pts
                                    </span>
                                    <span className="rounded-full bg-[#C2CEFF]/70 px-2.5 py-0.5 text-[#2A1D17]">
                                        Plata: $1.000 = {15 * factorPuntos} pts
                                    </span>
                                    <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-amber-950">
                                        Oro: $1.000 = {20 * factorPuntos} pts
                                    </span>
                                </div>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-3">
                                <div className="flex items-center gap-3 rounded-2xl bg-[#FDF1DC]/60 p-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C2CEFF] text-[#2A1D17]">
                                        <ShoppingBag className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black">1. Comprá</p>
                                        <p className="text-[11px] text-[#2A1D17]/70">Decinos tu DNI al comprar</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 rounded-2xl bg-[#FDF1DC]/60 p-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E64A00]/15 text-[#E64A00]">
                                        <Sparkles className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black">2. Subí de nivel</p>
                                        <p className="text-[11px] text-[#2A1D17]/70">Según tus puntos actuales</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 rounded-2xl bg-[#FDF1DC]/60 p-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C2CEFF] text-[#2A1D17]">
                                        <Gift className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black">3. Canjeá premios</p>
                                        <p className="text-[11px] text-[#2A1D17]/70">Desbloqueá más categorías</p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {!clienteActual ? (
                            <div className="mx-auto max-w-md rounded-3xl border border-[#E64A00]/10 bg-white p-8 shadow-sm">
                                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C2CEFF] text-[#2A1D17]">
                                    <SiluetaGato className="h-7 w-7" />
                                </div>

                                <h1 className="text-2xl font-black text-[#2A1D17]">
                                    ¡Sumá puntos con cada compra!
                                </h1>
                                <p className="mt-2 text-sm text-[#2A1D17]/70">
                                    Ingresá tu <strong>DNI sin puntos</strong> para ver tu credencial, tu nivel y canjear premios.
                                </p>

                                {!necesitaRegistro ? (
                                    <form onSubmit={manejarIngresoCliente} className="mt-6 space-y-4">
                                        <div>
                                            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-[#2A1D17]/70">
                                                Número de DNI (sin puntos)
                                            </label>
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                value={dniLogin}
                                                onChange={(e) => setDniLogin(limpiarDNI(e.target.value))}
                                                placeholder="Ej: 40123456"
                                                className="w-full rounded-xl border border-[#2A1D17]/15 bg-[#FDF1DC]/40 px-4 py-3 text-base font-semibold outline-none focus:border-[#E64A00] focus:bg-white"
                                                required
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={procesandoCliente}
                                            className="w-full rounded-xl bg-[#C2CEFF] py-3 text-sm font-black text-[#2A1D17] transition hover:bg-[#b0c0ff] disabled:opacity-60"
                                        >
                                            {procesandoCliente ? 'Buscando...' : 'Ingresar a mis puntos'}
                                        </button>
                                    </form>
                                ) : (
                                    <form onSubmit={manejarRegistroCliente} className="mt-6 space-y-4">
                                        <div className="rounded-xl bg-[#C2CEFF]/35 px-3 py-2 text-xs font-semibold text-[#2A1D17]">
                                            ¡Es tu primera vez con DNI <strong>{limpiarDNI(dniLogin)}</strong>! Completá tus datos para crear tu cuenta.
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-[#2A1D17]/70">
                                                Tu nombre y apellido
                                            </label>
                                            <input
                                                type="text"
                                                value={nombreRegistro}
                                                onChange={(e) => setNombreRegistro(e.target.value)}
                                                placeholder="Ej: Juan Perez"
                                                className="w-full rounded-xl border border-[#2A1D17]/15 bg-[#FDF1DC]/40 px-4 py-3 text-sm font-medium outline-none focus:border-[#E64A00] focus:bg-white"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-[#2A1D17]/70">
                                                WhatsApp
                                            </label>
                                            <input
                                                type="tel"
                                                value={telefonoRegistro}
                                                onChange={(e) => setTelefonoRegistro(e.target.value)}
                                                placeholder="Ej: 3511234567"
                                                className="w-full rounded-xl border border-[#2A1D17]/15 bg-[#FDF1DC]/40 px-4 py-3 text-sm font-medium outline-none focus:border-[#E64A00] focus:bg-white"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-[#2A1D17]/70">
                                                Fecha de Cumpleaños
                                            </label>
                                            <input
                                                type="date"
                                                value={cumpleRegistro}
                                                onChange={(e) => setCumpleRegistro(e.target.value)}
                                                className="w-full rounded-xl border border-[#2A1D17]/15 bg-[#FDF1DC]/40 px-4 py-3 text-sm font-medium outline-none focus:border-[#E64A00] focus:bg-white"
                                                required
                                            />
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setNecesitaRegistro(false)}
                                                className="w-1/3 rounded-xl border border-[#2A1D17]/15 py-3 text-sm font-bold text-[#2A1D17]/70"
                                            >
                                                Volver
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={procesandoCliente}
                                                className="w-2/3 rounded-xl bg-[#E64A00] py-3 text-sm font-black text-white transition hover:bg-[#c84000] disabled:opacity-60"
                                            >
                                                {procesandoCliente ? 'Creando...' : 'Crear mi cuenta'}
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        ) : (
                            /* Tarjeta digital estilo credencial con nivel */
                            <div className="space-y-4">
                                <div
                                    className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${nivelClienteActual.cardGradient} p-6 text-white shadow-xl`}
                                >
                                    <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#C2CEFF]/20 blur-2xl" />
                                    <div className="pointer-events-none absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-[#FDF1DC]/15 blur-2xl" />

                                    <div className="relative flex flex-wrap items-start justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div
                                                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 ${nivelClienteActual.avatarBorder} bg-[#C2CEFF] text-[#2A1D17] shadow-md`}
                                            >
                                                <SiluetaGato className="h-10 w-10" />
                                            </div>
                                            <div>
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span className="inline-block rounded-full bg-[#FDF1DC]/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-[#FDF1DC]">
                                                        Credencial Socio
                                                    </span>
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${nivelClienteActual.badgeClass}`}
                                                    >
                                                        <Award className="h-3 w-3" />
                                                        Nivel {nivelClienteActual.nombre}
                                                    </span>
                                                    {config.puntos_dobles && (
                                                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-black text-[#2A1D17]">
                                                            <Zap className="h-3 w-3" />
                                                            x2
                                                        </span>
                                                    )}
                                                </div>
                                                <h1 className="mt-1 text-2xl font-black tracking-tight text-white">
                                                    {clienteActual.nombre}
                                                </h1>
                                                <p className="text-xs font-semibold tracking-wider text-[#C2CEFF]">
                                                    DNI {clienteActual.dni} · $1.000 ={' '}
                                                    {nivelClienteActual.puntosPorMil * factorPuntos} pts · Cumple: +
                                                    {nivelClienteActual.bonoCumple} pts
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => {
                                                setClienteActual(null);
                                                setDniLogin('');
                                                setNecesitaRegistro(false);
                                            }}
                                            className="flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold text-white backdrop-blur transition hover:bg-white/20"
                                        >
                                            <LogOut className="h-3.5 w-3.5" />
                                            Salir
                                        </button>
                                    </div>

                                    <div className="relative mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-white/15 pt-4">
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FDF1DC]/75">
                                                Puntos disponibles
                                            </p>
                                            <div className="mt-0.5 flex items-baseline gap-2">
                                                <span className="text-5xl font-black tracking-tight text-white">
                                                    {clienteActual.puntos || 0}
                                                </span>
                                                <span className="text-sm font-bold text-[#C2CEFF]">pts</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-lg font-black tracking-tight text-[#FDF1DC]/90">
                                                catlab
                                            </span>
                                            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/65">
                                                Nivel actual: {nivelClienteActual.nombre}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="relative mt-4 rounded-2xl bg-black/20 p-3">
                                        <div className="flex items-center justify-between text-[11px] font-bold text-[#FDF1DC]">
                                            <span>
                                                {nivelClienteActual.siguiente
                                                    ? `Progreso hacia Nivel ${nivelClienteActual.siguiente}`
                                                    : '¡Alcanzaste el nivel máximo!'}
                                            </span>
                                            <span>
                                                {nivelClienteActual.siguiente
                                                    ? `Te faltan ${nivelClienteActual.faltan} pts`
                                                    : `$1.000 = ${20 * factorPuntos} pts`}
                                            </span>
                                        </div>
                                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/20">
                                            <div
                                                className={`h-full rounded-full ${nivelClienteActual.barColor} transition-all duration-500`}
                                                style={{ width: `${nivelClienteActual.progreso}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Barra de meta */}
                                {metaActual && (
                                    <div className="rounded-3xl border border-[#E64A00]/10 bg-white p-5 shadow-sm">
                                        <div className="flex items-center justify-between gap-2 text-sm font-bold">
                                            <span className="flex items-center gap-1.5">
                                                <Target className="h-4 w-4 text-[#E64A00]" />
                                                Tu meta: {metaActual.titulo}
                                            </span>
                                            <span>
                                                {clienteActual.puntos || 0} / {metaActual.puntos_requeridos} pts
                                            </span>
                                        </div>
                                        <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-[#C2CEFF]/35">
                                            <div
                                                className="h-full rounded-full bg-[#E64A00] transition-all duration-500"
                                                style={{ width: `${progresoMeta}%` }}
                                            />
                                        </div>
                                        <p className="mt-2 text-xs font-medium text-[#2A1D17]/75">
                                            {progresoMeta >= 100
                                                ? '¡Ya podés canjear tu meta!'
                                                : `Te faltan ${Math.max(
                                                    0,
                                                    Number(metaActual.puntos_requeridos) - Number(clienteActual.puntos || 0)
                                                )} pts para alcanzarla.`}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Catálogo de premios dividido por nivel */}
                        <section className="space-y-6">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="flex items-center gap-2 text-lg font-black">
                                    <Gift className="h-5 w-5 text-[#E64A00]" />
                                    Catálogo de premios por nivel
                                </h2>
                                {!clienteActual && (
                                    <span className="text-xs font-semibold text-[#2A1D17]/60">
                                        Ingresá tu DNI arriba para desbloquear y canjear
                                    </span>
                                )}
                            </div>

                            {recompensas.length === 0 ? (
                                <div className="rounded-2xl bg-white p-6 text-center text-sm text-[#2A1D17]/60">
                                    Todavía no hay premios cargados en el catálogo.
                                </div>
                            ) : (
                                premiosPorNivel.map((grupo) => {
                                    const bloqueadoPorNivel =
                                        clienteActual && nivelClienteActual && nivelClienteActual.rank < grupo.rank;
                                    return (
                                        <div key={grupo.key} className="space-y-3">
                                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A1D17]/10 pb-1.5">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-sm font-black text-[#2A1D17]">{grupo.titulo}</h3>
                                                    <span className="text-xs font-semibold text-[#2A1D17]/55">
                                                        ({grupo.rango})
                                                    </span>
                                                </div>
                                                {bloqueadoPorNivel && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-gray-200 px-2.5 py-0.5 text-[11px] font-bold text-gray-600">
                                                        <Lock className="h-3 w-3" />
                                                        Bloqueado · Requiere {grupo.titulo}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="grid gap-4 sm:grid-cols-2">
                                                {grupo.items.map((rec) => {
                                                    const puntosCli = Number(clienteActual?.puntos || 0);
                                                    const alcanza =
                                                        clienteActual &&
                                                        !bloqueadoPorNivel &&
                                                        puntosCli >= Number(rec.puntos_requeridos);
                                                    const esMeta = clienteActual && metaActual?.id === rec.id;

                                                    return (
                                                        <div
                                                            key={rec.id}
                                                            className={`flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition ${bloqueadoPorNivel
                                                                    ? 'border-gray-300 bg-gray-100/90 opacity-60 grayscale'
                                                                    : esMeta
                                                                        ? 'border-[#E64A00] bg-white'
                                                                        : 'border-[#2A1D17]/10 bg-white'
                                                                }`}
                                                        >
                                                            <div>
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <div className="flex items-center gap-1.5">
                                                                        <span className="rounded-full bg-[#C2CEFF]/50 px-2.5 py-0.5 text-[11px] font-bold">
                                                                            {rec.categoria || 'Premio'}
                                                                        </span>
                                                                        <span
                                                                            className={`rounded-full px-2 py-0.5 text-[10px] font-black ${rec.nivelReq.badge}`}
                                                                        >
                                                                            {rec.nivelReq.nombre}
                                                                        </span>
                                                                    </div>
                                                                    <span
                                                                        className={`text-sm font-black ${bloqueadoPorNivel ? 'text-gray-500' : 'text-[#E64A00]'
                                                                            }`}
                                                                    >
                                                                        {rec.puntos_requeridos} pts
                                                                    </span>
                                                                </div>
                                                                <h4 className="mt-3 flex items-center gap-1.5 text-base font-black">
                                                                    {bloqueadoPorNivel && (
                                                                        <Lock className="h-4 w-4 shrink-0 text-gray-500" />
                                                                    )}
                                                                    {rec.titulo}
                                                                </h4>
                                                                {rec.descripcion && (
                                                                    <p className="mt-1 text-xs text-[#2A1D17]/70">{rec.descripcion}</p>
                                                                )}
                                                            </div>

                                                            {clienteActual && (
                                                                <div className="mt-4 flex gap-2">
                                                                    {bloqueadoPorNivel ? (
                                                                        <button
                                                                            disabled
                                                                            className="flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-xl bg-gray-300 py-2 text-xs font-bold text-gray-600"
                                                                        >
                                                                            <Lock className="h-3.5 w-3.5" />
                                                                            Requiere Nivel {rec.nivelReq.nombre}
                                                                        </button>
                                                                    ) : (
                                                                        <>
                                                                            <button
                                                                                onClick={() => elegirMeta(rec.id)}
                                                                                className={`flex-1 rounded-xl border py-2 text-xs font-bold transition ${esMeta
                                                                                        ? 'border-[#E64A00] bg-[#E64A00]/10 text-[#E64A00]'
                                                                                        : 'border-[#2A1D17]/15 text-[#2A1D17]/70 hover:bg-[#FDF1DC]'
                                                                                    }`}
                                                                            >
                                                                                {esMeta ? 'Meta actual' : 'Fijar meta'}
                                                                            </button>
                                                                            <button
                                                                                onClick={() => solicitarCanje(rec)}
                                                                                disabled={!alcanza}
                                                                                className="flex-1 rounded-xl bg-[#E64A00] py-2 text-xs font-bold text-white transition hover:bg-[#c84000] disabled:bg-[#2A1D17]/15 disabled:text-[#2A1D17]/40"
                                                                            >
                                                                                {alcanza ? 'Canjear' : 'Faltan pts'}
                                                                            </button>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </section>

                        {/* Últimos movimientos */}
                        {clienteActual && movimientosCliente.length > 0 && (
                            <section className="rounded-2xl bg-white p-5 shadow-sm">
                                <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-[#2A1D17]/70">
                                    Últimos movimientos
                                </h2>
                                <div className="divide-y divide-[#2A1D17]/10">
                                    {movimientosCliente.map((m) => (
                                        <div key={m.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                                            <span className="font-medium">{m.descripcion || m.tipo}</span>
                                            <span
                                                className={`shrink-0 font-black ${Number(m.puntos) >= 0 ? 'text-emerald-600' : 'text-[#E64A00]'
                                                    }`}
                                            >
                                                {Number(m.puntos) >= 0 ? `+${m.puntos}` : m.puntos} pts
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                ) : /* ======================= VISTA ADMIN ======================= */
                    !adminAutenticado ? (
                        <div className="mx-auto max-w-sm rounded-3xl border border-[#E64A00]/10 bg-white p-8 shadow-sm">
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C2CEFF] text-[#E64A00]">
                                <Lock className="h-5 w-5" />
                            </div>
                            <h1 className="text-xl font-black">Panel Administrador</h1>
                            <p className="mt-1 text-xs text-[#2A1D17]/70">
                                Ingresá tu PIN de administrador para gestionar compras, catálogo y canjes.
                            </p>
                            <form onSubmit={manejarLoginAdmin} className="mt-5 space-y-3">
                                <input
                                    type="password"
                                    value={pinInput}
                                    onChange={(e) => setPinInput(e.target.value)}
                                    placeholder="PIN"
                                    className="w-full rounded-xl border border-[#2A1D17]/15 px-4 py-3 text-center text-lg font-bold tracking-widest outline-none focus:border-[#E64A00]"
                                />
                                <button
                                    type="submit"
                                    disabled={verificandoPin}
                                    className="w-full rounded-xl bg-[#C2CEFF] py-3 text-sm font-black text-[#2A1D17] hover:bg-[#b0c0ff] disabled:opacity-60"
                                >
                                    {verificandoPin ? 'Verificando...' : 'Ingresar'}
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Resumen rápido / Dashboard (4 tarjetas) */}
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                <div className="rounded-2xl border border-[#E64A00]/10 bg-white p-4 shadow-sm">
                                    <div className="flex items-center justify-between text-xs font-bold uppercase text-[#2A1D17]/60">
                                        <span>Puntos este mes</span>
                                        <TrendingUp className="h-4 w-4 text-[#E64A00]" />
                                    </div>
                                    <p className="mt-2 text-2xl font-black text-[#2A1D17]">
                                        +{resumenAdmin.puntosEsteMes} pts
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-[#E64A00]/10 bg-white p-4 shadow-sm">
                                    <div className="flex items-center justify-between text-xs font-bold uppercase text-[#2A1D17]/60">
                                        <span>Canjes pendientes</span>
                                        <CheckCircle2 className="h-4 w-4 text-[#E64A00]" />
                                    </div>
                                    <p className="mt-2 text-2xl font-black text-[#2A1D17]">
                                        {resumenAdmin.canjesPendientes}
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-[#E64A00]/10 bg-white p-4 shadow-sm">
                                    <div className="flex items-center justify-between text-xs font-bold uppercase text-[#2A1D17]/60">
                                        <span>Top 3 clientes</span>
                                        <Trophy className="h-4 w-4 text-[#E64A00]" />
                                    </div>
                                    {resumenAdmin.topClientes.length === 0 ? (
                                        <p className="mt-2 text-xs text-[#2A1D17]/50">Sin datos aún.</p>
                                    ) : (
                                        <ul className="mt-1.5 space-y-0.5 text-xs font-semibold">
                                            {resumenAdmin.topClientes.map((tc, idx) => (
                                                <li key={tc.id} className="flex items-center justify-between gap-2">
                                                    <span className="truncate">
                                                        {idx + 1}. {tc.nombre}
                                                    </span>
                                                    <span className="font-black text-[#E64A00]">{tc.puntos || 0}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <div className="rounded-2xl border border-[#E64A00]/10 bg-white p-4 shadow-sm">
                                    <div className="flex items-center justify-between text-xs font-bold uppercase text-[#2A1D17]/60">
                                        <span>Próximo cumple</span>
                                        <Cake className="h-4 w-4 text-[#E64A00]" />
                                    </div>
                                    {resumenAdmin.proximoCumple && nivelProximoCumple ? (
                                        <div className="mt-1.5">
                                            <div className="flex items-center justify-between gap-1.5">
                                                <p className="truncate text-sm font-black text-[#2A1D17]">
                                                    {resumenAdmin.proximoCumple.nombre}
                                                </p>
                                                <span
                                                    className={`shrink-0 rounded-full border px-2 py-0.2 text-[9px] font-black ${nivelProximoCumple.badgeAdminClass}`}
                                                >
                                                    {nivelProximoCumple.nombre}
                                                </span>
                                            </div>
                                            <p className="text-xs font-semibold text-[#E64A00]">
                                                {resumenAdmin.proximoCumple.diasFaltantes === 0
                                                    ? `¡Es hoy! (${resumenAdmin.proximoCumple.fechaCorta})`
                                                    : resumenAdmin.proximoCumple.diasFaltantes === 1
                                                        ? `Falta 1 día (${resumenAdmin.proximoCumple.fechaCorta})`
                                                        : `Faltan ${resumenAdmin.proximoCumple.diasFaltantes} días (${resumenAdmin.proximoCumple.fechaCorta})`}
                                            </p>
                                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => regalarBonoCumple(resumenAdmin.proximoCumple)}
                                                    className="rounded-lg bg-[#E64A00] px-2.5 py-1 text-[10px] font-black text-white hover:bg-[#c84000]"
                                                >
                                                    +{nivelProximoCumple.bonoCumple} pts
                                                </button>
                                                {resumenAdmin.proximoCumple.telefono && (
                                                    <a
                                                        href={linkWhatsappCliente(
                                                            resumenAdmin.proximoCumple.telefono,
                                                            `¡Feliz cumple, ${resumenAdmin.proximoCumple.nombre}! 🎉✨ Desde Catlab queremos festejarte en tu día: por ser parte del Nivel ${nivelProximoCumple.nombre}, te regalamos ${nivelProximoCumple.bonoCumple} puntos extra en tu cuenta del Club para que los disfrutes en tu próxima compra. ¡Que tengas un día hermoso! 🧡`
                                                        )}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-700"
                                                    >
                                                        Saludar WA
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="mt-2 text-xs text-[#2A1D17]/55">
                                            Sin fechas de cumpleaños cargadas.
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Tabs Admin + Switch rápido de Puntos Dobles */}
                            <div className="flex flex-wrap items-center gap-2">
                                {[
                                    { id: 'compra', label: 'Cargar compra', icon: ShoppingBag },
                                    { id: 'catalogo', label: 'Catálogo', icon: Gift },
                                    { id: 'canjes', label: `Canjes (${resumenAdmin.canjesPendientes})`, icon: CheckCircle2 },
                                    { id: 'config', label: 'Configuración', icon: Settings },
                                ].map((t) => {
                                    const Icon = t.icon;
                                    return (
                                        <button
                                            key={t.id}
                                            onClick={() => setTabAdmin(t.id)}
                                            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition ${tabAdmin === t.id
                                                    ? 'bg-[#E64A00] text-white'
                                                    : 'bg-white text-[#2A1D17]/75 hover:bg-[#C2CEFF]/40'
                                                }`}
                                        >
                                            <Icon className="h-4 w-4" />
                                            {t.label}
                                        </button>
                                    );
                                })}

                                <button
                                    type="button"
                                    onClick={alternarPuntosDobles}
                                    className={`ml-auto flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-black transition ${config.puntos_dobles
                                            ? 'border-[#E64A00] bg-amber-300 text-[#2A1D17] shadow-sm'
                                            : 'border-[#2A1D17]/15 bg-white text-[#2A1D17]/70 hover:bg-amber-50'
                                        }`}
                                >
                                    <Zap
                                        className={`h-3.5 w-3.5 ${config.puntos_dobles ? 'fill-[#E64A00] text-[#E64A00]' : ''
                                            }`}
                                    />
                                    {config.puntos_dobles ? 'Puntos x2: ON' : 'Puntos x2: OFF'}
                                </button>

                                <button
                                    onClick={() => setAdminAutenticado(false)}
                                    className="flex items-center gap-1 rounded-full bg-white px-3 py-2 text-xs font-bold text-[#2A1D17]/70"
                                >
                                    <LogOut className="h-3.5 w-3.5" />
                                    Salir
                                </button>
                            </div>

                            {/* Tab: Cargar compra */}
                            {tabAdmin === 'compra' && (
                                <div className="grid gap-6 md:grid-cols-2">
                                    <form
                                        onSubmit={cargarCompraAdmin}
                                        className="space-y-4 rounded-3xl bg-white p-6 shadow-sm"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <h2 className="text-lg font-black">Registrar compra por DNI</h2>
                                                <p className="text-xs text-[#2A1D17]/65">
                                                    Aplica automático:{' '}
                                                    <strong>
                                                        Nivel {nivelCompraPreview.nombre} ($1.000 ={' '}
                                                        {nivelCompraPreview.puntosPorMil * factorPuntos} pts)
                                                    </strong>
                                                    {config.puntos_dobles && (
                                                        <span className="ml-1.5 inline-flex items-center gap-0.5 rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-black text-amber-950">
                                                            <Zap className="h-2.5 w-2.5" />
                                                            x2 ACTIVO
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                            {clienteCompraSeleccionado && (
                                                <button
                                                    type="button"
                                                    onClick={limpiarSeleccionCompra}
                                                    className="rounded-lg border border-[#2A1D17]/15 px-2.5 py-1 text-[11px] font-bold text-[#E64A00] hover:bg-[#FDF1DC]"
                                                >
                                                    Limpiar
                                                </button>
                                            )}
                                        </div>

                                        {clienteCompraSeleccionado && (
                                            <div className="rounded-xl bg-[#C2CEFF]/35 px-3 py-2 text-xs font-semibold text-[#2A1D17]">
                                                Cargando compra para: <strong>{clienteCompraSeleccionado.nombre}</strong> (DNI{' '}
                                                {clienteCompraSeleccionado.dni})
                                            </div>
                                        )}

                                        <div>
                                            <label className="mb-1 block text-xs font-bold uppercase text-[#2A1D17]/70">
                                                DNI del cliente (sin puntos)
                                            </label>
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                value={compraDni}
                                                onChange={(e) => {
                                                    setCompraDni(limpiarDNI(e.target.value));
                                                    if (clienteCompraSeleccionado) setClienteCompraSeleccionado(null);
                                                }}
                                                placeholder="Ej: 40123456"
                                                className="w-full rounded-xl border border-[#2A1D17]/15 px-3 py-2.5 text-sm font-semibold outline-none focus:border-[#E64A00]"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-xs font-bold uppercase text-[#2A1D17]/70">
                                                Nombre (si es cliente nuevo)
                                            </label>
                                            <input
                                                type="text"
                                                value={compraNombre}
                                                onChange={(e) => setCompraNombre(e.target.value)}
                                                placeholder="Ej: Juan Perez"
                                                className="w-full rounded-xl border border-[#2A1D17]/15 px-3 py-2.5 text-sm outline-none focus:border-[#E64A00]"
                                            />
                                        </div>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <div>
                                                <label className="mb-1 block text-xs font-bold uppercase text-[#2A1D17]/70">
                                                    WhatsApp (opcional)
                                                </label>
                                                <input
                                                    type="tel"
                                                    value={compraTelefono}
                                                    onChange={(e) => setCompraTelefono(e.target.value)}
                                                    placeholder="Ej: 3511234567"
                                                    className="w-full rounded-xl border border-[#2A1D17]/15 px-3 py-2.5 text-sm outline-none focus:border-[#E64A00]"
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-xs font-bold uppercase text-[#2A1D17]/70">
                                                    Cumpleaños (opcional)
                                                </label>
                                                <input
                                                    type="date"
                                                    value={compraCumple}
                                                    onChange={(e) => setCompraCumple(e.target.value)}
                                                    className="w-full rounded-xl border border-[#2A1D17]/15 px-3 py-2.5 text-sm outline-none focus:border-[#E64A00]"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-xs font-bold uppercase text-[#2A1D17]/70">
                                                Monto gastado (ARS)
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={compraMonto}
                                                onChange={(e) => setCompraMonto(e.target.value)}
                                                placeholder="Ej: 15000"
                                                className="w-full rounded-xl border border-[#2A1D17]/15 px-3 py-2.5 text-sm font-semibold outline-none focus:border-[#E64A00]"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-xs font-bold uppercase text-[#2A1D17]/70">
                                                Detalle (opcional)
                                            </label>
                                            <input
                                                type="text"
                                                value={compraNota}
                                                onChange={(e) => setCompraNota(e.target.value)}
                                                placeholder="Ej: Llaveros personalizados"
                                                className="w-full rounded-xl border border-[#2A1D17]/15 px-3 py-2.5 text-sm outline-none focus:border-[#E64A00]"
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            className="w-full rounded-xl bg-[#E64A00] py-3 text-sm font-black text-white hover:bg-[#c84000]"
                                        >
                                            {config.puntos_dobles ? 'Sumar puntos DOBLES (x2)' : 'Sumar puntos'}
                                        </button>
                                    </form>

                                    <div className="rounded-3xl bg-white p-6 shadow-sm">
                                        <div className="mb-2 flex items-center justify-between gap-2">
                                            <h2 className="flex items-center gap-2 text-lg font-black">
                                                <UserCheck className="h-5 w-5 text-[#E64A00]" />
                                                Clientes ({clientesFiltrados.length})
                                            </h2>
                                            <button
                                                type="button"
                                                onClick={exportarClientesCSV}
                                                title="Exportar clientes a Excel (CSV)"
                                                className="flex items-center gap-1 rounded-xl border border-[#2A1D17]/15 bg-[#FDF1DC]/50 px-2.5 py-1.5 text-[11px] font-bold text-[#2A1D17] hover:bg-[#C2CEFF]/50"
                                            >
                                                <Download className="h-3.5 w-3.5" />
                                                Exportar CSV
                                            </button>
                                        </div>

                                        <div className="relative mb-3">
                                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2A1D17]/40" />
                                            <input
                                                type="text"
                                                value={busquedaCliente}
                                                onChange={(e) => setBusquedaCliente(e.target.value)}
                                                placeholder="Buscar por nombre o DNI..."
                                                className="w-full rounded-xl border border-[#2A1D17]/15 bg-[#FDF1DC]/40 py-2 pl-9 pr-8 text-xs font-medium outline-none focus:border-[#E64A00] focus:bg-white"
                                            />
                                            {busquedaCliente && (
                                                <button
                                                    type="button"
                                                    onClick={() => setBusquedaCliente('')}
                                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#2A1D17]/45 hover:text-[#E64A00]"
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </button>
                                            )}
                                        </div>

                                        <p className="mb-3 text-[11px] text-[#2A1D17]/60">
                                            Usá los íconos para regalar el bono de cumple según nivel (+30/+50/+80 pts), ajustar puntos, ver canjes o editar datos.
                                        </p>

                                        <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
                                            {clientesFiltrados.length === 0 ? (
                                                <p className="text-xs text-[#2A1D17]/60">
                                                    {busquedaCliente
                                                        ? 'No se encontraron clientes con esa búsqueda.'
                                                        : 'Aún no hay clientes registrados.'}
                                                </p>
                                            ) : (
                                                clientesFiltrados.map((c) => {
                                                    const editandoDatos = clienteEditandoId === c.id;
                                                    const ajustandoPts = clienteAjusteId === c.id;
                                                    const seleccionado =
                                                        clienteCompraSeleccionado &&
                                                        String(clienteCompraSeleccionado.id) === String(c.id);
                                                    const cantCanjes = canjes.filter((x) => String(x.cliente_id) === String(c.id)).length;
                                                    const infoCumple = calcularDiasHastaCumple(c.cumpleanos);
                                                    const nivelCli = obtenerNivel(Number(c.puntos || 0), config.puntos_por_mil);
                                                    return (
                                                        <div
                                                            key={c.id}
                                                            className={`rounded-xl border px-3 py-2.5 text-sm transition ${seleccionado
                                                                    ? 'border-[#E64A00] bg-[#E64A00]/10'
                                                                    : 'border-transparent bg-[#FDF1DC]/60 hover:bg-[#FDF1DC]'
                                                                }`}
                                                        >
                                                            <div className="flex items-start justify-between gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        !editandoDatos && !ajustandoPts && seleccionarClienteParaCompra(c)
                                                                    }
                                                                    className="flex-1 text-left"
                                                                    title="Seleccionar para cargar compra"
                                                                >
                                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                                        <p className="font-bold">{c.nombre}</p>
                                                                        <span
                                                                            className={`rounded-full border px-2 py-0.2 text-[10px] font-black ${nivelCli.badgeAdminClass}`}
                                                                        >
                                                                            {nivelCli.nombre}
                                                                        </span>
                                                                    </div>
                                                                    <p className="text-xs text-[#2A1D17]/65">DNI: {c.dni || '—'}</p>
                                                                    {!editandoDatos && (
                                                                        <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-[#2A1D17]/75">
                                                                            <span>
                                                                                Tel:{' '}
                                                                                {c.telefono ? (
                                                                                    <span className="font-semibold text-[#E64A00]">
                                                                                        {c.telefono}
                                                                                    </span>
                                                                                ) : (
                                                                                    <span className="italic text-[#2A1D17]/45">Sin cargar</span>
                                                                                )}
                                                                            </span>
                                                                            {infoCumple && (
                                                                                <span className="font-semibold text-[#2A1D17]">
                                                                                    Cumple: {infoCumple.fechaCorta}
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </button>
                                                                <div className="flex items-center gap-1">
                                                                    <span className="rounded-full bg-[#C2CEFF] px-2.5 py-0.5 text-xs font-black">
                                                                        {c.puntos || 0} pts
                                                                    </span>
                                                                    {!editandoDatos && !ajustandoPts && (
                                                                        <>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => regalarBonoCumple(c)}
                                                                                title={`Regalar +${nivelCli.bonoCumple} pts de cumpleaños a ${c.nombre} (Nivel ${nivelCli.nombre})`}
                                                                                className="rounded-lg p-1 text-[#2A1D17]/55 hover:bg-white hover:text-[#E64A00]"
                                                                            >
                                                                                <Cake className="h-3.5 w-3.5" />
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => iniciarAjustePuntos(c)}
                                                                                title={`Ajustar puntos manualmente a ${c.nombre}`}
                                                                                className="rounded-lg p-1 text-[#2A1D17]/55 hover:bg-white hover:text-[#E64A00]"
                                                                            >
                                                                                <SlidersHorizontal className="h-3.5 w-3.5" />
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => verCanjesDeCliente(c.id)}
                                                                                title={`Ver canjes de ${c.nombre} (${cantCanjes})`}
                                                                                className="rounded-lg p-1 text-[#2A1D17]/55 hover:bg-white hover:text-[#E64A00]"
                                                                            >
                                                                                <Gift className="h-3.5 w-3.5" />
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => iniciarEdicionDatosCliente(c)}
                                                                                title="Editar teléfono y cumpleaños"
                                                                                className="rounded-lg p-1 text-[#2A1D17]/55 hover:bg-white hover:text-[#E64A00]"
                                                                            >
                                                                                <Pencil className="h-3.5 w-3.5" />
                                                                            </button>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            {editandoDatos && (
                                                                <div className="mt-2 space-y-2 rounded-xl border border-[#E64A00]/20 bg-white p-2.5">
                                                                    <div className="grid gap-2 sm:grid-cols-2">
                                                                        <input
                                                                            type="tel"
                                                                            value={telefonoEditando}
                                                                            onChange={(e) => setTelefonoEditando(e.target.value)}
                                                                            placeholder="Teléfono (ej: 3511234567)"
                                                                            className="rounded-lg border border-[#2A1D17]/20 px-2.5 py-1.5 text-xs outline-none focus:border-[#E64A00]"
                                                                        />
                                                                        <input
                                                                            type="date"
                                                                            value={cumpleEditando}
                                                                            onChange={(e) => setCumpleEditando(e.target.value)}
                                                                            className="rounded-lg border border-[#2A1D17]/20 px-2.5 py-1.5 text-xs outline-none focus:border-[#E64A00]"
                                                                        />
                                                                    </div>
                                                                    <div className="flex justify-end gap-1.5">
                                                                        <button
                                                                            type="button"
                                                                            onClick={cancelarEdicionDatosCliente}
                                                                            className="rounded-lg border border-[#2A1D17]/15 bg-white px-2.5 py-1 text-xs font-bold text-[#2A1D17]/65"
                                                                        >
                                                                            Cancelar
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => guardarDatosCliente(c.id)}
                                                                            className="rounded-lg bg-[#E64A00] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#c84000]"
                                                                        >
                                                                            Guardar
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {ajustandoPts && (
                                                                <div className="mt-2.5 space-y-2 rounded-xl border border-[#E64A00]/20 bg-white p-2.5">
                                                                    <div className="flex gap-1.5">
                                                                        <select
                                                                            value={ajusteTipo}
                                                                            onChange={(e) => setAjusteTipo(e.target.value)}
                                                                            className="rounded-lg border border-[#2A1D17]/20 px-2 py-1.5 text-xs font-bold outline-none focus:border-[#E64A00]"
                                                                        >
                                                                            <option value="sumar">Sumar (+)</option>
                                                                            <option value="restar">Restar (-)</option>
                                                                        </select>
                                                                        <input
                                                                            type="number"
                                                                            min="1"
                                                                            value={ajustePuntos}
                                                                            onChange={(e) => setAjustePuntos(e.target.value)}
                                                                            placeholder="Pts"
                                                                            className="w-20 rounded-lg border border-[#2A1D17]/20 px-2 py-1.5 text-xs font-semibold outline-none focus:border-[#E64A00]"
                                                                        />
                                                                        <input
                                                                            type="text"
                                                                            value={ajusteMotivo}
                                                                            onChange={(e) => setAjusteMotivo(e.target.value)}
                                                                            placeholder="Motivo (ej: Promo IG)"
                                                                            className="flex-1 rounded-lg border border-[#2A1D17]/20 px-2 py-1.5 text-xs outline-none focus:border-[#E64A00]"
                                                                        />
                                                                    </div>
                                                                    <div className="flex justify-end gap-1.5">
                                                                        <button
                                                                            type="button"
                                                                            onClick={cancelarAjustePuntos}
                                                                            className="rounded-lg border border-[#2A1D17]/15 px-2.5 py-1 text-[11px] font-bold text-[#2A1D17]/65"
                                                                        >
                                                                            Cancelar
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => guardarAjustePuntos(c)}
                                                                            className="rounded-lg bg-[#E64A00] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#c84000]"
                                                                        >
                                                                            Aplicar ajuste
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Tab: Catálogo */}
                            {tabAdmin === 'catalogo' && (
                                <div className="space-y-6">
                                    <form
                                        onSubmit={guardarRecompensa}
                                        className="grid gap-3 rounded-3xl bg-white p-6 shadow-sm sm:grid-cols-2"
                                    >
                                        <div className="flex items-center justify-between sm:col-span-2">
                                            <h2 className="text-lg font-black">
                                                {premioEditandoId ? 'Editar premio' : 'Agregar premio al catálogo'}
                                            </h2>
                                            {premioEditandoId && (
                                                <button
                                                    type="button"
                                                    onClick={cancelarEdicionRecompensa}
                                                    className="text-xs font-bold text-[#E64A00] hover:underline"
                                                >
                                                    Cancelar edición
                                                </button>
                                            )}
                                        </div>
                                        <input
                                            type="text"
                                            value={premioTitulo}
                                            onChange={(e) => setPremioTitulo(e.target.value)}
                                            placeholder="Título (ej: 15% OFF en próxima compra)"
                                            className="rounded-xl border border-[#2A1D17]/15 px-3 py-2.5 text-sm outline-none focus:border-[#E64A00]"
                                            required
                                        />
                                        <input
                                            type="number"
                                            min="1"
                                            value={premioPuntos}
                                            onChange={(e) => setPremioPuntos(e.target.value)}
                                            placeholder="Puntos requeridos (ej: 300)"
                                            className="rounded-xl border border-[#2A1D17]/15 px-3 py-2.5 text-sm outline-none focus:border-[#E64A00]"
                                            required
                                        />
                                        <input
                                            type="text"
                                            value={premioDesc}
                                            onChange={(e) => setPremioDesc(e.target.value)}
                                            placeholder="Descripción breve (opcional)"
                                            className="rounded-xl border border-[#2A1D17]/15 px-3 py-2.5 text-sm outline-none focus:border-[#E64A00] sm:col-span-2"
                                        />
                                        <div>
                                            <label className="mb-1 block text-[11px] font-bold uppercase text-[#2A1D17]/60">
                                                Categoría
                                            </label>
                                            <select
                                                value={premioCategoria}
                                                onChange={(e) => setPremioCategoria(e.target.value)}
                                                className="w-full rounded-xl border border-[#2A1D17]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#E64A00]"
                                            >
                                                <option value="Descuento">Descuento</option>
                                                <option value="Producto">Producto</option>
                                                <option value="Beneficio">Beneficio</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-[11px] font-bold uppercase text-[#2A1D17]/60">
                                                Nivel requerido
                                            </label>
                                            <select
                                                value={premioNivel}
                                                onChange={(e) => setPremioNivel(e.target.value)}
                                                className="w-full rounded-xl border border-[#2A1D17]/15 bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-[#E64A00]"
                                            >
                                                <option value="Bronce">Bronce</option>
                                                <option value="Plata">Plata</option>
                                                <option value="Oro">Oro</option>
                                            </select>
                                        </div>
                                        <div className="flex gap-2 pt-1 sm:col-span-2">
                                            {premioEditandoId && (
                                                <button
                                                    type="button"
                                                    onClick={cancelarEdicionRecompensa}
                                                    className="w-1/3 rounded-xl border border-[#2A1D17]/15 py-2.5 text-sm font-bold text-[#2A1D17]/70 hover:bg-[#FDF1DC]"
                                                >
                                                    Cancelar
                                                </button>
                                            )}
                                            <button
                                                type="submit"
                                                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#E64A00] py-2.5 text-sm font-black text-white hover:bg-[#c84000]"
                                            >
                                                {premioEditandoId ? (
                                                    <>
                                                        <Pencil className="h-4 w-4" />
                                                        Guardar cambios
                                                    </>
                                                ) : (
                                                    <>
                                                        <Plus className="h-4 w-4" />
                                                        Agregar premio
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </form>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {recompensas.map((r) => {
                                            const nivelReq = obtenerNivelRequeridoPremio(r);
                                            return (
                                                <div
                                                    key={r.id}
                                                    className={`flex items-start justify-between rounded-2xl border bg-white p-4 shadow-sm ${premioEditandoId === r.id ? 'border-[#E64A00]' : 'border-transparent'
                                                        }`}
                                                >
                                                    <div>
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="rounded-full bg-[#C2CEFF]/50 px-2 py-0.5 text-[10px] font-bold">
                                                                {r.categoria || 'Premio'}
                                                            </span>
                                                            <span
                                                                className={`rounded-full px-2 py-0.5 text-[10px] font-black ${nivelReq.badge}`}
                                                            >
                                                                {nivelReq.nombre}
                                                            </span>
                                                        </div>
                                                        <p className="mt-1.5 text-sm font-black">{r.titulo}</p>
                                                        {r.descripcion && (
                                                            <p className="text-xs text-[#2A1D17]/65">{r.descripcion}</p>
                                                        )}
                                                        <p className="mt-1 text-xs font-bold text-[#E64A00]">
                                                            {r.puntos_requeridos} pts
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            onClick={() => iniciarEdicionRecompensa(r)}
                                                            className="rounded-lg p-1.5 text-[#2A1D17]/60 hover:bg-[#C2CEFF]/40 hover:text-[#2A1D17]"
                                                            title="Editar premio"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => eliminarRecompensa(r.id)}
                                                            className="rounded-lg p-1.5 text-[#2A1D17]/50 hover:bg-red-50 hover:text-red-600"
                                                            title="Eliminar premio"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Tab: Canjes */}
                            {tabAdmin === 'canjes' && (
                                <div className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <h2 className="text-lg font-black">Canjes solicitados</h2>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <select
                                                value={clienteCanjesFiltro}
                                                onChange={(e) => setClienteCanjesFiltro(e.target.value)}
                                                className="rounded-xl border border-[#2A1D17]/15 bg-[#FDF1DC]/40 px-3 py-2 text-xs font-bold outline-none focus:border-[#E64A00]"
                                            >
                                                <option value="todos">Todos los clientes ({canjes.length})</option>
                                                {clientes.map((c) => {
                                                    const cant = canjes.filter((x) => String(x.cliente_id) === String(c.id)).length;
                                                    return (
                                                        <option key={c.id} value={String(c.id)}>
                                                            {c.nombre} · DNI {c.dni || '—'} ({cant})
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                            {clienteCanjesFiltro !== 'todos' && (
                                                <button
                                                    type="button"
                                                    onClick={() => setClienteCanjesFiltro('todos')}
                                                    className="rounded-xl border border-[#2A1D17]/15 px-3 py-2 text-xs font-bold text-[#E64A00] hover:bg-[#FDF1DC]"
                                                >
                                                    Ver todos
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {clienteSeleccionadoCanjes && (
                                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#C2CEFF]/35 px-4 py-3 text-xs">
                                            <div>
                                                <span className="font-black text-[#2A1D17]">
                                                    {clienteSeleccionadoCanjes.nombre}
                                                </span>{' '}
                                                <span className="text-[#2A1D17]/70">
                                                    · DNI {clienteSeleccionadoCanjes.dni || '—'}
                                                </span>
                                            </div>
                                            <div className="font-bold text-[#2A1D17]">
                                                {canjesFiltrados.length} canje{canjesFiltrados.length === 1 ? '' : 's'} en total ·{' '}
                                                {canjesFiltrados.filter((x) => x.estado !== 'Entregado').length} pendiente
                                                {canjesFiltrados.filter((x) => x.estado !== 'Entregado').length === 1 ? '' : 's'}
                                            </div>
                                        </div>
                                    )}

                                    {canjesFiltrados.length === 0 ? (
                                        <p className="text-sm text-[#2A1D17]/60">
                                            {clienteSeleccionadoCanjes
                                                ? `${clienteSeleccionadoCanjes.nombre} todavía no realizó ningún canje.`
                                                : 'No hay canjes registrados todavía.'}
                                        </p>
                                    ) : (
                                        <div className="space-y-2.5">
                                            {canjesFiltrados.map((c) => {
                                                const clienteDelCanje = clientes.find(
                                                    (cli) => String(cli.id) === String(c.cliente_id)
                                                );
                                                const mensajeWA = `¡Hola ${c.cliente_nombre}! Tu canje de ${c.recompensa_titulo} (código ${c.codigo || '—'}) ya está listo para retirar o enviar`;
                                                const urlWA = clienteDelCanje?.telefono
                                                    ? linkWhatsappCliente(clienteDelCanje.telefono, mensajeWA)
                                                    : null;

                                                return (
                                                    <div
                                                        key={c.id}
                                                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FDF1DC]/50 px-4 py-3 text-sm"
                                                    >
                                                        <div>
                                                            <p className="font-bold">
                                                                {c.cliente_nombre} — {c.recompensa_titulo}
                                                            </p>
                                                            <p className="text-xs text-[#2A1D17]/65">
                                                                {c.puntos_usados} pts · Estado: <strong>{c.estado}</strong>
                                                                {c.created_at && (
                                                                    <span className="ml-2">
                                                                        · {new Date(c.created_at).toLocaleDateString('es-AR')}
                                                                    </span>
                                                                )}
                                                                {c.codigo && (
                                                                    <span className="ml-2 rounded-md bg-[#E64A00]/15 px-2 py-0.5 font-black text-[#E64A00]">
                                                                        Código: {c.codigo}
                                                                    </span>
                                                                )}
                                                            </p>
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            {urlWA ? (
                                                                <a
                                                                    href={urlWA}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                                                                >
                                                                    <MessageCircle className="h-3.5 w-3.5" />
                                                                    Avisar por WA
                                                                </a>
                                                            ) : (
                                                                <span
                                                                    title="Cargá el teléfono del cliente para habilitar WhatsApp"
                                                                    className="rounded-full bg-[#2A1D17]/10 px-3 py-1.5 text-[11px] font-semibold text-[#2A1D17]/50"
                                                                >
                                                                    Sin teléfono
                                                                </span>
                                                            )}
                                                            {c.estado !== 'Entregado' && (
                                                                <button
                                                                    onClick={() => marcarCanjeEntregado(c.id)}
                                                                    className="rounded-full bg-[#C2CEFF] px-3 py-1.5 text-xs font-black hover:bg-[#b0c0ff]"
                                                                >
                                                                    Marcar entregado
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Tab: Configuración */}
                            {tabAdmin === 'config' && (
                                <form
                                    onSubmit={guardarConfiguracion}
                                    className="max-w-lg space-y-4 rounded-3xl bg-white p-6 shadow-sm"
                                >
                                    <h2 className="text-lg font-black">Configuración de Catlab</h2>

                                    <div className="space-y-3 rounded-2xl border border-[#E64A00]/20 bg-amber-50/70 p-4">
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <p className="flex items-center gap-1.5 text-sm font-black text-[#2A1D17]">
                                                    <Zap className="h-4 w-4 text-[#E64A00]" />
                                                    Días de Puntos Dobles (x2)
                                                </p>
                                                <p className="text-[11px] text-[#2A1D17]/70">
                                                    Duplica los puntos de todas las compras y muestra un banner en la app.
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setCfgPuntosDobles((v) => !v)}
                                                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-black transition ${cfgPuntosDobles
                                                        ? 'bg-[#E64A00] text-white'
                                                        : 'bg-[#2A1D17]/10 text-[#2A1D17]/70'
                                                    }`}
                                            >
                                                {cfgPuntosDobles ? 'ACTIVO' : 'INACTIVO'}
                                            </button>
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-[11px] font-bold uppercase text-[#2A1D17]/65">
                                                Motivo / texto a mostrar en el banner (opcional)
                                            </label>
                                            <input
                                                type="text"
                                                value={cfgMotivoPuntosDobles}
                                                onChange={(e) => setCfgMotivoPuntosDobles(e.target.value)}
                                                placeholder="Ej: ¡Especial Aniversario Catlab!"
                                                className="w-full rounded-xl border border-[#2A1D17]/15 bg-white px-3 py-2 text-xs font-medium outline-none focus:border-[#E64A00]"
                                            />
                                            <p className="mt-1 text-[10px] text-[#2A1D17]/55">
                                                Si lo dejás vacío, se mostrará: <em>Todas tus compras suman el doble</em>.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-2 rounded-2xl border border-[#E64A00]/15 bg-[#FDF1DC]/40 p-4">
                                        <label className="block text-xs font-bold uppercase text-[#2A1D17]/70">
                                            Foto / Logo del título (header)
                                        </label>

                                        {cfgLogoUrl ? (
                                            <div className="flex items-center justify-between gap-3 rounded-xl bg-white p-3">
                                                <img
                                                    src={cfgLogoUrl}
                                                    alt="Vista previa del logo"
                                                    className="h-10 max-w-[180px] object-contain"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setCfgLogoUrl('')}
                                                    className="flex items-center gap-1 rounded-lg border border-[#2A1D17]/15 px-2.5 py-1.5 text-xs font-bold text-[#E64A00] hover:bg-[#FDF1DC]"
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                    Quitar
                                                </button>
                                            </div>
                                        ) : (
                                            <p className="text-xs text-[#2A1D17]/60">
                                                Sin imagen cargada (se muestra el texto <strong>catlab</strong>).
                                            </p>
                                        )}

                                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#C2CEFF] px-3.5 py-2 text-xs font-black text-[#2A1D17] hover:bg-[#b0c0ff]">
                                            <Upload className="h-3.5 w-3.5" />
                                            Adjuntar imagen desde tu compu
                                            <input
                                                type="file"
                                                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                                onChange={manejarArchivoLogo}
                                                className="hidden"
                                            />
                                        </label>

                                        <input
                                            type="text"
                                            value={cfgLogoUrl.startsWith('data:') ? '' : cfgLogoUrl}
                                            onChange={(e) => setCfgLogoUrl(e.target.value)}
                                            placeholder="O pegá un enlace directo (https://...)"
                                            className="w-full rounded-xl border border-[#2A1D17]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#E64A00]"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-bold uppercase text-[#2A1D17]/70">
                                            WhatsApp (con código de país, sin +)
                                        </label>
                                        <input
                                            type="text"
                                            value={cfgWhatsapp}
                                            onChange={(e) => setCfgWhatsapp(e.target.value)}
                                            placeholder="Ej: 5493518085027"
                                            className="w-full rounded-xl border border-[#2A1D17]/15 px-3 py-2.5 text-sm outline-none focus:border-[#E64A00]"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-bold uppercase text-[#2A1D17]/70">
                                            Usuario de Instagram (sin @)
                                        </label>
                                        <input
                                            type="text"
                                            value={cfgInstagram}
                                            onChange={(e) => setCfgInstagram(e.target.value)}
                                            placeholder="Ej: catlab.3d"
                                            className="w-full rounded-xl border border-[#2A1D17]/15 px-3 py-2.5 text-sm outline-none focus:border-[#E64A00]"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-bold uppercase text-[#2A1D17]/70">
                                            Puntos base por cada $1.000 (Nivel Bronce)
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={cfgPuntosPorMil}
                                            onChange={(e) => setCfgPuntosPorMil(e.target.value)}
                                            className="w-full rounded-xl border border-[#2A1D17]/15 px-3 py-2.5 text-sm outline-none focus:border-[#E64A00]"
                                        />
                                        <p className="mt-1 text-[11px] text-[#2A1D17]/60">
                                            Plata suma automáticamente <strong>$1.000 = 15 pts</strong> y Oro{' '}
                                            <strong>$1.000 = 20 pts</strong>. Bono cumple: <strong>30 / 50 / 80 pts</strong>.
                                        </p>
                                    </div>
                                    <button
                                        type="submit"
                                        className="w-full rounded-xl bg-[#E64A00] py-3 text-sm font-black text-white hover:bg-[#c84000]"
                                    >
                                        Guardar configuración
                                    </button>
                                </form>
                            )}
                        </div>
                    )}
            </main>
        </div>
    );
}