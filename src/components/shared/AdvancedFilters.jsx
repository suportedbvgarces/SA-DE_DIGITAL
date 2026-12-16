import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
export default function AdvancedFilters({ filters, activeCount = 0, onClear, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2"><Button variant="outline" size="sm" onClick={() => setOpen(v => !v)} className={cn("gap-2", open && "border-primary text-primary")}><SlidersHorizontal className="w-4 h-4" />Filtros Avançados{activeCount > 0 && (<Badge className="bg-primary text-primary-foreground text-xs px-1.5 py-0 h-4 min-w-4 rounded-full">{activeCount}</Badge>)}{open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}</Button>{activeCount > 0 && (<Button variant="ghost" size="sm" onClick={onClear} className="gap-1 text-muted-foreground h-8"><X className="w-3 h-3" />Limpar filtros</Button>)}</div>
      {open && (<div className="p-4 bg-muted/40 border border-border rounded-xl space-y-4">{children}</div>)}
    </div>
  );
}
