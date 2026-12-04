import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { planetsApi } from '../../services/api';

/** The query, the debounced results, the selection, the SHAP view and the keyboard navigation of the modal. */
export const useQuickSearch = (isOpen, onClose) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeShapPlanet, setActiveShapPlanet] = useState(null);
  const navigate = useNavigate();

  // Reset state on close
  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
      setActiveShapPlanet(null);
    }
  }, [isOpen]);

  // Reset selected index whenever results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [results]);

  // Live search debounce
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await planetsApi.getAll({ q: query.trim(), limit: 8 });
        if (active) {
          const items = res?.items || res || [];
          setResults(items);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          setResults([]);
          setLoading(false);
        }
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  // Keyboard navigation: Escape, ArrowDown, ArrowUp, Enter
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (activeShapPlanet) {
          setActiveShapPlanet(null);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowDown') {
        if (results.length > 0 && !activeShapPlanet) {
          e.preventDefault();
          setSelectedIndex((prev) => (prev + 1) % results.length);
        }
      } else if (e.key === 'ArrowUp') {
        if (results.length > 0 && !activeShapPlanet) {
          e.preventDefault();
          setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
        }
      } else if (e.key === 'Enter') {
        if (results.length > 0 && results[selectedIndex] && !activeShapPlanet) {
          e.preventDefault();
          const planet = results[selectedIndex];
          onClose();
          navigate(`/planet/${encodeURIComponent(planet.planet_name)}`);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeShapPlanet, onClose, results, selectedIndex, navigate]);

  const openDossier = (name) => {
    onClose();
    navigate(`/planet/${encodeURIComponent(name)}`);
  };
  const openCatalog = (name) => {
    onClose();
    navigate(`/explorer?q=${encodeURIComponent(name)}`);
  };

  return {
    query,
    setQuery,
    results,
    loading,
    selectedIndex,
    setSelectedIndex,
    activeShapPlanet,
    setActiveShapPlanet,
    openDossier,
    openCatalog,
  };
};
