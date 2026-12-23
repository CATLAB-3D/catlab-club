import React, { useEffect, useMemo, useState } from 'react';
import {
    Gift,
    Lock,
    LogOut,
    MessageCircle,
    Package,
    Plus,
    Search,
    Settings,
    Sparkles,
    Tag,
    Target,
    Trash2,
    Edit3,
    CheckCircle2,
    Clock,
    ArrowLeft,
    Image as ImageIcon,
    X,
} from 'lucide-react';
import { supabase } from './supabaseClient';

// Ícono de Instagram inline (compatible con todas las versiones de lucide-react)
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

// Logo SVG inline de catlab (relleno crema #FDF1DC y contorno naranja #E64A00)
const CatlabLogo = ({ className = 'h-9 sm:h-10 w-auto', customLogo }) => {
    if (customLogo) {
        return (
            <img
                src={customLogo}
                alt="catlab"
                className={`${className} object-contain`}
            />
        );
    }

    return (
        <svg
            viewBox="0 0 260 72"
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            aria-label="catlab"
        >
            <text
                x="130"
                y="53"
                textAnchor="middle"
                fontFamily="'Arial Rounded MT Bold', 'Nunito', 'Trebuchet MS', sans-serif"
                fontWeight="900"
                fontSize="58"
                letterSpacing="-3"
                fill="#FDF1DC"
                stroke="#E64A00"
                strokeWidth="12"
                strokeLinejoin="round"
                paintOrder="stroke fill"
            >
                catlab
            </text>
        </svg>
    );
};

const formatPesos = (valor) =>
    new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        maximumFractionDigits: 0,
    }).format(Number(valor) || 0);

