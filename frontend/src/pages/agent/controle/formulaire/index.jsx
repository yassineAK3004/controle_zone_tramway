import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function FormulaireRedirector() {
  const router = useRouter();
  const { type, id, subtype, subid } = router.query;

  useEffect(() => {
    if (!type || !id) return;

    if (type === 'lignes') {
      if (!subtype || !subid) return;
      router.replace(`/agent/controle/formulaire/${subtype}?id=${subid}&ligne=${id}`);
    } else {
      router.replace(`/agent/controle/formulaire/${type.slice(0, -1)}?id=${id}`);
    }
  }, [type, id, subtype, subid]);

  return (
    <div style={{ padding: 30, textAlign: "center" }}>
      Chargement du formulaire...
    </div>
  );
}
