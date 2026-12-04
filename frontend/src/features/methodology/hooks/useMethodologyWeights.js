import { useState, useEffect } from 'react';
import { methodologyApi } from '../../../services/api';

/** The live scorer weights; null until they arrive, and for good if the request fails. */
export const useMethodologyWeights = () => {
  const [weightsData, setWeightsData] = useState(null);

  useEffect(() => {
    let isMounted = true;
    methodologyApi
      .getWeights()
      .then((data) => {
        if (isMounted) setWeightsData(data);
      })
      .catch((err) => {
        console.error('Failed to load methodology weights:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return weightsData;
};
