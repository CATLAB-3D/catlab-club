import React, { useEffect, useMemo, useState } from 'react';
import {
    Gift,
    Instagram,
    MessageCircle,
    Lock,
    LogOut,
    Plus,
    ShoppingBag,
    Settings,
    Target,
    Trash2,
    CheckCircle2,
    ArrowLeft,
    Sparkles,
    UserCheck,
    Search,
    RefreshCw,
} from 'lucide-react';
import { supabase } from './supabaseClient';

const ADMIN_PIN = '3854';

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

const CONFIG_INICIAL = {
    whatsapp: '5493510000000',
    instagram: 'catlab',
    puntos_por_mil: 10,
};

export default function App() {
    const [modo, setModo] = useState('cliente'); // 'cliente' | 'admin'
    const [cargando, setCargando] = useState(true);
    const [aviso, setAviso] = useState(null); // { tipo: 'ok' | 'error', texto: string }

    // Datos desde Supabase
    const [config, setConfig] = useState(CONFIG_INICIAL);
    const [recompensas, setRecompensas] = useState([]);
    const [clientes, setClientes] = useState([]);
    const [canjes, setCanjes] = useState([]);

    // Sesión de cliente
    const [clienteActual, setClienteActual] = useState(null);
    const [dniLogin, setDniLogin] = useState('');
    const [nombreRegistro, setNombreRegistro] = useState('');
    const [telefonoRegistro, setTelefonoRegistro] = useState('');
    const [necesitaRegistro, setNecesitaRegistro] = useState(false);
    const [movimientosCliente, setMovimientosCliente] = useState([]);
    const [procesandoCliente, setProcesandoCliente] = useState(false);

    // Sesión de admin
    const [adminAutenticado, setAdminAutenticado] = useState(false);
    const [pinInput, setPinInput] = useState('');
    const [tabAdmin, setTabAdmin] = useState('compra'); // 'compra' | 'catalogo' | 'canjes' | 'config'

    // Form Admin: cargar compra
    const [compraDni, setCompraDni] = useState('');
    const [compraNombre, setCompraNombre] = useState('');
    const [compraMonto, setCompraMonto] = useState('');
    const [compraNota, setCompraNota] = useState('');

    // Form Admin: nueva recompensa
    const [premioTitulo, setPremioTitulo] = useState('');
    const [premioDesc, setPremioDesc] = useState('');
    const [premioPuntos, setPremioPuntos] = useState('');
    const [premioCategoria, setPremioCategoria] = useState('Descuento');

    // Form Admin: configuración
    const [cfgWhatsapp, setCfgWhatsapp] = useState(CONFIG_INICIAL.whatsapp);
    const [cfgInstagram, setCfgInstagram] = useState(CONFIG_INICIAL.instagram);
    const [cfgPuntosPorMil, setCfgPuntosPorMil] = useState(CONFIG_INICIAL.puntos_por_mil);

    const mostrarAviso = (texto, tipo = 'ok') => {
        setAviso({ texto, tipo });
        setTimeout(() => setAviso(null), 3500);
    };

    const cargarDatos = async () => {
        setCargando(true);
        try {
            const [resCfg, resRec, resCli, resCan] = await Promise.all([
                supabase.from('configuracion').select('*').limit(1),
                supabase.from('recompensas').select('*').order('puntos_requeridos', { ascending: true }),
                supabase.from('clientes').select('*').order('created_at', { ascending: false }),
                supabase.from('canjes').select('*').order('created_at', { ascending: false }),
            ]);

            if (resCfg.data && resCfg.data.length > 0) {
                const c = resCfg.data[0];
                const cfgNormalizada = {
                    id: c.id,
                    whatsapp: c.whatsapp || CONFIG_INICIAL.whatsapp,
                    instagram: (c.instagram || CONFIG_INICIAL.instagram).replace('@', ''),
                    puntos_por_mil: Number(c.puntos_por_mil || CONFIG_INICIAL.puntos_por_mil),
                };
                setConfig(cfgNormalizada);
                setCfgWhatsapp(cfgNormalizada.whatsapp);
                setCfgInstagram(cfgNormalizada.instagram);
                setCfgPuntosPorMil(cfgNormalizada.puntos_por_mil);
            }

            if (resRec.data) setRecompensas(resRec.data);
            if (resCli.data) setClientes(resCli.data);
            if (resCan.data) setCanjes(resCan.data);

            // Si hay cliente logueado, refrescar sus puntos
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

    // Recompensa meta elegida por el cliente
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

    const linkWhatsapp = (mensaje) =>
        `https://wa.me/${limpiarTelefono(config.whatsapp)}?text=${encodeURIComponent(mensaje)}`;

    const linkInstagram = `https://instagram.com/${(config.instagram || '').replace('@', '')}`;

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

        if (!esDNIValido(dniLimpio)) {
            mostrarAviso('Ingresá un DNI válido de 7 u 8 dígitos (sin puntos).', 'error');
            return;
        }
        if (nombreLimpio.length < 2) {
            mostrarAviso('Ingresá tu nombre para completar el registro.', 'error');
            return;
        }

        setProcesandoCliente(true);
        try {
            const nuevoCliente = {
                dni: dniLimpio,
                nombre: nombreLimpio,
                telefono: limpiarTelefono(telefonoRegistro) || null,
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
            mostrarAviso('No se pudo registrar el DNI. Verificá que no esté duplicado.', 'error');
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
            // Si la tabla no tiene la columna meta_recompensa_id, lo actualizamos en memoria
            setClienteActual({ ...clienteActual, meta_recompensa_id: recompensaId });
            mostrarAviso('Meta seleccionada.');
        }
    };

    const solicitarCanje = async (recompensa) => {
        if (!clienteActual) return;
        const puntosCliente = Number(clienteActual.puntos || 0);
        const costo = Number(recompensa.puntos_requeridos || 0);

        if (puntosCliente < costo) {
            mostrarAviso(`Te faltan ${costo - puntosCliente} puntos para este premio.`, 'error');
            return;
        }

        try {
            const nuevosPuntos = puntosCliente - costo;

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
                estado: 'Pendiente',
            });

            await supabase.from('movimientos').insert({
                cliente_id: clienteActual.id,
                tipo: 'canje',
                puntos: -costo,
                descripcion: `Canje: ${recompensa.titulo}`,
            });

            const actualizado = { ...clienteActual, puntos: nuevosPuntos };
            setClienteActual(actualizado);
            await cargarDatos();

            mostrarAviso('¡Canje solicitado! Te abrimos WhatsApp para coordinar la entrega