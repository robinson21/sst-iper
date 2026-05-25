const App = () => {
  // --- STATE ---
  const [page, setPage] = useState('dashboard');
  const [riesgos, setRiesgos] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sst_riesgos');
      if (saved) return JSON.parse(saved);
    }
    return DEMO_RIESGOS;
  });
  const [empresa, setEmpresa] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sst_empresa');
      return saved || 'ESMAX S.A.';
    }
    return 'ESMAX S.A.';
  });
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // --- EFFECTS ---
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('sst_riesgos', JSON.stringify(riesgos));
    }
  }, [riesgos]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('sst_empresa', empresa);
    }
  }, [empresa]);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
          .then(reg => console.log('SW registered:', reg.scope))
          .catch(err => console.log('SW registration failed:', err));
      });
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 inset-x-0 bg-slate-900 border-b border-slate-800 z-50 h-14 flex items-center px-4 justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl"