const formatFecha = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('es-AR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

const generarCodigo = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = 'CAT-';
    for (let i = 0; i < 5; i += 1) {
        out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
};

export default function App() {
    // Navegación principal: 'cliente' | 'admin'
    const [vista, setVista] = useState('cliente');
    const [cargando, setCargando] = useState(true);
    const [toast, setToast] = useState(null);

    // Configuración general
    const [config, setConfig] = useState({
        id: 1,
        puntos_por_mil: 10,
        whatsapp: '5493515551234',
        instagram: 'catlab',
        pin_admin: '3854',
    });
    const [customLogo, setCustomLogo] = useState(() => {
        try {
            return localStorage.getItem('catlab_custom_logo') || '';
        } catch {
            return '';
        }
    });

    // Datos de Supabase
    const [recompensas, setRecompensas] = useState([]);
    const [clientes, setClientes] = useState([]);
    const [movimientos, setMovimientos] = useState([]);
    const [canjes, setCanjes] = useState([]);

    // Estado Cliente
    const [telInput, setTelInput] = useState('');
    const [clienteActivo, setClienteActivo] = useState(null);
    const [tabCliente, setTabCliente] = useState('catalogo'); // 'catalogo' | 'historial' | 'canjes'
    const [canjeConfirmado, setCanjeConfirmado] = useState(null);

    // Estado Admin
    const [adminAutenticado, setAdminAutenticado] = useState(false);
    const [pinInput, setPinInput] = useState('');
    const [tabAdmin, setTabAdmin] = useState('compras'); // 'compras' | 'canjes' | 'catalogo' | 'config'

    // Formularios Admin: Compra
    const [compraTel, setCompraTel] = useState('');
    const [compraNombre, setCompraNombre] = useState('');
    const [compraMonto, setCompraMonto] = useState('');
    const [compraNota, setCompraNota] = useState('');

    // Formularios Admin: Recompensa
    const [editandoRecompensa, setEditandoRecompensa] = useState(null);
    const [formRec, setFormRec] = useState({
        titulo: '',
        descripcion: '',
        tipo: 'producto',
        costo_puntos: '',
        stock: '10',
        imagen_url: '',
        activa: true,
    });

    // Formulario Admin: Config
    const [formConfig, setFormConfig] = useState({
        puntos_por_mil: '10',
        whatsapp: '',
        instagram: '',
        pin_admin: '3854',
    });

    const mostrarToast = (mensaje, tipo = 'ok') => {
        setToast({ mensaje, tipo });
        setTimeout(() => setToast(null), 3500);
    };

    // --- CARGA INICIAL DESDE SUPABASE ---
    const cargarDatos = async (mantenerClienteTel = null) => {
        try {
            const [cfgRes, recRes, cliRes, movRes, canRes] = await Promise.all([
                supabase.from('configuracion').select('*').eq('id', 1).maybeSingle(),
                supabase.from('recompensas').select('*').order('costo_puntos', { ascending: true }),
                supabase.from('clientes').select('*').order('fecha_alta', { ascending: false }),
                supabase.from('movimientos').select('*').order('fecha', { ascending: false }),
                supabase.from('canjes').select('*').order('fecha', { ascending: false }),
            ]);

            if (cfgRes.data) {
                setConfig(cfgRes.data);
                setFormConfig({
                    puntos_por_mil: String(cfgRes.data.puntos_por_mil ?? 10),
                    whatsapp: cfgRes.data.whatsapp ?? '',
                    instagram: cfgRes.data.instagram ?? '',
                    pin_admin: cfgRes.data.pin_admin ?? '3854',
                });
            }
            if (recRes.data) setRecompensas(recRes.data);
            if (cliRes.data) {
                setClientes(cliRes.data);
                const telBuscar = mantenerClienteTel || clienteActivo?.telefono;
                if (telBuscar) {
                    const encontrado = cliRes.data.find((c) => c.telefono === telBuscar);
                    if (encontrado) setClienteActivo(encontrado);
                }
            }
            if (movRes.data) setMovimientos(movRes.data);
            if (canRes.data) setCanjes(canRes.data);
        } catch (err) {
            console.error('Error cargando Supabase:', err);
            mostrarToast('No se pudieron cargar los datos de Supabase', 'error');
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarDatos();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Links externos
    const waLimpio = (config.whatsapp || '').replace(/\D/g, '');
    const igLimpio = (config.instagram || '').replace(/^@/, '').trim();
    const linkWhatsappGeneral = `https://wa.me/${waLimpio}?text=${encodeURIComponent(
        '¡Hola Catlab! Quería hacer una consulta.'
    )}`;
    const linkInstagram = `https://instagram.com/${igLimpio}`;

    // --- ACCIONES CLIENTE ---
    const handleIngresarCliente = async (e) => {
        e.preventDefault();
        const limpio = telInput.replace(/\D/g, '');
        if (!limpio) {
            mostrarToast('Ingresá tu número de teléfono', 'error');
            return;
        }

        const { data, error } = await supabase
            .from('clientes')
            .select('*')
            .eq('telefono', limpio)
            .maybeSingle();

        if (error) {
            mostrarToast('Error al buscar el teléfono', 'error');
            return;
        }
        if (!data) {
            mostrarToast('Aún no encontramos compras registradas con ese número', 'error');
            return;
        }

        setClienteActivo(data);
        setTabCliente('catalogo');
        setCanjeConfirmado(null);
    };

    const handleFijarMeta = async (recompensaId) => {
        if (!clienteActivo) return;
        const nuevaMeta = clienteActivo.meta_recompensa_id === recompensaId ? null : recompensaId;

        const { error } = await supabase
            .from('clientes')
            .update({ meta_recompensa_id: nuevaMeta })
            .eq('id', clienteActivo.id);

        if (error) {
            mostrarToast('No se pudo actualizar tu meta', 'error');
            return;
        }

        setClienteActivo({ ...clienteActivo, meta_recompensa_id: nuevaMeta });
        setClientes((prev) =>
            prev.map((c) => (c.id === clienteActivo.id ? { ...c, meta_recompensa_id: nuevaMeta } : c))
        );
        mostrarToast(nuevaMeta ? '¡Meta actualizada!' : 'Meta quitada');
    };

    const handleCanjear = async (recompensa) => {
        if (!clienteActivo) return;
        if (clienteActivo.puntos_actuales < recompensa.costo_puntos) {
            mostrarToast('No te alcanzan los puntos para este premio', 'error');
            return;
        }
        if (recompensa.stock <= 0) {
            mostrarToast('Este premio no tiene stock por el momento', 'error');
            return;
        }

        const codigo = generarCodigo();
        const nuevosPuntos = clienteActivo.puntos_actuales - recompensa.costo_puntos;
        const limpiarMeta = clienteActivo.meta_recompensa_id === recompensa.id ? null : clienteActivo.meta_recompensa_id;

        // 1. Descontar puntos y limpiar meta si corresponde
        const { error: errCli } = await supabase
            .from('clientes')
            .update({ puntos_actuales: nuevosPuntos, meta_recompensa_id: limpiarMeta })
            .eq('id', clienteActivo.id);

        if (errCli) {
            mostrarToast('Error al actualizar puntos', 'error');
            return;
        }

        // 2. Descontar stock
        await supabase
            .from('recompensas')
            .update({ stock: Math.max(0, recompensa.stock - 1) })
            .eq('id', recompensa.id);

        // 3. Registrar canje
        const { error: errCanje } = await supabase.from('canjes').insert({
            cliente_id: clienteActivo.id,
            recompensa_id: recompensa.id,
            codigo_unico: codigo,
            estado: 'pendiente',
        });

        // 4. Registrar movimiento
        await supabase.from('movimientos').insert({
            cliente_id: clienteActivo.id,
            tipo: 'canje',
            monto_pesos: 0,
            puntos: -recompensa.costo_puntos,
            nota: `Canje: ${recompensa.titulo} (${codigo})`,
        });

        if (errCanje) {
            mostrarToast('Error al registrar el código de canje', 'error');
            return;
        }

        setCanjeConfirmado({
            codigo,
            titulo: recompensa.titulo,
            puntos: recompensa.costo_puntos,
        });
        await cargarDatos(clienteActivo.telefono);
        mostrarToast('¡Canje realizado con éxito!');
    };

    // --- ACCIONES ADMIN ---
    const handleLoginAdmin = (e) => {
        e.preventDefault();
        if (pinInput.trim() === String(config.pin_admin || '3854')) {
            setAdminAutenticado(true);
            setPinInput('');
        } else {
            mostrarToast('PIN incorrecto', 'error');
        }
    };

    const handleRegistrarCompra = async (e) => {
        e.preventDefault();
        const limpio = compraTel.replace(/\D/g, '');
        const monto = Number(compraMonto);

        if (!limpio || !monto || monto <= 0) {
            mostrarToast('Completá teléfono y un monto válido', 'error');
            return;
        }

        const puntosGanados = Math.floor((monto / 1000) * (Number(config.puntos_por_mil) || 10));
        if (puntosGanados <= 0) {
            mostrarToast('El monto es demasiado bajo para sumar puntos', 'error');
            return;
        }

        let cliente = clientes.find((c) => c.telefono === limpio);

        if (!cliente) {
            const { data: nuevoCli, error: errNuevo } = await supabase
                .from('clientes')
                .insert({
                    telefono: limpio,
                    nombre: compraNombre.trim() || `Cliente ${limpio.slice(-4)}`,
                    puntos_actuales: puntosGanados,
                })
                .select()
                .single();

            if (errNuevo) {
                mostrarToast('Error al crear el cliente', 'error');
                return;
            }
            cliente = nuevoCli;
        } else {
            const { error: errUpd } = await supabase
                .from('clientes')
                .update({
                    puntos_actuales: cliente.puntos_actuales + puntosGanados,
                    ...(compraNombre.trim() ? { nombre: compraNombre.trim() } : {}),
                })
                .eq('id', cliente.id);

            if (errUpd) {
                mostrarToast('Error al sumar los puntos', 'error');
                return;
            }
        }

        await supabase.from('movimientos').insert({
            cliente_id: cliente.id,
            tipo: 'compra',
            monto_pesos: monto,
            puntos: puntosGanados,
            nota: compraNota.trim() || `Compra por ${formatPesos(monto)}`,
        });

        setCompraTel('');
        setCompraNombre('');
        setCompraMonto('');
        setCompraNota('');
        await cargarDatos();
        mostrarToast(`Se sumaron +${puntosGanados} pts a ${cliente.nombre}`);
    };

    const handleGuardarRecompensa = async (e) => {
        e.preventDefault();
        if (!formRec.titulo.trim() || !formRec.costo_puntos) {
            mostrarToast('Completá título y costo en puntos', 'error');
            return;
        }

        const payload = {
            titulo: formRec.titulo.trim(),
            descripcion: formRec.descripcion.trim(),
            tipo: formRec.tipo,
            costo_puntos: Number(formRec.costo_puntos),
            stock: Number(formRec.stock) || 0,
            imagen_url: formRec.imagen_url.trim(),
            activa: Boolean(formRec.activa),
        };

        if (editandoRecompensa) {
            const { error } = await supabase
                .from('recompensas')
                .update(payload)
                .eq('id', editandoRecompensa.id);
            if (error) {
                mostrarToast('Error al actualizar el premio', 'error');
                return;
            }
            mostrarToast('Premio actualizado');
        } else {
            const { error } = await supabase.from('recompensas').insert(payload);
            if (error) {
                mostrarToast('Error al crear el premio', 'error');
                return;
            }
            mostrarToast('Premio agregado al catálogo');
        }

        setEditandoRecompensa(null);
        setFormRec({
            titulo: '',
            descripcion: '',
            tipo: 'producto',
            costo_puntos: '',
            stock: '10',
            imagen_url: '',
            activa: true,
        });
        await cargarDatos();
    };

    const handleEliminarRecompensa = async (id) => {
        const { error } = await supabase.from('recompensas').delete().eq('id', id);
        if (error) {
            mostrarToast('No se pudo eliminar el premio', 'error');
            return;
        }
        mostrarToast('Premio eliminado');
        await cargarDatos();
    };

    const handleCambiarEstadoCanje = async (canjeId, nuevoEstado) => {
        const { error } = await supabase
            .from('canjes')
            .update({ estado: nuevoEstado })
            .eq('id', canjeId);

        if (error) {
            mostrarToast('Error al actualizar el canje', 'error');
            return;
        }
        mostrarToast(nuevoEstado === 'entregado' ? 'Canje marcado como entregado' : 'Canje marcado como pendiente');
        await cargarDatos();
    };

    const handleGuardarConfig = async (e) => {
        e.preventDefault();
        const { error } = await supabase
            .from('configuracion')
            .update({
                puntos_por_mil: Number(formConfig.puntos_por_mil) || 10,
                whatsapp: formConfig.whatsapp.trim(),
                instagram: formConfig.instagram.trim(),
                pin_admin: formConfig.pin_admin.trim() || '3854',
            })
            .eq('id', 1);

        if (error) {
            mostrarToast('Error al guardar la configuración', 'error');
            return;
        }
        mostrarToast('Configuración guardada en Supabase');
        await cargarDatos();
    };

    const handleSubirLogo = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = String(reader.result || '');
            setCustomLogo(dataUrl);
            try {
                localStorage.setItem('catlab_custom_logo', dataUrl);
            } catch {
                // Ignorar si supera el límite de localStorage
            }
            mostrarToast('Logo actualizado');
        };
        reader.readAsDataURL(file);
    };

    const handleQuitarLogo = () => {
        setCustomLogo('');
        try {
            localStorage.removeItem('catlab_custom_logo');
        } catch {
            // Ignorar
        }
        mostrarToast('Se restauró el logo original de catlab');
    };

    // Datos filtrados para el cliente activo
    const metaActual = useMemo(() => {
        if (!clienteActivo?.meta_recompensa_id) return null;
        return recompensas.find((r) => r.id === clienteActivo.meta_recompensa_id) || null;
    }, [clienteActivo, recompensas]);

    const progresoMeta = useMemo(() => {
        if (!metaActual || !clienteActivo) return 0;
        return Math.min(100, Math.round((clienteActivo.puntos_actuales / metaActual.costo_puntos) * 100));
    }, [metaActual, clienteActivo]);

    const movimientosCliente = useMemo(() => {
        if (!clienteActivo) return [];
        return movimientos.filter((m) => m.cliente_id === clienteActivo.id);
    }, [movimientos, clienteActivo]);

    const canjesCliente = useMemo(() => {
        if (!clienteActivo) return [];
        return canjes.filter((c) => c.cliente_id === clienteActivo.id);
    }, [canjes, clienteActivo]);

    const recompensasActivas = useMemo(
        () => recompensas.filter((r) => r.activa),
        [recompensas]
    );

    return (
        <div className="min-h-screen flex flex-col bg-[#FDF1DC]/45 text-slate-900">
            {/* Notificación flotante */}
            {toast && (
                <div
                    className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-lg border text-sm font-semibold flex items-center gap-2 transition-all ${toast.tipo === 'error'
                            ? 'bg-red-50 border-red-200 text-red-700'
                            : 'bg-[#C2CEFF] border-[#E64A00]/40 text-slate-900'
                        }`}
                >
                    <span>{toast.mensaje}</span>
                </div>
            )}

            {/* Encabezado */}
            <header className="sticky top-0 z-30 bg-[#FDF1DC]/95 backdrop-blur border-b border-[#E64A00]/20">
                <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={() => setVista('cliente')}
                        className="flex items-center focus:outline-none"
                    >
                        <CatlabLogo customLogo={customLogo} />
                    </button>

                    <div className="flex items-center gap-2">
                        {igLimpio && (
                            <a
                                href={linkInstagram}
                                target="_blank"
                                rel="noreferrer"
                                className="p-2 rounded-xl bg-white border border-[#E64A00]/25 text-[#E64A00] hover:bg-[#C2CEFF]/50 transition"
                                title="Instagram"
                            >
                                <Instagram className="w-4 h-4" />
                            </a>
                        )}
                        {waLimpio && (
                            <a
                                href={linkWhatsappGeneral}
                                target="_blank"
                                rel="noreferrer"
                                className="p-2 rounded-xl bg-white border border-[#E64A00]/25 text-[#E64A00] hover:bg-[#C2CEFF]/50 transition"
                                title="WhatsApp"
                            >
                                <MessageCircle className="w-4 h-4" />
                            </a>
                        )}
                        <button
                            type="button"
                            onClick={() => setVista(vista === 'admin' ? 'cliente' : 'admin')}
                            className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 border transition ${vista === 'admin'
                                    ? 'bg-[#E64A00] text-[#FDF1DC] border-[#E64A00]'
                                    : 'bg-[#C2CEFF] text-slate-900 border-[#E64A00]/30 hover:bg-[#b0bfff]'
                                }`}
                        >
                            {vista === 'admin' ? (
                                <>
                                    <ArrowLeft className="w-4 h-4" /> Cliente
                                </>
                            ) : (
                                <>
                                    <Lock className="w-4 h-4" /> Admin
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </header>

            {/* Contenido principal */}
            <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 sm:py-8">
                {cargando ? (
                    <div className="text-center py-20 text-slate-600 font-medium">
                        Cargando Catlab Club de Recompensas...
                    </div>
                ) : vista === 'cliente' ? (
                    /* ================= VISTA CLIENTE ================= */
                    !clienteActivo ? (
                        <div className="max-w-md mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#E64A00]/20">
                            <div className="w-12 h-12 rounded-2xl bg-[#C2CEFF] flex items-center justify-center mb-4">
                                <Sparkles className="w-6 h-6 text-[#E64A00]" />
                            </div>
                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                                Club de Recompensas
                            </h1>
                            <p className="text-sm text-slate-600 mt-1">
                                Ingresá tu número de WhatsApp para consultar tus puntos, elegir tu meta y canjear premios.
                            </p>

                            <form onSubmit={handleIngresarCliente} className="mt-6 space-y-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">
                                        Tu número de teléfono
                                    </label>
                                    <input
                                        type="tel"
                                        placeholder="Ej: 3515551234"
                                        value={telInput}
                                        onChange={(e) => setTelInput(e.target.value)}
                                        className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#E64A00]/50 text-base"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="w-full py-3 rounded-2xl bg-[#C2CEFF] hover:bg-[#b0bfff] text-slate-900 font-extrabold border border-[#E64A00]/30 transition flex items-center justify-center gap-2"
                                >
                                    <Search className="w-4 h-4" /> Ver mis puntos
                                </button>
                            </form>

                            {(igLimpio || waLimpio) && (
                                <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-3">
                                    {igLimpio && (
                                        <a
                                            href={linkInstagram}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FDF1DC] text-[#E64A00] text-xs font-bold hover:opacity-90"
                                        >
                                            <Instagram className="w-3.5 h-3.5" /> @{igLimpio}
                                        </a>
                                    )}
                                    {waLimpio && (
                                        <a
                                            href={linkWhatsappGeneral}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FDF1DC] text-[#E64A00] text-xs font-bold hover:opacity-90"
                                        >
                                            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Tarjeta principal de puntos y meta */}
                            <div className="rounded-3xl bg-[#C2CEFF] p-6 sm:p-7 border border-[#E64A00]/30 shadow-sm">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-wide text-[#E64A00]">
                                            Hola, {clienteActivo.nombre}
                                        </p>
                                        <div className="flex items-baseline gap-2 mt-1">
                                            <span className="text-4xl sm:text-5xl font-black text-slate-900">
                                                {clienteActivo.puntos_actuales}
                                            </span>
                                            <span className="text-sm font-bold text-slate-700">puntos disponibles</span>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setClienteActivo(null);
                                            setTelInput('');
                                            setCanjeConfirmado(null);
                                        }}
                                        className="px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white text-xs font-bold text-slate-800 flex items-center gap-1"
                                    >
                                        <LogOut className="w-3.5 h-3.5" /> Salir
                                    </button>
                                </div>

                                {/* Barra de progreso de la meta elegida */}
                                {metaActual ? (
                                    <div className="mt-5 p-4 rounded-2xl bg-[#FDF1DC] border border-[#E64A00]/25">
                                        <div className="flex items-center justify-between gap-2 text-xs font-bold">
                                            <span className="flex items-center gap-1.5 text-[#E64A00]">
                                                <Target className="w-4 h-4" /> Tu meta: {metaActual.titulo}
                                            </span>
                                            <span className="text-slate-700">
                                                {clienteActivo.puntos_actuales} / {metaActual.costo_puntos} pts ({progresoMeta}%)
                                            </span>
                                        </div>
                                        <div className="w-full h-3 rounded-full bg-white mt-2 overflow-hidden border border-[#E64A00]/20">
                                            <div
                                                className="h-full bg-[#E64A00] transition-all duration-500"
                                                style={{ width: `${progresoMeta}%` }}
                                            />
                                        </div>
                                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                            {clienteActivo.puntos_actuales >= metaActual.costo_puntos ? (
                                                <button
                                                    type="button"
                                                    onClick={() => handleCanjear(metaActual)}
                                                    className="px-4 py-1.5 rounded-xl bg-[#E64A00] text-[#FDF1DC] text-xs font-extrabold hover:opacity-95"
                                                >
                                                    ¡Canjear ahora!
                                                </button>
                                            ) : (
                                                <p className="text-xs text-slate-600 font-medium">
                                                    Te faltan{' '}
                                                    <span className="font-bold text-[#E64A00]">
                                                        {metaActual.costo_puntos - clienteActivo.puntos_actuales} pts
                                                    </span>{' '}
                                                    para alcanzarla.
                                                </p>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => handleFijarMeta(metaActual.id)}
                                                className="text-xs font-bold text-slate-500 hover:text-slate-800"
                                            >
                                                Quitar meta
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="mt-4 text-xs sm:text-sm font-medium text-slate-800">
                                        Elegí cualquier premio del catálogo y tocá <strong>"Fijar como meta"</strong> para seguir tu progreso.
                                    </p>
                                )}
                            </div>

                            {/* Modal / Banner de código de canje */}
                            {canjeConfirmado && (
                                <div className="p-5 rounded-3xl bg-white border-2 border-[#E64A00] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-bold uppercase text-[#E64A00]">
                                            ¡Canje confirmado!
                                        </p>
                                        <h3 className="text-lg font-extrabold text-slate-900">
                                            {canjeConfirmado.titulo}
                                        </h3>
                                        <p className="text-sm text-slate-600 mt-0.5">
                                            Tu código único es:{' '}
                                            <span className="font-mono font-black text-slate-900 bg-[#FDF1DC] px-2 py-0.5 rounded-lg border border-[#E64A00]/30">
                                                {canjeConfirmado.codigo}
                                            </span>
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <a
                                            href={`https://wa.me/${waLimpio}?text=${encodeURIComponent(
                                                `¡Hola Catlab! Canjeé "${canjeConfirmado.titulo}" (${canjeConfirmado.puntos} pts). Mi código es: ${canjeConfirmado.codigo}. Tel: ${clienteActivo.telefono}`
                                            )}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="px-4 py-2.5 rounded-2xl bg-[#E64A00] text-[#FDF1DC] text-sm font-extrabold flex items-center gap-2 hover:opacity-95"
                                        >
                                            <MessageCircle className="w-4 h-4" /> Enviar por WhatsApp
                                        </a>
                                        <button
                                            type="button"
                                            onClick={() => setCanjeConfirmado(null)}
                                            className="p-2.5 rounded-2xl bg-slate-100 text-slate-600 hover:bg-slate-200"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Pestañas Cliente */}
                            <div className="flex gap-2 border-b border-[#E64A00]/20 pb-2">
                                {[
                                    { id: 'catalogo', label: 'Catálogo', icon: Gift },
                                    { id: 'canjes', label: 'Mis canjes', icon: Tag },
                                    { id: 'historial', label: 'Movimientos', icon: Clock },
                                ].map(({ id, label, icon: Icon }) => (
                                    <button
                                        key={id}
                                        type="button"
                                        onClick={() => setTabCliente(id)}
                                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition ${tabCliente === id
                                                ? 'bg-[#C2CEFF] text-slate-900 border border-[#E64A00]/30'
                                                : 'text-slate-600 hover:bg-white'
                                            }`}
                                    >
                                        <Icon className="w-4 h-4" /> {label}
                                    </button>
                                ))}
                            </div>

                            {tabCliente === 'catalogo' && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {recompensasActivas.length === 0 ? (
                                        <div className="col-span-full text-center py-12 bg-white rounded-3xl border border-[#E64A00]/15 text-slate-500 text-sm">
                                            Todavía no hay premios cargados en el catálogo.
                                        </div>
                                    ) : (
                                        recompensasActivas.map((rec) => {
                                            const alcanza = clienteActivo.puntos_actuales >= rec.costo_puntos;
                                            const esMeta = clienteActivo.meta_recompensa_id === rec.id;
                                            const sinStock = rec.stock <= 0;

                                            return (
                                                <div
                                                    key={rec.id}
                                                    className={`bg-white rounded-3xl overflow-hidden flex flex-col border transition shadow-sm ${esMeta
                                                            ? 'border-[#E64A00] ring-2 ring-[#C2CEFF]'
                                                            : 'border-[#E64A00]/20'
                                                        }`}
                                                >
                                                    <div className="h-40 bg-[#C2CEFF]/35 flex items-center justify-center relative overflow-hidden">
                                                        {rec.imagen_url ? (
                                                            <img
                                                                src={rec.imagen_url}
                                                                alt={rec.titulo}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <Gift className="w-12 h-12 text-[#E64A00]/60" />
                                                        )}
                                                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#FDF1DC] border border-[#E64A00]/30 text-[11px] font-extrabold text-[#E64A00] uppercase">
                                                            {rec.tipo === 'descuento' ? 'Descuento' : 'Producto'}
                                                        </span>
                                                        {esMeta && (
                                                            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#E64A00] text-[#FDF1DC] text-[11px] font-extrabold flex items-center gap-1">
                                                                <Target className="w-3 h-3" /> Meta
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="p-4 flex-1 flex flex-col">
                                                        <h3 className="font-extrabold text-slate-900">{rec.titulo}</h3>
                                                        {rec.descripcion && (
                                                            <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                                                                {rec.descripcion}
                                                            </p>
                                                        )}
                                                        <div className="mt-3 flex items-center justify-between text-xs">
                                                            <span className="font-black text-[#E64A00] bg-[#FDF1DC] px-2.5 py-1 rounded-xl border border-[#E64A00]/25">
                                                                {rec.costo_puntos} pts
                                                            </span>
                                                            <span className="text-slate-500 font-semibold">
                                                                {sinStock ? 'Sin stock' : `Stock: ${rec.stock}`}
                                                            </span>
                                                        </div>

                                                        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col gap-2 mt-auto">
                                                            <button
                                                                type="button"
                                                                disabled={!alcanza || sinStock}
                                                                onClick={() => handleCanjear(rec)}
                                                                className={`w-full py-2 rounded-xl text-xs font-extrabold transition ${alcanza && !sinStock
                                                                        ? 'bg-[#C2CEFF] hover:bg-[#b0bfff] text-slate-900 border border-[#E64A00]/30'
                                                                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                                                    }`}
                                                            >
                                                                {sinStock ? 'Sin stock' : alcanza ? 'Canjear premio' : 'Te faltan puntos'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleFijarMeta(rec.id)}
                                                                className={`w-full py-1.5 rounded-xl text-xs font-bold border transition ${esMeta
                                                                        ? 'border-[#E64A00] text-[#E64A00] bg-[#FDF1DC]/60'
                                                                        : 'border-slate-200 text-slate-600 hover:bg-[#FDF1DC]/60'
                                                                    }`}
                                                            >
                                                                {esMeta ? 'Quitar meta' : 'Fijar como meta'}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            )}

                            {tabCliente === 'canjes' && (
                                <div className="space-y-3">
                                    {canjesCliente.length === 0 ? (
                                        <div className="text-center py-12 bg-white rounded-3xl border border-[#E64A00]/15 text-slate-500 text-sm">
                                            Todavía no realizaste canjes.
                                        </div>
                                    ) : (
                                        canjesCliente.map((c) => {
                                            const rec = recompensas.find((r) => r.id === c.recompensa_id);
                                            return (
                                                <div
                                                    key={c.id}
                                                    className="bg-white p-4 rounded-2xl border border-[#E64A00]/20 flex flex-wrap items-center justify-between gap-3"
                                                >
                                                    <div>
                                                        <p className="font-extrabold text-slate-900">
                                                            {rec?.titulo || 'Premio'}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            Código: <span className="font-mono font-bold text-slate-800">{c.codigo_unico}</span> · {formatFecha(c.fecha)}
                                                        </p>
                                                    </div>
                                                    <span
                                                        className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase ${c.estado === 'entregado'
                                                                ? 'bg-emerald-100 text-emerald-700'
                                                                : 'bg-[#FDF1DC] text-[#E64A00] border border-[#E64A00]/30'
                                                            }`}
                                                    >
                                                        {c.estado}
                                                    </span>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            )}

                            {tabCliente === 'historial' && (
                                <div className="space-y-2">
                                    {movimientosCliente.length === 0 ? (
                                        <div className="text-center py-12 bg-white rounded-3xl border border-[#E64A00]/15 text-slate-500 text-sm">
                                            Todavía no tenés movimientos registrados.
                                        </div>
                                    ) : (
                                        movimientosCliente.map((m) => (
                                            <div
                                                key={m.id}
                                                className="bg-white p-4 rounded-2xl border border-[#E64A00]/15 flex items-center justify-between gap-3"
                                            >
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900">{m.nota || m.tipo}</p>
                                                    <p className="text-xs text-slate-500">{formatFecha(m.fecha)}</p>
                                                </div>
                                                <span
                                                    className={`text-sm font-black ${m.puntos >= 0 ? 'text-emerald-600' : 'text-[#E64A00]'
                                                        }`}
                                                >
                                                    {m.puntos >= 0 ? `+${m.puntos}` : m.puntos} pts
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    )
                ) : !adminAutenticado ? (
                    /* ================= LOGIN ADMIN (SIN DEMO) ================= */
                    <div className="max-w-sm mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#E64A00]/20">
                        <div className="w-12 h-12 rounded-2xl bg-[#C2CEFF] flex items-center justify-center mb-4">
                            <Lock className="w-6 h-6 text-[#E64A00]" />
                        </div>
                        <h2 className="text-xl font-extrabold text-slate-900">Panel Administrador</h2>
                        <p className="text-xs text-slate-600 mt-1">
                            Ingresá tu PIN de administrador para gestionar compras, catálogo y canjes.
                        </p>
                        <form onSubmit={handleLoginAdmin} className="mt-5 space-y-3">
                            <input
                                type="password"
                                placeholder="PIN"
                                value={pinInput}
                                onChange={(e) => setPinInput(e.target.value)}
                                className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#E64A00]/50 text-center tracking-widest font-bold"
                            />
                            <button
                                type="submit"
                                className="w-full py-3 rounded-2xl bg-[#C2CEFF] hover:bg-[#b0bfff] text-slate-900 font-extrabold border border-[#E64A00]/30 transition"
                            >
                                Ingresar
                            </button>
                        </form>
                    </div>
                ) : (
                    /* ================= PANEL ADMIN ================= */
                    <div className="space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-2xl font-extrabold text-slate-900">Panel Admin</h2>
                                <p className="text-xs text-slate-600">
                                    Regla actual: cada $1.000 = <strong>{config.puntos_por_mil} pts</strong>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setAdminAutenticado(false)}
                                className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1.5 hover:bg-slate-50"
                            >
                                <LogOut className="w-4 h-4" /> Cerrar sesión
                            </button>
                        </div>

                        <div className="flex flex-wrap gap-2 border-b border-[#E64A00]/20 pb-2">
                            {[
                                { id: 'compras', label: 'Cargar compra', icon: Plus },
                                { id: 'canjes', label: 'Canjes', icon: Tag },
                                { id: 'catalogo', label: 'Catálogo', icon: Package },
                                { id: 'config', label: 'Configuración', icon: Settings },
                            ].map(({ id, label, icon: Icon }) => (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => setTabAdmin(id)}
                                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition ${tabAdmin === id
                                            ? 'bg-[#C2CEFF] text-slate-900 border border-[#E64A00]/30'
                                            : 'text-slate-600 hover:bg-white'
                                        }`}
                                >
                                    <Icon className="w-4 h-4" /> {label}
                                </button>
                            ))}
                        </div>

                        {tabAdmin === 'compras' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <form
                                    onSubmit={handleRegistrarCompra}
                                    className="bg-white p-6 rounded-3xl border border-[#E64A00]/20 space-y-4"
                                >
                                    <h3 className="font-extrabold text-slate-900">Registrar nueva compra</h3>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-1">
                                            Teléfono del cliente *
                                        </label>
                                        <input
                                            type="tel"
                                            required
                                            placeholder="3515551234"
                                            value={compraTel}
                                            onChange={(e) => setCompraTel(e.target.value)}
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-1">
                                            Nombre (si es cliente nuevo)
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Ej: Sofía"
                                            value={compraNombre}
                                            onChange={(e) => setCompraNombre(e.target.value)}
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-1">
                                            Monto gastado en pesos ($) *
                                        </label>
                                        <input
                                            type="number"
                                            required
                                            min="1"
                                            placeholder="15000"
                                            value={compraMonto}
                                            onChange={(e) => setCompraMonto(e.target.value)}
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                                        />
                                        {Number(compraMonto) > 0 && (
                                            <p className="text-xs font-bold text-[#E64A00] mt-1">
                                                Sumará +
                                                {Math.floor((Number(compraMonto) / 1000) * (Number(config.puntos_por_mil) || 10))}{' '}
                                                puntos
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-1">
                                            Nota (opcional)
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Ej: Remera + accesorio"
                                            value={compraNota}
                                            onChange={(e) => setCompraNota(e.target.value)}
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        className="w-full py-3 rounded-2xl bg-[#C2CEFF] hover:bg-[#b0bfff] text-slate-900 font-extrabold border border-[#E64A00]/30"
                                    >
                                        Sumar puntos
                                    </button>
                                </form>

                                <div className="bg-white p-6 rounded-3xl border border-[#E64A00]/20">
                                    <h3 className="font-extrabold text-slate-900 mb-3">
                                        Clientes registrados ({clientes.length})
                                    </h3>
                                    <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                        {clientes.length === 0 ? (
                                            <p className="text-sm text-slate-500">Aún no hay clientes cargados.</p>
                                        ) : (
                                            clientes.map((cli) => (
                                                <div
                                                    key={cli.id}
                                                    className="p-3 rounded-2xl bg-[#FDF1DC]/50 border border-[#E64A00]/15 flex items-center justify-between gap-2"
                                                >
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-900">{cli.nombre}</p>
                                                        <p className="text-xs text-slate-500">{cli.telefono}</p>
                                                    </div>
                                                    <span className="text-xs font-black text-[#E64A00] bg-white px-2.5 py-1 rounded-xl border border-[#E64A00]/20">
                                                        {cli.puntos_actuales} pts
                                                    </span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {tabAdmin === 'canjes' && (
                            <div className="space-y-3">
                                {canjes.length === 0 ? (
                                    <div className="bg-white p-8 rounded-3xl border border-[#E64A00]/20 text-center text-sm text-slate-500">
                                        No hay canjes registrados todavía.
                                    </div>
                                ) : (
                                    canjes.map((c) => {
                                        const cli = clientes.find((x) => x.id === c.cliente_id);
                                        const rec = recompensas.find((x) => x.id === c.recompensa_id);
                                        return (
                                            <div
                                                key={c.id}
                                                className="bg-white p-4 rounded-2xl border border-[#E64A00]/20 flex flex-wrap items-center justify-between gap-3"
                                            >
                                                <div>
                                                    <p className="font-extrabold text-slate-900">
                                                        {rec?.titulo || 'Premio'} ·{' '}
                                                        <span className="font-mono text-[#E64A00]">{c.codigo_unico}</span>
                                                    </p>
                                                    <p className="text-xs text-slate-600">
                                                        {cli?.nombre || 'Cliente'} ({cli?.telefono || '-'}) · {formatFecha(c.fecha)}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleCambiarEstadoCanje(
                                                            c.id,
                                                            c.estado === 'entregado' ? 'pendiente' : 'entregado'
                                                        )
                                                    }
                                                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${c.estado === 'entregado'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : 'bg-[#C2CEFF] text-slate-900 border border-[#E64A00]/30'
                                                        }`}
                                                >
                                                    <CheckCircle2 className="w-4 h-4" />
                                                    {c.estado === 'entregado' ? 'Entregado' : 'Marcar entregado'}
                                                </button>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        )}

                        {tabAdmin === 'catalogo' && (
                            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                                <form
                                    onSubmit={handleGuardarRecompensa}
                                    className="lg:col-span-2 bg-white p-6 rounded-3xl border border-[#E64A00]/20 space-y-3 h-fit"
                                >
                                    <h3 className="font-extrabold text-slate-900">
                                        {editandoRecompensa ? 'Editar premio' : 'Nuevo premio'}
                                    </h3>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Título del premio"
                                        value={formRec.titulo}
                                        onChange={(e) => setFormRec({ ...formRec, titulo: e.target.value })}
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                                    />
                                    <textarea
                                        placeholder="Descripción corta"
                                        rows={2}
                                        value={formRec.descripcion}
                                        onChange={(e) => setFormRec({ ...formRec, descripcion: e.target.value })}
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <select
                                            value={formRec.tipo}
                                            onChange={(e) => setFormRec({ ...formRec, tipo: e.target.value })}
                                            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                                        >
                                            <option value="producto">Producto</option>
                                            <option value="descuento">Descuento</option>
                                        </select>
                                        <input
                                            type="number"
                                            required
                                            min="1"
                                            placeholder="Puntos"
                                            value={formRec.costo_puntos}
                                            onChange={(e) => setFormRec({ ...formRec, costo_puntos: e.target.value })}
                                            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="Stock"
                                            value={formRec.stock}
                                            onChange={(e) => setFormRec({ ...formRec, stock: e.target.value })}
                                            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                                        />
                                        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 px-2">
                                            <input
                                                type="checkbox"
                                                checked={formRec.activa}
                                                onChange={(e) => setFormRec({ ...formRec, activa: e.target.checked })}
                                            />
                                            Activo
                                        </label>
                                    </div>
                                    <input
                                        type="url"
                                        placeholder="URL de foto (opcional)"
                                        value={formRec.imagen_url}
                                        onChange={(e) => setFormRec({ ...formRec, imagen_url: e.target.value })}
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            type="submit"
                                            className="flex-1 py-2.5 rounded-xl bg-[#C2CEFF] hover:bg-[#b0bfff] text-slate-900 text-sm font-extrabold border border-[#E64A00]/30"
                                        >
                                            {editandoRecompensa ? 'Guardar cambios' : 'Agregar premio'}
                                        </button>
                                        {editandoRecompensa && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditandoRecompensa(null);
                                                    setFormRec({
                                                        titulo: '',
                                                        descripcion: '',
                                                        tipo: 'producto',
                                                        costo_puntos: '',
                                                        stock: '10',
                                                        imagen_url: '',
                                                        activa: true,
                                                    });
                                                }}
                                                className="px-3 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold"
                                            >
                                                Cancelar
                                            </button>
                                        )}
                                    </div>
                                </form>

                                <div className="lg:col-span-3 space-y-3">
                                    {recompensas.map((rec) => (
                                        <div
                                            key={rec.id}
                                            className="bg-white p-4 rounded-2xl border border-[#E64A00]/20 flex items-center justify-between gap-3"
                                        >
                                            <div>
                                                <p className="font-extrabold text-slate-900">
                                                    {rec.titulo}{' '}
                                                    {!rec.activa && (
                                                        <span className="text-[11px] text-slate-400 font-bold">(Pausado)</span>
                                                    )}
                                                </p>
                                                <p className="text-xs text-slate-600">
                                                    {rec.costo_puntos} pts · Stock: {rec.stock} · {rec.tipo}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditandoRecompensa(rec);
                                                        setFormRec({
                                                            titulo: rec.titulo,
                                                            descripcion: rec.descripcion || '',
                                                            tipo: rec.tipo || 'producto',
                                                            costo_puntos: String(rec.costo_puntos),
                                                            stock: String(rec.stock),
                                                            imagen_url: rec.imagen_url || '',
                                                            activa: Boolean(rec.activa),
                                                        });
                                                    }}
                                                    className="p-2 rounded-xl bg-[#FDF1DC] text-[#E64A00] hover:opacity-80"
                                                    title="Editar"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleEliminarRecompensa(rec.id)}
                                                    className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {tabAdmin === 'config' && (
                            <form
                                onSubmit={handleGuardarConfig}
                                className="max-w-lg bg-white p-6 rounded-3xl border border-[#E64A00]/20 space-y-4"
                            >
                                <h3 className="font-extrabold text-slate-900">Configuración general</h3>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">
                                        Puntos por cada $1.000 gastados
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={formConfig.puntos_por_mil}
                                        onChange={(e) =>
                                            setFormConfig({ ...formConfig, puntos_por_mil: e.target.value })
                                        }
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">
                                        Número de WhatsApp (con código país, ej: 5493515551234)
                                    </label>
                                    <input
                                        type="text"
                                        value={formConfig.whatsapp}
                                        onChange={(e) =>
                                            setFormConfig({ ...formConfig, whatsapp: e.target.value })
                                        }
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">
                                        Usuario de Instagram (sin @)
                                    </label>
                                    <input
                                        type="text"
                                        value={formConfig.instagram}
                                        onChange={(e) =>
                                            setFormConfig({ ...formConfig, instagram: e.target.value })
                                        }
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">
                                        PIN de administrador
                                    </label>
                                    <input
                                        type="text"
                                        value={formConfig.pin_admin}
                                        onChange={(e) =>
                                            setFormConfig({ ...formConfig, pin_admin: e.target.value })
                                        }
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                                    />
                                </div>

                                {/* Logo del encabezado */}
                                <div className="pt-3 border-t border-slate-100 space-y-2">
                                    <label className="block text-xs font-bold text-slate-600">
                                        Logo del encabezado (opcional PNG/JPG)
                                    </label>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <label className="px-3.5 py-2 rounded-xl bg-[#FDF1DC] text-[#E64A00] border border-[#E64A00]/30 text-xs font-bold cursor-pointer flex items-center gap-1.5 hover:opacity-90">
                                            <ImageIcon className="w-4 h-4" /> Subir imagen
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleSubirLogo}
                                                className="hidden"
                                            />
                                        </label>
                                        {customLogo && (
                                            <button
                                                type="button"
                                                onClick={handleQuitarLogo}
                                                className="px-3 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold hover:bg-slate-200"
                                            >
                                                Quitar logo
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full py-3 rounded-2xl bg-[#C2CEFF] hover:bg-[#b0bfff] text-slate-900 font-extrabold border border-[#E64A00]/30"
                                >
                                    Guardar configuración
                                </button>
                            </form>
                        )}
                    </div>
                )}
            </main>

            {/* Pie de página */}
            <footer className="border-t border-[#E64A00]/15 bg-[#FDF1DC]/70 mt-8">
                <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                    <span className="font-extrabold tracking-normal text-[#E64A00]">CATLAB</span>
                    <div className="flex items-center gap-3">
                        {igLimpio && (
                            <a
                                href={linkInstagram}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-1 hover:text-[#E64A00] font-semibold"
                            >
                                <Instagram className="w-3.5 h-3.5" /> Instagram
                            </a>
                        )}
                        {waLimpio && (
                            <a
                                href={linkWhatsappGeneral}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-1 hover:text-[#E64A00] font-semibold"
                            >
                                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                            </a>
                        )}
                    </div>
                </div>
            </footer>
        </div>
    );
}
