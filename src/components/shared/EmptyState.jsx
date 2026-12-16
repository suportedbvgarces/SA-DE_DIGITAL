import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (<div className="flex flex-col items-center justify-center py-16 text-center"><div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4"><Icon className="w-8 h-8 text-muted-foreground" /></div><h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3><p className="text-sm text-muted-foreground max-w-sm mb-6">{description}</p>{actionLabel && (<Button onClick={onAction}><Plus className="w-4 h-4 mr-2" />{actionLabel}</Button>)}</div>);
}
