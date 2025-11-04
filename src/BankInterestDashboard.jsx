import React, { useState, useEffect, useMemo } from 'react';
// <-- IMPORTANTE: Añadimos 'FileText' para la nota
import { 
  RefreshCcw, Search, ExternalLink, Filter, TrendingUp, DollarSign, ChevronDown, 
  ChevronUp, Loader2, Building, BarChart3, Activity, Package, Percent,
  Calendar, FileDown, Sheet, FileText // <-- Icono de la nueva imagen
} from 'lucide-react';
import styles from './BankInterestDashboard.module.css';

// --- API Y CONSTANTES ---

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1/sbs';

const allBanks = [
  'BBVA', 'Bancom', 'Crédito', 'Pichincha', 'BIF', 'Scotiabank', 'Citibank', 
  'Interbank', 'Mibanco', 'GNB', 'Falabella', 'Santander', 'Ripley', 'Alfin', 
  'ICBC', 'Bank of China', 'BCI', 'Compartamos', 'Santander Cons. Bank'
]; 
const tableHeaders = ['Tipo de Crédito', ...allBanks, 'Promedio'];

// --- Componente: Tarjetas de Estadísticas (Sin cambios) ---
const DashboardStats = ({ data }) => {
  const stats = useMemo(() => {
    if (!data || data.length === 0) return { avg: 0, count: 0, high: 0 };
    let total = 0, count = 0, productCount = 0, highest = 0;
    for (const group of data) {
      productCount += group.category.length;
      for (const cat of group.category) {
        const avg = parseFloat(cat.promedio);
        if (!isNaN(avg) && avg > 0) {
          total += avg;
          count++;
        }
        allBanks.forEach(bank => {
           const rate = parseFloat(cat[bank]);
           if (!isNaN(rate) && rate > highest) highest = rate;
        });
      }
    }
    return {
      avg: (total / count).toFixed(2),
      count: productCount,
      high: highest.toFixed(2),
    };
  }, [data]);

  return (
    <div className={styles.statsGrid}>
      <div className={styles.statCard}>
        <div className={`${styles.statIcon} ${styles.statIcon.green}`}><Percent size={24} /></div>
        <div className={styles.statContent}>
          <div className={styles.statValue}>{stats.avg}%</div>
          <div className={styles.statLabel}>Tasa Promedio (de Promedios)</div>
        </div>
      </div>
      <div className={styles.statCard}>
        <div className={`${styles.statIcon} ${styles.statIcon.blue}`}><Package size={24} /></div>
        <div className={styles.statContent}>
          <div className={styles.statValue}>{stats.count}</div>
          <div className={styles.statLabel}>Productos Analizados</div>
        </div>
      </div>
      <div className={styles.statCard}>
        <div className={`${styles.statIcon} ${styles.statIcon.purple}`}><Activity size={24} /></div>
        <div className={styles.statContent}>
          <div className={styles.statValue}>{stats.high}%</div>
          <div className={styles.statLabel}>Tasa Máxima Encontrada</div>
        </div>
      </div>
    </div>
  );
};

