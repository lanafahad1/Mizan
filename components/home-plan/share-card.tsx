'use client';

import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useT } from '@/components/site/lang';

export function ShareCookingCard({ text }: { text: string }) {
  const { t } = useT();
  const [status, setStatus] = useState('');
  async function share() {
    setStatus('');
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setStatus('Cooking card copied');
      }
    } catch (error) {
      if (!(error instanceof Error) || error.name !== 'AbortError') setStatus('Could not share the cooking card');
    }
  }
  return <div><Button variant="outline" onClick={share}><Share2 aria-hidden />{t('Share with family')}</Button>
    <p role="status" className="text-sm text-muted-foreground">{status ? t(status) : ''}</p>
  </div>;
}
