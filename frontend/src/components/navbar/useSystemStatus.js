import { useState, useEffect } from 'react';
import { healthApi } from '../../services/api';

/** The API health: ok only when the health check answers "ok". */
export const useSystemStatus = () => {
  const [systemStatus, setSystemStatus] = useState({ ok: false, version: 'checking' });

  useEffect(() => {
    healthApi
      .check()
      .then((res) => {
        if (res) {
          setSystemStatus({
            ok: res.status === 'ok',
            version: res.artifact_version || 'unknown',
          });
        }
      })
      .catch(() => setSystemStatus({ ok: false, version: 'offline' }));
  }, []);

  return systemStatus;
};