// --- Componente: Acordeón (Sin cambios) ---
const AccordionItem = ({ groupData, allBanks, tableHeaders, isOpen, onToggle }) => {
  return (
    <div className={styles.accordionItem}>
      <button 
        className={`${styles.accordionTrigger} ${isOpen ? styles.active : ''}`} 
        onClick={onToggle}
      >
        <span className={styles.accordionTriggerTitle}>
          <span className={styles.accordionTriggerIcon}>•</span>
          {groupData.group}
          <span className="ml-2 text-sm font-normal text-gray-500">
            ({groupData.category.length} productos)
          </span>
        </span>
        <ChevronDown className={styles.accordionChevron} size={20} />
      </button>
      <div className={`${styles.accordionContent} ${isOpen ? styles.open : ''}`}>
        <div className={styles.tableWrapper}>
          <table className={styles.innerTable}>
            <thead>
              <tr>{tableHeaders.map((header) => (<th key={header}>{header}</th>))}</tr>
            </thead>
            <tbody>
              {groupData.category.map((row) => (
                <tr key={row.name}>
                  <td>{row.name}</td>
                  {allBanks.map((bankKey) => (<td key={bankKey}>{row[bankKey] || '-'}</td>))}
                  <td className="font-semibold text-gray-900">{row.promedio || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- NUEVO: Componente de Nota Importante ---
const ImportantNote = () => {
  return (
    <div className={styles.infoBox}>
      {/* Icono */}
      <div className={styles.infoIcon}>
        <FileText size={20} />
      </div>
      {/* Contenido */}
      <div className={styles.infoContent}>
        <h3 className={styles.infoTitle}>Nota Importante</h3>
        <p className={styles.infoText}>
          Las tasas mostradas corresponden a las operaciones realizadas en los últimos 30 días útiles. Los datos son referenciales y pueden variar según las condiciones de cada entidad bancaria. Para información específica, consulte directamente con la institución financiera de su preferencia.
        </p>
      </div>
    </div>
  );
};


// --- Componente Principal del Dashboard (MODIFICADO) ---
const BankInterestDashboard = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true); 
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [currency, setCurrency] = useState('nacional'); 
  const [collapsedGroups, setCollapsedGroups] = useState({}); 

  const toggleGroup = (groupName) => {
    setCollapsedGroups(prev => ({ ...prev, [groupName]: !prev[groupName] }));
  };

  const fetchData = async () => {
    setLoading(true);
    const monedaParam = currency; 
    console.log(`Buscando datos para: Moneda=${monedaParam}, Fecha=${date}`);

    try {
      const response = await fetch(`${API_BASE_URL}/rates?moneda=${monedaParam}`);
      if (!response.ok) {
        throw new Error(`Error en el servidor: ${response.status} ${response.statusText}`);
      }
      const jsonData = await response.json();
      setData(jsonData);
      const initialCollapsed = {};
      jsonData.slice(1).forEach(group => { initialCollapsed[group.group] = true; });
      setCollapsedGroups(initialCollapsed);
    } catch (error) {
      console.error("Error al obtener datos de la API:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  
  return (
    <div className={styles.dashboardPage}>
      {/* Overlay de carga global */}
      {loading && (
        <div className={styles.loaderOverlay}>
          <div className={styles.loaderBox}>
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <span className={styles.loaderText}>Obteniendo datos de la SBS...</span>
          </div>
        </div>
      )}

      {/* Header */}
      <header className={styles.header}>
        <Building className={styles.headerIcon} />
        <span className={styles.headerTitle}>Superintendencia de Banca, Seguros y AFP</span>
      </header>

      {/* Contenedor Principal */}
      <div className={styles.dashboardContainer}>

        {/* --- SECCIÓN DE STATS --- */}
        {!loading && data.length > 0 && (
          <DashboardStats data={data} />
        )}
        
        {/* --- TABS DE MONEDA --- */}
        <div className={styles.monedaTabsContainer}>
          <button 
            className={`${styles.monedaTab} ${currency === 'nacional' ? styles.active : ''}`}
            onClick={() => setCurrency('nacional')}
          >
            Moneda Nacional
          </button>
          <button 
            className={`${styles.monedaTab} ${currency === 'extranjera' ? styles.active : ''}`}
            onClick={() => setCurrency('extranjera')}
          >
            Moneda Extranjera
          </button>
        </div>

        {/* --- Tarjeta de Filtros (Solo Fecha y Acciones) --- */}
        <div className={styles.filterCard}>
          <div className={styles.filterCardContent}>
            
            {/* Lado Izquierdo: Fecha */}
            <div>
              <label className={styles.filterLabel} htmlFor="date-input">Fecha de Consulta</label>
              <div className={styles.dateInputWrapper}>
                <Calendar size={18} />
                <input
                  id="date-input"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={styles.dateInput}
                  max={new Date().toISOString().split("T")[0]} 
                />
              </div>
            </div>
            
            {/* Lado Derecho: Botones de Acción */}
            <div className={styles.filterGroupButtons}>
              <button
                onClick={fetchData} 
                disabled={loading}
                className={`${styles.actionButton} ${styles.primary}`}
              >
                <Search className="w-5 h-5 mr-2" />
                Consultar
              </button>
              <button 
                className={`${styles.actionButton} ${styles.secondary}`}
                disabled
                title="Próximamente"
              >
                <FileDown className="w-5 h-5 mr-2" />
                PDF
              </button>
              <button 
                className={`${styles.actionButton} ${styles.secondary}`}
                disabled
                title="Próximamente"
              >
                <Sheet className="w-5 h-5 mr-2" />
                Excel
              </button>
            </div>
          </div>
        </div>

        {/* --- Título del Acordeón --- */}
        <h2 className={styles.accordionTitle}>
          <BarChart3 className="w-6 h-6 mr-3 text-gray-500" />
          Tasas Activas Anuales por Tipo de Operación
        </h2>

        {/* --- Acordeón de Tasas --- */}
        <div className={styles.accordion}>
          {data.map((group) => (
            <AccordionItem 
              key={group.group}
              groupData={group}
              allBanks={allBanks}
              tableHeaders={tableHeaders}
              isOpen={!collapsedGroups[group.group]}
              onToggle={() => toggleGroup(group.group)}
            />
          ))}
        </div>

        {!loading && data.length > 0 && (
          <ImportantNote />
        )}

      </div>
    </div>
  );
};

export default BankInterestDashboard;