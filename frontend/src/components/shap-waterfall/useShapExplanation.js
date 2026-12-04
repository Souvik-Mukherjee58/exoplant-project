import { useState, useEffect } from 'react';
import { explainabilityApi } from '../../services/api';

/** The Linear SHAP explanation of a planet, with its loading and error state. */
export const useShapExplanation = (planetName) => {
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchExplanation = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await explainabilityApi.getPlanetExplanation(planetName);
        if (isMounted) {
          setExplanation(data);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(err?.response?.data?.detail || 'Failed to compute Linear SHAP explanation');
          setLoading(false);
        }
      }
    };

    if (planetName) {
      fetchExplanation();
    }

    return () => {
      isMounted = false;
    };
  }, [planetName]);

  return { explanation, loading, error };
};
