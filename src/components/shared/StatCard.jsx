import React from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
export default function StatCard({ title, value, icon: Icon, trend, trendLabel, className }) {
  return (<Card className={cn("p-5 relative overflow-hidden group hover:shadow-lg transition-all duration-300", className)}><div className="flex items-start justify-between"><div className="space-y-2"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</p><p className="text-3xl font-bold text-foreground">{value}</p>{trendLabel && (<p className={cn("text-xs font-medium", trend === 'up' ? 'text-emerald-600' : trend === 'down' ? 'text-destructive' : 'text-muted-foreground')}>{trendLabel}</p>)}</div><div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform"><Icon className="w-6 h-6 text-primary" /></div></div></Card>);
}
